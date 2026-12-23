/* Generative Media track — cheat sheet (all 12 lessons) + mini project. Written by builder B. */
(function () {
  'use strict';
  window.LL_TRACK = {
    cheatsheet: [
      { h: 'Diffusion basics', rows: [
        ['Forward process', 'Training adds noise to real images step by step until only noise is left'],
        ['Reverse process', 'Generation starts from pure noise; each step the model predicts the noise (or the clean image) and removes a little'],
        ['Steps', 'More denoising steps → usually finer detail but more time; distilled models need only a few'],
        ['Scheduler', 'Decides how much noise remains after each step (the noise schedule)']
      ] },
      { h: 'Prompts, guidance & seeds', rows: [
        ['Seed', 'Fixes the starting noise, so it fixes the layout; same seed + same settings → same image'],
        ['Guidance scale (CFG)', '<code>uncond + s · (cond − uncond)</code>: higher s follows the prompt harder, too high looks over-cooked'],
        ['Negative prompt', 'Text the sampler is pushed away from, used in place of the unconditional branch'],
        ['Reproducibility', 'Log model version, prompt, seed, steps, scale and size with every image']
      ] },
      { h: 'Editing & control', rows: [
        ['Inpainting', 'Regenerate only the masked pixels; the rest stays as it was'],
        ['Image-to-image', 'Start from your picture plus noise; <b>strength</b> sets how much may change'],
        ['Control signals', 'The prompt says <i>what</i>; pose, depth or edge maps fix <i>where</i>, and a reference image fixes the look'],
        ['Locked product', 'For shops: mask the product, generate only the scene, check for drift']
      ] },
      { h: 'Video & audio', rows: [
        ['Video generation', 'A clip is a stack of frames; frame by frame flickers, generating them together keeps motion smooth'],
        ['Temporal consistency', 'Objects and faces must not flicker or change between frames'],
        ['Audio generation', 'A neural codec turns thousands of samples per second into tokens; the model generates tokens, then the codec decodes them to a waveform'],
        ['Cost', 'Frames × resolution × steps: video multiplies the cost of a single image']
      ] },
      { h: 'Latent space & VAEs', rows: [
        ['Latent', '512×512×3 = 786,432 pixel values → 64×64×4 = 16,384 latent numbers (48× fewer)'],
        ['VAE encoder', 'Outputs a mean μ and spread σ; <code>z = μ + σ · ε</code> (reparameterisation)'],
        ['KL term', '<code>½ Σ (μ² + σ² − 1 − log σ²)</code> keeps codes near N(0, 1), so sampling and blending work'],
        ['Interpolation', '<code>(1 − t) · za + t · zb</code> walks between two codes; decode each to blend images']
      ] },
      { h: 'Provenance, rights & consent', rows: [
        ['Invisible watermark', 'A keyed pattern in the pixels; a detector scores it against a threshold. Heavy edits weaken it'],
        ['Content credentials', 'A signed manifest (C2PA-style) with claims and a fingerprint of the content; stripped metadata → unknown, not fake'],
        ['Consent record', 'Who, which uses, until when, revoked? No record → no likeness'],
        ['Not legal advice', 'Laws on AI labelling, likeness and copyright differ by country and change (as of 2026). General education only']
      ] },
      { h: 'Running it in production', rows: [
        ['Review gating', 'Precheck the prompt, score risk, route: auto (low) · human review (middle) · block (high)'],
        ['Spot checks', 'Sample auto-approved assets to learn what the checks miss; retune thresholds'],
        ['Stamp before publish', 'Credentials + watermark + visible “AI-generated” label on every published file'],
        ['Cost per accepted', '<code>(GPU $ + review $) ÷ acceptance</code>; cascades (cheap drafts → one final) often win']
      ] }
    ],
    project: {
      title: 'A review-gated generation pipeline with provenance labels',
      intro: 'Design and simulate the pipeline a fictional shop, Kumo Goods, would use to publish AI-generated campaign images. Everything is simulated: a stand-in <code>generate()</code> returns fake images with risk scores, so no model or API is needed. General education about good practice; not legal advice.',
      steps: [
        'Write 12 fake requests. Give some a <code>person</code> field, and build a small consent registry (uses, valid-until date, revoked flag).',
        'Add a <b>precheck</b>: block requests that show a real person without valid consent for that use. Count the GPU calls you saved.',
        'Write a stand-in <code>generate(req, seed)</code> that returns a fake image as a dict with a <code>risk</code> score from a seeded random generator.',
        'Route each image with two thresholds (auto / review / block). Simulate a reviewer who rejects anything with risk above 0.5.',
        'Spot-check 1 in 5 auto-approved images and record the result.',
        'Stamp every published image: a manifest (generator, request id, reviewer or “auto”, date), a toy fingerprint and a visible <b>AI-generated</b> label. Write a <code>verify()</code> that detects edited pixels.',
        'Print a report: published, blocked, reviewed, review minutes and cost per accepted image.'
      ],
      starter: [
        'import random, json',
        'from datetime import date',
        '',
        'LOW, HIGH = 0.2, 0.6',
        'TODAY = date(2026, 12, 1)',
        'CONSENT = {"mika": ({"catalog"},',
        '                    date(2027, 3, 31))}',
        '',
        'def generate(req, seed):   # stand-in',
        '    rng = random.Random(seed)',
        '    px = [rng.randint(0, 255)',
        '          for _ in range(16)]',
        '    return {"px": px,',
        '            "risk": rng.random() * 0.8}',
        '',
        'def precheck(req):',
        '    p = req.get("person")',
        '    if p is None:',
        '        return True',
        '    # TODO: check CONSENT for p and use',
        '    return False',
        '',
        'def route(risk):',
        '    # TODO: "auto", "review" or "block"',
        '    pass',
        '',
        'def stamp(img, req, who):',
        '    fp = sum((i + 1) * v for i, v',
        '             in enumerate(img["px"]))',
        '    m = {"req": req["id"], "by": who,',
        '         "date": str(TODAY), "fp": fp}',
        '    return dict(img, manifest=m,',
        '                label="AI-generated")'
      ].join('\n'),
      stretch: [
        'Add a toy watermark (±3 keyed pattern) and a detector; test it after adding noise and after painting over half the pixels.',
        'Try three pairs of thresholds and plot review minutes against problems missed in spot checks.',
        'Add a draft-then-final cascade and compare cost per accepted image with single renders.'
      ],
      lang: 'python'
    }
  };
})();
