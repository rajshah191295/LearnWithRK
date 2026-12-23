/* Multimodal AI track — "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons (intermediate.js, builder A). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'vqa': {
    quiz: [
      { q: 'Strict string matching scored the model 0 of 4. What was the main reason?', o: ['Every answer was wrong', 'Formatting: “Red.” is not “red”, “three” is not “4”…', 'The people disagreed', 'The photo was too small'], a: 1,
        why: 'Most failures were about case, punctuation and number words. Normalise before comparing.' },
      { q: 'With VQA accuracy, what does an answer score if <b>2 of 5</b> people gave it?', o: ['0.40', '0.50', '0.67', '1.00'], a: 2,
        why: 'min(2 ÷ 3, 1) = 0.67. Three or more agreeing people give full credit.' },
      { q: 'Which question types did the model fail in the lesson?', o: ['Attribute and reading', 'Counting and spatial', 'Reading and spatial', 'All four'], a: 1,
        why: 'It missed the half-hidden mug and got left/right wrong — two classic weak spots.' },
      { q: 'Why report scores per question type?', o: ['It makes the report longer', 'One average (0.67) can hide a skill the model cannot do at all', 'Graders prefer it', 'It raises the score'], a: 1,
        why: 'A product that depends on counting needs to know counting is weak, even if the overall average looks fine.' }
    ],
    tryit: {
      task: 'Score five answers with VQA accuracy and print the average <b>per question type</b>, weakest first. Use <code>norm()</code> and <code>vqa_acc()</code> from the lesson.',
      hint: 'Keep rows as (type, model answer, 5 people). Collect scores in a <code>defaultdict(list)</code> keyed by type, then sort the averages.',
      solution: [
        'import re',
        'from collections import defaultdict',
        'NUM = {"one": "1", "two": "2",',
        '       "three": "3", "four": "4"}',
        'def norm(a):',
        '    a = re.sub(r"[^\\w\\s]", "", a.lower())',
        '    a = re.sub(r"\\b(a|an|the)\\b", "", a)',
        '    a = " ".join(a.split())',
        '    return NUM.get(a, a)',
        'def vqa_acc(ans, humans):',
        '    n = sum(norm(ans) == norm(h)',
        '            for h in humans)',
        '    return min(n / 3, 1.0)',
        'W = "wash cups"',
        'ROWS = [  # type, answer, 5 people',
        '    ("attribute", "Red.", ["red"] * 5),',
        '    ("counting", "three", ["4"] * 5),',
        '    ("counting", "Two", ["2"] * 4 + ["3"]),',
        '    ("reading", "WASH CUPS", [W] * 5),',
        '    ("spatial", "Yes", ["no"] * 4 + ["yes"]),',
        ']',
        'by_type = defaultdict(list)',
        'for kind, ans, hs in ROWS:',
        '    by_type[kind].append(vqa_acc(ans, hs))',
        'avg = {k: sum(v) / len(v)',
        '       for k, v in by_type.items()}',
        'for k in sorted(avg, key=avg.get):',
        '    print(f"{k:10} {avg[k]:.2f}")',
        '# spatial    0.33',
        '# counting   0.50',
        '# attribute  1.00',
        '# reading    1.00'
      ].join('\n'),
      lang: 'python'
    }
  },

  'doc-understanding': {
    quiz: [
      { q: 'Why could OCR alone not answer “Which quarter grew the most?”', o: ['OCR cannot read the letter Q', 'The values were bar heights, which are shapes, not text', 'The chart had no title', 'OCR only works on photos'], a: 1,
        why: 'OCR returns words and positions. The numbers lived in the bar heights, so a model had to look at the shapes.' },
      { q: 'What showed that the model’s table was wrong?', o: ['The model said it was unsure', 'The rows summed to 226, but the chart prints Total 220', 'Q4 was the largest bar', 'The title was missing'], a: 1,
        why: 'A printed total is a free check. 226 ≠ 220 means at least one value was misread.' },
      { q: 'The Q3 bar is 127.5 px tall and the axis gives 2.5 px per unit. What is Q3?', o: ['47', '51', '57', '127.5'], a: 1,
        why: '127.5 ÷ 2.5 = 51 — matching the zoomed re-read.' },
      { q: 'Once the table is checked, why compute the growth in code?', o: ['Code is more creative', 'Arithmetic in code is exact and repeatable; use the model for reading', 'The model cannot see tables', 'It uses more tokens'], a: 1,
        why: 'Let the model do what it is good at (reading the picture) and let code do the maths.' }
    ],
    tryit: {
      task: 'The model returned a table with one misread value. Write <code>sum_ok()</code> (does the table match the printed total?) and <code>fix_by_measure()</code>, which replaces any value that differs from the measured bar height (px ÷ 2.5) by more than 2 units. Then print the best-growth quarter.',
      hint: 'Loop over the bar pixel heights, compute <code>px / PX_PER_UNIT</code>, and compare with the table value using <code>abs(...) &gt; tol</code>.',
      solution: [
        'TOTAL = 220',
        'PX_PER_UNIT = 2.5',
        'table = {"Q1": 42, "Q2": 58,',
        '         "Q3": 57, "Q4": 69}   # model',
        'bars_px = {"Q1": 105, "Q2": 145,',
        '           "Q3": 127.5, "Q4": 172.5}',
        'def sum_ok(t):',
        '    return sum(t.values()) == TOTAL',
        'def fix_by_measure(t, tol=2):',
        '    fixed = dict(t)',
        '    for q, px in bars_px.items():',
        '        m = px / PX_PER_UNIT',
        '        if abs(m - t[q]) > tol:',
        '            print("fix", q, t[q], "->", m)',
        '            fixed[q] = round(m)',
        '    return fixed',
        'def best_growth(t):',
        '    q = list(t)',
        '    g = {b: t[b] - t[a]',
        '         for a, b in zip(q, q[1:])}',
        '    return max(g, key=g.get)',
        'print(sum_ok(table))          # False',
        'table = fix_by_measure(table)',
        '# fix Q3 57 -> 51.0',
        'print(sum_ok(table), best_growth(table))',
        '# True Q4'
      ].join('\n'),
      lang: 'python'
    }
  },

  'audio-tokens': {
    quiz: [
      { q: 'A 10-second clip is recorded at 16 kHz. How many samples?', o: ['1,600', '16,000', '160,000', '1,000'], a: 2,
        why: '16,000 samples per second × 10 s = 160,000 numbers.' },
      { q: 'With a new frame every 10 ms, how many frames per second?', o: ['10', '25', '100', '400'], a: 2,
        why: '1,000 ms ÷ 10 ms = 100 frames per second, so 10 s gives 1,000 frames.' },
      { q: 'What is a spectrogram?', o: ['The transcript of the audio', 'Energy in each frequency band for each frame: a time × frequency grid', 'A list of speakers', 'The raw samples, sorted'], a: 1,
        why: 'Each frame becomes a column of band energies (80 here). Together they form a picture of the sound.' },
      { q: 'When is it worth sending audio tokens instead of a transcript?', o: ['Never: transcripts are always better', 'When tone, emotion, pauses or background sound matter', 'When the audio is very long', 'When you want to save tokens'], a: 1,
        why: 'A transcript is about 3.5× cheaper here but drops how something was said. Long audio usually goes the transcript route.' }
    ],
    tryit: {
      task: 'Write <code>audio_tokens(sec)</code> (10-ms frames, encoder stride 2, adapter stack 4) and <code>plan(sec, budget)</code>, which sends audio if it fits the token budget and a transcript otherwise (150 words per minute, 1.3 tokens per word). Try 10 s, 30 s and 10 minutes with a budget of 4,000.',
      hint: 'Frames = sec × 1000 ÷ 10. Then divide by 2 and by 4 (integer division). Text tokens = sec ÷ 60 × 150 × 1.3.',
      solution: [
        'def audio_tokens(sec, hop_ms=10,',
        '                 stride=2, stack=4):',
        '    frames = int(sec * 1000 / hop_ms)',
        '    return frames // stride // stack',
        'def text_tokens(sec, wpm=150):',
        '    words = sec / 60 * wpm',
        '    return round(words * 1.3)',
        'def plan(sec, budget=4000):',
        '    a = audio_tokens(sec)',
        '    if a <= budget:',
        '        return "audio", a',
        '    return "transcript", text_tokens(sec)',
        'for sec in [10, 30, 600]:',
        '    print(sec, plan(sec))',
        "# 10 ('audio', 125)",
        "# 30 ('audio', 375)",
        "# 600 ('transcript', 1950)"
      ].join('\n'),
      lang: 'python'
    }
  }
});
