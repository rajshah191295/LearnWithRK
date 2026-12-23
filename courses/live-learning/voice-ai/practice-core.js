/* Voice AI track — "Check yourself" quizzes and "Try it" tasks for the Foundations lessons (core.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'sound-numbers': {
    quiz: [
      { q: 'How many numbers are in one second of mono audio at 16 kHz?', o: ['16', '1,600', '16,000', '32,000'], a: 2,
        why: 'The sample rate is the number of samples per second: 16,000 numbers for one second of one channel.' },
      { q: 'Why does 16-bit, 16 kHz mono audio take 32,000 bytes per second?', o: ['Each sample is stored twice', '16,000 samples × 2 bytes per sample', 'The file header is 16,000 bytes', '16 bits × 2,000 samples'], a: 1,
        why: 'int16 uses 2 bytes, so 16,000 × 2 = 32,000 bytes per second (about 1.92 MB per minute).' },
      { q: 'A 7,000 Hz tone is sampled at 8,000 Hz. What do the samples show?', o: ['A 7,000 Hz tone', 'Silence', 'A false 1,000 Hz tone (aliasing)', 'A 15,000 Hz tone'], a: 2,
        why: '8 kHz can only hold frequencies below 4 kHz (Nyquist). 7 kHz folds back to |7000 − 8000| = 1,000 Hz.' },
      { q: 'With 25 ms frames and a 10 ms hop, about how many frames are in one second?', o: ['10', '40', 'About 100 (98 for 16,000 samples)', '16,000'], a: 2,
        why: 'A new frame starts every 10 ms. For 16,000 samples: 1 + (16000 − 400) // 160 = 98.' }
    ],
    tryit: {
      task: 'Make one second of audio at 16 kHz: <b>0.5 s of silence</b>, then a 0.5-amplitude <b>220 Hz</b> tone. Write <code>frames(x, size=400, hop=160)</code> and <code>rms(f)</code>, then print how many frames there are and the time (in ms) of the first frame with RMS above 0.1 — a tiny voice-activity detector.',
      hint: 'Frame <code>i</code> is <code>x[i * hop : i * hop + size]</code> and starts at <code>i * 10</code> ms. Set the first half to zero with <code>x[:SR // 2] = 0</code>.',
      solution: [
        'import numpy as np',
        'SR = 16000',
        't = np.arange(SR) / SR',
        'x = 0.5 * np.sin(2 * np.pi * 220 * t)',
        'x[:SR // 2] = 0          # quiet half',
        '',
        'def frames(x, size=400, hop=160):',
        '    n = 1 + (len(x) - size) // hop',
        '    return [x[i * hop:i * hop + size]',
        '            for i in range(n)]',
        '',
        'def rms(f):',
        '    return np.sqrt(np.mean(f ** 2))',
        '',
        'fs = frames(x)',
        'loud = [i for i, f in enumerate(fs)',
        '        if rms(f) > 0.1]',
        'print(len(fs))            # 98',
        'print(loud[0] * 10, "ms") # 480 ms'
      ].join('\n'),
      lang: 'python'
    }
  },

  'speech-to-text': {
    quiz: [
      { q: 'In greedy CTC decoding, what happens to <code>bbo_okk</code>?', o: ['It stays bbo_okk', 'Merge repeats → bo_ok, then drop blanks → book', 'Drop blanks first → bbookk', 'It becomes bok'], a: 1,
        why: 'Merge repeated symbols, then remove blanks. The blank between the two o’s keeps both of them.' },
      { q: 'Why does CTC need the blank symbol “_”?', o: ['To mark the end of the file', 'To separate real double letters and fill frames with no new sound', 'To store the confidence', 'To mark spaces between words'], a: 1,
        why: 'Without a blank, “oo” would merge into “o”, and every silent or in-between frame would have to be a letter.' },
      { q: 'What does <code>P.max(axis=1)</code> give in the lesson?', o: ['The best symbol for each frame', 'The confidence (top score) for each frame', 'The loudest frame', 'The average of all scores'], a: 1,
        why: '<code>argmax</code> gives which symbol won; <code>max</code> gives how strongly it won — its confidence.' },
      { q: 'Frame 10 picked “r” with 0.41 and “b” had 0.30. What should a careful product do?', o: ['Trust the text; the mean confidence is 0.83', 'Confirm the uncertain word: “Did you say room?”', 'Delete the frame', 'Raise the volume'], a: 1,
        why: 'A high average can hide one weak word. Confirm low-confidence words that matter before acting on them.' }
    ],
    tryit: {
      task: 'Decode the lesson’s frames and give each <b>word</b> a confidence: the lowest frame score inside it (split on the space symbol). Print each word with its confidence and flag words below 0.5.',
      hint: 'Walk <code>zip(raw, conf)</code>; collect scores until you meet <code>" "</code>, then store <code>min(scores)</code>. Add a trailing space so the last word is closed.',
      solution: [
        'RAW = list("bbo_okk a rro_omm")',
        'CONF = [.91, .88, .83, .95, .79, .90, .86,',
        '        .97, .74, .96, .41, .62, .85, .93,',
        '        .81, .88, .90]',
        '',
        'def collapse(raw):',
        '    out, prev = [], None',
        '    for s in raw:',
        '        if s != prev and s != "_":',
        '            out.append(s)',
        '        prev = s',
        '    return "".join(out)',
        '',
        'def word_conf(raw, conf):',
        '    found, cur = [], []',
        '    rs, cs = raw + [" "], conf + [1]',
        '    for s, c in zip(rs, cs):',
        '        if s == " ":',
        '            if cur:',
        '                found.append(min(cur))',
        '            cur = []',
        '        else:',
        '            cur.append(c)',
        '    return found',
        '',
        'words = collapse(RAW).split()',
        'wc = word_conf(RAW, CONF)',
        'for w, c in zip(words, wc):',
        '    print(w, c, "CHECK" if c < .5 else "")',
        '# book 0.79 / a 0.74 / room 0.41 CHECK'
      ].join('\n'),
      lang: 'python'
    }
  },

  'text-to-speech': {
    quiz: [
      { q: 'What is text normalisation in TTS?', o: ['Making the text lower case', 'Rewriting symbols, numbers and abbreviations as spoken words', 'Translating the text', 'Removing stop words'], a: 1,
        why: '“Dr.” → “Doctor”, “12” → “twelve”, “$5” → “five dollars”: TTS can only pronounce words.' },
      { q: 'In the lesson, 17 phonemes × 80 ms plus one 150 ms pause gives how long?', o: ['1,360 ms', '1,510 ms', '1,700 ms', '2,400 ms'], a: 1,
        why: '17 × 80 = 1,360 ms, plus 150 ms for the comma = 1,510 ms.' },
      { q: 'What does a vocoder do?', o: ['Turns acoustic features (like a mel spectrogram) into waveform samples', 'Detects the language', 'Picks the voice actor', 'Compresses the text'], a: 0,
        why: 'The acoustic model predicts sound features; the vocoder turns them into the samples you play.' },
      { q: 'A TTS model needs 0.30 s to make 1.51 s of audio. What is its real-time factor?', o: ['5.0', '1.21', '0.20', '0.45'], a: 2,
        why: 'RTF = compute ÷ audio = 0.30 ÷ 1.51 ≈ 0.20. Below 1 means faster than real time.' }
    ],
    tryit: {
      task: 'Write <code>say(n)</code> that spells any number from 0 to 99 (12 → “twelve”, 45 → “forty-five”), and a <code>normalise(text)</code> that replaces every number in a sentence, keeping commas and full stops. Then estimate speaking time at 150 words per minute for “Room 12 is on floor 3, gate 45.”',
      hint: 'Use a list for 0–19 and one for the tens; <code>divmod(n, 10)</code> splits 45 into (4, 5). In <code>normalise</code>, check <code>w.strip(",.").isdigit()</code>.',
      solution: [
        'ONES = ("zero one two three four five "',
        '        "six seven eight nine ten eleven "',
        '        "twelve thirteen fourteen fifteen "',
        '        "sixteen seventeen eighteen "',
        '        "nineteen").split()',
        'TENS = ("_ _ twenty thirty forty fifty "',
        '        "sixty seventy eighty "',
        '        "ninety").split()',
        '',
        'def say(n):',
        '    if n < 20:',
        '        return ONES[n]',
        '    t, o = divmod(n, 10)',
        '    tail = "-" + ONES[o] if o else ""',
        '    return TENS[t] + tail',
        '',
        'def normalise(text):',
        '    out = []',
        '    for w in text.split():',
        '        core = w.strip(",.")',
        '        if core.isdigit():',
        '            n = say(int(core))',
        '            w = w.replace(core, n)',
        '        out.append(w)',
        '    return " ".join(out)',
        '',
        'text = "Room 12 is on floor 3, gate 45."',
        's = normalise(text)',
        'print(s)  # Room twelve ... gate forty-five.',
        'secs = len(s.split()) / 150 * 60',
        'print(round(secs, 1))     # 3.2 s'
      ].join('\n'),
      lang: 'python'
    }
  }
});
