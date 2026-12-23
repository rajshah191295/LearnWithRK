/* Computer Vision track — "Check yourself" quizzes and "Try it" tasks for the Foundations lessons (scenes.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'pixels-channels': {
    quiz: [
      { q: 'The lesson’s <code>apple.png</code> has <code>img.shape == (8, 8, 3)</code>. What does the 3 mean?',
        o: ['Three colour channels per pixel: red, green and blue', 'The image is 3 bytes wide', 'Three images are stacked together', 'Each pixel value has 3 digits'], a: 0,
        why: 'NumPy images are height × width × channels. Each of the 64 pixels stores one R, one G and one B number.' },
      { q: 'Pixel <code>img[3, 2]</code> is (R, G, B) = (200, 50, 40). Using 0.299·R + 0.587·G + 0.114·B, what gray value does it get?',
        o: ['97', '290', '94', '50'], a: 2,
        why: '59.80 + 29.35 + 4.56 = 93.71, which rounds to 94. A plain average would give 97.' },
      { q: 'Why does the grayscale formula give green the largest weight (0.587)?',
        o: ['Green pixels are the most common in photos', 'Human eyes are most sensitive to green light', 'Green is stored first in memory', 'It makes the image smaller'], a: 1,
        why: 'The weights copy how bright each colour looks to people, and our eyes respond most strongly to green.' },
      { q: 'The image dtype is <code>uint8</code>. What values can one channel hold?',
        o: ['0.0 to 1.0', '−128 to 127', '0 to 65,535', 'Whole numbers from 0 to 255'], a: 3,
        why: 'uint8 is an unsigned 8-bit integer: 2⁸ = 256 possible values, 0 (none of that colour) to 255 (full).' }
    ],
    tryit: {
      task: 'Write <code>to_gray(img)</code> that turns an H × W × 3 uint8 array into an H × W uint8 grayscale array with the lesson’s weights. Check that the pixel (200, 50, 40) becomes 94, and print how many bytes an 8 × 8 RGB image uses.',
      hint: 'Multiply the three channel slices <code>img[..., 0]</code>, <code>img[..., 1]</code>, <code>img[..., 2]</code> by their weights, add, round, then cast with <code>astype(np.uint8)</code>. <code>img.nbytes</code> gives the memory size.',
      solution: [
        'import numpy as np',
        '',
        'def to_gray(img):',
        '    g = (0.299 * img[..., 0] + 0.587 * img[..., 1]',
        '         + 0.114 * img[..., 2])',
        '    return g.round().astype(np.uint8)',
        '',
        'img = np.zeros((8, 8, 3), np.uint8)',
        'img[3, 2] = (200, 50, 40)',
        'gray = to_gray(img)',
        'print(gray.shape, gray[3, 2])  # (8, 8) 94',
        'print(img.nbytes)              # 192 = 8 * 8 * 3'
      ].join('\n'),
      lang: 'python'
    }
  },

  'edge-detection': {
    quiz: [
      { q: 'What does the Sobel <b>Gx</b> kernel measure?',
        o: ['How bright the pixel is', 'How fast brightness changes from left to right', 'How fast brightness changes from top to bottom', 'The colour of the pixel'], a: 1,
        why: 'Gx subtracts the left column from the right column (middle row × 2), so it is large where brightness changes along x.' },
      { q: 'At one pixel Gx = 700 and Gy = 500. What is the gradient magnitude?',
        o: ['1200', '200', 'About 860', '350,000'], a: 2,
        why: '√(700² + 500²) = √740,000 ≈ 860. That is above the lesson’s threshold of 400, so the pixel is an edge.' },
      { q: 'What do the Sobel kernels give on a completely flat area where every pixel is 220?',
        o: ['0', '220', '255', '−220'], a: 0,
        why: 'Each kernel’s weights add up to 0, so equal pixel values cancel out. No change means no edge.' },
      { q: 'Why does the lesson blur with <code>cv2.GaussianBlur</code> before <code>cv2.Canny</code>?',
        o: ['To make the image brighter', 'To turn the image into grayscale', 'To make the edges thicker', 'To smooth out noise so random speckles are not found as edges'], a: 3,
        why: 'Gradients react to every small jump, including camera noise. A light blur removes the noise but keeps real edges.' }
    ],
    tryit: {
      task: 'Compute Sobel Gx, Gy and the magnitude for the lesson’s 3 × 3 patch around pixel (3, 3): rows <code>[20, 20, 120]</code>, <code>[20, 120, 220]</code>, <code>[20, 220, 220]</code>. You should get 700, 500 and about 860.23. Is it an edge with threshold 400?',
      hint: 'Multiply the kernel and the patch element by element and sum: <code>(KX * patch).sum()</code>. The Gy kernel is the transpose of Gx. <code>np.hypot</code> computes √(a² + b²).',
      solution: [
        'import numpy as np',
        '',
        'KX = np.array([[-1, 0, 1],',
        '               [-2, 0, 2],',
        '               [-1, 0, 1]])',
        'KY = KX.T                       # bottom minus top',
        'patch = np.array([[20, 20, 120],',
        '                  [20, 120, 220],',
        '                  [20, 220, 220]])',
        '',
        'gx = (KX * patch).sum()         # 700',
        'gy = (KY * patch).sum()         # 500',
        'mag = np.hypot(gx, gy)          # 860.23...',
        'print(gx, gy, round(mag, 2), mag > 400)   # ... True'
      ].join('\n'),
      lang: 'python'
    }
  },

  'data-augmentation': {
    quiz: [
      { q: 'Why does every augmented copy keep the label <b>cat</b>?',
        o: ['Flips, small rotations, crops and lighting changes do not change what the object is', 'The label is read again from the new pixels', 'PyTorch forgets to update it', 'Only the first copy is used for training'], a: 0,
        why: 'Augmentation shows the same object in new conditions. The model must learn the object, not one exact set of pixels.' },
      { q: 'For which task would a random <b>horizontal flip</b> be a bad idea?',
        o: ['Cats vs dogs', 'Reading text or telling “turn left” from “turn right” signs', 'Finding cars in street photos', 'Detecting ripe fruit'], a: 1,
        why: 'A mirrored letter or arrow means something different. Choose only augmentations that keep the label true.' },
      { q: 'Should random augmentation be applied to the validation or test set?',
        o: ['Yes, the same as training', 'Yes, but twice as strong', 'No: evaluation uses fixed, repeatable preprocessing', 'Only the noise step'], a: 2,
        why: 'Scores must be repeatable and reflect real inputs, so evaluation only resizes and normalises. (Test-time augmentation is a separate, deliberate technique.)' },
      { q: 'What does <code>T.RandomResizedCrop(224, scale=(0.6, 1.0))</code> do?',
        o: ['Rotates the image by up to 60°', 'Cuts the image into 224 pieces', 'Shrinks the image to 60% of its size', 'Keeps a random 60–100% of the area, then resizes it to 224 × 224'], a: 3,
        why: 'Each access crops a different region of that size, then resizes it back to the model’s input size.' }
    ],
    tryit: {
      task: 'Write <code>augment(img)</code> with NumPy: flip left–right with probability 0.5, then multiply brightness by a random factor between 0.6 and 1.4, clipping to 0–255. Run it three times on a 224 × 224 × 3 image and show that the shape and label never change.',
      hint: '<code>img[:, ::-1]</code> flips left–right. Convert to float before multiplying, then <code>np.clip(..., 0, 255).astype(np.uint8)</code>. Use <code>np.random.default_rng(0)</code> so the run is repeatable.',
      solution: [
        'import numpy as np',
        'rng = np.random.default_rng(0)',
        '',
        'def augment(img):',
        '    if rng.random() < 0.5:',
        '        img = img[:, ::-1]               # mirror',
        '    k = rng.uniform(0.6, 1.4)            # brightness',
        '    img = np.clip(img.astype(np.float32) * k, 0, 255)',
        '    return img.astype(np.uint8)',
        '',
        'img = np.full((224, 224, 3), 200, np.uint8)',
        "label = 'cat'",
        'for _ in range(3):',
        '    out = augment(img)',
        '    print(out.shape, out[0, 0, 0], label)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'object-detection': {
    quiz: [
      { q: 'Two dog boxes overlap by 16,900 px², and together they cover 28,100 px². What is their IoU?',
        o: ['0.60', '1.66', '0.40', '0.75'], a: 0,
        why: 'IoU = intersection ÷ union = 16,900 ÷ 28,100 ≈ 0.60.' },
      { q: 'NMS with <code>iou_threshold=0.5</code> has kept the dog box with score 0.92. Another dog box overlaps it with IoU 0.67. What happens?',
        o: ['Both are kept', 'The 0.92 box is removed', 'The second box is removed as a duplicate', 'The two boxes are averaged'], a: 2,
        why: 'Any box that overlaps an already-kept, higher-scoring box by more than the threshold is treated as a duplicate and dropped.' },
      { q: 'Why does NMS sort the boxes by score first?',
        o: ['So the most confident box of each object is the one that survives', 'Sorting makes IoU faster to compute', 'So that cats are processed before dogs', 'Sorting is not needed'], a: 0,
        why: 'Each kept box suppresses its weaker overlapping copies, so starting from the highest score keeps the best guess.' },
      { q: 'What happens if you raise <code>iou_threshold</code> from 0.5 to 0.9?',
        o: ['Fewer boxes survive', 'More boxes survive, including more duplicates', 'The scores change', 'Every box is removed'], a: 1,
        why: 'Only boxes that overlap by more than 0.9 are removed now, so most duplicates stay. Too low a threshold has the opposite risk: it can merge two nearby real objects.' }
    ],
    tryit: {
      task: 'Write <code>nms(boxes, scores, thr)</code> in plain Python using the lesson’s <code>iou</code>. Run it on the lesson’s 5 boxes and check that it keeps <code>[0, 3]</code> (dog 0.92 and cat 0.88).',
      hint: 'Sort the indexes by score, highest first. Walk through them and keep a box only if its IoU with every box already kept is at most <code>thr</code>.',
      solution: [
        'def iou(a, b):',
        '    ix = min(a[2], b[2]) - max(a[0], b[0])',
        '    iy = min(a[3], b[3]) - max(a[1], b[1])',
        '    inter = max(ix, 0) * max(iy, 0)',
        '    area = lambda r: (r[2] - r[0]) * (r[3] - r[1])',
        '    return inter / (area(a) + area(b) - inter)',
        '',
        'def nms(boxes, scores, thr=0.5):',
        '    order = sorted(range(len(boxes)), key=lambda i: -scores[i])',
        '    keep = []',
        '    for i in order:',
        '        if all(iou(boxes[i], boxes[k]) <= thr for k in keep):',
        '            keep.append(i)',
        '    return keep',
        '',
        'boxes = [[40, 100, 190, 250], [60, 120, 210, 270],',
        '         [30, 90, 170, 230], [240, 130, 350, 240],',
        '         [255, 140, 365, 250]]',
        'scores = [0.92, 0.81, 0.55, 0.88, 0.62]',
        'print(nms(boxes, scores))   # [0, 3]'
      ].join('\n'),
      lang: 'python'
    }
  },

  'segmentation': {
    quiz: [
      { q: 'The U-Net outputs <code>logits</code> of shape (1, 3, 12, 16). What is the shape of <code>logits.argmax(dim=1)</code>?',
        o: ['(1, 3, 12, 16)', '(3, 12, 16)', '(1, 12, 16)', '(1, 3)'], a: 2,
        why: 'argmax over the class axis (dim 1) picks one class id per pixel, so that axis disappears: one 12 × 16 mask per image.' },
      { q: 'What do the U-Net <b>skip connections</b> do?',
        o: ['Copy sharp, detailed encoder features across to the decoder', 'Skip training for some images', 'Remove the encoder', 'Join the three classes into one'], a: 0,
        why: 'The encoder learns <b>what</b> is in the image but loses fine detail when it shrinks. Skips bring that detail back, so mask borders stay sharp.' },
      { q: 'The lesson’s encoder pools twice. What spatial size does the 12 × 16 input reach at the bottleneck?',
        o: ['6 × 8', '12 × 16', '1 × 1', '3 × 4'], a: 3,
        why: 'Each pool halves height and width: 12 × 16 → 6 × 8 → 3 × 4. The decoder then grows it back to 12 × 16.' },
      { q: 'What does segmentation give that a detection box does not?',
        o: ['The class name', 'The exact outline of the object, pixel by pixel', 'A confidence score', 'Faster inference'], a: 1,
        why: 'A box also covers background. A mask labels each pixel, so it traces the real shape, which is needed for things like background removal and medical scans.' }
    ],
    tryit: {
      task: 'Given logits for 3 classes (sky, grass, cat) on a 2 × 3 image, build the mask with <code>argmax</code> and print what share of the pixels each class covers.',
      hint: 'Here the class axis is axis 0, so use <code>logits.argmax(axis=0)</code>. <code>np.bincount(mask.ravel(), minlength=3)</code> counts pixels per class.',
      solution: [
        'import numpy as np',
        '',
        'logits = np.array([',
        '    [[2.0, 1.5, 0.1], [0.2, 0.1, 0.0]],   # 0: sky',
        '    [[0.1, 0.3, 0.2], [1.8, 0.4, 0.3]],   # 1: grass',
        '    [[0.5, 1.9, 2.2], [0.3, 2.5, 1.1]],   # 2: cat',
        '])',
        'mask = logits.argmax(axis=0)',
        'print(mask)            # [[0 2 2]',
        '                       #  [1 2 2]]',
        'counts = np.bincount(mask.ravel(), minlength=3)',
        'print(counts / mask.size)   # sky 0.17, grass 0.17, cat 0.67'
      ].join('\n'),
      lang: 'python'
    }
  },

  'vision-transformer': {
    quiz: [
      { q: 'A 224 × 224 image is cut into 16 × 16 patches. How many patch tokens is that?',
        o: ['14', '196', '256', '3,136'], a: 1,
        why: '224 ÷ 16 = 14 patches per side, and 14 × 14 = 196.' },
      { q: 'How many numbers are in one flattened RGB patch of 16 × 16 pixels?',
        o: ['256', '48', '768', '196'], a: 2,
        why: '16 × 16 pixels × 3 channels = 768, which the Linear (or stride-16 Conv) layer maps to a 768-d embedding.' },
      { q: 'Why are <b>position embeddings</b> added to the tokens?',
        o: ['To make the tokens shorter', 'To give each token its class label', 'To normalise the pixel values', 'Self-attention by itself does not know where each patch came from'], a: 3,
        why: 'Attention treats its inputs as a set. Without position information, a shuffled image would look exactly the same to the model.' },
      { q: 'What is the <b>[CLS]</b> token used for?',
        o: ['Its final output summarises the whole image and feeds the classification head', 'It marks the end of the image', 'It stores the patch size', 'It replaces the first patch'], a: 0,
        why: 'A learnable token is placed in front (196 + 1 = 197 tokens). Through attention it gathers information from every patch, and <code>x[:, 0]</code> goes to the linear head.' }
    ],
    tryit: {
      task: 'Write <code>patchify(img, P)</code> in NumPy that turns an H × W × C image into a (number of patches, P·P·C) array. Check that a 224 × 224 × 3 image gives (196, 768), then try a 384 × 384 image.',
      hint: 'Reshape to <code>(H//P, P, W//P, P, C)</code>, move the two grid axes to the front with <code>transpose(0, 2, 1, 3, 4)</code>, then reshape to <code>(-1, P*P*C)</code>.',
      solution: [
        'import numpy as np',
        '',
        'def patchify(img, P=16):',
        '    H, W, C = img.shape',
        '    x = img.reshape(H // P, P, W // P, P, C)',
        '    x = x.transpose(0, 2, 1, 3, 4)   # grid, grid, P, P, C',
        '    return x.reshape(-1, P * P * C)',
        '',
        'tokens = patchify(np.zeros((224, 224, 3)))',
        'print(tokens.shape)           # (196, 768)',
        'print(tokens.shape[0] + 1)    # 197 with [CLS]',
        'print(patchify(np.zeros((384, 384, 3))).shape)  # (576, 768)'
      ].join('\n'),
      lang: 'python'
    }
  }
});
