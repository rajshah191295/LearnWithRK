/* Multimodal AI track — cheat sheet + mini project (rendered by renderResource in player.js). */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'What “multimodal” means',
      rows: [
        ['Modality', 'A kind of data: text, image, audio, video, sometimes tables or sensor data'],
        ['Encoder', 'Turns one modality into vectors: tokenizer + embeddings for text, a vision encoder for images, an audio encoder for sound'],
        ['Projector / adapter', 'A small layer that maps encoder outputs to the language model’s token width'],
        ['One sequence', 'After encoding, the model sees one list of vectors; attention links words to patches or audio frames'],
        ['Input vs output', 'Models can read several modalities, produce several, or both']
      ]
    },
    {
      h: 'Images and audio as tokens',
      rows: [
        ['Patch', 'A small square of pixels (often 14 or 16 px) that becomes one vector'],
        ['Tokens per tile', '<code>(tile ÷ patch)²</code> patches, often pooled or resampled before the LLM'],
        ['Tiling vs downscaling', 'Tiles keep small text readable but cost more tokens; downscaling is cheap but loses detail'],
        ['Audio pipeline', 'samples (e.g. 16 kHz) → frames (25 ms every 10 ms) → mel spectrogram → encoder tokens'],
        ['Budget', 'Image and audio tokens share the context window and the bill with text tokens']
      ]
    },
    {
      h: 'Matching images and text',
      rows: [
        ['Shared space', 'An image encoder and a text encoder trained so matching pairs land close together'],
        ['Cosine', 'With unit vectors, the dot product is the cosine similarity: photo → caption or caption → photo'],
        ['Threshold', 'Nearest-neighbour search always returns something; a minimum score allows “no match”'],
        ['Hard negatives', 'Captions with the same words in a different order or count score almost the same']
      ]
    },
    {
      h: 'Asking and reading',
      rows: [
        ['VQA', 'Image + question in, short answer out; normalise answers (case, punctuation, number words) before scoring'],
        ['VQA accuracy', '<code>min(people who gave this answer ÷ 3, 1)</code>; report each question type separately'],
        ['OCR pipeline', 'Words and positions first, then reasoning — strong on text, blind to shapes'],
        ['OCR-free reading', 'A vision-language model reads the page image directly: charts, layout, checkboxes'],
        ['Chart → table', 'Extract a table first, answer from it, and check it against totals the document prints']
      ]
    },
    {
      h: 'Fusion and grounding',
      rows: [
        ['Late fusion', 'Separate models per modality, then combine scores — modular, copes with a missing input, blind to cross-modal clues'],
        ['Early fusion', 'Join features first so one model sees both — learns relations, needs paired data and both inputs'],
        ['Middle fusion', 'Separate encoders, then attention mixes image and text tokens — the common VLM design'],
        ['Grounding', 'Phrase → region: score proposed regions against the phrase, keep the best above a floor, else “not found”'],
        ['IoU', '<code>overlap ÷ (area a + area b − overlap)</code>; ≥ 0.5 is a common “hit” line'],
        ['Box formats', '(x1, y1, x2, y2) vs (x, y, w, h); pixels vs 0–1 vs 0–1000 — convert explicitly']
      ]
    },
    {
      h: 'Hallucinations',
      rows: [
        ['Object hallucination', 'The output names something that is not in the image'],
        ['Rate', 'named-but-missing ÷ named, over a test set; omissions are tracked separately'],
        ['Kinds', 'object · attribute · count · relation · text read from the image'],
        ['Cause', 'Language priors (plate → fork) beating weak visual evidence: dark, small, cluttered'],
        ['Mitigation', 'Ground each claim (detector or grounding check), rewrite with supported objects, allow “unclear”']
      ]
    },
    {
      h: 'Real-world pipelines',
      rows: [
        ['Receipts', 'Keep word positions; group rows by y; a row without an amount extends the name above'],
        ['Arithmetic checks', 'Items + tax per rate = printed total; passing sums can still hide swapped prices'],
        ['Photo search', 'Embed catalogue photos once (ANN index at scale), embed the query with the same encoder, rank by cosine'],
        ['Collapse', 'Keep one photo per product so duplicates do not waste result slots'],
        ['Routing', 'Send inputs a new model handles badly (e.g. dark photos) to the old model or a person']
      ]
    },
    {
      h: 'Evaluation',
      rows: [
        ['recall@k', 'Share of test queries whose right answer is in the top k'],
        ['Per-field accuracy', 'Score each extracted field (merchant, date, total, items) on labelled documents'],
        ['Slices', 'Split the test set by image condition: studio, phone, low light, text in image'],
        ['Release gate', 'Overall above a floor <b>and</b> no slice worse than the old version by more than a margin'],
        ['Small slices', 'With 10 items one example moves the score 10 points — grow slices that drive decisions']
      ]
    }
  ],
  project: {
    title: 'Build a tiny photo-and-caption search and measure recall@k',
    intro: 'Put the track together: a small search over “photos” and their captions, using fake embeddings so it runs anywhere with only the Python standard library. You will search by photo and by text, collapse duplicates, and measure recall@k on a labelled test set — then see how a hard slice behaves.',
    steps: [
      '<b>Make a catalogue.</b> List 8–12 items, each with a <code>pid</code> (product id), a short caption and a made-up 3–4 number image vector. Give at least two products two photos each.',
      '<b>Fake the text encoder.</b> Write <code>txt_enc(caption)</code> that maps words to the same space, e.g. one dimension per feature word (“oak”, “chair”, “sofa” …). Keep it simple and deterministic.',
      '<b>Normalise.</b> Turn every vector into unit length so the dot product is the cosine similarity.',
      '<b>Search by photo.</b> Rank catalogue photos by cosine to a query vector, then keep the best photo per product and return the top k product ids.',
      '<b>Search by text.</b> Do the same with <code>txt_enc(query)</code>, and add a minimum score so a query with no match returns an empty list.',
      '<b>Label a test set.</b> Write 6–10 queries (photo vectors with a little noise, and text queries) with the correct product for each. Mark one group as a hard slice, e.g. “night photos” with extra noise.',
      '<b>Measure.</b> Compute recall@1 and recall@3, with and without collapsing duplicates, overall and per slice.',
      '<b>Report.</b> Print a small table and write two sentences: where search fails, and what you would change first.'
    ],
    starter: [
      'import math, random',
      'random.seed(7)',
      '',
      'def unit(v):',
      '    n = math.sqrt(sum(x * x for x in v))',
      '    return [x / n for x in v]',
      '',
      'def cos(a, b):',
      '    return sum(x * y for x, y in',
      '               zip(unit(a), unit(b)))',
      '',
      '# pid, caption, fake image vector',
      'CAT = [',
      '    ("P1", "oak chair", [.9, .8, .3]),',
      '    ("P1", "oak chair side", [.8, .7, .5]),',
      '    ("P2", "black chair", [.9, .1, .4]),',
      '    ("P3", "oak stool", [.6, .8, .0]),',
      '    # TODO: more products',
      ']',
      '',
      'def search(q, k=3, floor=0.3):',
      '    s = sorted(((cos(q, v), p)',
      '                for p, _, v in CAT),',
      '               reverse=True)',
      '    out = []',
      '    for score, p in s:',
      '        if score < floor:',
      '            break',
      '        # TODO: keep one hit per product',
      '        out.append(p)',
      '    return out[:k]',
      '',
      'def noisy(v, sd=0.1):',
      '    return [x + random.gauss(0, sd)',
      '            for x in v]',
      '',
      '# (query vector, correct pid, slice)',
      'TESTS = [',
      '    (noisy([.9, .8, .3]), "P1", "day"),',
      '    (noisy([.9, .1, .4], .4), "P2",',
      '     "night"),',
      '    # TODO: 6-10 labelled queries',
      ']',
      '',
      'def recall_at(k, tests):',
      '    hit = [g in search(q, k)',
      '           for q, g, _ in tests]',
      '    return sum(hit) / len(hit)',
      '',
      'print("recall@1", recall_at(1, TESTS))',
      'print("recall@3", recall_at(3, TESTS))'
    ].join('\n'),
    lang: 'python',
    stretch: [
      '<b>Text + photo:</b> combine a photo vector with a text vector (“in black”) by adding their unit vectors, and see whether recall improves for those queries.',
      '<b>Hard negatives:</b> add captions with the same words in a different order (“chair beside an oak table” vs “oak chair”) and see what your text encoder does.',
      '<b>Slice report:</b> print recall@3 per slice and add a simple release gate: overall ≥ 0.75 and no slice below 0.5.',
      '<b>Scale:</b> generate 10,000 random catalogue vectors and time the search; then think about where an ANN index would help.'
    ]
  }
};
