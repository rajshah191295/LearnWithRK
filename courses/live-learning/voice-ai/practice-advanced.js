/* Voice AI track — practice for the advanced lessons, builder B (quiz + try it). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'diarization': {
    quiz: [
      { q: 'What question does speaker diarization answer?', o: ['What was said?', 'Who spoke when?', 'Which language was spoken?', 'Is the speaker a known employee?'], a: 1,
        why: 'Diarization splits audio into turns and gives each turn a speaker label (S1, S2…). It does not transcribe words or name people.' },
      { q: 'What does a voice (speaker) embedding describe?', o: ['The words in the segment', 'The loudness only', 'How the voice sounds, so the same voice gives nearby vectors', 'The language of the segment'], a: 2,
        why: 'Speaker embeddings are trained so that two pieces of the same voice land close together whatever the words, which is what makes clustering work.' },
      { q: 'With the rule “join the closest speaker if cos ≥ 0.85, else start a new one”, what happens if you raise the threshold to 0.99?', o: ['Fewer speakers: different people merge', 'More speakers: one person is split into several', 'Nothing changes', 'Segments get longer'], a: 1,
        why: 'A stricter threshold makes it harder to join an existing group, so small changes in one voice start new speakers.' },
      { q: '1.5 s of a 12 s call has the wrong speaker; there is no missed speech or false alarm. What is the DER?', o: ['1.5%', '8%', '12.5%', '15%'], a: 2,
        why: 'DER = (missed + false alarm + confusion) / total speech = 1.5 / 12 = 12.5%.' }
    ],
    tryit: {
      task: 'Write <code>assign(embs, th)</code>: for each embedding, compute the cosine to the mean of every existing group, join the best group if it is ≥ <code>th</code>, else start a new group; return the labels. Test it on the lesson’s 8 vectors (expect <code>[0, 0, 1, 1, 0, 0, 1, 0]</code>), then try <code>th=0.98</code> and explain the result.',
      hint: 'Keep a list of groups (lists of vectors). <code>np.mean(g, 0)</code> gives a group’s centre. Start a new group when there are no groups yet or the best cosine is below the threshold.',
      solution: [
        'import numpy as np',
        '',
        'def cos(a, b):',
        '    n = np.linalg.norm',
        '    return a @ b / (n(a) * n(b))',
        '',
        'def assign(embs, th=0.85):',
        '    groups, labels = [], []',
        '    for e in map(np.array, embs):',
        '        sims = [cos(e, np.mean(g, 0))',
        '                for g in groups]',
        '        if sims and max(sims) >= th:',
        '            k = int(np.argmax(sims))',
        '            groups[k].append(e)',
        '        else:',
        '            k = len(groups)',
        '            groups.append([e])',
        '        labels.append(k)',
        '    return labels',
        '',
        'embs = [[.95, .22], [.84, .42], [.20, .97],',
        '        [.38, .88], [.90, .33], [.76, .58],',
        '        [.27, .80], [.80, .27]]',
        'print(assign(embs))',
        '# [0, 0, 1, 1, 0, 0, 1, 0]',
        'print(assign(embs, th=0.98))',
        '# [0, 1, 2, 3, 1, 4, 3, 1]: 5 speakers',
        '# for 2 voices — too strict, so each',
        '# voice is split into several'
      ].join('\n'),
      lang: 'python'
    }
  },

  'noise-accents': {
    quiz: [
      { q: 'Speech power is 0.04 and noise power is 0.004. What is the SNR?', o: ['0.1 dB', '4 dB', '10 dB', '40 dB'], a: 2,
        why: '10 · log10(0.04 / 0.004) = 10 · log10(10) = 10 dB.' },
      { q: 'What does an SNR of 0 dB mean?', o: ['There is no noise', 'The noise is as loud (as powerful) as the speech', 'The speech is silent', 'The microphone is off'], a: 1,
        why: '0 dB means the power ratio is 1: noise and speech have the same power, which is very hard for recognition.' },
      { q: 'Overall WER is 7.8%, but the street slice is 19.7% and accent C in the street is 31%. What is the best summary?', o: ['The model is fine: 7.8% is low', 'The average hides users the model fails; report slices with their sizes', 'Remove street audio from the test set', 'WER cannot be compared across slices'], a: 1,
        why: 'Most test words were clean, so they dominate the average. Slicing shows who gets a bad experience.' },
      { q: 'Which of these is NOT a good way to make a voice product more robust?', o: ['Train with noise mixed in at several SNRs', 'Collect more speech from under-served accents', 'Read back key numbers for confirmation', 'Ask users with an accent to speak more clearly'], a: 3,
        why: 'Accent gaps are data and design gaps that the product team owns. The other three are standard fixes.' }
    ],
    tryit: {
      task: 'Make one second of fake “speech” (a 220 Hz sine wave at 16 kHz) and some random noise. Write <code>snr_db</code> and <code>add_noise(sig, noise, db)</code>, then mix at 20, 10 and 0 dB and print the SNR you get each time to prove the scaling is right.',
      hint: 'Power is <code>np.mean(x ** 2)</code>. To hit a target, scale the noise by <code>k = sqrt(ps / (pn * 10 ** (db / 10)))</code>. Measure the SNR of the speech against the <b>scaled</b> noise.',
      solution: [
        'import numpy as np',
        '',
        'rng = np.random.default_rng(0)',
        't = np.arange(16000) / 16000',
        'speech = 0.2 * np.sin(2 * np.pi * 220 * t)',
        'noise = rng.normal(0, 0.05, t.size)',
        '',
        'def snr_db(sig, noise):',
        '    ps = np.mean(sig ** 2)',
        '    pn = np.mean(noise ** 2)',
        '    return 10 * np.log10(ps / pn)',
        '',
        'def add_noise(sig, noise, db):',
        '    ps = np.mean(sig ** 2)',
        '    pn = np.mean(noise ** 2)',
        '    k = np.sqrt(ps / (pn * 10 ** (db / 10)))',
        '    return sig + k * noise, k * noise',
        '',
        'for db in (20, 10, 0):',
        '    mix, n = add_noise(speech, noise, db)',
        '    got = snr_db(speech, n)',
        '    print(db, abs(got - db) < 0.01)',
        '# 20 True / 10 True / 0 True'
      ].join('\n'),
      lang: 'python'
    }
  },

  'voice-cloning-risk': {
    quiz: [
      { q: 'A voice service gets a request to use a consenting speaker’s voice for a phone bot. The consent record covers “ads” only. What should happen?', o: ['Allow it: the speaker already agreed once', 'Refuse it as out of scope, or ask the speaker for new consent', 'Allow it if the audio is watermarked', 'Allow it for one week'], a: 1,
        why: 'Consent is specific to uses. A new use needs new, recorded consent from the speaker.' },
      { q: 'Why add a disclosure label and a watermark to synthetic speech?', o: ['To make the audio sound better', 'So listeners know it is synthetic and the output can be recognised and traced later', 'To make files smaller', 'Because it stops all misuse'], a: 1,
        why: 'Disclosure is honest with listeners; watermarks and provenance data help platforms and the provider spot their own output. Neither stops misuse on its own.' },
      { q: 'A caller sounds exactly like your finance lead and asks for an urgent payment to a new supplier. What is the right response?', o: ['Pay: the voice is a perfect match', 'Ask the caller to say a few more words', 'Hang up and call back on the number already on file, or confirm in a second channel', 'Run a deepfake detector and pay if it says “real”'], a: 2,
        why: 'A familiar voice is not proof of identity. Verify the request through a channel the attacker does not control.' },
      { q: 'Why should a deepfake detector be one signal and not the only gate?', o: ['Detectors are too slow', 'Detectors can miss new generation methods and struggle with phone-quality audio', 'Detectors only work on video', 'Detectors are illegal'], a: 1,
        why: 'Detectors are trained on known methods. Process controls (call-backs, second channels, code words) still work when detection fails.' }
    ],
    tryit: {
      task: 'Extend the lesson’s consent check: add a <code>revoked</code> flag to each record and an audit <code>LOG</code> of every decision (date, voice, use, result). Show that a request that was allowed becomes <code>"no consent"</code> after the speaker withdraws consent. (Policy code only — no audio.)',
      hint: 'Check <code>revoked</code> together with the missing-record case. Append a tuple to <code>LOG</code> before returning, whatever the result.',
      solution: [
        'from datetime import date',
        '',
        'CONSENT = {',
        '    "v-mia": {"scope": {"ads"},',
        '              "until": date(2027, 6, 30),',
        '              "revoked": False},',
        '}',
        'LOG = []',
        '',
        'def may_synth(voice, use, today):',
        '    c = CONSENT.get(voice)',
        '    if c is None or c["revoked"]:',
        '        res = "no consent"',
        '    elif use not in c["scope"]:',
        '        res = "out of scope"',
        '    elif today > c["until"]:',
        '        res = "expired"',
        '    else:',
        '        res = "ok"',
        '    LOG.append((today, voice, use, res))',
        '    return res',
        '',
        'd = date(2027, 1, 10)',
        'print(may_synth("v-mia", "ads", d))',
        '# ok',
        'CONSENT["v-mia"]["revoked"] = True',
        'print(may_synth("v-mia", "ads", d))',
        '# no consent',
        'print(len(LOG))   # 2'
      ].join('\n'),
      lang: 'python'
    }
  }
});
