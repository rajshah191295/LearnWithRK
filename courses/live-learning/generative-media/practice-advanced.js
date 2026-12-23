/* Generative Media track — practice for the advanced lessons (builder B). */
(function () {
  'use strict';
  window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
    'latent-space': {
      quiz: [
        { q: 'A 512×512 RGB image becomes a 64×64×4 latent. How many times fewer numbers is that?', o: ['8×', '16×', '48×', '64×'], a: 2,
          why: '512 × 512 × 3 = 786,432 and 64 × 64 × 4 = 16,384. 786,432 ÷ 16,384 = 48.' },
        { q: 'What does a VAE encoder output for one image?', o: ['A mean and a spread (log-variance) for each latent number', 'A single fixed point', 'The finished pixels', 'A text caption'], a: 0,
          why: 'It describes a small cloud in latent space. A code z is sampled from it with z = μ + σ·ε.' },
        { q: 'Why is the KL term in the VAE loss useful for generation?', o: ['It makes images sharper', 'It speeds up the decoder', 'It removes the need for a decoder', 'It keeps codes packed near N(0, 1), so random or blended codes still decode to sensible images'], a: 3,
          why: 'Without it, codes spread out with gaps between them. A random code then lands where the decoder never learned anything.' },
        { q: 'With μ = 0.8, logvar = −2 and ε = 0.5, what is z?', o: ['0.80', 'about 0.98', '1.30', 'about 0.43'], a: 1,
          why: 'σ = exp(½ × −2) = e^−1 ≈ 0.37. z = 0.8 + 0.37 × 0.5 ≈ 0.98.' }
      ],
      tryit: {
        task: 'Write <code>kl(mu, logvar)</code> and <code>lerp(za, zb, t)</code> with numpy. Check that <code>kl([0.8, -0.4], [-2, -2])</code> is about <code>1.54</code> and that <code>kl([0, 0], [0, 0])</code> is <code>0</code>. Then print 5 codes from <code>[0.98, -0.77]</code> to <code>[-0.6, 0.9]</code>.',
        hint: 'KL = 0.5 × Σ(μ² + exp(logvar) − 1 − logvar). For the walk, use <code>np.linspace(0, 1, 5)</code> for t.',
        solution: [
          'import numpy as np',
          '',
          'def kl(mu, logvar):',
          '    mu = np.asarray(mu, float)',
          '    lv = np.asarray(logvar, float)',
          '    return 0.5 * np.sum(',
          '        mu**2 + np.exp(lv) - 1 - lv)',
          '',
          'def lerp(za, zb, t):',
          '    za, zb = np.array(za), np.array(zb)',
          '    return (1 - t) * za + t * zb',
          '',
          'print(round(kl([.8, -.4], [-2, -2]), 2))',
          'print(kl([0, 0], [0, 0]))   # 0.0',
          'for t in np.linspace(0, 1, 5):',
          '    z = lerp([.98, -.77], [-.6, .9], t)',
          '    print(t, z.round(2))'
        ].join('\n'),
        lang: 'python'
      }
    },
    'provenance': {
      quiz: [
        { q: 'A site finds no content credentials on an uploaded image. What can it conclude?', o: ['The image is AI-generated', 'The image is a real photo', 'Nothing certain: metadata may have been stripped, so the origin is unknown', 'The watermark has been removed too'], a: 2,
          why: 'Screenshots and re-uploads often drop metadata. Missing credentials only mean unknown.' },
        { q: 'Why is the manifest signed, not just stored with a hash?', o: ['The signature proves a known key holder made the claims and that they were not changed', 'Signing makes the file smaller', 'A hash cannot be computed for images', 'Signing hides the image from search engines'], a: 0,
          why: 'Anyone could write a fresh hash next to edited pixels. Only the key holder can produce a valid signature.' },
        { q: 'In the lesson, half the image was painted over and the watermark score fell to 0.81 (threshold 1.5). What does this show?', o: ['The detector is broken', 'Watermarks always survive edits', 'The key was wrong', 'Heavy edits can weaken an invisible watermark until it is no longer found'], a: 3,
          why: 'The mark is spread over the pixels; replacing many of them removes much of the signal.' },
        { q: 'One pixel changes after signing. What does verification report?', o: ['valid', 'pixels changed — the fingerprint no longer matches', 'no credentials', 'watermark found'], a: 1,
          why: 'Any change to the pixels changes the fingerprint, so it no longer matches the signed one.' }
      ],
      tryit: {
        task: 'Build a toy watermark. Write <code>embed(px, key, d)</code> and <code>score(px, key)</code>. Use the 16 lesson pixels and key; check that the plain image scores <code>0.0</code> and the marked one <code>3.0</code>. Then add random noise in [−2, 2] and see if it still passes 1.5.',
        hint: 'Score = mean(key × (px − px.mean())). Use <code>np.random.default_rng(1).integers(-2, 3, 16)</code> for noise.',
        solution: [
          'import numpy as np',
          '',
          'px = np.array([42, 48, 51, 46, 39, 44,',
          '    55, 58, 36, 41, 49, 53, 33, 38, 45, 50])',
          'key = np.array([-1, 1, -1, -1, 1, 1, 1, -1,',
          '    -1, 1, 1, -1, -1, 1, -1, 1])',
          '',
          'def embed(px, key, d=3):',
          '    return px + d * key',
          '',
          'def score(px, key):',
          '    return np.mean(key * (px - px.mean()))',
          '',
          'y = embed(px, key)',
          'print(score(px, key), score(y, key))',
          'rng = np.random.default_rng(1)',
          'noisy = y + rng.integers(-2, 3, 16)',
          'print(score(noisy, key) >= 1.5)'
        ].join('\n'),
        lang: 'python'
      }
    },
    'rights-consent': {
      quiz: [
        { q: 'Mika agreed to catalogue photos. The team now wants Mika’s face in a TV advert. What should the pipeline do?', o: ['Allow it: consent was given', 'Block it and ask for new consent — the advert is outside the agreed scope', 'Allow it if the advert is short', 'Blur the face slightly and allow it'], a: 1,
          why: 'Consent covers the uses that were agreed. A new use needs a new agreement.' },
        { q: 'Someone uploads a photo of a person with no consent record. What is the safe default?', o: ['Generate, because the photo is public', 'Generate, but add a label', 'Block: no record means no permission', 'Ask the model to make the face “a bit different”'], a: 2,
          why: 'Without a record you cannot know who the person is or what they agreed to.' },
        { q: 'Jordan withdrew consent last month. What happens to a new request with Jordan’s likeness?', o: ['It is allowed until the original end date', 'It is allowed for social posts only', 'It needs a manager’s approval', 'It is blocked; withdrawal stops new work at once'], a: 3,
          why: 'A revoked record blocks every new request, whatever the original end date was.' },
        { q: 'Which statement fits this lesson?', o: ['It describes good practice and company policy; laws differ by country, so it is not legal advice', 'It lists the exact law in every country', 'It says style requests are always illegal', 'It says consent is only needed for voices'], a: 0,
          why: 'Rules on likeness, copyright and AI training vary and change. The lesson teaches respectful practice, not law.' }
      ],
      tryit: {
        task: 'Write <code>check(person, use, today)</code> using a dict of consent records <code>{name: (uses, until, revoked)}</code>. Return <code>"allow"</code> or a block reason. Test Mika/catalog, Mika/broadcast, Jordan (revoked), Sam (expired) and an unknown person.',
        hint: 'Check in order: no record → revoked → expired → out of scope → allow. Compare <code>datetime.date</code> objects directly.',
        solution: [
          'from datetime import date',
          '',
          'REC = {',
          '  "mika": ({"catalog"},',
          '           date(2027, 3, 31), False),',
          '  "jordan": ({"social"},',
          '             date(2027, 6, 30), True),',
          '  "sam": ({"social"},',
          '          date(2026, 10, 31), False),',
          '}',
          '',
          'def check(person, use, today):',
          '    if person not in REC:',
          '        return "block: no record"',
          '    uses, until, revoked = REC[person]',
          '    if revoked:',
          '        return "block: revoked"',
          '    if today > until:',
          '        return "block: expired"',
          '    if use not in uses:',
          '        return "block: out of scope"',
          '    return "allow"',
          '',
          'd = date(2026, 12, 1)',
          'for p, u in [("mika", "catalog"),',
          '             ("mika", "broadcast"),',
          '             ("jordan", "social"),',
          '             ("sam", "social"),',
          '             ("kim", "catalog")]:',
          '    print(p, u, check(p, u, d))'
        ].join('\n'),
        lang: 'python'
      }
    }
  });
})();
