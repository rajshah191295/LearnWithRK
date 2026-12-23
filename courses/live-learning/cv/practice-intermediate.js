/* Computer Vision track — "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons (intermediate.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'transfer-learning': {
    quiz: [
      { q: 'You have only 300 labelled apple photos. Why freeze the pretrained backbone at first?',
        o: ['Frozen layers make the photos smaller', 'Training all 11 million weights on 300 photos would overfit, and the pretrained features are already useful', 'PyTorch cannot train more than one layer at a time', 'Freezing makes the model predict 1000 classes'], a: 1,
        why: 'A few hundred photos cannot pin down millions of weights. The frozen backbone already turns any photo into good features, so only the small new head has to learn.' },
      { q: 'How many weights does the new head <code>nn.Linear(512, 3)</code> have?',
        o: ['1,536', '513,000', '1,539', '515'], a: 2,
        why: '512 × 3 weights plus 3 biases = 1,539. The old 512 → 1000 head had 513,000.' },
      { q: 'In stage 2 the lesson gives <code>layer4</code> a learning rate of 1e-4 and the head 1e-3. Why?',
        o: ['So the pretrained block changes gently and does not forget what it learned', 'Because smaller learning rates always give higher accuracy', 'Because layer4 has fewer weights than the head', 'To make training finish 10× faster'], a: 0,
        why: 'Large updates would overwrite useful pretrained features (catastrophic forgetting). The new head starts from random values, so it needs bigger steps.' },
      { q: 'Which blocks hold the most <b>general</b> features, such as edges and textures, that suit almost any task?',
        o: ['The final fc layer', 'layer4', 'All blocks are equally general', 'The early blocks, such as conv1 and layer1'], a: 3,
        why: 'Features get more task-specific with depth: edges and textures early, parts and objects late. That is why the last block is the first one to unfreeze.' }
    ],
    tryit: {
      task: 'Write <code>trainable(net)</code> that counts the weights that will learn. Build <code>resnet18(weights=None)</code> (no download), freeze it, swap the head for 3 classes, then unfreeze <code>layer4</code>. Print the count after each step and compare with the lesson: 11,689,512 → 1,539 → 8,395,267.',
      hint: 'Sum <code>p.numel()</code> over <code>net.parameters()</code>, keeping only those with <code>p.requires_grad</code>. A new <code>nn.Linear</code> is trainable by default.',
      solution: [
        'import torch.nn as nn',
        'from torchvision import models',
        '',
        'def trainable(net):',
        '    return sum(p.numel() for p in net.parameters()',
        '               if p.requires_grad)',
        '',
        'net = models.resnet18(weights=None)',
        'print(trainable(net))       # 11689512',
        'for p in net.parameters():',
        '    p.requires_grad = False',
        'net.fc = nn.Linear(512, 3)',
        'print(trainable(net))       # 1539',
        'for p in net.layer4.parameters():',
        '    p.requires_grad = True',
        'print(trainable(net))       # 8395267'
      ].join('\n'),
      lang: 'python'
    }
  },

  'cv-metrics': {
    quiz: [
      { q: 'A detector draws 10 boxes. 7 are true positives, and the image has 12 real objects. What are precision and recall?',
        o: ['Precision 0.58, recall 0.70', 'Precision 0.70, recall 0.58', 'Precision 0.70, recall 0.70', 'Precision 0.30, recall 0.42'], a: 1,
        why: 'Precision = TP ÷ boxes drawn = 7 ÷ 10 = 0.70. Recall = TP ÷ real objects = 7 ÷ 12 ≈ 0.58.' },
      { q: 'A second box overlaps an already matched person with IoU 0.65. How is it counted?',
        o: ['As a false positive, because each real object can be matched only once', 'As a second true positive', 'It is ignored', 'As a false negative'], a: 0,
        why: 'Matching is one-to-one. Duplicates are false positives, which is why NMS matters for the score.' },
      { q: 'You lower the score threshold from 0.65 to 0.3. What usually happens?',
        o: ['Precision and recall both fall', 'Nothing, because AP does not change', 'Recall rises and precision usually falls', 'Precision rises and recall falls'], a: 2,
        why: 'More boxes are kept, so more real objects are found (recall up), but more of the extra boxes are wrong (precision down).' },
      { q: 'Why is a COCO mAP (IoU 0.50 to 0.95) usually lower than mAP@0.5 for the same model?',
        o: ['COCO uses fewer images', 'COCO counts only the best class', 'COCO ignores small objects', 'At strict IoU thresholds a loosely placed box no longer counts as a hit'], a: 3,
        why: 'COCO averages AP over IoU thresholds from 0.50 to 0.95, so boxes must also be placed precisely. mAP@0.5 only asks for rough overlap.' }
    ],
    tryit: {
      task: 'The lesson’s matched boxes, in score order, are <code>[1, 1, 0, 1, 0, 1]</code> (1 = TP) and there are 4 people. Compute precision and recall after each box, then AP with all-point interpolation. You should get <b>0.854</b>.',
      hint: 'Use <code>np.cumsum</code> for running TP and FP counts. For AP, make precision non-increasing from the right with <code>np.maximum.accumulate</code> on the reversed array, then sum precision × each step in recall.',
      solution: [
        'import numpy as np',
        '',
        'tp = np.array([1, 1, 0, 1, 0, 1], dtype=bool)',
        'ctp, cfp = np.cumsum(tp), np.cumsum(~tp)',
        'precision = ctp / (ctp + cfp)',
        'recall = ctp / 4',
        'print(precision.round(2))  # [1. 1. 0.67 0.75 0.6 0.67]',
        'print(recall)              # [0.25 0.5 0.5 0.75 0.75 1.]',
        '',
        'p = np.maximum.accumulate(precision[::-1])[::-1]',
        'r = np.concatenate([[0], recall])',
        'ap = np.sum((r[1:] - r[:-1]) * p)',
        'print(round(ap, 3))        # 0.854'
      ].join('\n'),
      lang: 'python'
    }
  },

  'ocr': {
    quiz: [
      { q: 'How does Otsu’s method choose the threshold?',
        o: ['It always uses 128', 'It picks the value that best separates the dark and light groups (largest between-group variance)', 'It uses the mean of the brightest row', 'It asks a neural network'], a: 1,
        why: 'Otsu tries every threshold and keeps the one where the two groups of pixel values are most clearly apart.' },
      { q: 'After binarising, a column of the line has an ink count of 0. What does that tell you?',
        o: ['That column is a gap between characters', 'The threshold is wrong', 'That column belongs to the letter O', 'The image is upside down'], a: 0,
        why: 'Runs of non-zero columns are characters; the zero columns between them are where the line can be cut.' },
      { q: 'What does greedy CTC decoding turn <code>--HH-EE-LL-LLOO-</code> into?',
        o: ['HELO', 'HHEELLLLOO', 'HEL', 'HELLO'], a: 3,
        why: 'Merge repeats: - H - E - L - L O -. Drop blanks: HELLO. The blank between the two L runs keeps both L’s.' },
      { q: 'When does cutting a line into characters by column projections fail?',
        o: ['When the text is printed in black', 'When the image is wider than it is tall', 'When letters touch, as in handwriting or tightly spaced fonts', 'When there are exactly four characters'], a: 2,
        why: 'Touching letters leave no zero column between them. Sequence models with CTC read the whole line and avoid the cutting step.' }
    ],
    tryit: {
      task: 'Write <code>ctc_greedy(seq)</code> and <code>find_runs(cols)</code> from the lesson. Check that <code>"-BB-OO-O-KK-"</code> gives BOOK, <code>"--HH-EE-LL-LLOO-"</code> gives HELLO, and that the column counts <code>[0, 7, 3, 0, 0, 4, 4, 0]</code> give runs <code>[(1, 3), (5, 7)]</code>.',
      hint: 'For CTC keep a symbol only when it differs from the previous symbol and is not the blank. For runs, remember where a non-zero stretch starts and close it at the next zero (add a 0 at the end so the last run closes).',
      solution: [
        "def ctc_greedy(seq, blank='-'):",
        '    out, prev = [], None',
        '    for s in seq:',
        '        if s != prev and s != blank:',
        '            out.append(s)',
        '        prev = s',
        "    return ''.join(out)",
        '',
        'def find_runs(cols):',
        '    runs, start = [], None',
        '    for i, v in enumerate(list(cols) + [0]):',
        '        if v and start is None:',
        '            start = i',
        '        elif not v and start is not None:',
        '            runs.append((start, i))',
        '            start = None',
        '    return runs',
        '',
        "print(ctc_greedy('-BB-OO-O-KK-'))       # BOOK",
        "print(ctc_greedy('--HH-EE-LL-LLOO-'))   # HELLO",
        'print(find_runs([0, 7, 3, 0, 0, 4, 4, 0]))  # [(1, 3), (5, 7)]'
      ].join('\n'),
      lang: 'python'
    }
  },

  'image-preprocessing': {
    quiz: [
      { q: 'A 1920 × 1080 frame is letterboxed into 640 × 640. What is the scale s?',
        o: ['0.333', '0.593', '0.5', '3.0'], a: 0,
        why: 's = min(640/1920, 640/1080) = min(0.333, 0.593) = 0.333. The frame becomes 640 × 360 and gets 140 rows of padding above and below.' },
      { q: 'A red value of 255 is divided by 255, then normalised with mean 0.485 and std 0.229. What is the result?',
        o: ['1.00', '0.52', '2.25', '4.37'], a: 2,
        why: '(1.0 − 0.485) ÷ 0.229 ≈ 2.25. After normalisation, values are no longer between 0 and 1.' },
      { q: 'The model returns a box in 640 × 640 coordinates. How do you get it back onto the original photo?',
        o: ['Multiply by s, then add the padding', 'Subtract the padding, then divide by s', 'Divide by 255', 'Nothing: the coordinates are the same'], a: 1,
        why: 'It is the inverse of <code>map_box</code>: x = (x′ − left) ÷ s and y = (y′ − top) ÷ s.' },
      { q: 'Why does the lesson call <code>x.transpose(2, 0, 1)[None]</code>?',
        o: ['To flip the image upside down', 'To convert BGR to RGB', 'To make the array smaller', 'PyTorch layers expect channels first plus a batch axis: (N, C, H, W)'], a: 3,
        why: 'NumPy and OpenCV store H, W, C. PyTorch convolutions expect N, C, H, W, so the axes are reordered and a batch axis is added.' }
    ],
    tryit: {
      task: 'Write <code>letterbox_params(w, h, size)</code> that returns the scale and the (left, top) padding, then <code>map_box</code> and its inverse <code>unmap_box</code>. Check that the car box (400, 200, 800, 520) on a 1280 × 720 frame maps to (200, 240, 400, 400) and back again.',
      hint: 's = min(size / w, size / h); the padding is half of what is left over on each axis. To undo the mapping, subtract the padding first, then divide by s.',
      solution: [
        'def letterbox_params(w, h, size=640):',
        '    s = min(size / w, size / h)',
        '    nw, nh = round(w * s), round(h * s)',
        '    return s, ((size - nw) // 2, (size - nh) // 2)',
        '',
        'def map_box(b, s, pad):',
        '    l, t = pad',
        '    return [b[0]*s + l, b[1]*s + t, b[2]*s + l, b[3]*s + t]',
        '',
        'def unmap_box(b, s, pad):',
        '    l, t = pad',
        '    return [(b[0] - l) / s, (b[1] - t) / s,',
        '            (b[2] - l) / s, (b[3] - t) / s]',
        '',
        's, pad = letterbox_params(1280, 720)',
        'print(s, pad)                # 0.5 (0, 140)',
        'm = map_box([400, 200, 800, 520], s, pad)',
        'print(m)                     # [200.0, 240.0, 400.0, 400.0]',
        'print(unmap_box(m, s, pad))  # [400.0, 200.0, 800.0, 520.0]'
      ].join('\n'),
      lang: 'python'
    }
  }
});
