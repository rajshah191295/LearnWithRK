/* Emotional AI track — "Check yourself" quizzes and "Try it" tasks for the intermediate lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'facial-expressions': {
    quiz: [
      { q: 'What does an <b>action unit</b> such as AU12 describe?', o: ['An emotion the person feels', 'A visible facial muscle movement, e.g. pulling the lip corners up', 'The identity of the person', 'How confident the model is'], a: 1,
        why: 'Action units (from FACS) describe movements only. Any emotion label is an inference made on top of them.' },
      { q: 'In the lesson, happy = mean(AU6, AU12) with AU6 = 0.25 and AU12 = 0.85. What is the happy score?', o: ['0.85', '1.10', '0.55', '0.25'], a: 2,
        why: '(0.25 + 0.85) / 2 = 0.55. The confidence 0.86 is then 0.55 divided by the sum of all scores (0.64).' },
      { q: 'AU12 is strong but AU6 (cheek raise) is weak. What is the most careful reading?', o: ['The person is definitely happy', 'The person is lying', 'The model is broken', 'A smile-like movement; it may be polite, social or nervous, so the feeling is unknown'], a: 3,
        why: 'Smiles without a cheek raise often appear in social situations. Even with AU6, a smile is not proof of happiness.' },
      { q: 'Why can a model trained on <b>posed</b> photos fail in real use?', o: ['Posed faces are strong and clear; natural expressions are subtle, mixed and depend on context', 'Posed photos are always black and white', 'Real faces have no action units', 'Posed photos have too many landmarks'], a: 0,
        why: 'Actors exaggerate textbook expressions. Real faces rarely look like that, so accuracy drops and the labels mislead.' }
    ],
    tryit: {
      task: 'Write <code>label(aus, rules)</code> that returns the best label, its confidence, and a <code>caution</code> note when the top score is under 0.6 <b>or</b> when the label is “happy” but AU6 is below 0.5. Test with the lesson’s AU values.',
      hint: 'Score each label as the mean of its AUs. Confidence = best score ÷ sum of scores. Build a list of caution strings and return it with the result.',
      solution: [
        'RULES = {"happy": ["AU6", "AU12"],',
        '         "surprise": ["AU1", "AU2", "AU26"],',
        '         "sad": ["AU1", "AU4", "AU15"]}',
        'aus = {"AU1": .05, "AU2": .04, "AU4": .02, "AU6": .25,',
        '       "AU12": .85, "AU15": .00, "AU26": .10}',
        '',
        'def label(aus, rules):',
        '    score = {e: sum(aus[u] for u in us) / len(us) for e, us in rules.items()}',
        '    best = max(score, key=score.get)',
        '    conf = round(score[best] / sum(score.values()), 2)',
        '    caution = []',
        '    if score[best] < 0.6:',
        '        caution.append("weak expression")',
        '    if best == "happy" and aus["AU6"] < 0.5:',
        '        caution.append("smile without cheek raise: may be social")',
        '    return best, conf, caution',
        '',
        'print(label(aus, RULES))',
        '# (\'happy\', 0.86, [\'weak expression\', \'smile without cheek raise: may be social\'])'
      ].join('\n'),
      lang: 'python'
    }
  },

  'multimodal-emotion': {
    quiz: [
      { q: 'What is <b>late fusion</b>?', o: ['Training one model on all raw inputs joined together', 'Running a model per channel and combining their output probabilities', 'Using only the last channel that arrives', 'Waiting until the conversation ends'], a: 1,
        why: 'Late fusion combines per-channel predictions, for example with a weighted average. Early fusion joins the features first.' },
      { q: 'Weights are text 0.3, voice 0.4, face 0.3. P(stressed) is 0.08, 0.60 and 0.25. What is the fused score?', o: ['0.31', '0.60', '0.34', '0.93'], a: 2,
        why: '0.3 × 0.08 + 0.4 × 0.60 + 0.3 × 0.25 = 0.024 + 0.240 + 0.075 = 0.339 ≈ 0.34.' },
      { q: 'The face channel is missing. Text weight 0.3 and voice weight 0.4 remain. What weights do you use?', o: ['0.43 and 0.57', '0.3 and 0.4', '0.5 and 0.5', '0.3 and 0.7'], a: 0,
        why: 'Re-normalise by the remaining total (0.7): 0.3 / 0.7 ≈ 0.43 and 0.4 / 0.7 ≈ 0.57, so the weights sum to 1 again.' },
      { q: 'The words say “I’m fine”, the voice model says stressed and the face model says sad. What is the best action?', o: ['Tell the user they are actually stressed', 'Trust the text because words are explicit', 'Ignore all three channels', 'Treat it as uncertain and ask a gentle, open question or offer help'], a: 3,
        why: 'Disagreement means low confidence. The system should not override what the person says about themselves.' }
    ],
    tryit: {
      task: 'Write <code>fuse(probs, weights)</code> that skips channels set to <code>None</code> and re-normalises the weights. Also return <code>agree</code>: <code>True</code> only if every present channel has the same top emotion. Test with all three channels, then with <code>face = None</code>.',
      hint: 'Filter the dict first. Divide each weighted sum by the total weight of the channels that are present. For agreement, put each channel’s top emotion in a set.',
      solution: [
        'EMOS = ["neutral", "happy", "sad", "stressed"]',
        'W = {"text": 0.3, "voice": 0.4, "face": 0.3}',
        '',
        'def fuse(probs, weights):',
        '    live = {c: p for c, p in probs.items() if p is not None}',
        '    total = sum(weights[c] for c in live)',
        '    out = [sum(weights[c] * p[i] for c, p in live.items()) / total',
        '           for i in range(len(EMOS))]',
        '    tops = {p.index(max(p)) for p in live.values()}',
        '    return [round(v, 2) for v in out], len(tops) == 1',
        '',
        'probs = {"text": [0.60, 0.20, 0.12, 0.08],',
        '         "voice": [0.15, 0.05, 0.20, 0.60],',
        '         "face": [0.20, 0.10, 0.45, 0.25]}',
        'print(fuse(probs, W))   # ([0.3, 0.11, 0.25, 0.34], False)',
        'probs["face"] = None',
        'print(fuse(probs, W))   # ([0.34, 0.11, 0.17, 0.38], False)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'empathetic-replies': {
    quiz: [
      { q: 'Which reply is empathetic <b>and</b> honest for a bot?', o: ['“I know exactly how you feel, I’m upset too.”', '“That sounds frustrating. I have reversed the extra charge.”', '“Refund request created.”', '“Calm down, it is only a small charge.”'], a: 1,
        why: 'It acknowledges the feeling and then helps, without claiming feelings the bot does not have.' },
      { q: 'In the lesson’s <code>strategy()</code>, distress is 0.85 and intensity is 0.80. What plan is returned?', o: ['acknowledge, validate, help', 'help', 'acknowledge, escalate', 'validate, help'], a: 2,
        why: 'The distress check runs first: 0.85 ≥ 0.5 returns ["acknowledge", "escalate"]. Safety comes before solving the task.' },
      { q: 'Why should the handoff to a human include the message and the estimates?', o: ['So the person does not have to repeat a painful story', 'So the bot can keep the conversation', 'To make the reply longer', 'It is required for the classifier to work'], a: 0,
        why: 'Context lets the human advisor start helping right away and avoids making a distressed user explain everything again.' },
      { q: 'What is the main problem with the <b>flat</b> reply “Refund request #4471 created.”?', o: ['It is factually wrong', 'It escalates too often', 'It claims to have feelings', 'It solves the task but ignores how the person feels'], a: 3,
        why: 'Flat replies can be correct and still feel dismissive. Empathy adds acknowledgement — it does not replace the fix.' }
    ],
    tryit: {
      task: 'Extend <code>strategy(s)</code>: escalate when distress ≥ 0.5 <b>or</b> when the user has asked for a human (<code>s["asked_human"]</code>). Then write <code>check_reply(text)</code> that flags fake-feeling phrases such as “I feel”, “I’m sad” or “I know how you feel”. Test both.',
      hint: 'Use <code>s.get("asked_human", False)</code>. For the check, lower-case the text and look for each banned phrase with <code>in</code>.',
      solution: [
        'def strategy(s):',
        '    if s["distress"] >= 0.5 or s.get("asked_human", False):',
        '        return ["acknowledge", "escalate"]',
        '    if s["intensity"] >= 0.4:',
        '        return ["acknowledge", "validate", "help"]',
        '    return ["help"]',
        '',
        'FAKE = ["i feel", "i\'m sad", "i am sad", "i know how you feel", "i\'m upset too"]',
        '',
        'def check_reply(text):',
        '    t = text.lower()',
        '    return [p for p in FAKE if p in t]',
        '',
        'print(strategy({"distress": .1, "intensity": .3, "asked_human": True}))',
        '# [\'acknowledge\', \'escalate\']',
        'print(check_reply("I know how you feel, I\'m upset too."))',
        '# [\'i know how you feel\', "i\'m upset too"]',
        'print(check_reply("That sounds really hard."))   # []'
      ].join('\n'),
      lang: 'python'
    }
  }
});
