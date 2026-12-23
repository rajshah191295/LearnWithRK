/* Computer Vision track — cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all four levels: Foundations, Intermediate, Advanced and Real world. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Images as numbers',
      rows: [
        ['Pixel', 'Three numbers R, G, B from 0 to 255 (uint8); grey images have one channel'],
        ['Shape', 'NumPy / OpenCV <code>H × W × C</code>; PyTorch batches <code>N × C × H × W</code>'],
        ['Memory', '<code>H · W · C</code> bytes: one 1920 × 1080 RGB frame ≈ 6.2 MB'],
        ['Grey', '<code>0.299 R + 0.587 G + 0.114 B</code>; green counts most because eyes are most sensitive to it'],
        ['BGR trap', '<code>cv2.imread</code> returns BGR; convert with <code>cv2.cvtColor(img, cv2.COLOR_BGR2RGB)</code>'],
        ['Indexing', '<code>img[row, col]</code> = <code>img[y, x]</code>, but OpenCV points and sizes are <code>(x, y)</code> / <code>(w, h)</code>']
      ]
    },
    {
      h: 'Classic CV & geometry',
      rows: [
        ['Convolution', 'Slide a small kernel over the image and sum the products; cost <code>O(H · W · k²)</code>'],
        ['Sobel', 'Gx = [−1 0 1] across, Gy down; edge strength <code>√(Gx² + Gy²)</code>'],
        ['Canny', 'Blur → Sobel → thin edges (non-max suppression) → hysteresis thresholds'],
        ['Keypoints', 'ORB: FAST corners + 256-bit binary descriptor, compared by Hamming distance'],
        ['Ratio test', 'Keep a match only if <code>d1 &lt; 0.75 · d2</code> (clearly better than the runner-up)'],
        ['Homography', '3 × 3 matrix, 8 degrees of freedom, needs ≥ 4 matches; fit with RANSAC to ignore outliers']
      ]
    },
    {
      h: 'Training a vision model',
      rows: [
        ['Augmentation', 'Flip, rotate, crop, colour jitter and noise on the fly; validation uses a fixed resize + centre crop'],
        ['Transfer learning', 'Start from pretrained weights, swap the head, train the head first, then fine-tune deeper layers with a small learning rate'],
        ['Preprocessing', 'Resize or letterbox to the input size, scale to 0–1, normalise with the training mean/std, reorder to N, C, H, W'],
        ['Same as training', 'Use exactly the resize and normalisation the model was trained with, or accuracy drops silently']
      ]
    },
    {
      h: 'Detection & segmentation',
      rows: [
        ['Detection output', 'Per object: box, class and confidence score'],
        ['IoU', '<code>area(A ∩ B) / area(A ∪ B)</code>, from 0 to 1'],
        ['NMS', 'Sort by score; drop any box whose IoU with a kept box is above the threshold (often 0.45–0.7)'],
        ['YOLO', 'One pass over an S × S grid: <code>S × S × (B·5 + C)</code> numbers; v1 = 7 × 7 × 30 = 1,470'],
        ['Precision / recall', 'Precision = TP / (TP + FP); recall = TP / (TP + FN); a match needs IoU ≥ a threshold'],
        ['mAP', 'Area under the precision–recall curve per class, averaged; COCO averages IoU 0.5 to 0.95'],
        ['Segmentation', 'A class per pixel: semantic, instance or panoptic; scored with mIoU or Dice']
      ]
    },
    {
      h: 'Modern models',
      rows: [
        ['ViT', 'Cut the image into 16 × 16 patches: 224² → 196 tokens (+1 [CLS]) for a Transformer'],
        ['Attention cost', '<code>O(N²)</code> in tokens: halving the patch size gives 4× tokens and about 16× attention cost'],
        ['CLIP', 'Image and text encoders trained so matching pairs have high cosine similarity in one space'],
        ['Zero-shot', 'Encode prompts like “a photo of a cat”, take cosine × logit scale (≈ 100), softmax'],
        ['OCR', 'Binarise, find text lines, then recognise characters; CTC lets the model read a line without cutting it into glyphs']
      ]
    },
    {
      h: 'Real world',
      rows: [
        ['Threshold by cost', '<code>missed × cost_miss + false_alarms × cost_alarm</code>; pick the cheapest that fits review capacity'],
        ['Rare defects', 'With 2% defects, “all good” is 98% accurate: report misses, false alarms and money instead'],
        ['Counting', 'Measure MAE on hand-counted images; NMS IoU must sit between neighbour IoU and duplicate IoU'],
        ['Privacy', 'Tune face/plate detectors for recall, pad boxes 10–30%, pixelate with big blocks, blur before storing'],
        ['Latency budget', '<code>1000 / fps</code> ms per frame for pre + inference + post; keep ~20% headroom'],
        ['Model size', 'params × bytes: fp32 = 4, fp16 = 2, int8 = 1; int8 needs a calibration set of real images'],
        ['Measure on target', 'Time and test on the real camera and device, with its light, resolution and temperature']
      ]
    }
  ],
  project: {
    title: 'Build and evaluate an object counter',
    intro: 'Put the track into practice: count simple objects (coins, bottle caps, screws or sweets) in photos you take yourself, measure the error honestly, and tune the pipeline like a real-world system. The starter uses only OpenCV and NumPy, and makes a synthetic test image if you have no photos yet.',
    steps: [
      '<b>Collect data.</b> Take 10–20 photos of 3–25 objects on a plain background with your phone. Write the true count of each photo in a <code>labels.csv</code> file (<code>filename,count</code>).',
      '<b>Load and inspect.</b> Read each photo with <code>cv2.imread</code>, convert BGR to RGB for display, and print its shape and memory size.',
      '<b>Preprocess.</b> Resize so the longest side is 800 px, convert to grey, and blur lightly to remove noise.',
      '<b>Segment.</b> Separate objects from the background with Otsu thresholding, then clean the mask with a morphological opening.',
      '<b>Count.</b> Find connected components or contours and drop those smaller than a minimum area. Draw a box and number on each counted object.',
      '<b>Evaluate.</b> Compute the mean absolute error (MAE) over all labelled photos, and list the three worst photos.',
      '<b>Debug.</b> Look at the worst photos. Are touching objects merged into one? Are shadows counted? Fix them with a distance transform + watershed, or better lighting, and measure the MAE again.',
      '<b>Decide.</b> Pick a business rule (for example, “alert when fewer than 5”) and count how many alerts would be wrong on your labelled set.',
      '<b>Time it.</b> Measure the time per photo and say what frame rate your pipeline could run at.'
    ],
    starter: [
      'import csv, os, time',
      'import cv2',
      'import numpy as np',
      '',
      'def demo_image(n=7, seed=1):',
      '    """A synthetic photo: n light discs on a dark table."""',
      '    rng = np.random.default_rng(seed)',
      '    img = np.full((480, 640, 3), 40, np.uint8)',
      '    for _ in range(n):',
      '        x, y = rng.integers(60, 580), rng.integers(60, 420)',
      '        cv2.circle(img, (int(x), int(y)), 28, (200, 200, 210), -1)',
      '    return img',
      '',
      'def load_set(folder="photos", labels="labels.csv"):',
      '    if not os.path.exists(labels):',
      '        return [("demo", demo_image(), 7)]',
      '    with open(labels, newline="") as f:',
      '        rows = list(csv.reader(f))[1:]',
      '    return [(n, cv2.imread(os.path.join(folder, n)), int(c)) for n, c in rows]',
      '',
      'def preprocess(img, side=800):',
      '    s = side / max(img.shape[:2])',
      '    img = cv2.resize(img, None, fx=s, fy=s) if s < 1 else img',
      '    grey = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)',
      '    return cv2.GaussianBlur(grey, (5, 5), 0)',
      '',
      'def count(grey, min_area=200):',
      '    # TODO: Otsu threshold, morphological opening, then',
      '    # cv2.connectedComponentsWithStats; drop small components',
      '    return 0',
      '',
      'data = load_set()',
      'errors, t0 = [], time.perf_counter()',
      'for name, img, true in data:',
      '    pred = count(preprocess(img))',
      '    errors.append(abs(pred - true))',
      '    print(f"{name}: predicted {pred}, true {true}")',
      'ms = (time.perf_counter() - t0) * 1000 / len(data)',
      'print(f"MAE {sum(errors) / len(errors):.2f} · {ms:.1f} ms per photo")'
    ].join('\n'),
    lang: 'python',
    stretch: [
      '<b>Touching objects:</b> split merged blobs with a distance transform and watershed, and compare the MAE before and after.',
      '<b>Learned detector:</b> fine-tune a small pretrained detector on 50 labelled photos, count boxes after NMS, and tune the NMS IoU threshold on your data as in the shelf-counting lesson.',
      '<b>Threshold by cost:</b> give a missed alert and a false alert a cost, sweep your minimum-area setting, and choose it by total cost.',
      '<b>On the edge:</b> run the counter on a phone or a Raspberry Pi camera, measure frames per second, and check that it fits a budget you set first.'
    ]
  }
};
