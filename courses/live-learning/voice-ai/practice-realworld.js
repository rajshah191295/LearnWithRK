/* Voice AI track — practice for the real-world cases, builder B (quiz + try it). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'va-call-centre': {
    quiz: [
      { q: 'ParcelGo’s bot fully solves 572 of 1,000 calls. What is the containment rate?', o: ['42.8%', '57.2%', '62.0%', '85%'], a: 1,
        why: 'Containment = calls solved without a person ÷ all calls = 572 / 1,000 = 57.2%.' },
      { q: 'Speech-to-text hears the tracking number 481997. The last digit should equal the sum of the first five mod 10. What should the bot do?', o: ['Look it up anyway', 'Transfer to an agent at once', 'Ask again digit by digit and read it back, because 4+8+1+9+9 = 31 → 1, not 7', 'Guess the closest valid number'], a: 2,
        why: 'The check digit fails, so a digit was misheard. Re-asking with a read-back fixes it cheaply; guessing could open someone else’s parcel.' },
      { q: 'Why is containment alone a risky success metric?', o: ['It is hard to compute', 'A bot that blocks transfers looks “contained” while callers give up or call back', 'It ignores the cost of the bot', 'It only counts complaints'], a: 1,
        why: 'Pair containment with repeat calls, transfer reasons and satisfaction so “ended” is not mistaken for “solved”.' },
      { q: 'What makes a good handoff from the bot to an agent?', o: ['Restart the call so the agent hears everything', 'Pass a summary: verified caller, intent, details and what was tried', 'Send the full audio file only', 'Ask the caller to call another number'], a: 1,
        why: 'A warm handoff with a summary means the caller does not repeat the story and the agent call is shorter.' }
    ],
    tryit: {
      task: 'Recompute the ParcelGo case: containment, weekly cost before (all agents at $5.40 a call) and after (bot calls $0.15, transfers $4.59). Then check both tracking numbers with <code>valid()</code>. Bonus: what saving would you get if the bot solved 90% of tracking calls?',
      hint: 'Bot calls = Σ calls × solve rate. Everything else is a transfer. Cost after = bot × 0.15 + transfers × 4.59.',
      solution: [
        'CALLS = {"track": 520, "address": 180,',
        '         "complaint": 140, "other": 160}',
        'SOLVE = {"track": .85, "address": .50,',
        '         "complaint": 0, "other": .25}',
        'BOT, XFER, AGENT = 0.15, 4.59, 5.40',
        '',
        'def valid(num):',
        '    d = [int(c) for c in num]',
        '    return sum(d[:5]) % 10 == d[5]',
        '',
        'total = sum(CALLS.values())',
        'bot = sum(n * SOLVE[k]',
        '          for k, n in CALLS.items())',
        'before = total * AGENT',
        'after = bot * BOT + (total - bot) * XFER',
        'print(round(bot), round(bot / total, 3))',
        '# 572 0.572',
        'print(round(before), round(after, 2))',
        '# 5400 2050.32',
        'print(valid("481997"), valid("481597"))',
        '# False True'
      ].join('\n'),
      lang: 'python'
    }
  },

  'va-bilingual-notes': {
    quiz: [
      { q: 'Why is Japanese speech-to-text usually scored with CER instead of WER?', o: ['Japanese has no spaces between words, so characters are the stable unit', 'CER is always lower', 'WER only works for English', 'Japanese has fewer characters'], a: 0,
        why: 'Word boundaries in Japanese depend on a segmenter; characters are well defined, so CER is comparable between systems.' },
      { q: 'A segment mixes English and Japanese and the language-ID confidence is 0.62 (threshold 0.80). What should happen?', o: ['Drop the segment', 'Transcribe it as English and move on', 'Flag it for human review', 'Translate it twice'], a: 2,
        why: 'Low confidence often means code-switching; the transcript may be wrong in either language, so a person checks it.' },
      { q: 'How much is 50万円?', o: ['50,000 yen', '500,000 yen', '5,000,000 yen', '50 million yen'], a: 1,
        why: '万 (man) is 10,000, so 50万 = 50 × 10,000 = 500,000 yen.' },
      { q: 'A transcript line has a CER of 7.7%, but the error turned Friday into Tuesday. What is the lesson?', o: ['7.7% is too high for any product', 'Small error rates can still change facts: check dates, numbers and names separately', 'Use WER instead', 'Translate before transcribing'], a: 1,
        why: 'Average error rates hide which characters were wrong. Facts that drive action deserve their own check.' }
    ],
    tryit: {
      task: 'Write <code>cer(ref, hyp)</code> using a character edit distance, and check that the lesson’s line scores about 0.077. Then filter a list of <code>(who, lang, p)</code> segments to the ones below a language-ID threshold of 0.80.',
      hint: 'Edit distance with one rolling row: for each character of <code>ref</code>, compare with each of <code>hyp</code>; the cell is the minimum of delete, insert and substitute (+0 if equal).',
      solution: [
        'def edit_dist(a, b):',
        '    d = list(range(len(b) + 1))',
        '    for i in range(1, len(a) + 1):',
        '        prev, d[0] = d[0], i',
        '        for j in range(1, len(b) + 1):',
        '            sub = prev + (a[i-1] != b[j-1])',
        '            up, left = d[j] + 1, d[j-1] + 1',
        '            best = min(up, left, sub)',
        '            prev, d[j] = d[j], best',
        '    return d[-1]',
        '',
        'def cer(ref, hyp):',
        '    return edit_dist(ref, hyp) / len(ref)',
        '',
        'ref = "デザイン案は金曜に送ります"',
        'hyp = "デザイン案は火曜に送ります"',
        'print(round(cer(ref, hyp), 3))   # 0.077',
        '',
        'segs = [("Aoi", "ja", 0.97),',
        '        ("Sam", "en", 0.62),',
        '        ("Riku", "ja", 0.95)]',
        'review = [s for s in segs if s[2] < 0.80]',
        'print(review)   # [(\'Sam\', \'en\', 0.62)]'
      ].join('\n'),
      lang: 'python'
    }
  },

  'va-measure': {
    quiz: [
      { q: 'Reference: 8 words. The alignment has 2 substitutions, 1 deletion and 1 insertion. What is the WER?', o: ['25%', '37.5%', '50%', '62.5%'], a: 2,
        why: 'WER = (S + D + I) / reference words = (2 + 1 + 1) / 8 = 50%.' },
      { q: 'Three utterances: 3/8, 1/2 and 3/30 errors per word. What is the pooled WER?', o: ['17.5%', '32.5%', '10%', '50%'], a: 0,
        why: 'Pooled = total errors / total words = 7 / 40 = 17.5%. The mean of the three rates (32.5%) over-weights the 2-word clip.' },
      { q: 'Why normalise text (case, punctuation, “7” vs “seven”) before computing WER?', o: ['To make WER look better', 'So formatting differences that do not change meaning are not counted as errors', 'Because the model needs lower case', 'It is only needed for long audio'], a: 1,
        why: 'Use the same normaliser on both sides and keep it fixed between versions, or WER changes without the model changing.' },
      { q: 'v2 has better WER but p95 latency of 1,900 ms against a 1,500 ms target. What should the team do?', o: ['Ship: accuracy matters most', 'Ship and look at the average latency instead', 'Keep v1 live, fix v2’s slow tail, then re-test', 'Drop the latency target'], a: 2,
        why: 'One turn in twenty would feel broken. A release gate needs every target met, so fix the tail first.' }
    ],
    tryit: {
      task: 'Write <code>wer(ref, hyp)</code> returning <code>(errors, words)</code>, a <code>norm()</code> that spells “7” as “seven”, and a nearest-rank <code>pct(xs, p)</code>. Reproduce the lesson: (4, 8) raw, (3, 8) normalised, and p50 / p95 = 720 / 1300 ms for the v1 latencies.',
      hint: 'Edit distance over word lists with one rolling row. Nearest rank: sort, then take item <code>ceil(p / 100 × n) − 1</code>.',
      solution: [
        'import math',
        '',
        'def wer(ref, hyp):',
        '    r, h = ref.split(), hyp.split()',
        '    d = list(range(len(h) + 1))',
        '    for i in range(1, len(r) + 1):',
        '        prev, d[0] = d[0], i',
        '        for j in range(1, len(h) + 1):',
        '            sub = prev + (r[i-1] != h[j-1])',
        '            up, left = d[j] + 1, d[j-1] + 1',
        '            best = min(up, left, sub)',
        '            prev, d[j] = d[j], best',
        '    return d[-1], len(r)',
        '',
        'NUM = {"7": "seven"}',
        'def norm(t):',
        '    ws = t.lower().split()',
        '    out = [NUM.get(w, w) for w in ws]',
        '    return " ".join(out)',
        '',
        'def pct(xs, p):',
        '    s = sorted(xs)',
        '    k = math.ceil(p / 100 * len(s))',
        '    return s[k - 1]',
        '',
        'ref = ("book a table for two at"',
        '       " seven tonight")',
        'hyp = ("book table for to at 7"',
        '       " tonight please")',
        'print(wer(ref, hyp))              # (4, 8)',
        'print(wer(norm(ref), norm(hyp)))  # (3, 8)',
        'lat = [700, 1450, 620, 860, 520, 740, 690,',
        '       1100, 600, 790, 720, 980, 560, 900,',
        '       650, 1300, 710, 760, 670, 820]',
        'print(pct(lat, 50), pct(lat, 95))',
        '# 720 1300'
      ].join('\n'),
      lang: 'python'
    }
  }
});
