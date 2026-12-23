/* Computer Vision track — "Check yourself" quizzes and "Try it" tasks for the advanced lessons
 * (yolo, feature-matching, clip in advanced.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'yolo': {
    quiz: [
      {
        q: 'YOLOv1 splits the image into a 7 × 7 grid. Which cell is responsible for predicting the dog?',
        o: [
          'Every cell the dog’s box touches',
          'The cell that contains the centre of the dog’s box',
          'The top-left cell of the dog’s box',
          'The cell with the highest objectness anywhere in the image'
        ],
        a: 1,
        why: 'In YOLOv1 the cell holding an object’s <b>centre</b> predicts it. In the lesson the dog’s centre (105, 189) falls in row 4, column 2, so <code>out[4, 2]</code> describes the dog.'
      },
      {
        q: 'With S = 7, B = 2 boxes per cell and C = 20 classes, how many numbers does the output tensor hold?',
        o: ['7 × 7 × 22 = 1,078', '7 × 7 × 30 = 1,470', '7 × 7 × 40 = 1,960', '7 × 7 × 2 = 98'],
        a: 1,
        why: 'Each cell has B·5 + C = 2·5 + 20 = 30 numbers (x, y, w, h, objectness for each box, plus 20 class probabilities). 7 × 7 × 30 = 1,470. The 98 is the number of <b>boxes</b> (7 × 7 × 2), not numbers.'
      },
      {
        q: 'How is a box’s final <b>score</b> computed before the 0.25 filter?',
        o: [
          'Objectness alone',
          'The class probability alone',
          'Objectness × P(class | object)',
          'IoU with the ground-truth box'
        ],
        a: 2,
        why: 'Score = objectness × class probability. The dog box had 0.90 × 0.94 = 0.85. At inference time there is no ground truth, so IoU with a label cannot be part of the score.'
      },
      {
        q: 'What is the main reason a one-stage detector like YOLO is faster than a two-stage detector like Faster R-CNN?',
        o: [
          'It uses a smaller input image',
          'It predicts all boxes and classes in one forward pass instead of first proposing regions and then classifying each',
          'It skips non-maximum suppression',
          'It only detects one object per image'
        ],
        a: 1,
        why: 'Two-stage detectors propose ~300 regions and then run a second head on each one. YOLO reads every box and class straight off one dense grid output. Both still use NMS afterwards.'
      }
    ],
    tryit: {
      task: 'Write the decoding step for one YOLO cell. Given <code>S = 7</code>, an image of <b>448 × 448</b>, the cell at row 4, column 2, and its first box <code>x, y, w, h = 0.50, 0.50, 0.43, 0.35</code> (x, y relative to the cell; w, h relative to the whole image), print the box as pixel corners <code>(x1, y1, x2, y2)</code>. You should get about <code>(64, 210, 256, 366)</code>.',
      hint: 'One cell is <code>448 / 7 = 64</code> px. The centre is <code>((col + x) · 64, (row + y) · 64)</code>. Width and height in pixels are <code>w · 448</code> and <code>h · 448</code>. Corners are centre ± half the size.',
      solution: [
        'S, IMG = 7, 448',
        'cell = IMG / S                      # 64 px',
        'row, col = 4, 2',
        'x, y, w, h = 0.50, 0.50, 0.43, 0.35',
        '',
        'cx = (col + x) * cell               # 160',
        'cy = (row + y) * cell               # 288',
        'bw, bh = w * IMG, h * IMG           # 192.6, 156.8',
        '',
        'box = (cx - bw / 2, cy - bh / 2, cx + bw / 2, cy + bh / 2)',
        'print(tuple(round(v) for v in box))  # (64, 210, 256, 366)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'feature-matching': {
    quiz: [
      {
        q: 'ORB descriptors are 256-bit binary strings. Which distance does the matcher use to compare them?',
        o: ['Euclidean (L2) distance', 'Cosine similarity', 'Hamming distance (number of differing bits)', 'Intersection over union'],
        a: 2,
        why: 'For binary descriptors the natural distance is Hamming: count the bits that differ. That is why the lesson creates <code>cv2.BFMatcher(cv2.NORM_HAMMING)</code>. Float descriptors such as SIFT use L2.'
      },
      {
        q: 'In the ratio test, a match has d1 = 44 to its best neighbour and d2 = 49 to the second best. With ratio 0.75, what happens?',
        o: [
          'Kept, because 44 is the smallest distance',
          'Dropped, because 44 is not below 0.75 × 49 = 36.75, so the match is ambiguous',
          'Kept, because 44 < 49',
          'Dropped, because 44 is above 40'
        ],
        a: 1,
        why: 'The ratio test keeps a match only when it <b>clearly</b> beats the runner-up: d1 &lt; 0.75 · d2. 44 &gt; 36.75, so two places look almost equally good and the match is thrown away, like the triangle corner in the lesson.'
      },
      {
        q: 'Why does <code>findHomography</code> use RANSAC instead of fitting H to all 10 good matches at once?',
        o: [
          'RANSAC is the only way to solve for 8 unknowns',
          'A few wrong matches would pull a least-squares fit off; RANSAC finds the H that most matches agree with and ignores the outliers',
          'RANSAC makes the homography a pure rotation',
          'It is faster to use fewer matches'
        ],
        a: 1,
        why: 'Least squares lets every match vote, so one bad match can bend the result. RANSAC repeatedly fits H to 4 random matches and keeps the H with the most inliers (here 9 of 10 within 5 px).'
      },
      {
        q: 'What is the smallest number of point matches needed to solve a homography, and why?',
        o: [
          '2, because a homography is a 2-D transform',
          '3, because three points define a plane',
          '4, because H has 8 degrees of freedom and each match gives 2 equations',
          '9, because H is a 3 × 3 matrix'
        ],
        a: 2,
        why: 'H is 3 × 3 but defined only up to scale (h33 = 1), so it has 8 unknowns. Each match gives an x and a y equation, so 4 matches give the 8 equations needed.'
      }
    ],
    tryit: {
      task: 'Write the <b>ratio test</b> by hand. For each query keypoint you get its two nearest distances <code>pairs = [(18, 52), (44, 49), (20, 60), (31, 35), (12, 70)]</code>. Keep the indices of matches that pass <code>d1 &lt; 0.75 · d2</code>, and print how many survive. You should keep indices <code>[0, 2, 4]</code>.',
      hint: 'Loop with <code>enumerate(pairs)</code> and compare <code>d1 &lt; ratio * d2</code>. 31 vs 35 fails because 0.75 · 35 = 26.25.',
      solution: [
        'pairs = [(18, 52), (44, 49), (20, 60), (31, 35), (12, 70)]',
        'RATIO = 0.75',
        '',
        'good = [i for i, (d1, d2) in enumerate(pairs)',
        '        if d1 < RATIO * d2]',
        '',
        'print(good)                    # [0, 2, 4]',
        'print(len(good), "of", len(pairs), "kept")'
      ].join('\n'),
      lang: 'python'
    }
  },

  'clip': {
    quiz: [
      {
        q: 'Why are the image and text vectors <b>normalised</b> to length 1 before they are compared?',
        o: [
          'So the dot product equals the cosine similarity and only the direction matters',
          'To make the vectors smaller on disk',
          'Because the text encoder cannot output long vectors',
          'So that every similarity is positive'
        ],
        a: 0,
        why: 'For unit vectors, <code>a · b = cos θ</code>. Normalising removes length differences between the two encoders, so <code>I @ T.T</code> is a matrix of cosines.'
      },
      {
        q: 'In a batch of N = 4 (image, caption) pairs, what does the contrastive loss push <b>up</b>?',
        o: [
          'All 16 similarities equally',
          'The 4 diagonal similarities of true pairs, relative to the other 12 in their row and column',
          'Only the largest similarity in the matrix',
          'The similarity between different images'
        ],
        a: 1,
        why: 'Labels are <code>arange(4)</code>, so the correct “class” for row i is column i. Cross-entropy over rows and over columns raises the diagonal and lowers the 12 mismatched pairs.'
      },
      {
        q: 'For zero-shot classification, the cosines are cat 0.291, dog 0.265, car 0.182. Why multiply by 100 before the softmax?',
        o: [
          'To turn them into percentages',
          'Because the softmax only accepts numbers above 1',
          'Cosines are close together; scaling by the learned logit scale (≈ 100) makes the softmax confident, giving cat ≈ 0.93',
          'To remove negative values'
        ],
        a: 2,
        why: 'Softmax of raw cosines would be almost uniform (about 0.35 / 0.34 / 0.31). The learned scale (1 / temperature, capped at 100) stretches the gaps: 29.1 vs 26.5 vs 18.2 gives 0.93 / 0.07 / 0.00.'
      },
      {
        q: 'Your CLIP classifier needs a new class, “bicycle”. What is the simplest way to add it?',
        o: [
          'Collect bicycle photos and retrain the image encoder',
          'Add the prompt “a photo of a bicycle”, encode it with the text encoder, and include it in the comparison',
          'Add a new output neuron and fine-tune',
          'It is impossible without new training data'
        ],
        a: 1,
        why: 'In zero-shot CLIP the “classifier weights” are just text embeddings of the class prompts. A new class is a new prompt; no retraining is needed (though accuracy on unusual classes may be lower).'
      }
    ],
    tryit: {
      task: 'Reproduce the zero-shot step with plain Python. Given cosine similarities <code>{"cat": 0.291, "dog": 0.265, "car": 0.182}</code> and a logit scale of 100, compute the softmax probabilities and print the predicted label. Then try a scale of 1 and see how much less confident it becomes.',
      hint: 'Multiply each cosine by the scale, subtract the maximum for numerical safety, take <code>math.exp</code>, and divide by the sum.',
      solution: [
        'import math',
        '',
        'sims = {"cat": 0.291, "dog": 0.265, "car": 0.182}',
        '',
        'def zero_shot(sims, scale):',
        '    logits = {k: scale * v for k, v in sims.items()}',
        '    m = max(logits.values())',
        '    e = {k: math.exp(v - m) for k, v in logits.items()}',
        '    total = sum(e.values())',
        '    return {k: round(v / total, 2) for k, v in e.items()}',
        '',
        'p = zero_shot(sims, 100)',
        'print(p, max(p, key=p.get))   # cat 0.93, dog 0.07, car 0.0',
        'print(zero_shot(sims, 1))     # about 0.35, 0.34, 0.31'
      ].join('\n'),
      lang: 'python'
    }
  }
});
