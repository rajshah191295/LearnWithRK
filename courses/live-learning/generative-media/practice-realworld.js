/* Generative Media track — practice for the real-world case lessons (builder B). */
(function () {
  'use strict';
  window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
    'gm-product-images': {
      quiz: [
        { q: 'Why does Kumo Goods mask the product and inpaint only the background?', o: ['It is faster to render', 'So the product shown is exactly the product the shopper receives', 'Masks improve the brand score', 'Inpainting is cheaper than text-to-image'], a: 1,
          why: 'Changing the product’s colour, shape or logo would mislead shoppers. Locking its pixels keeps the listing honest.' },
        { q: '24 candidates cost $0.04 each and 5 images are accepted. What is the cost per accepted image?', o: ['$0.04', '$0.16', '$0.96', 'about $0.19'], a: 3,
          why: '24 × $0.04 = $0.96, and $0.96 ÷ 5 ≈ $0.19.' },
        { q: 'A candidate scores 0.88 for brand fit but changed 1.8% of the product pixels. What happens?', o: ['It fails: product drift is checked first and is over the limit', 'It wins, because it has the highest score', 'It goes to the retoucher automatically', 'The drift is ignored for high scores'], a: 0,
          why: 'A beautiful image of the wrong product is still wrong. Drift fails the candidate whatever its score.' },
        { q: 'No candidate for the sneaker passes. What is the sensible next step?', o: ['Publish the best-scoring one anyway', 'Lower every threshold until one passes', 'Send it to a human retoucher and log why the candidates failed', 'Remove the sneaker from the shop'], a: 2,
          why: 'A fallback to people keeps quality, and the failure reasons help improve the brief or checks.' }
      ],
      tryit: {
        task: 'Write <code>pick(cands)</code>: each candidate is <code>(drift_pct, score, artifact)</code>. Reject drift above 0.5, score below 0.60 or any artifact; return the index of the best remaining score, or <code>None</code>. Test it on the mug <code>[(0, .72, 0), (0, .81, 0), (1.8, .88, 0), (0, .55, 0)]</code> (expect 1).',
        hint: 'Build a list of <code>(score, index)</code> for passing candidates and use <code>max</code>; return <code>None</code> if the list is empty.',
        solution: [
          'def passes(c):',
          '    drift, score, artifact = c',
          '    return (drift <= 0.5 and',
          '            score >= 0.60 and not artifact)',
          '',
          'def pick(cands):',
          '    ok = [(c[1], i) for i, c',
          '          in enumerate(cands) if passes(c)]',
          '    return max(ok)[1] if ok else None',
          '',
          'mug = [(0, .72, 0), (0, .81, 0),',
          '       (1.8, .88, 0), (0, .55, 0)]',
          'shoe = [(3.1, .85, 0), (0, .52, 0),',
          '        (0, .71, 1), (1.2, .66, 0)]',
          'print(pick(mug))    # 1',
          'print(pick(shoe))   # None -> retouch'
        ].join('\n'),
        lang: 'python'
      }
    },
    'gm-review-pipeline': {
      quiz: [
        { q: 'With LOW = 0.2 and HIGH = 0.6, which lane does an asset with risk 0.48 go to?', o: ['auto-approve', 'human review', 'block', 'spot-check only'], a: 1,
          why: '0.48 is at least 0.2 and below 0.6, so a person reviews it.' },
        { q: 'Why run a prompt precheck before generating?', o: ['It improves image quality', 'It makes the watermark stronger', 'Reviewers prefer it', 'It refuses clear problems, such as a real person with no consent, before spending GPU time or creating the content'], a: 3,
          why: 'Refusing early is cheaper and means a problem image never exists.' },
        { q: 'What are spot checks of auto-approved assets for?', o: ['Measuring what the automatic checks miss, so thresholds can be tuned', 'Slowing down the pipeline on purpose', 'Replacing the risk score', 'Adding a second watermark'], a: 0,
          why: 'Without sampling the auto lane you never learn about its misses.' },
        { q: 'Three of nine generated assets need review at 4 minutes each. How much review time is saved compared with reviewing all nine?', o: ['12 minutes', '36 minutes', '24 minutes', 'none'], a: 2,
          why: '9 × 4 = 36 minutes for everything; 3 × 4 = 12 minutes with routing; 36 − 12 = 24 minutes saved.' }
      ],
      tryit: {
        task: 'Write <code>route(risk, low=0.2, high=0.6)</code> and run it on the lesson’s nine risk scores. Count how many go to each lane and compute review minutes at 4 minutes per review. Expect auto 5, review 3, block 1, 12 minutes.',
        hint: 'Use <code>collections.Counter</code> on the list of lanes.',
        solution: [
          'from collections import Counter',
          '',
          'def route(risk, low=0.2, high=0.6):',
          '    if risk < low:',
          '        return "auto"',
          '    if risk >= high:',
          '        return "block"',
          '    return "review"',
          '',
          'risks = [0.05, 0.12, 0.35, 0.08, 0.72,',
          '         0.48, 0.15, 0.55, 0.03]',
          'lanes = Counter(route(r) for r in risks)',
          'print(lanes)',
          'print(lanes["review"] * 4, "minutes")'
        ].join('\n'),
        lang: 'python'
      }
    },
    'gm-cost-quality': {
      quiz: [
        { q: 'Which formula did the lesson use to compare options?', o: ['GPU $ per image', '(GPU $ + review $) ÷ acceptance rate', 'GPU seconds × steps', 'review $ × acceptance rate'], a: 1,
          why: 'Rejected images still cost GPU and review time, so divide by the share you can actually use.' },
        { q: 'Why did the “fast” setting end up the most expensive?', o: ['Its GPU price is higher', 'It needs a larger GPU', 'Only 50% of its images pass review, so each accepted image carries two reviews', 'It cannot be batched'], a: 2,
          why: '($0.0007 + $0.20) ÷ 0.50 ≈ $0.40, against about $0.29 for max quality.' },
        { q: 'What makes the cascade cheaper per accepted image?', o: ['Drafts are free', 'It skips review', 'It uses fewer GPU seconds than every other option', 'An automatic pick among cheap drafts raises acceptance, so less review is wasted'], a: 3,
          why: 'It actually uses the most GPU seconds (7 s), but 85% acceptance means far fewer wasted reviews.' },
        { q: 'Max quality takes 6 s; the target is 5 s. What is the right reading?', o: ['It misses the wait target even though it is cheap per accepted image', 'It meets the target', 'Wait time does not matter for images', 'It should be run twice'], a: 0,
          why: 'Cost is not the only constraint; a product decision weighs cost, wait and quality together.' }
      ],
      tryit: {
        task: 'Write <code>per_accepted(gpu_s, acc)</code> with a GPU price of $2.40 per hour and $0.20 review per image. Print the cost per accepted image for max (6 s, 0.70), standard (3 s, 0.66), fast (1 s, 0.50) and cascade (7 s, 0.85), and the monthly cost of 10,000 accepted images for the best option.',
        hint: 'GPU $ per second = 2.40 / 3600. Sort the options by cost with <code>min(..., key=...)</code>.',
        solution: [
          'GPU_S = 2.40 / 3600',
          'REVIEW = 0.20',
          '',
          'def per_accepted(sec, acc):',
          '    return (sec * GPU_S + REVIEW) / acc',
          '',
          'opts = {"max": (6, .70), "std": (3, .66),',
          '        "fast": (1, .50),',
          '        "cascade": (7, .85)}',
          'for k, (s, a) in opts.items():',
          '    print(k, round(per_accepted(s, a), 3))',
          'best = min(opts,',
          '    key=lambda k: per_accepted(*opts[k]))',
          'cost = 10000 * per_accepted(*opts[best])',
          'print(best, round(cost))   # cascade 2408'
        ].join('\n'),
        lang: 'python'
      }
    }
  });
})();
