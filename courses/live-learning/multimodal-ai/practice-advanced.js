/* Multimodal AI track — "Check yourself" quizzes and "Try it" tasks for the advanced lessons (advanced.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'fusion': {
    quiz: [
      { q: 'A listing shows a red shoe with the caption “Blue running shoe”. An image-only model and a text-only model each score it 0.47. What does late fusion (the average) say?', o: ['0.94 — clearly wrong', '0.47 — looks fine', '0.00 — perfect match', 'It cannot run without training'], a: 1,
        why: 'The average of 0.47 and 0.47 is 0.47, under the 0.5 line. Neither model sees the other input, so the mismatch is invisible to both.' },
      { q: 'What does <b>early fusion</b> mean?', o: ['Join both inputs’ features first, then one model learns from them together', 'Train the image model before the text model', 'Run the cheaper model first', 'Average the outputs of two models'], a: 0,
        why: 'Early fusion puts both modalities into one input (concatenated features or one token sequence), so the model can learn how they relate.' },
      { q: 'The camera is often switched off in your app. Which design copes most easily?', o: ['Early fusion', 'Neither can work', 'Only a bigger model', 'Late fusion'], a: 3,
        why: 'With late fusion each modality has its own model, so you can drop the missing one and re-weight the rest. An early-fusion model expects both inputs.' },
      { q: 'How do most vision-language models combine images and text?', o: ['They average an image score and a text score', 'They convert the image to a caption and ignore pixels', 'Image patches become vectors, a projector maps them to token space, and attention mixes them with text tokens', 'They use only the image file name'], a: 2,
        why: 'This “middle” design keeps a separate image encoder, then lets the transformer’s attention mix image and text tokens.' }
    ],
    tryit: {
      task: 'Write <code>late(p_img, p_txt)</code> (average two scores) and <code>early(img, txt)</code> (<code>1 − img·txt</code>). For the four listings in the lesson, print which ones each method flags (score above 0.5). Late should flag none; early should flag listings 2 and 3.',
      hint: 'Use plain lists. The dot product of two 2-item lists is <code>a[0]*b[0] + a[1]*b[1]</code>. Collect <code>i</code> where the score is <code>&gt; 0.5</code>.',
      solution: [
        'IMG = [[.90, .10], [.20, .80],',
        '       [.85, .15], [.10, .90]]',
        'TXT = [[1, 0], [0, 1], [0, 1], [1, 0]]',
        'P_IMG = [.46, .52, .48, .47]',
        'P_TXT = [.50, .44, .46, .49]',
        '',
        'def late(p, q):',
        '    return (p + q) / 2',
        '',
        'def early(a, b):',
        '    return 1 - (a[0]*b[0] + a[1]*b[1])',
        '',
        'L = [late(p, q) for p, q in',
        '     zip(P_IMG, P_TXT)]',
        'E = [early(a, b) for a, b in',
        '     zip(IMG, TXT)]',
        'print([i for i, s in enumerate(L)',
        '       if s > .5])          # []',
        'print([i for i, s in enumerate(E)',
        '       if s > .5])          # [2, 3]'
      ].join('\n'),
      lang: 'python'
    }
  },

  'grounding': {
    quiz: [
      { q: 'What does a grounding model return for “the red mug”?', o: ['A region of the image, such as a box', 'A caption of the photo', 'A yes/no answer', 'The colour red'], a: 0,
        why: 'Grounding links words to a place in the image — usually a box, sometimes a mask or a point.' },
      { q: 'A predicted box and a labelled box overlap by 3,240 px². Their areas are 3,600 and 3,564. What is the IoU?', o: ['0.90', '0.83', '0.45', '0.91'], a: 1,
        why: 'Union = 3,600 + 3,564 − 3,240 = 3,924. IoU = 3,240 / 3,924 ≈ 0.83.' },
      { q: 'The phrase is “a cat”, there is no cat, and the best region scores 0.24. With a 0.30 floor, what should the function return?', o: ['The plant’s box', 'A box in the centre', 'None (“not found”)', 'All four boxes'], a: 2,
        why: 'The floor exists so that the system can say “not found” instead of drawing a confident box around the wrong thing.' },
      { q: 'One model outputs boxes as (x, y, w, h) and your app expects (x1, y1, x2, y2). What happens if you mix them up?', o: ['Nothing — they are the same', 'The model gets more accurate', 'IoU is always 1', 'Boxes are drawn in the wrong place or size'], a: 3,
        why: 'Coordinate formats (and pixel vs normalised scales) must be converted explicitly; a silent mix-up shifts or stretches every box.' }
    ],
    tryit: {
      task: 'Write <code>iou(a, b)</code> for boxes given as <code>(x1, y1, x2, y2)</code>. Then write <code>ground(scores, boxes, floor=0.30)</code> that returns the box with the highest score, or <code>None</code> if that score is under the floor. Test with the lesson’s numbers.',
      hint: 'Overlap width is <code>min(right edges) − max(left edges)</code>, clipped at 0; the same for height. Union = area a + area b − overlap.',
      solution: [
        'def area(r):',
        '    return (r[2] - r[0]) * (r[3] - r[1])',
        '',
        'def iou(a, b):',
        '    w = min(a[2], b[2]) - max(a[0], b[0])',
        '    h = min(a[3], b[3]) - max(a[1], b[1])',
        '    i = max(w, 0) * max(h, 0)',
        '    return i / (area(a) + area(b) - i)',
        '',
        'def ground(scores, boxes, floor=0.30):',
        '    i = scores.index(max(scores))',
        '    if scores[i] < floor:',
        '        return None',
        '    return boxes[i]',
        '',
        'B = [(150, 60, 300, 170),',
        '     (40, 110, 100, 170),',
        '     (190, 182, 240, 232),',
        '     (20, 18, 80, 96)]',
        'GOLD = (44, 106, 98, 172)',
        'box = ground([.27, .99, .81, .16], B)',
        'print(round(iou(box, GOLD), 2))  # 0.83',
        'print(ground([.15, .17, .17, .24], B))'
      ].join('\n'),
      lang: 'python'
    }
  },

  'mm-hallucination': {
    quiz: [
      { q: 'A caption names 6 objects; a check finds 2 of them are not in the image. What is the object hallucination rate?', o: ['2%', '12%', '33%', '67%'], a: 2,
        why: '2 named-but-missing ÷ 6 named = 0.33 = 33%.' },
      { q: 'The photo shows a knife that the caption does not mention. Is that a hallucination?', o: ['No — it is an omission, a separate coverage problem', 'Yes, always', 'Only if the knife is large', 'Only in dark photos'], a: 0,
        why: 'A hallucination is a claim the image does not support. Leaving something out is an omission; track it separately.' },
      { q: 'Why might a model write “fork” for a photo of a plate with no fork?', o: ['The image encoder saw a fork', 'Strong language priors: forks and plates appear together in many training captions', 'The prompt asked for a fork', 'Forks are always in kitchens'], a: 1,
        why: 'When visual evidence is weak, the language model fills in what usually comes next — the language prior.' },
      { q: 'Which of these is a good mitigation?', o: ['Raise the temperature', 'Use smaller photos', 'Ask the model to be more creative', 'Ground each named object (detector or grounding check) and drop or rewrite unsupported ones'], a: 3,
        why: 'Checking each claim against the image — then rewriting with only the supported objects — directly removes the unsupported mentions.' }
    ],
    tryit: {
      task: 'Write <code>check(caption, scores, vocab, min_s=0.5)</code>: find which words from <code>vocab</code> appear in the caption, look up each one’s detector score in <code>scores</code>, and return the list of hallucinated objects and the rate. Use the lesson’s caption and scores.',
      hint: 'Split the caption into lowercase words with <code>re.findall(r"[a-z]+", text.lower())</code>. A word missing from <code>scores</code> counts as score 0.',
      solution: [
        'import re',
        'VOCAB = ["cup", "plate", "table", "fork",',
        '         "cat", "window", "knife"]',
        'SCORES = {"cup": .94, "plate": .91,',
        '          "table": .88, "fork": .12,',
        '          "cat": .04, "window": .83,',
        '          "knife": .90}',
        'CAP = ("A cup and a plate on a table,"',
        '       " next to a fork and a cat"',
        '       " by the window.")',
        '',
        'def check(cap, scores, vocab, min_s=.5):',
        '    w = re.findall(r"[a-z]+", cap.lower())',
        '    named = [o for o in vocab if o in w]',
        '    bad = [o for o in named',
        '           if scores.get(o, 0) < min_s]',
        '    return bad, len(bad) / len(named)',
        '',
        'bad, rate = check(CAP, SCORES, VOCAB)',
        'print(bad, f"{rate:.0%}")  # fork cat 33%'
      ].join('\n'),
      lang: 'python'
    }
  }
});
