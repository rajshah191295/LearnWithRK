/* Generative Media track — "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons (intermediate.js, builder A). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'video-gen': {
    quiz: [
      { q: 'Why did method A (every frame on its own seed) flicker?', o: ['The frames were too small', 'Each frame started from its own noise and knew nothing about the others, so the ball jumped around', 'The frame rate was too high', 'The prompt was too short'], a: 1,
        why: 'Independent frames have no shared information, so positions and details change from frame to frame.' },
      { q: 'What lets real video models keep motion smooth?', o: ['Generating frames one at a time, faster', 'Using a higher guidance scale', 'Denoising the whole clip together, with attention across frames (temporal attention)', 'Adding more text to the prompt'], a: 2,
        why: 'When every frame can attend to the others during denoising, objects keep their identity and motion.' },
      { q: 'A clip has 30× as many tokens as one image. Roughly how much more work is full attention?', o: ['30×', '60×', '300×', '900×'], a: 3,
        why: 'Attention compares every token with every other, so cost grows with the square: 30² = 900.' },
      { q: 'You need a 30-second ad but the model makes 5-second clips. What is the sensible plan?', o: ['Ask for 30 seconds anyway', 'Generate short shots (often from a chosen first frame) and edit them together', 'Use 30 different prompts at once in one call', 'Lower the frame rate to 1 fps'], a: 1,
        why: 'Short shots stay consistent; editing them together is how real productions use these models.' }
    ],
    tryit: {
      task: 'Write <code>flicker(positions)</code> that returns the average absolute jump between frames, and <code>video_tokens(sec, fps, w, h, t_group=4, s=16)</code> that returns the token count of a clip. Check <code>flicker([4, 1, 4, 9, 9, 10])</code> = 2.4 and <code>video_tokens(5, 24, 1280, 720)</code> = 108000.',
      hint: 'Jumps: <code>abs(b - a)</code> for neighbouring pairs. Tokens: <code>(w // s) * (h // s)</code> per latent frame, times <code>sec * fps // t_group</code> latent frames.',
      solution: [
        'def flicker(ps):',
        '    jumps = [abs(b - a)',
        '             for a, b in zip(ps, ps[1:])]',
        '    return sum(jumps) / len(jumps)',
        '',
        'def video_tokens(sec, fps, w, h,',
        '                 t_group=4, s=16):',
        '    per_frame = (w // s) * (h // s)',
        '    frames = sec * fps // t_group',
        '    return per_frame * frames',
        '',
        'print(flicker([4, 1, 4, 9, 9, 10]))  # 2.4',
        'print(flicker([4, 5, 6, 7, 8, 9]))   # 1.0',
        'print(video_tokens(5, 24, 1280, 720))'
      ].join('\n'),
      lang: 'python'
    }
  },

  'audio-gen': {
    quiz: [
      { q: 'At 8,000 samples per second, how many numbers are in a 2-second clip?', o: ['800', '4,000', '16,000', '160,000'], a: 2,
        why: '2 × 8,000 = 16,000. Real music uses 32,000–48,000 per second, so the numbers grow fast.' },
      { q: 'What does a neural audio codec do in a music generator?', o: ['It packs audio into a short sequence of tokens and decodes tokens back into sound', 'It writes the lyrics', 'It removes copyright', 'It plays the audio faster'], a: 0,
        why: 'The model generates the compact tokens; the codec’s decoder turns them into a waveform.' },
      { q: 'In the lesson, temperature 0.3 gave “C C E G E G E G”. Why so repetitive?', o: ['The seed changed', 'Low temperature sharpens the probabilities, so the most likely notes win again and again', 'The codec dropped notes', 'The waveform was too short'], a: 1,
        why: 'p ** (1 / 0.3) makes big probabilities bigger and small ones tiny, so the same path repeats.' },
      { q: 'Which statement about audio models is true?', o: ['They can only make speech', 'They must generate every raw sample one by one', 'Some generate codec tokens like text; others run diffusion on a spectrogram or audio latent', 'They do not need training data'], a: 2,
        why: 'Both families are common; both avoid working on raw samples directly.' }
    ],
    tryit: {
      task: 'Write <code>sample_next(probs, u, temp)</code> that applies temperature (<code>p ** (1 / temp)</code>), normalises, and returns the index where the running total first reaches <code>u</code>. Test with <code>probs = [0.1, 0.3, 0.4, 0.2, 0.0]</code> and <code>u = 0.5</code> at temp 1.0 and 0.3.',
      hint: 'Build the scaled list, divide by its sum, then walk it adding to a running total; return the first index with <code>total &gt;= u</code>.',
      solution: [
        'def sample_next(probs, u, temp=1.0):',
        '    p = [v ** (1 / temp) for v in probs]',
        '    z = sum(p)',
        '    total = 0.0',
        '    for i, v in enumerate(p):',
        '        total += v / z',
        '        if total >= u:',
        '            return i',
        '    return len(p) - 1',
        '',
        'probs = [0.1, 0.3, 0.4, 0.2, 0.0]',
        'print(sample_next(probs, 0.5, 1.0))  # 2',
        'print(sample_next(probs, 0.5, 0.3))  # 2',
        'print(sample_next(probs, 0.3, 0.3))  # 2'
      ].join('\n'),
      lang: 'python'
    }
  },

  'control-signals': {
    quiz: [
      { q: 'Why is a prompt alone weak at controlling where things appear?', o: ['Prompts cannot mention positions', 'Text is vague about exact layout, and the starting noise decides the coarse layout', 'Models ignore the prompt', 'Layout is set by the guidance scale only'], a: 1,
        why: 'Without a spatial input, the seed’s noise largely decides where objects land.' },
      { q: 'Which input fixes a character’s body position?', o: ['A pose map (stick figure)', 'A negative prompt', 'A higher seed', 'A colour palette'], a: 0,
        why: 'Pose maps give joint positions; depth and edge maps give 3-D layout and outlines.' },
      { q: 'At control strength k = 0.5 in the lesson, what happened?', o: ['The sun was perfect in the top left', 'Nothing changed', 'The model mixed its own idea with the map: two faint suns', 'The image turned pink'], a: 2,
        why: 'Half strength blends the free layout with the map’s layout, so both appear at half brightness.' },
      { q: 'What does a reference image usually control?', o: ['Exact pixel positions', 'The look: style, colours or a character’s identity', 'The number of steps', 'The seed'], a: 1,
        why: 'Reference adapters steer appearance; control maps steer geometry.' }
    ],
    tryit: {
      task: 'Write <code>iou(a, b)</code> for two 0/1 masks given as lists. Then compare a wanted layout with three generated layouts and count how many are “on target” (IoU &gt; 0.5).',
      hint: 'Intersection = positions where both are 1; union = positions where either is 1.',
      solution: [
        'def iou(a, b):',
        '    both = sum(x & y for x, y in zip(a, b))',
        '    any_ = sum(x | y for x, y in zip(a, b))',
        '    return both / any_ if any_ else 1.0',
        '',
        'want = [1, 1, 0, 0, 0, 0]',
        'outs = [[0, 0, 0, 0, 1, 1],',
        '        [1, 1, 0, 0, 0, 0],',
        '        [1, 0, 0, 0, 0, 0]]',
        'scores = [iou(o, want) for o in outs]',
        'print(scores)       # [0.0, 1.0, 0.5]',
        'print(sum(s > 0.5 for s in scores))  # 1'
      ].join('\n'),
      lang: 'python'
    }
  }
});
