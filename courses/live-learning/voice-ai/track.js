/* Voice AI track — cheat sheet + mini project (rendered by renderResource in player.js). */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Sound as numbers',
      rows: [
        ['Sample', 'One measurement of air pressure; audio is a long list of them'],
        ['Sample rate', 'Samples per second. 16 kHz is common for speech, 44.1 / 48 kHz for music'],
        ['Nyquist', 'You can only capture frequencies below <b>half</b> the sample rate; higher ones alias into false tones'],
        ['Size', '16-bit mono at 16 kHz = 2 bytes × 16,000 = <b>32,000 bytes per second</b>'],
        ['Frames', 'Models look at short windows (about 20–25 ms) that step forward by about 10 ms']
      ]
    },
    {
      h: 'Speech to text & text to speech',
      rows: [
        ['STT', 'Score every frame against symbols, then decode the best text'],
        ['CTC greedy decode', 'Best symbol per frame → merge repeats → drop blanks: <code>bbo_okk</code> → <code>book</code>'],
        ['Confidence', 'Low per-word scores → confirm: “Did you say room?”'],
        ['TTS steps', 'Normalise text (“$5” → “five dollars”) → sounds (phonemes) → timing and pitch → vocoder → samples'],
        ['Stand-ins', 'In the lessons <code>stt()</code> and <code>tts()</code> are fake functions; swap in a real model later']
      ]
    },
    {
      h: 'The voice agent pipeline',
      rows: [
        ['Cascade', 'Voice activity detection → STT → LLM → TTS; each stage inherits the errors of the one before'],
        ['Latency budget', 'Add every stage from <b>end of speech</b> to <b>first audio</b>; aim for about a second or less'],
        ['Streaming', 'Let stages overlap: partial transcripts, streamed tokens, speak the first sentence while the rest is written'],
        ['Turn-taking', 'Endpointing waits for enough silence to be sure the caller has finished, without cutting them off'],
        ['Barge-in', 'When the caller really talks over the bot, stop speaking at once and listen']
      ]
    },
    {
      h: 'Who spoke when (diarization)',
      rows: [
        ['Goal', 'Label stretches of audio S1, S2… with start and end times — labels, not names'],
        ['Recipe', 'Drop silence → short segments → voice embeddings → cluster → merge runs into turns'],
        ['Threshold', 'Join the closest speaker if cos ≥ threshold; too low merges people, too high splits one person'],
        ['DER', '(missed speech + false alarm + wrong speaker) ÷ total speech time'],
        ['Hard cases', 'Overlap, laughs, very short turns, similar voices']
      ]
    },
    {
      h: 'Noise, accents & robustness',
      rows: [
        ['SNR', '<code>10 · log10(P_speech / P_noise)</code> dB; 0 dB = noise as loud as speech'],
        ['Add noise at a target', 'Scale noise by <code>sqrt(ps / (pn · 10^(dB/10)))</code>, then add'],
        ['Slices', 'Report WER by noise, accent, device — with word counts; the average hides the worst slice'],
        ['Fixes', 'Noise augmentation, more data from weak slices, keyword boosting, read-backs, another way in']
      ]
    },
    {
      h: 'Safety, consent & privacy',
      rows: [
        ['Synthetic voices', 'Only with recorded consent: which uses, until when, revocable; check it on every request'],
        ['Disclose & mark', 'Tell listeners a voice is synthetic; watermark or attach provenance data'],
        ['Verify requests', 'A familiar voice is not proof. Money, passwords, account changes → call back on a known number or second channel'],
        ['Detectors', 'Useful signal, not a gate: they miss new methods and phone-quality fakes'],
        ['Recording people', 'Tell them, let them opt out, keep audio briefly, share notes only with attendees'],
        ['Note', 'Rules differ by country and change (as of 2026): general education, not legal advice']
      ]
    },
    {
      h: 'Measuring a voice product',
      rows: [
        ['WER', '<code>(S + D + I) / reference words</code> from the minimum-edit alignment'],
        ['Normalise', 'Same rules on both sides: lower case, no punctuation, “7” → “seven”'],
        ['Pooled', 'Total errors ÷ total words over the test set — not the mean of per-utterance rates'],
        ['CER', 'Character error rate for languages without spaces, such as Japanese'],
        ['Latency', 'End of speech → first audio, as p50 and p95 (nearest rank: <code>s[ceil(p/100·n) − 1]</code>)'],
        ['Release gate', 'Ship only if every target passes — WER, p50 <b>and</b> p95, per slice']
      ]
    },
    {
      h: 'Running it for real',
      rows: [
        ['Validate what you hear', 'Check digits, database lookups and read-backs for numbers and names'],
        ['Containment', 'Calls solved without a person; pair with repeat calls and satisfaction'],
        ['Warm handoff', 'Pass a summary (who, intent, details, what was tried) to the agent'],
        ['Bilingual notes', 'Language ID per segment → STT per language → translate with a glossary → humans check dates and amounts'],
        ['Cost per call', 'Bot minutes × bot price + agent minutes × agent price; transfers pay for both']
      ]
    }
  ],
  project: {
    title: 'Compute WER and a latency budget for a simulated voice assistant',
    intro: 'Put the track together on a small, fully simulated voice assistant. You score its transcripts with a proper WER (alignment, normalisation, pooling) and check its speed against a per-stage latency budget with p50 and p95. Everything runs offline with the Python standard library: <code>stt()</code> returns fixed stand-in transcripts and each stage’s time is drawn from a seeded random generator, so your numbers are repeatable. Swap in real recordings and timings later.',
    steps: [
      '<b>Write a test set.</b> Ten short requests your assistant should handle (bookings, numbers, names), each with the exact reference text.',
      '<b>Fake the recogniser.</b> For each request, write the transcript a model might produce — include a substitution, a deletion, an insertion and a number written as digits.',
      '<b>Score WER.</b> Align with edit distance, count errors and words, and pool them over the whole set. Print the worst three utterances.',
      '<b>Normalise.</b> Add one normaliser (lower case, strip punctuation, spell numbers) used on both sides; compare WER before and after, and decide which remaining errors change the meaning.',
      '<b>Set a latency budget.</b> Give each stage (end-of-speech detection, STT, LLM, TTS first audio) a target in ms that adds up to about one second.',
      '<b>Simulate 200 turns.</b> Draw each stage’s time from the starter’s generator, add a few slow outliers, and compute p50 and p95 per stage and end to end.',
      '<b>Find the tail.</b> Which stage pushes end-to-end p95 over budget? Try one fix (stream TTS so it starts earlier, or cap the LLM reply length) and re-measure.',
      '<b>Write a scorecard.</b> Targets, results and a ship / don’t-ship decision with one sentence of reasoning.'
    ],
    starter: [
      'import math, random',
      '',
      'random.seed(7)',
      'TESTS = [  # (reference, audio id)',
      '    ("book a table for two", "a1"),',
      '    ("cancel my booking", "a2"),',
      '    ("what time do you open", "a3"),',
      ']',
      'FAKE = {   # stand-in transcripts',
      '    "a1": "book a table for to",',
      '    "a2": "cancel my booking",',
      '    "a3": "what time you open",',
      '}',
      '',
      'def stt(audio_id):         # stand-in',
      '    return FAKE[audio_id]',
      '',
      'def wer_counts(ref, hyp):',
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
      'errs = words = 0',
      'for ref, aid in TESTS:',
      '    e, n = wer_counts(ref, stt(aid))',
      '    errs, words = errs + e, words + n',
      'print(f"pooled WER = {errs / words:.1%}")',
      '# pooled WER = 15.4%',
      '',
      'BUDGET = {"vad": 200, "stt": 300,',
      '          "llm": 400, "tts": 150}  # ms',
      '',
      'def turn():                # one fake turn',
      '    return {s: random.gauss(ms, ms / 4)',
      '            for s, ms in BUDGET.items()}',
      '',
      'def pct(xs, p):            # nearest rank',
      '    s = sorted(xs)',
      '    k = math.ceil(p / 100 * len(s))',
      '    return s[k - 1]',
      '',
      'turns = [turn() for _ in range(200)]',
      'for s in BUDGET:',
      '    xs = [t[s] for t in turns]',
      '    print(s, round(pct(xs, 50)),',
      '          round(pct(xs, 95)), BUDGET[s])',
      'total = [sum(t.values()) for t in turns]',
      'p95 = pct(total, 95)',
      'print("end-to-end p95:", round(p95))',
      'print("budget:", sum(BUDGET.values()))'
    ].join('\n'),
    lang: 'python',
    stretch: [
      '<b>Slices:</b> tag each test request with a noise level and report WER per slice with word counts.',
      '<b>Noisy audio:</b> make a sine-wave “speech” signal and mix in noise at 20, 10 and 0 dB with the SNR formula from the robustness lesson.',
      '<b>Streaming:</b> model TTS as starting after the LLM’s first sentence instead of its full reply, and measure how much end-to-end p95 drops.',
      '<b>Character scoring:</b> add a CER function and score a few Japanese (or other no-space) test lines.'
    ]
  }
};
