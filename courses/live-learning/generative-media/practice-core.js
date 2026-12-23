/* Generative Media track — "Check yourself" quizzes and "Try it" tasks for the Foundations lessons (core.js, builder A). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'diffusion-basics': {
    quiz: [
      { q: 'What does an image diffusion model start from when it makes a new image?', o: ['A blank white canvas', 'Pure random noise', 'The closest image in its training set', 'A sketch drawn from the prompt'], a: 1,
        why: 'Sampling starts from noise made by a seed. Every step removes part of it.' },
      { q: 'In each step of the lesson’s loop, what does the model produce?', o: ['The final image, in one go', 'A new random seed', 'A guess of the clean image, which the sampler mixes with less noise', 'A list of words'], a: 2,
        why: 'The model guesses the clean image; the sampler keeps the guess plus a smaller share of noise (60%, 30%, 10%, 0%).' },
      { q: 'Why did the sun’s position settle in the first steps, while edges sharpened only at the end?', o: ['At high noise only coarse structure can be judged, so layout comes first and detail last', 'The prompt only mentions position', 'The blur function moves the sun', 'The last steps use a different model'], a: 0,
        why: 'Coarse-to-fine is typical of diffusion: big shapes are decided early, fine detail late.' },
      { q: 'A tool takes 0.05 s per model call. Roughly how long do 40 steps take, for one image?', o: ['0.05 s', '0.4 s', '2 s', '40 s'], a: 2,
        why: 'Each step is one full model call: 40 × 0.05 s = 2 s (more with guidance, which doubles calls).' }
    ],
    tryit: {
      task: 'Write <code>noise(seed, n)</code> with the lesson’s generator (<code>seed * 16807 % 2147483647</code>). Then show that the same seed gives the same list and that seeds 42 and 43 give different lists.',
      hint: 'Update <code>seed</code> inside the loop and append <code>seed / 2147483647</code>. Compare lists with <code>==</code>.',
      solution: [
        'def noise(seed, n=64):',
        '    out = []',
        '    for _ in range(n):',
        '        seed = seed * 16807 % 2147483647',
        '        out.append(seed / 2147483647)',
        '    return out',
        '',
        'a = noise(42, 5)',
        'b = noise(42, 5)',
        'c = noise(43, 5)',
        'print(a == b)   # True: same seed',
        'print(a == c)   # False: new seed',
        'print([round(v, 3) for v in a])'
      ].join('\n'),
      lang: 'python'
    }
  },

  'prompts-guidance': {
    quiz: [
      { q: 'You run the same model, prompt, settings and seed twice. What do you get?', o: ['Two different images', 'The same image', 'A blank image the second time', 'The same layout but new colours'], a: 1,
        why: 'The seed fixes the starting noise, and the rest of sampling is deterministic, so the image repeats.' },
      { q: 'With classifier-free guidance, the model is run with and without the prompt. What is the guided guess?', o: ['c × u', '(c + u) / 2', 'u + w·(c − u)', 'c − w·u'], a: 2,
        why: 'Start from the no-prompt guess u and move w times along the direction the prompt adds (c − u).' },
      { q: 'In the lesson, w = 9 gave 43 of 64 pixels clipped. What does that look like in a real image?', o: ['Burnt, over-saturated colours and artifacts', 'A softer, blurrier image', 'A different layout', 'A faster render'], a: 0,
        why: 'Pushing too hard drives pixel values past their range; they are clipped and detail is lost.' },
      { q: 'How does a negative prompt change guidance?', o: ['It is added to the main prompt', 'It replaces the empty prompt in u, so guidance pushes away from it', 'It changes the seed', 'It lowers the number of steps'], a: 1,
        why: 'u = model(x, negative prompt), so the direction c − u points away from the negative concept.' }
    ],
    tryit: {
      task: 'Write <code>cfg(c, u, w)</code> for lists of pixel values (0 to 1) that returns the guided values <b>clipped</b> to 0–1, and a count of how many were clipped. Try <code>c = [0.85, 0.15, 0.6]</code>, <code>u = [0.5, 0.5, 0.5]</code> with w = 1, 3 and 9.',
      hint: 'Guided value: <code>u + w * (c - u)</code>. Clip with <code>min(1, max(0, v))</code> and count values that changed.',
      solution: [
        'def cfg(c, u, w):',
        '    out, clipped = [], 0',
        '    for ci, ui in zip(c, u):',
        '        v = ui + w * (ci - ui)',
        '        k = min(1.0, max(0.0, v))',
        '        clipped += k != v',
        '        out.append(round(k, 2))',
        '    return out, clipped',
        '',
        'c = [0.85, 0.15, 0.6]',
        'u = [0.5, 0.5, 0.5]',
        'for w in (1, 3, 9):',
        '    print(w, cfg(c, u, w))',
        '# 9: all three clipped'
      ].join('\n'),
      lang: 'python'
    }
  },

  'inpainting': {
    quiz: [
      { q: 'In inpainting, what does the mask mark?', o: ['The pixels to keep', 'The pixels to regenerate', 'The brightest pixels', 'The pixels the text encoder reads'], a: 1,
        why: 'Masked pixels are regenerated; everything outside is the known original.' },
      { q: 'Why are pixels outside the mask replaced with the original noised to the current level, not the clean original?', o: ['To save memory', 'So the known and generated parts have the same noise level and blend at the edges', 'Because the clean original is not stored', 'To change the seed'], a: 1,
        why: 'Mixing a clean region with a noisy one would leave a hard seam. Matching the noise level lets the edges blend; at the last step the noise is 0, so the original is exact.' },
      { q: 'Image-to-image with strength 0.3 vs 1.0 — which is true?', o: ['0.3 keeps the layout and runs fewer steps; 1.0 ignores the input image', '0.3 ignores the input image', 'Both run the same number of steps', '1.0 keeps every pixel'], a: 0,
        why: 'Strength sets how much noise is added and how many steps run. At 1.0 the input is fully drowned in noise.' },
      { q: 'A shop wants the product pixels to stay exactly the same and only the background to change. What should they do?', o: ['Image-to-image at strength 1.0', 'Raise the guidance scale', 'Mask the background, inpaint it, then paste the original product back', 'Use a new seed'], a: 2,
        why: 'Inpainting with a mask keeps known pixels; a final paste-back guards against small changes from the model.' }
    ],
    tryit: {
      task: 'Write <code>blend(orig, gen, mask, level, eps)</code> for one inpainting step on lists: inside the mask keep <code>gen</code>, outside use <code>(1 - level) * orig + level * eps</code>. Check that with <code>level = 0</code> every pixel outside the mask equals <code>orig</code>.',
      hint: 'Loop with <code>zip</code> over the five lists and pick per pixel with <code>if m</code>.',
      solution: [
        'def blend(orig, gen, mask, level, eps):',
        '    out = []',
        '    for o, g, m, e in zip(orig, gen,',
        '                          mask, eps):',
        '        known = (1 - level) * o + level * e',
        '        out.append(g if m else known)',
        '    return out',
        '',
        'orig = [0.15, 0.85, 0.85, 0.15]',
        'gen = [0.9, 0.9, 0.2, 0.2]',
        'mask = [1, 0, 0, 1]',
        'eps = [0.3, 0.7, 0.1, 0.5]',
        'out = blend(orig, gen, mask, 0.0, eps)',
        'print(out)   # [0.9, 0.85, 0.85, 0.2]'
      ].join('\n'),
      lang: 'python'
    }
  }
});
