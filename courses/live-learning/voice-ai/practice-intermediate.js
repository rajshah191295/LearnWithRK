/* Voice AI track — "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons (intermediate.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'voice-pipeline': {
    quiz: [
      { q: 'In a cascaded voice agent, what is the usual order of stages?', o: ['TTS → LLM → STT → VAD', 'VAD → STT → LLM → TTS', 'STT → TTS → VAD → LLM', 'LLM → VAD → TTS → STT'], a: 1,
        why: 'Detect the end of speech, turn it into text, decide what to do, then speak the reply.' },
      { q: 'STT hears “40” instead of “14”. Why does the LLM not notice?', o: ['Its temperature is too low', 'It only sees the text, never the audio', 'The VAD removed the number', 'LLMs cannot read numbers'], a: 1,
        why: 'Errors flow downstream: after STT, every stage trusts the transcript.' },
      { q: 'Which is the best fix for costly mistakes like a wrong party size?', o: ['Use a bigger LLM', 'Confirm important details (“40 people, right?”) before acting', 'Turn off the VAD', 'Speak faster'], a: 1,
        why: 'Confirm numbers, names and dates when confidence is low or the action is costly; read numbers back digit by digit.' },
      { q: 'What is a main advantage of the cascade over a single speech-to-speech model?', o: ['It always has lower latency', 'It keeps the caller’s tone of voice', 'Text in the middle can be logged, tested and guarded, and parts can be swapped', 'It needs no LLM'], a: 2,
        why: 'Speech-to-speech is usually faster and keeps tone; the cascade gives control and visibility.' }
    ],
    tryit: {
      task: 'Make the booking agent safe. If the party is larger than 12 <b>or</b> STT confidence is below 0.6, <code>turn()</code> must ask “N people, right?” and hold the booking. The next turn books it only if the caller says “yes”. Test with a normal call, a misheard “40”, and a “yes”.',
      hint: 'Return two things from <code>turn()</code>: the reply and the held action (or <code>None</code>). Pass the held action into the next call as <code>pending</code>.',
      solution: [
        'BOOKINGS = []',
        'MAX_PARTY = 12',
        '',
        'def llm(text):                # stand-in',
        '    n = [w for w in text.split()',
        '         if w.isdigit()]',
        '    return {"people": int(n[0]), "at": n[1]}',
        '',
        'def turn(audio, pending=None):',
        '    if pending:',
        '        if audio["heard"] == "yes":',
        '            BOOKINGS.append(pending)',
        '            return "Booked.", None',
        '        return "How many people?", None',
        '    act = llm(audio["heard"])',
        '    big = act["people"] > MAX_PARTY',
        '    if big or audio["conf"] < 0.6:',
        '        n = act["people"]',
        '        q = f"{n} people, right?"',
        '        return q, act         # hold it',
        '    BOOKINGS.append(act)',
        '    return "Booked.", None',
        '',
        'a = {"heard": "table for 4 at 7",',
        '     "conf": .93}',
        'print(turn(a)[0])  # Booked.',
        'b = {"heard": "table for 40 at 7",',
        '     "conf": .71}',
        'reply, held = turn(b)',
        'print(reply)       # 40 people, right?',
        'print(turn({"heard": "yes"}, held)[0])',
        'print(len(BOOKINGS))  # 2'
      ].join('\n'),
      lang: 'python'
    }
  },

  'latency-budget': {
    quiz: [
      { q: 'What should a voice latency budget measure?', o: ['Time to finish the whole reply', 'Time from the end of the caller’s speech to the first sound of the reply', 'The LLM’s tokens per second', 'Total call length'], a: 1,
        why: 'Callers feel the gap after they stop talking; the rest of the reply can stream while they listen.' },
      { q: 'Batch stages are 500 + 600 + 1,500 + 900 + 100 ms. When does the caller hear the first sound?', o: ['1,500 ms', '2,400 ms', '3,600 ms', '900 ms'], a: 2,
        why: 'Each stage waits for the previous one to finish completely, so the times add up: 3,600 ms.' },
      { q: 'Why does TTS start on the first <b>sentence</b> rather than the first token?', o: ['Tokens are too expensive', 'A sentence gives enough context for natural speech while still starting early', 'TTS cannot read numbers', 'The LLM sends sentences only'], a: 1,
        why: 'Speaking token by token sounds choppy; waiting for the whole reply is slow. A sentence is the sweet spot.' },
      { q: 'Ten turns have a median of 975 ms but one took 2,300 ms. What should the team watch?', o: ['Only the median', 'Only the fastest turn', 'Tail percentiles (p90/p95) per stage', 'Nothing — the median is under budget'], a: 2,
        why: 'Slow turns feel like a broken call. Tail percentiles per stage show how often it happens and where.' }
    ],
    tryit: {
      task: 'Write <code>check(stages)</code> that returns the total time to first sound, how far it is over a 1,000 ms budget, and the <b>biggest stage</b>. Then write <code>p(runs, q)</code>, a nearest-rank percentile, and print p50, p90 and p95 of the lesson’s 10 runs.',
      hint: 'The biggest stage is <code>max(stages, key=stages.get)</code>. Nearest rank: sort, then take index <code>ceil(q / 100 × n) − 1</code>; <code>-(-a // b)</code> is a ceiling division.',
      solution: [
        'BUDGET = 1000',
        'stages = {"vad": 500, "stt": 100,',
        '          "llm": 350, "tts": 150,',
        '          "net": 100}',
        '',
        'def check(stages, budget=BUDGET):',
        '    total = sum(stages.values())',
        '    worst = max(stages, key=stages.get)',
        '    return total, total - budget, worst',
        '',
        'print(check(stages))   # (1200, 200, \'vad\')',
        '',
        'def p(runs, q):          # nearest rank',
        '    s = sorted(runs)',
        '    k = -(-q * len(s) // 100) - 1',
        '    return s[max(k, 0)]',
        '',
        'runs = [940, 980, 1010, 960, 2300,',
        '        970, 950, 990, 1000, 930]',
        'for q in (50, 90, 95):',
        '    print(q, p(runs, q))  # 970 1010 2300'
      ].join('\n'),
      lang: 'python'
    }
  },

  'turn-taking': {
    quiz: [
      { q: 'With 3 quiet frames as the rule, why did the turn end too early?', o: ['The threshold was too high', 'The caller’s thinking pause was 3+ frames long, so it looked like the end', 'The mic was off', 'The bot was speaking'], a: 1,
        why: 'A pause of 300 ms mid-sentence is normal. A short silence timeout cannot tell it from the real end.' },
      { q: 'What does semantic endpointing add?', o: ['A louder microphone', 'It checks whether the words so far sound finished before ending the turn', 'It removes the VAD', 'It speaks faster'], a: 1,
        why: '“I’d like to…” sounds unfinished, so wait longer; “…book a table.” sounds done, so end quickly.' },
      { q: 'The caller says “mm-hm” for one frame while the bot talks. What should happen?', o: ['Stop the bot at once', 'Keep talking — it is a backchannel, not an interruption', 'End the call', 'Restart the reply'], a: 1,
        why: 'Requiring a minimum run of speech frames (here 2) filters short backchannels and noises.' },
      { q: 'After a barge-in, what should be saved in the conversation history?', o: ['The full planned reply', 'Only the words that were actually played', 'Nothing from the bot', 'Only the caller’s words'], a: 1,
        why: 'Otherwise the LLM believes it already asked “what time?” and skips the question.' }
    ],
    tryit: {
      task: 'Make <code>end_of_turn</code> smart. Count speech segments; when a pause starts, choose the wait with <code>pick_wait()</code> on the transcript of the segments heard so far (<code>SEG_TEXT</code>). Using the lesson’s energies, the turn must end at frame 16, not 7.',
      hint: 'A new segment starts when a frame is loud and the previous one was not. Use <code>SEG_TEXT[seg - 1]</code> to pick the wait while counting quiet frames.',
      solution: [
        'E = [.02, .30, .42, .38, .35, .05,',
        '     .04, .03, .04, .33, .40, .45,',
        '     .37, .31, .03, .02, .02, .03,',
        '     .02, .02, .02, .03, .02, .02]',
        'TH = 0.1',
        'SEG_TEXT = ["I\'d like to",',
        '            "I\'d like to book a table."]',
        '',
        'def pick_wait(text):',
        '    return 3 if text.endswith(".") else 8',
        '',
        'def end_of_turn(E, seg_text):',
        '    seg, quiet, prev = 0, 0, False',
        '    for i, e in enumerate(E):',
        '        talk = e > TH',
        '        if talk and not prev:',
        '            seg += 1          # new segment',
        '        if talk:',
        '            quiet = 0',
        '        elif seg:',
        '            quiet += 1',
        '            text = seg_text[seg - 1]',
        '            if quiet == pick_wait(text):',
        '                return i',
        '        prev = talk',
        '',
        'print(end_of_turn(E, SEG_TEXT))   # 16'
      ].join('\n'),
      lang: 'python'
    }
  }
});
