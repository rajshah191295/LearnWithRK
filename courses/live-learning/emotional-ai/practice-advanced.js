/* Emotional AI track — "Check yourself" quizzes and "Try it" tasks for the advanced lessons (advanced.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'mood-tracking': {
    quiz: [
      { q: 'One message in a calm chat scores −0.6, and the next messages are positive again. What should a mood tracker do?',
        o: ['Alert at once: the user is upset', 'Let the smoothed trend absorb it and wait for a sustained change', 'Delete the message from the history', 'Reset the trend to −0.6'], a: 1,
        why: 'A single spike is often a typo, a joke or sarcasm. Smoothing keeps it from triggering an alert; only a run of low trend values does.' },
      { q: 'With <code>s = 0.4·x + 0.6·s_prev</code>, the previous trend is 0.62 and the new score is −0.60. What is the new trend?',
        o: ['−0.60', '0.01', '0.13', '0.62'], a: 2,
        why: '0.4 × (−0.60) + 0.6 × 0.62 = −0.24 + 0.372 = 0.132 ≈ 0.13.' },
      { q: 'What happens if you raise α from 0.4 to 0.8?',
        o: ['The trend reacts faster to new scores but is noisier', 'The trend becomes smoother and slower', 'Nothing: α only matters for the first message', 'The trend can no longer go below zero'], a: 0,
        why: 'α is the weight of the newest score. A bigger α follows each message more closely, so spikes show through more.' },
      { q: 'The alert fires. Which response fits the lesson best?',
        o: ['“Our system detects that you are depressed.”', 'Close the chat to protect the agent', 'Store the label “angry customer” on the account', 'Apologise for the delay and offer to connect a person'], a: 3,
        why: 'The score reflects the words, not a diagnosis. A helpful, low-risk action addresses the situation without labelling the person.' }
    ],
    tryit: {
      task: 'Write <code>ema(xs, alpha)</code> and <code>first_alert(trend, low, run)</code>, which returns the index where the trend has been below <code>low</code> for <code>run</code> messages in a row (or <code>None</code>). With the lesson’s scores, α = 0.4, low = −0.1 and run = 3, it should return <code>10</code>. Then try run = 2 and α = 0.8 and see how the answer changes.',
      hint: 'Start the EMA with the first score. In <code>first_alert</code> keep a <code>streak</code> counter: add 1 when the value is below <code>low</code>, otherwise reset it to 0, and return the index as soon as it equals <code>run</code>.',
      solution: [
        'def ema(xs, alpha=0.4):',
        '    s = [xs[0]]',
        '    for x in xs[1:]:',
        '        s.append(alpha * x + (1 - alpha) * s[-1])',
        '    return s',
        '',
        'def first_alert(trend, low=-0.1, run=3):',
        '    streak = 0',
        '    for i, v in enumerate(trend):',
        '        streak = streak + 1 if v < low else 0',
        '        if streak == run:',
        '            return i',
        '    return None',
        '',
        'scores = [0.6, 0.5, 0.7, -0.6, 0.6, 0.5,',
        '          0.1, -0.2, -0.4, -0.5, -0.4, -0.5]',
        'print(first_alert(ema(scores)))               # 10',
        'print(first_alert(ema(scores), run=2))        # 9',
        'print(first_alert(ema(scores, alpha=0.8)))    # 9 (reacts faster)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'emotion-bias': {
    quiz: [
      { q: 'A model scores 80.5% overall, but 86% on group A and 62% on group C. Why is the overall number so close to group A’s?',
        o: ['Group C’s results were wrong', 'Group A makes up most of the test set, so it dominates the average', 'The average ignores small groups by design', 'Accuracy cannot be compared between groups'], a: 1,
        why: 'Overall accuracy is a weighted average. With 400 of 600 test faces from group A, the total mostly measures group A.' },
      { q: 'What are “display rules”?',
        o: ['Social norms about when and how strongly people show emotions', 'Rules for how a screen shows the model’s output', 'Legal limits on showing faces in datasets', 'The thresholds a model uses to pick a label'], a: 0,
        why: 'Display rules differ across cultures and settings, so the same feeling can look different, and the same expression can mean different things.' },
      { q: 'The training data is balanced across groups, but all labels came from annotators in one culture. What is still likely?',
        o: ['No bias remains', 'The model will refuse to answer', 'Label bias: the model learns one culture’s interpretation as the truth', 'The accuracy gap will reverse'], a: 2,
        why: 'Balancing fixes how many examples each group has, not who decided the “right” answer for each example.' },
      { q: 'Even after mitigation, a large gap remains for one group. What is the responsible choice?',
        o: ['Deploy and fix it later', 'Report only the overall accuracy', 'Remove that group from the test set', 'Do not deploy for that use, or narrow the scope and keep a human in the loop'], a: 3,
        why: 'A model that is much worse for some people should not make decisions about them. Change the scope or do not ship.' }
    ],
    tryit: {
      task: 'Write <code>report(results, max_gap)</code> that takes <code>{group: (correct, total)}</code> and returns per-group accuracy, overall accuracy, the largest gap, and whether the model passes the gate. Test it with the lesson’s numbers (A 344/400, B 108/150, C 31/50) and <code>max_gap = 0.05</code>.',
      hint: 'Overall accuracy is total correct ÷ total examples, not the mean of the group accuracies. The gap is <code>max(acc) − min(acc)</code>.',
      solution: [
        'def report(results, max_gap=0.05):',
        '    acc = {g: c / n for g, (c, n) in results.items()}',
        '    correct = sum(c for c, n in results.values())',
        '    total = sum(n for c, n in results.values())',
        '    gap = max(acc.values()) - min(acc.values())',
        '    return {"per_group": acc, "overall": correct / total,',
        '            "gap": round(gap, 3), "ok": gap <= max_gap}',
        '',
        'r = report({"A": (344, 400), "B": (108, 150), "C": (31, 50)})',
        'print(r["overall"])   # 0.805',
        'print(r["gap"])       # 0.24',
        'print(r["ok"])        # False -> do not deploy'
      ].join('\n'),
      lang: 'python'
    }
  },

  'measuring-emotion-models': {
    quiz: [
      { q: 'Two annotators agree on 70% of clips, and chance agreement is 36%. What is Cohen’s kappa?',
        o: ['0.34', '0.53', '0.70', '1.06'], a: 1,
        why: 'κ = (0.70 − 0.36) / (1 − 0.36) = 0.34 / 0.64 ≈ 0.53.' },
      { q: 'Why is kappa more informative than percent agreement?',
        o: ['It removes the agreement you would expect by chance', 'It is always higher', 'It works without any labels', 'It counts only the clips where both people said “neutral”'], a: 0,
        why: 'If both raters use one label most of the time, they agree often by luck. Kappa subtracts that chance level.' },
      { q: 'Three annotators label a clip neutral, neutral, happy. What is its soft label?',
        o: ['neutral', 'happy 0.5, neutral 0.5', 'neutral 0.67, happy 0.33', 'unknown'], a: 2,
        why: 'A soft label keeps the share of votes for each class instead of forcing one “true” answer.' },
      { q: 'People agree on 70% of clips. A model reports 97% accuracy against one annotator’s labels. What is most likely?',
        o: ['The model understands emotion better than people', 'Kappa was computed wrongly', 'The clips were too long', 'It learned that annotator’s habits, or the test data is easy or leaky'], a: 3,
        why: 'Human agreement is a practical ceiling. Far above it usually means posed, easy data, a leaky split, or copying one person’s labelling style.' }
    ],
    tryit: {
      task: 'Write <code>kappa(a, b)</code> for two lists of labels, and <code>soft_score(model, raters)</code> that gives each prediction the share of raters who chose it. With the lesson’s data, <code>kappa(r1, r2)</code> should be about <code>0.53</code> and the model’s soft score <code>0.73</code>.',
      hint: 'Chance agreement is the sum, over labels, of (share of a using it) × (share of b using it). For the soft score, count votes per clip with <code>Counter</code> and divide by the number of raters.',
      solution: [
        'from collections import Counter',
        '',
        'def kappa(a, b):',
        '    n = len(a)',
        '    po = sum(x == y for x, y in zip(a, b)) / n',
        '    ca, cb = Counter(a), Counter(b)',
        '    pe = sum(ca[k] * cb[k] for k in ca) / n**2',
        '    return (po - pe) / (1 - pe)',
        '',
        'def soft_score(model, raters):',
        '    total = 0',
        '    for i, m in enumerate(model):',
        '        votes = Counter(r[i] for r in raters)',
        '        total += votes[m] / len(raters)',
        '    return total / len(model)',
        '',
        'r1, r2, r3 = list("HHNANHANHN"), list("HNNAHHANNN"), list("HNNAHHANHA")',
        'print(round(kappa(r1, r2), 2))                              # 0.53',
        'print(round(soft_score(list("HNNAHHNNHA"), [r1, r2, r3]), 2))  # 0.73'
      ].join('\n'),
      lang: 'python'
    }
  }
});
