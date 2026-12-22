/* Emotional AI track — "Check yourself" quizzes and "Try it" tasks for the Foundations lessons (core.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'affective-computing': {
    quiz: [
      { q: 'In the dimensional model, what does <b>valence</b> describe?', o: ['How calm or excited a feeling is', 'How pleasant or unpleasant a feeling is', 'How long a feeling lasts', 'How sure the model is'], a: 1,
        why: 'Valence runs from unpleasant to pleasant. Arousal is the separate calm-to-excited axis.' },
      { q: 'Anger and fear sit close together on the valence–arousal plane. Why?', o: ['They are the same emotion', 'The plane only works for positive emotions', 'Both are unpleasant and highly aroused, so two numbers cannot separate them well', 'Fear has no arousal'], a: 2,
        why: 'Both feelings are unpleasant and activated. Telling them apart needs more information, such as context or a third dimension like dominance.' },
      { q: '“A quiet evening with tea” landed far from all six basic categories. What does that show?', o: ['The rating was wrong', 'A fixed category list can miss states such as calm or content', 'Calm feelings have no valence', 'Only negative feelings can be measured'], a: 1,
        why: 'The six-category list has no “calm” or “content”, so the nearest label (joy) is a poor fit. Dimensions can still place it.' },
      { q: 'A model labels a photo of a smiling person as “joy”. What has it actually measured?', o: ['The person’s true inner feeling', 'Their personality', 'Whether they are lying', 'An expressed signal, which may or may not match what they feel'], a: 3,
        why: 'A smile can be politeness, nerves or habit. Models see expressed signals, never the felt emotion itself.' }
    ],
    tryit: {
      task: 'Write <code>quadrant(valence, arousal)</code> that returns one of <code>"excited"</code>, <code>"tense"</code>, <code>"low"</code> or <code>"relaxed"</code>, and <code>nearest(point)</code> that returns the closest category from the lesson’s anchors. Test with the four example statements: the tea evening should be <code>"relaxed"</code> but its nearest category is a poor fit.',
      hint: 'Use the signs: pleasant + excited = excited, unpleasant + excited = tense, unpleasant + calm = low, pleasant + calm = relaxed. For <code>nearest</code>, use <code>min(ANCHOR, key=lambda c: math.dist(p, ANCHOR[c]))</code> and also return the distance.',
      solution: [
        'import math',
        'ANCHOR = {"joy": (0.8, 0.5), "anger": (-0.6, 0.75),',
        '          "sadness": (-0.7, -0.4), "fear": (-0.75, 0.45),',
        '          "surprise": (0.1, 0.85), "disgust": (-0.6, 0.25)}',
        '',
        'def quadrant(v, a):',
        '    if a >= 0:',
        '        return "excited" if v >= 0 else "tense"',
        '    return "relaxed" if v >= 0 else "low"',
        '',
        'def nearest(p):',
        '    c = min(ANCHOR, key=lambda k: math.dist(p, ANCHOR[k]))',
        '    return c, round(math.dist(p, ANCHOR[c]), 2)',
        '',
        'for p in [(0.8, 0.7), (-0.35, 0.55), (-0.6, -0.6), (0.6, -0.5)]:',
        '    print(p, quadrant(*p), nearest(p))',
        '# (0.6, -0.5) relaxed (\'joy\', 1.02)  <- poor fit'
      ].join('\n'),
      lang: 'python'
    }
  },

  'text-emotion': {
    quiz: [
      { q: 'With the lesson’s lexicon and negation rule, what does <code>lexicon_score("not bad")</code> return?', o: ['−2', '0', '+2', '+4'], a: 2,
        why: '“bad” scores −2, and “not” flips the next scored word: −1 × −2 = +2.' },
      { q: 'An emotion classifier returns joy 0.31, anger 0.23, neutral 0.17 … What is the best reading?', o: ['The writer is certainly happy', 'The model is unsure; treat “joy” as a weak guess', 'The text has no emotion', 'Anger is impossible'], a: 1,
        why: 'A top probability of 0.31 is low. In the lesson this was a sarcastic message, and the top label was wrong.' },
      { q: 'Why did adding “Third delay this week.” change the result?', o: ['It made the text longer, so scores went up', 'It removed the word “great”', 'Context showed the earlier praise was sarcastic, so the model shifted to anger', 'Context is ignored by classifiers'], a: 2,
        why: 'Sarcasm depends on what came before. With the context the classifier gave anger 0.60.' },
      { q: 'What does softmax do to the classifier’s raw scores?', o: ['Turns them into probabilities that add up to 1', 'Picks one score at random', 'Removes negative words', 'Sorts the emotions alphabetically'], a: 0,
        why: 'softmax(z)ₖ = exp(zₖ) / Σ exp(z). Every output is between 0 and 1 and together they sum to 1.' }
    ],
    tryit: {
      task: 'Extend <code>lexicon_score</code> so a negator flips the next scored word <b>within 3 words</b> only, then add <code>label(probs, threshold=0.5)</code> that returns the top emotion or <code>"unsure"</code> when its probability is below the threshold. Test <code>"not really very good"</code> and the sarcasm probabilities.',
      hint: 'Keep a counter <code>left</code> that is set to 3 at a negator and goes down by one on every word; flip only while <code>left &gt; 0</code>. For <code>label</code>, use <code>max(probs, key=probs.get)</code>.',
      solution: [
        'import re',
        'LEX = {"good": 2, "great": 3, "love": 3,',
        '       "bad": -2, "late": -1, "awful": -3}',
        'NEGATORS = {"not", "never", "no"}',
        '',
        'def lexicon_score(text, window=3):',
        '    score, left = 0, 0',
        '    for w in re.findall(r"[a-z\']+", text.lower()):',
        '        if w in NEGATORS:',
        '            left = window',
        '            continue',
        '        if w in LEX:',
        '            score += -LEX[w] if left > 0 else LEX[w]',
        '            left = 0',
        '        left = max(0, left - 1)',
        '    return score',
        '',
        'def label(probs, threshold=0.5):',
        '    top = max(probs, key=probs.get)',
        '    return top if probs[top] >= threshold else "unsure"',
        '',
        'print(lexicon_score("not really very good"))   # -2',
        'print(label({"joy": 0.31, "anger": 0.23, "neutral": 0.17}))  # unsure'
      ].join('\n'),
      lang: 'python'
    }
  },

  'voice-emotion': {
    quiz: [
      { q: 'Why is speech analysed in short frames of about 20–25 ms?', o: ['To make the file smaller', 'Over such a short time the sound is roughly steady, so pitch and energy can be measured', 'Because people speak one word per frame', 'To remove pauses'], a: 1,
        why: 'Speech changes constantly, but a short frame is close to steady. Per-frame values form a time series that can be summarised.' },
      { q: 'Two takes of the same words: B is louder, higher and faster. What can you most safely say?', o: ['B sounds more activated (higher arousal)', 'The speaker is angry in B', 'The speaker is happy in B', 'B was recorded by a different person'], a: 0,
        why: 'Pitch, loudness and rate track arousal. Anger, fear and excitement all raise them, so the specific emotion is unclear.' },
      { q: 'Why should pitch be compared with the speaker’s own baseline?', o: ['Baselines make audio louder', 'Pitch never changes with emotion', 'Only women’s voices change pitch', 'Natural pitch varies a lot between people, so a high voice is not an excited voice'], a: 3,
        why: 'Normalising per speaker (for example z-scores against their calm speech) removes differences that have nothing to do with emotion.' },
      { q: 'In the lesson, take A lasted 1.2 s for 3 syllables. What was its speaking rate?', o: ['3.6 syllables/s', '1.2 syllables/s', '2.5 syllables/s', '0.4 syllables/s'], a: 2,
        why: '3 syllables ÷ 1.2 s = 2.5 syllables per second. Take B said the same in 0.8 s: 3.75 per second.' }
    ],
    tryit: {
      task: 'Write <code>zscore_features(take, baseline)</code> that expresses each feature of a take as a z-score against the same speaker’s calm baseline takes, then <code>arousal(z)</code> = the mean of the pitch, energy and rate z-scores. Use the lesson’s numbers for take B and a baseline of three calm takes.',
      hint: 'For each feature, <code>(x - mean(baseline)) / std(baseline)</code>. Use <code>statistics.mean</code> and <code>statistics.stdev</code>.',
      solution: [
        'from statistics import mean, stdev',
        '',
        'baseline = [                  # same speaker, three calm takes',
        '    {"pitch": 174, "energy": 0.34, "rate": 2.5},',
        '    {"pitch": 181, "energy": 0.38, "rate": 2.8},',
        '    {"pitch": 168, "energy": 0.31, "rate": 2.6},',
        ']',
        'take_b = {"pitch": 301, "energy": 0.87, "rate": 3.75}',
        '',
        'def zscore_features(take, base):',
        '    return {k: (take[k] - mean(b[k] for b in base))',
        '               / stdev(b[k] for b in base) for k in take}',
        '',
        'def arousal(z):',
        '    return mean(z.values())',
        '',
        'z = zscore_features(take_b, baseline)',
        'print({k: round(v, 1) for k, v in z.items()})',
        'print("arousal z:", round(arousal(z), 1))   # far above this speaker\'s calm'
      ].join('\n'),
      lang: 'python'
    }
  }
});
