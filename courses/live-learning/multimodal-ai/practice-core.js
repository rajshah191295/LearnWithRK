/* Multimodal AI track — "Check yourself" quizzes and "Try it" tasks for the Foundations lessons (core.js, builder A). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'mm-what': {
    quiz: [
      { q: 'What is a <b>modality</b>?', o: ['A model size', 'A kind of data, such as text, image or audio', 'A training method', 'A prompt template'], a: 1,
        why: 'Modalities are kinds of data. A multimodal model handles more than one of them.' },
      { q: 'Why does every encoder output vectors of the <b>same width</b>?', o: ['To save disk space', 'So all tokens can sit in one sequence that one model reads', 'Because images are square', 'It is only a convention with no effect'], a: 1,
        why: 'Text, image and audio tokens are joined into one sequence. The LLM can only read vectors of its own width, so a projector maps everything to it.' },
      { q: 'In the lesson, which part of the 313-token sequence was largest?', o: ['The text (7)', 'The photo (256)', 'The voice note (50)', 'They were equal'], a: 1,
        why: 'One 224-px photo became 16 × 16 = 256 tokens — 82% of the sequence.' },
      { q: 'A model reads photos and writes text answers. It is multimodal in…', o: ['its output only', 'its input only', 'both input and output', 'neither'], a: 1,
        why: 'It takes several kinds of input but produces only text. Models that also generate images or speech are multimodal in their output too.' }
    ],
    tryit: {
      task: 'Write <code>count(text, photos, sec)</code> that counts tokens for a request with text (1 token per word), a list of photo sizes in px (14-px patches) and seconds of audio (12.5 per second). Print each modality’s share and return the total. Test with the charger message, <b>two</b> 224-px photos and 4 s of audio.',
      hint: 'Reuse the three counting rules from the lesson. Keep the counts in a dict, then loop over it to print <code>100 * v / total</code>.',
      solution: [
        'def text_tokens(s):',
        '    return len(s.split())',
        'def image_tokens(px, patch=14):',
        '    return (px // patch) ** 2',
        'def audio_tokens(sec, per_sec=12.5):',
        '    return int(sec * per_sec)',
        'def count(text, photos, sec):',
        '    n = {"text": text_tokens(text),',
        '         "image": sum(image_tokens(p)',
        '                      for p in photos),',
        '         "audio": audio_tokens(sec)}',
        '    total = sum(n.values())',
        '    for k, v in n.items():',
        '        print(k, v, f"{100*v/total:.1f}%")',
        '    return total',
        'msg = "Is this charger safe? It gets hot."',
        'print(count(msg, [224, 224], 4.0))',
        '# text 7 1.2%',
        '# image 512 90.0%',
        '# audio 50 8.8%',
        '# 569'
      ].join('\n'),
      lang: 'python'
    }
  },

  'image-patches': {
    quiz: [
      { q: 'A 336 × 336 tile is cut into 14-px patches. How many patches?', o: ['24', '144', '576', '1,008'], a: 2,
        why: '336 ÷ 14 = 24 per side, and 24 × 24 = 576. Pooling 2 × 2 then gives 144 tokens.' },
      { q: 'Why could the model not read the total after squashing?', o: ['The model has no OCR', 'The 12-px text shrank to about 4 px, too small to read', 'The image had too many tokens', 'The thumbnail was missing'], a: 1,
        why: 'Fitting 1,008 px into 336 px scales everything by 1/3, so 12-px text becomes 4 px.' },
      { q: 'A 1,008 × 672 image is tiled at 336 px with one thumbnail. How many tiles?', o: ['3', '6', '7', '9'], a: 2,
        why: '3 columns × 2 rows = 6 tiles, plus 1 thumbnail = 7 tiles, so 7 × 144 = 1,008 tokens.' },
      { q: 'The question is “Is there a dog in this photo?”. Which setting fits best?', o: ['Maximum tiles, always', 'Low detail: one small tile is enough', 'Crop to the dog first', 'Convert the photo to text with OCR'], a: 1,
        why: 'Spotting a large object needs little resolution. Save high detail (more tokens) for small text and fine parts.' }
    ],
    tryit: {
      task: 'Write <code>tokens_for(w, h, detail)</code> (“low” = one tile, “high” = tiles + 1 thumbnail) and <code>pick_detail(question)</code>, which returns “high” when the question needs to read text or numbers. Print both for a 1,344 × 1,008 photo and the questions “Is there a dog?” and “Read the total”.',
      hint: 'Tokens per tile = (336 ÷ 14)² ÷ 4 = 144. For “high”, use ceil division for columns and rows. For the question, check for words like read, total, text, number, price.',
      solution: [
        'TILE, PATCH, POOL = 336, 14, 2',
        'PER_TILE = (TILE // PATCH) ** 2 // POOL**2',
        'def tokens_for(w, h, detail):',
        '    if detail == "low":',
        '        return PER_TILE',
        '    cols = -(-w // TILE)',
        '    rows = -(-h // TILE)',
        '    return (cols * rows + 1) * PER_TILE',
        'NEEDS = {"read", "total", "text",',
        '         "number", "price"}',
        'def pick_detail(question):',
        '    words = set(question.lower().split())',
        '    if words & NEEDS:',
        '        return "high"',
        '    return "low"',
        'for q in ["Is there a dog?",',
        '          "Read the total"]:',
        '    d = pick_detail(q)',
        '    print(q, d, tokens_for(1344, 1008, d))',
        '# Is there a dog? low 144',
        '# Read the total high 1872'
      ].join('\n'),
      lang: 'python'
    }
  },

  'clip-alignment': {
    quiz: [
      { q: '<code>S = img @ txt.T</code>. What does the best value in each <b>row</b> give you?', o: ['The best photo for each caption', 'The best caption for each photo', 'The average similarity', 'The training loss'], a: 1,
        why: 'Rows are photos and columns are captions. A row’s maximum is that photo’s best caption; a column’s maximum is a caption’s best photo.' },
      { q: 'Why add a minimum score to search?', o: ['To make search faster', 'Nearest-neighbour search always returns something, even when nothing matches', 'To normalise the vectors', 'To train the encoders'], a: 1,
        why: '“A bowl of ramen” still had a nearest photo (0.06). A threshold turns that into an honest “no match”.' },
      { q: '“A red dog on a sofa” scored 0.991 against the photo of a dog on a red sofa. Why?', o: ['The photo is mislabelled', 'One vector per caption mostly records which concepts appear, not how they are arranged', 'The threshold is too low', 'Cosine similarity is broken for short texts'], a: 1,
        why: 'Shared spaces act like a bag of concepts. Word order, counts and negation barely move the vector.' },
      { q: 'What fixes fine-grained mistakes like that?', o: ['A bigger threshold', 'Re-rank the short list with a model that reads photo and text together', 'Use shorter captions', 'Remove colour words'], a: 1,
        why: 'Fast shared-space search finds candidates; a slower model that sees both inputs at once checks the details.' }
    ],
    tryit: {
      task: 'Using the lesson’s vectors, write <code>search(q, k, min_score)</code> that returns photo ids above the threshold. Compute <b>recall@1</b> for text → photo (caption <i>i</i> should find photo <i>i</i>), and show that the ramen query returns an empty list.',
      hint: 'Normalise rows with <code>m / np.linalg.norm(m, axis=1)[:, None]</code>. A hit is correct when <code>search(txt[i], k=1) == [i]</code>.',
      solution: [
        'import numpy as np',
        'def embed(rows):',
        '    m = np.array(rows, float)',
        '    n = np.linalg.norm(m, axis=1)',
        '    return m / n[:, None]',
        'img = embed([[.8, 0, .4, .45, 0, 0],',
        '             [0, .85, .1, .5, 0, 0],',
        '             [0, 0, .6, 0, .8, 0]])',
        'txt = embed([[.75, 0, .45, .5, 0, 0],',
        '             [0, .8, 0, .55, 0, 0],',
        '             [0, 0, .55, 0, .85, 0]])',
        'def search(q, k=2, min_score=0.5):',
        '    s = img @ q',
        '    best = s.argsort()[::-1][:k]',
        '    return [int(i) for i in best',
        '            if s[i] >= min_score]',
        'hits = [search(t, k=1) for t in txt]',
        'ok = [h == [i] for i, h in enumerate(hits)]',
        'print(hits, sum(ok) / len(ok))',
        '# [[0], [1], [2]] 1.0',
        'ramen = embed([[0, 0, .1, 0, 0, 1]])[0]',
        'print(search(ramen))   # [] = no match'
      ].join('\n'),
      lang: 'python'
    }
  }
});
