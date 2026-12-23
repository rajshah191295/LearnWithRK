/* Computer Vision track — "Check yourself" quizzes and "Try it" tasks for the real-world lessons
 * (realworld.js: cv-defect-inspection, cv-shelf-counting, cv-privacy-blur, cv-edge-deploy). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'cv-defect-inspection': {
    quiz: [
      {
        q: 'At t = 0.5 the line misses 6 scratches and raises 30 false alarms. A miss costs $500 and a false alarm $5. What is the cost per 1,000 parts?',
        o: ['$180', '$3,150', '$3,000', '$15,030'],
        a: 1,
        why: '6 × $500 + 30 × $5 = $3,000 + $150 = $3,150. The misses dominate, which is why a lower threshold pays off even though it flags more good parts.'
      },
      {
        q: 'Why is t = 0.2 not chosen, even though it has the lowest cost ($1,450)?',
        o: [
          'It misses more scratches than t = 0.5',
          'It flags 209 parts per 1,000, more than the inspectors’ capacity of 150',
          'Thresholds must always be at least 0.3',
          'Its accuracy is lower than at t = 0.5'
        ],
        a: 1,
        why: 'Flagged = caught + false alarms = 19 + 190 = 209. The two inspectors can only re-check 150 per 1,000, so the cheapest setting that fits the capacity is t = 0.3 (128 flagged, $1,550).'
      },
      {
        q: 'Only 2% of parts are scratched. Why is plain accuracy a poor way to judge this model?',
        o: [
          'Accuracy cannot be computed for images',
          'A model that calls every part “good” is already 98% accurate while catching no scratches at all',
          'Accuracy is always lower than recall',
          'Accuracy only works with three or more classes'
        ],
        a: 1,
        why: 'With rare positives, accuracy is dominated by the easy majority. Count misses and false alarms (or recall and precision) and attach their real costs.'
      },
      {
        q: 'What changed between the old setup ($3,150) and the new one ($1,550)?',
        o: [
          'The model was retrained on more data',
          'A bigger camera was installed',
          'Only the decision threshold, from 0.5 to 0.3',
          'The cost of a missed scratch went down'
        ],
        a: 2,
        why: 'Same model, same scores. Moving the threshold to match the cost of each mistake and the team’s capacity saved $1,600 per 1,000 parts.'
      }
    ],
    tryit: {
      task: 'The cost of a missed scratch rises to <b>$900</b> after a large customer complains. Using the same bins (<code>GOOD = [610, 180, 80, 50, 30, 18, 8, 3, 1, 0]</code>, <code>DEFECT = [0, 1, 1, 2, 2, 2, 3, 3, 3, 3]</code>, false alarm $5, capacity 150), sweep every threshold 0.1 … 0.9 and print the cheapest one that fits the capacity. Does the decision change?',
      hint: 'Reuse <code>at(t)</code> from the lesson with <code>MISS = 900</code>. Filter rows where <code>flagged &lt;= 150</code>, then take the minimum cost. Compare t = 0.3 and t = 0.4.',
      solution: [
        'GOOD = [610, 180, 80, 50, 30, 18, 8, 3, 1, 0]',
        'DEFECT = [0, 1, 1, 2, 2, 2, 3, 3, 3, 3]',
        'MISS, ALARM, CAPACITY = 900, 5, 150',
        '',
        'def at(k):   # k = first flagged bin, t = k / 10',
        '    caught, missed = sum(DEFECT[k:]), sum(DEFECT[:k])',
        '    alarms = sum(GOOD[k:])',
        '    return missed, alarms, caught + alarms, missed * MISS + alarms * ALARM',
        '',
        'rows = [(k / 10, *at(k)) for k in range(1, 10)]',
        'fits = [r for r in rows if r[3] <= CAPACITY]',
        'pick = min(fits, key=lambda r: r[4])',
        'print(pick)   # (0.3, 2, 110, 128, 2350): still 0.3',
        '# t = 0.4 costs 4 * 900 + 60 * 5 = 3,900, so 0.3 still wins'
      ].join('\n'),
      lang: 'python'
    }
  },

  'cv-shelf-counting': {
    quiz: [
      {
        q: 'Two neighbouring cans have boxes with IoU 0.20. NMS runs with an IoU threshold of 0.15. What happens?',
        o: [
          'Both boxes are kept, because 0.20 is a small overlap',
          'The lower-scoring box is deleted, because 0.20 is above 0.15, so a real can disappears',
          'Both boxes are deleted',
          'The two boxes are merged into one bigger box'
        ],
        a: 1,
        why: 'NMS deletes any box whose IoU with an already kept, higher-scoring box is <b>above</b> the threshold. With packed cans 0.20 &gt; 0.15, so real neighbours get removed and the count drops to 4.'
      },
      {
        q: 'Neighbours overlap with IoU 0.20 and duplicates of the same can with IoU 0.75. Which NMS threshold fits these scenes?',
        o: ['0.10', '0.15', 'Anything between 0.20 and 0.75, such as 0.5', '0.90'],
        a: 2,
        why: 'The threshold must be above the neighbour IoU (so neighbours survive) and below the duplicate IoU (so duplicates are removed). 0.5 sits safely between 0.20 and 0.75.'
      },
      {
        q: 'On 5 shelves the true counts are 8, 6, 12, 3, 9 and the predictions at 0.9 are 11, 7, 14, 5, 10. What is the mean absolute error?',
        o: ['1.6', '1.8', '9.0', '0.2'],
        a: 1,
        why: 'Errors are 3, 1, 2, 2, 1. Their sum is 9, and 9 / 5 = 1.8 cans per shelf.'
      },
      {
        q: 'Why does the lesson also count <b>wrong restock alerts</b>, not only MAE?',
        o: [
          'MAE cannot be computed for counts',
          'The store acts on the alert; an error of 1 can matter a lot near the restock line (like shelf D: 3 → 5) and not at all far from it',
          'Alerts are easier to compute than MAE',
          'MAE is always zero for a good detector'
        ],
        a: 1,
        why: 'Shelf D has 3 cans and needs a restock. At 0.9 the count is 5, so no alert is sent: one wrong count with a real cost. Measure the decision the business makes, not just the average error.'
      }
    ],
    tryit: {
      task: 'Write greedy NMS from scratch (no torchvision). Boxes are <code>(x1, y1, x2, y2)</code>: three packed cans <code>(28, 50, 88, 170)</code>, <code>(68, 50, 128, 170)</code>, <code>(108, 50, 168, 170)</code> with scores 0.91, 0.88, 0.93, plus a duplicate <code>(74, 56, 134, 176)</code> with score 0.62. Print how many boxes survive at IoU thresholds 0.15, 0.5 and 0.9. You should get 2, 3 and 4.',
      hint: 'Sort the indices by score, highest first. Keep a box only if its IoU with every box already kept is at most the threshold. IoU = intersection area / (area A + area B − intersection).',
      solution: [
        'boxes = [(28, 50, 88, 170), (68, 50, 128, 170),',
        '         (108, 50, 168, 170), (74, 56, 134, 176)]',
        'scores = [0.91, 0.88, 0.93, 0.62]',
        '',
        'def iou(a, b):',
        '    iw = max(0, min(a[2], b[2]) - max(a[0], b[0]))',
        '    ih = max(0, min(a[3], b[3]) - max(a[1], b[1]))',
        '    inter = iw * ih',
        '    area = lambda r: (r[2] - r[0]) * (r[3] - r[1])',
        '    return inter / (area(a) + area(b) - inter)',
        '',
        'def nms(boxes, scores, thr):',
        '    order = sorted(range(len(boxes)), key=lambda i: -scores[i])',
        '    kept = []',
        '    for i in order:',
        '        if all(iou(boxes[i], boxes[j]) <= thr for j in kept):',
        '            kept.append(i)',
        '    return kept',
        '',
        'for thr in (0.15, 0.5, 0.9):',
        '    print(thr, len(nms(boxes, scores, thr)))   # 2, 3, 4'
      ].join('\n'),
      lang: 'python'
    }
  },

  'cv-privacy-blur': {
    quiz: [
      {
        q: 'Why does the transit team lower the face threshold from 0.5 to 0.2?',
        o: [
          'To make the model run faster',
          'A missed face is a privacy leak that cannot be undone, while a false blur is almost harmless, so recall matters most',
          'Because 0.2 has the highest precision',
          'Because the law requires a threshold of 0.2'
        ],
        a: 1,
        why: 'The two errors have very different costs. At 0.2 recall reaches 99.4% (497 of 500) at the price of a few harmless false blurs, like the smiley poster.'
      },
      {
        q: 'A face box is (152, 82, 188, 118). With 20% padding per side and <code>int()</code> rounding, what is the padded box?',
        o: ['(152, 82, 188, 118)', '(144, 74, 195, 125)', '(130, 60, 210, 140)', '(145, 75, 196, 126)'],
        a: 1,
        why: 'Width and height are 36, so dx = dy = 7.2. 152 − 7.2 = 144.8 → 144, 82 − 7.2 = 74.8 → 74, 188 + 7.2 = 195.2 → 195, 118 + 7.2 = 125.2 → 125. The box grows from 36 to 51 px.'
      },
      {
        q: 'Pixelating with 4 × 4 blocks turns the top-left block of the face patch into the single value 136. What does that value mean?',
        o: [
          'The brightest pixel in the block',
          'The average of the 16 pixels in the block, which replaces all of them',
          'The pixel in the block’s centre',
          'A random grey value'
        ],
        a: 1,
        why: '<code>blk[:] = blk.mean(axis=(0, 1))</code> writes the mean into every pixel of the block. 16 values become 1, so the eye shapes inside the block are gone.'
      },
      {
        q: 'Where should <code>anonymise()</code> run?',
        o: [
          'In a nightly batch job over the stored photos',
          'On the camera box (or at ingest), before any image is written to disk',
          'Only when someone opens a photo in the viewer',
          'After the weekly human audit'
        ],
        a: 1,
        why: 'If raw frames are stored first, the leak has already happened: they end up in backups, logs and caches. Blur first, then store only the anonymised copy.'
      }
    ],
    tryit: {
      task: 'Implement <code>pixelate(img, x1, y1, x2, y2, block)</code> with NumPy for a <b>grey</b> image. Test it on the 8 × 8 patch below with <code>block = 4</code> and print the four block values. You should see <code>136, 136, 183, 183</code>. Then try <code>block = 2</code> and count how many different values remain.',
      hint: 'Take a view <code>roi = img[y1:y2, x1:x2]</code>. Loop over the block corners with <code>range(0, h, block)</code> and set <code>b[:] = b.mean()</code>. Use a float array so the mean is not truncated before rounding.',
      solution: [
        'import numpy as np',
        '',
        'patch = np.array([',
        '    [60, 60, 60, 60, 60, 60, 60, 60],',
        '    [60, 200, 200, 200, 200, 200, 200, 60],',
        '    [200, 40, 40, 200, 200, 40, 40, 200],',
        '    [200] * 8,',
        '    [200, 200, 200, 150, 150, 200, 200, 200],',
        '    [200] * 8,',
        '    [200, 200, 90, 90, 90, 90, 200, 200],',
        '    [200] * 8], dtype=float)',
        '',
        'def pixelate(img, x1, y1, x2, y2, block):',
        '    roi = img[y1:y2, x1:x2]',
        '    h, w = roi.shape',
        '    for y in range(0, h, block):',
        '        for x in range(0, w, block):',
        '            b = roi[y:y + block, x:x + block]',
        '            b[:] = b.mean()',
        '    return img',
        '',
        'out = pixelate(patch.copy(), 0, 0, 8, 8, 4)',
        'print(out[::4, ::4].round())        # [[136 136] [183 183]]',
        'out2 = pixelate(patch.copy(), 0, 0, 8, 8, 2)',
        'print(len(np.unique(out2)))         # more values, more detail left'
      ].join('\n'),
      lang: 'python'
    }
  },

  'cv-edge-deploy': {
    quiz: [
      {
        q: 'The camera runs at 30 fps. What is the time budget per frame?',
        o: ['30 ms', '33.3 ms', '300 ms', '3.3 ms'],
        a: 1,
        why: '1000 ms / 30 frames = 33.3 ms. Pre-processing, inference and post-processing must all fit inside it, or frames are dropped.'
      },
      {
        q: 'A model has 11.2 million weights. How big is it in int8?',
        o: ['44.8 MB', '22.4 MB', '11.2 MB', '5.6 MB'],
        a: 2,
        why: 'int8 stores 1 byte per weight: 11.2 M × 1 byte = 11.2 MB. fp32 uses 4 bytes (44.8 MB) and fp16 uses 2 (22.4 MB).'
      },
      {
        q: 'Both int8 · 640 (26 ms, 94.6%) and int8 · 320 (12 ms, 91.2%) fit the budget. Why pick int8 · 640?',
        o: [
          'Because it is faster',
          'The rule is: among variants that fit, take the most accurate one, and 640 px keeps small bruises visible',
          'Because 320 px images cannot be quantised',
          'Because it uses less memory'
        ],
        a: 1,
        why: 'Speed beyond the budget has no value on this line, but lost accuracy does. 320 px has 4× fewer pixels, so small bruises nearly vanish and accuracy drops 3.4 points more.'
      },
      {
        q: 'int8 · 640 takes 26 ms out of 33.3 ms. Why is the 7.3 ms of headroom useful?',
        o: [
          'It is not useful; you should always use 100% of the budget',
          'Devices slow down when hot or busy, and new features add work; headroom stops frames from being dropped when that happens',
          'It lets the camera run at 60 fps',
          'It is needed to download updates'
        ],
        a: 1,
        why: '22% headroom absorbs thermal throttling, other processes and small future changes. A pipeline at exactly 100% drops frames the moment anything changes.'
      }
    ],
    tryit: {
      task: 'The farm wants to raise the camera to <b>45 fps</b>. Using the four measured variants from the lesson (bytes/param, pre, inference, post ms, accuracy), compute the new budget, list the variants that still fit, and print the pick and its headroom. Which variant wins now?',
      hint: 'The budget is <code>1000 / 45 ≈ 22.2</code> ms. Totals are 67, 40, 26 and 12 ms.',
      solution: [
        'PARAMS = 11.2e6',
        'VARIANTS = {',
        '    "fp32-640": (4, 6, 58, 3, 95.1),',
        '    "fp16-640": (2, 6, 31, 3, 95.0),',
        '    "int8-640": (1, 6, 17, 3, 94.6),',
        '    "int8-320": (1, 3, 6, 3, 91.2),',
        '}',
        '',
        'def total(n):',
        '    _, pre, inf, post, _ = VARIANTS[n]',
        '    return pre + inf + post',
        '',
        'budget = 1000 / 45                              # 22.2 ms',
        'fits = [n for n in VARIANTS if total(n) <= budget]',
        'pick = max(fits, key=lambda n: VARIANTS[n][4])',
        'print(fits)                                     # ["int8-320"]',
        'print(pick, round(budget - total(pick), 1))     # int8-320 10.2',
        '# Only the 320 px model fits: ask whether 91.2% is good enough,',
        '# or speed up pre-processing (6 ms) so int8-640 fits.'
      ].join('\n'),
      lang: 'python'
    }
  }
});
