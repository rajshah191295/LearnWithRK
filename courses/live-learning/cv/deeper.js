/* Computer Vision track — "Go deeper" notes for every lesson (core scenes.js + advanced.js). */
window.LL_DEEPER = {
  'pixels-channels': {
    facts: [
      ['Memory', '<code>H·W·C</code> bytes as uint8: one 1920×1080 RGB frame ≈ 6.2 MB'],
      ['Layout', 'NumPy / OpenCV: <code>H×W×C</code> · PyTorch: <code>N×C×H×W</code>'],
      ['Gray (BT.601)', '<code>0.299 R + 0.587 G + 0.114 B</code>'],
      ['Model input', 'float in 0–1, then normalised per channel (ImageNet mean <code>[0.485, 0.456, 0.406]</code>)']
    ],
    pitfalls: [
      '<code>cv2.imread</code> returns <b>BGR</b>, not RGB: convert with <code>cv2.cvtColor(img, cv2.COLOR_BGR2RGB)</code> before using RGB models.',
      'uint8 arithmetic wraps around: <code>np.uint8(200) + np.uint8(100)</code> is 44. Cast to float or use saturating <code>cv2.add</code>.',
      'Indexing is <code>img[row, col]</code> = <code>img[y, x]</code>, while OpenCV points and sizes are <code>(x, y)</code> / <code>(w, h)</code>.',
      'Feeding a pretrained model without the same resize and mean/std normalisation it was trained with silently hurts accuracy.'
    ],
    uses: [
      'Every vision pipeline: decode → convert colour space → resize → normalise → tensor.',
      'Simple colour segmentation in HSV space (e.g. picking out a green screen or ripe fruit).',
      'Medical and depth images: 1 channel, often 16-bit, which need their own scaling.'
    ],
    interview: [
      { q: 'What shape does a batch of 32 RGB 224×224 images have in PyTorch?', a: '<code>(32, 3, 224, 224)</code>: N, C, H, W. NumPy/PIL images are H×W×C, so you <code>permute(2, 0, 1)</code> (or use <code>ToTensor</code>) when converting.' },
      { q: 'Why does grayscale weight green the most?', a: 'Human eyes are most sensitive to green light, so the luma weights (0.587 for G) approximate perceived brightness rather than a plain average.' },
      { q: 'Your model works in testing but fails on images loaded with OpenCV. Likely cause?', a: 'Channel order: OpenCV loads BGR, so red and blue are swapped compared with the RGB data the model was trained on.' }
    ]
  },

  'edge-detection': {
    facts: [
      ['Cost', '<code>O(H·W·k²)</code> for a k×k kernel; Sobel is separable: [1 2 1]ᵀ · [−1 0 1]'],
      ['Magnitude', '<code>√(Gx² + Gy²)</code>, direction <code>atan2(Gy, Gx)</code>'],
      ['Canny steps', 'Gaussian blur → Sobel → non-max suppression → hysteresis (e.g. <code>cv2.Canny(img, 100, 200)</code>)'],
      ['Output depth', 'use <code>cv2.CV_64F</code> or <code>CV_16S</code>: gradients can be negative']
    ],
    pitfalls: [
      'Using <code>ddepth=cv2.CV_8U</code> clips negative gradients to 0, so you only see dark-to-bright edges.',
      'Derivatives amplify noise; blur first (Canny builds this in) or you get speckled edges.',
      'Fixed thresholds do not transfer between lighting conditions; tune them or use a ratio (Canny high ≈ 2–3 × low).'
    ],
    uses: [
      'Document scanners: find the page outline before perspective-correcting it.',
      'Lane detection and industrial inspection (cracks, part outlines).',
      'Hand-crafted features such as HOG are histograms of these gradients.'
    ],
    interview: [
      { q: 'Why does the Sobel kernel have a 2 in the middle row?', a: 'It combines a derivative in one direction with a [1 2 1] smoothing in the other, which makes it less sensitive to noise than a plain difference.' },
      { q: 'What does non-max suppression do in Canny?', a: 'It thins edges to one pixel wide by keeping a pixel only if its gradient magnitude is the largest along the gradient direction.' },
      { q: 'How do edge filters relate to CNNs?', a: 'A convolution layer learns its own kernels; first-layer filters of trained CNNs usually look like edge and colour-blob detectors similar to Sobel and Gabor filters.' }
    ]
  },

  'data-augmentation': {
    facts: [
      ['When', 'on the fly, a new random variant every epoch (CPU <code>DataLoader</code> workers or GPU)'],
      ['Defaults', '<code>RandomResizedCrop(224)</code> uses scale <code>(0.08, 1.0)</code>; flip p = 0.5'],
      ['Stronger recipes', 'RandAugment, AutoAugment, Mixup, CutMix'],
      ['Eval', 'validation/test use a fixed resize + centre crop, no randomness']
    ],
    pitfalls: [
      'Transforms that change the label: flipping text or arrows, rotating a 6 into a 9, mirroring “left” vs “right” classes.',
      'For detection and segmentation the boxes and masks must get exactly the same geometric transform as the image.',
      'Augmenting the validation set makes metrics noisy and not comparable between runs.',
      'Too-strong augmentation can make the training task harder than reality and cause underfitting.'
    ],
    uses: [
      'Small datasets (medical, industrial defects) where collecting more labels is expensive.',
      'Self-supervised learning: SimCLR learns by matching two augmented views of the same image.',
      'Test-time augmentation (TTA): average predictions over flips/crops for a small accuracy gain.'
    ],
    interview: [
      { q: 'When would horizontal flip hurt?', a: 'When orientation carries meaning: reading text, digits, road signs with arrows, or classes defined by left/right.' },
      { q: 'Why is augmentation a form of regularisation?', a: 'It enlarges the effective training set with label-preserving variations, so the model cannot memorise exact pixels and must learn invariant features.' },
      { q: 'What is Mixup?', a: 'It trains on blends of two images, <code>λ·x₁ + (1−λ)·x₂</code>, with the labels blended by the same λ, which smooths decision boundaries.' }
    ]
  },

  'object-detection': {
    facts: [
      ['Output', 'per object: box, class, confidence score'],
      ['IoU', '<code>area(A ∩ B) / area(A ∪ B)</code>, from 0 to 1'],
      ['NMS IoU threshold', 'typically 0.45–0.7; greedy NMS is <code>O(n²)</code> worst case'],
      ['Metrics', 'VOC: mAP@0.5 · COCO: mAP@[0.5:0.95], averaged over 10 IoU thresholds']
    ],
    pitfalls: [
      'Mixing box formats: <code>(x1, y1, x2, y2)</code> vs <code>(x, y, w, h)</code> vs normalised <code>(cx, cy, w, h)</code>.',
      'Class-agnostic NMS deletes a correct box when two different objects overlap; run NMS per class (<code>batched_nms</code>).',
      'In crowds, NMS removes true objects that overlap heavily; Soft-NMS lowers their scores instead.',
      'Reporting accuracy instead of mAP: detection needs both localisation (IoU) and ranking by score.'
    ],
    uses: [
      'Self-driving perception: cars, pedestrians, traffic lights.',
      'Retail shelf monitoring, warehouse counting, document layout analysis.',
      'Video surveillance and sports tracking (detect, then track across frames).'
    ],
    interview: [
      { q: 'What does mAP measure?', a: 'For each class, the area under the precision–recall curve when detections are ranked by score (a match needs IoU ≥ threshold); mAP averages that over classes (and, in COCO, over IoU thresholds).' },
      { q: 'Why is NMS needed?', a: 'Detectors fire many overlapping boxes on the same object; NMS keeps the highest-scoring one and removes others above an IoU threshold so each object is reported once.' },
      { q: 'Two-stage vs one-stage detectors?', a: 'Two-stage (Faster R-CNN) proposes regions then classifies each, usually more accurate; one-stage (YOLO, SSD, RetinaNet) predicts densely in one pass and is faster.' }
    ]
  },

  'segmentation': {
    facts: [
      ['Kinds', '<b>semantic</b> (class per pixel) · <b>instance</b> (separate each object) · <b>panoptic</b> (both)'],
      ['Output', 'logits <code>N×C×H×W</code> → <code>argmax(dim=1)</code> → mask <code>N×H×W</code>'],
      ['mIoU', 'mean over classes of <code>TP / (TP + FP + FN)</code>'],
      ['Dice', '<code>2|A ∩ B| / (|A| + |B|)</code>, common in medical imaging']
    ],
    pitfalls: [
      'Resizing masks with bilinear interpolation creates invalid in-between class ids; always use <b>nearest</b>.',
      'Background dominates the pixels, so pixel accuracy looks great while small classes fail; report mIoU, use weighted CE or Dice loss.',
      'Augmenting the image but not the mask with the same crop/flip misaligns every label.'
    ],
    uses: [
      'Medical imaging: tumour and organ outlines (U-Net was designed for this).',
      'Autonomous driving: drivable road, lanes, sidewalks.',
      'Portrait mode and background removal; satellite land-cover maps.'
    ],
    interview: [
      { q: 'Semantic vs instance segmentation?', a: 'Semantic gives every pixel a class (all cats share one label); instance also separates objects (cat #1 vs cat #2), e.g. Mask R-CNN.' },
      { q: 'Why does U-Net use skip connections?', a: 'Downsampling loses fine spatial detail; skips copy high-resolution encoder features to the decoder so boundaries come out sharp.' },
      { q: 'Why prefer mIoU over pixel accuracy?', a: 'Pixel accuracy is dominated by large classes like background; mIoU weights every class equally and penalises both false positives and misses.' }
    ]
  },

  'vision-transformer': {
    facts: [
      ['Tokens', '224² image, 16² patches → 14 × 14 = 196 (+1 [CLS] = 197)'],
      ['ViT-B/16', '12 layers, D = 768, 12 heads, ~86M parameters'],
      ['Cost', 'self-attention is <code>O(N²)</code> in tokens: halving patch size gives 4× tokens, ~16× attention cost'],
      ['Data', 'beats CNNs mainly with large pre-training (ImageNet-21k, JFT-300M) or strong augmentation (DeiT)']
    ],
    pitfalls: [
      'Changing input resolution changes the token count; position embeddings must be interpolated to the new grid.',
      'Training from scratch on small datasets: ViT lacks the locality bias of convolutions and overfits without pre-training or heavy augmentation.',
      'Memory grows quadratically with tokens, so high-resolution inputs need windowed attention (Swin) or larger patches.'
    ],
    uses: [
      'Image encoder in CLIP and many multimodal LLMs.',
      'Backbone for self-supervised models (DINO, MAE) and Segment Anything (SAM).',
      'Detection and segmentation backbones (ViTDet, Swin).'
    ],
    interview: [
      { q: 'What is the [CLS] token for?', a: 'A learnable token prepended to the patch sequence; after the encoder its output summarises the image and feeds the classification head (global average pooling of patch tokens is a common alternative).' },
      { q: 'Why does ViT need more data than a CNN?', a: 'CNNs build in locality and translation equivariance; ViT must learn these from data, so it needs large-scale pre-training or strong augmentation and distillation.' },
      { q: 'How is the patch embedding implemented?', a: 'As a Conv2d with kernel size = stride = patch size (16), which is exactly a linear projection of each flattened 16×16×3 patch.' }
    ]
  },

  'yolo': {
    facts: [
      ['Output', '<code>S×S×(B·5 + C)</code>: YOLOv1 = 7×7×(2·5 + 20) = 7×7×30 = 1,470 numbers, 98 boxes'],
      ['YOLOv1', '448×448 input, 63.4 mAP on VOC 2007 at 45 fps'],
      ['Later versions', 'v2/v3 add anchor boxes and multiple scales; v8+ are anchor-free'],
      ['Typical thresholds', 'confidence 0.25, NMS IoU 0.45 (YOLOv5 defaults)']
    ],
    pitfalls: [
      'YOLOv1 cells predict only one class each, so small objects in groups (a flock of birds) get missed.',
      'Coordinates are relative: x, y are offsets in the cell and w, h fractions of the image; forgetting to undo letterbox padding misplaces boxes.',
      'Too low a confidence threshold floods NMS with boxes and slows post-processing; too high lowers recall.'
    ],
    uses: [
      'Real-time video analytics: traffic, retail footfall, sports.',
      'Edge devices and robots (Jetson, phones, drones) where latency matters.',
      'Fast labelling pipelines and industrial counting / inspection.'
    ],
    interview: [
      { q: 'YOLOv2 on COCO uses a 13×13 grid, 5 anchors and 80 classes. Output depth?', a: 'In v2 each anchor has its own class scores: 5 × (5 + 80) = 425, so the output is 13×13×425.' },
      { q: 'What does objectness mean?', a: 'The predicted confidence that a box contains any object (trained toward IoU with the ground truth); it is multiplied by the class probability to get the final score.' },
      { q: 'Why is YOLO faster than Faster R-CNN?', a: 'It skips the separate region-proposal and per-region classification stages and predicts all boxes and classes in one dense forward pass.' }
    ]
  },

  'feature-matching': {
    facts: [
      ['Descriptors', 'ORB: 256-bit binary, Hamming distance · SIFT: 128 floats, L2 distance'],
      ['Ratio test', 'keep if <code>d1 &lt; r · d2</code>, r ≈ 0.7–0.8 (Lowe)'],
      ['Homography', '3×3 matrix, 8 degrees of freedom, needs ≥ 4 point matches'],
      ['RANSAC iterations', '<code>N = log(1−p) / log(1−wˢ)</code>: p = 0.99, inlier ratio w = 0.5, s = 4 → 72']
    ],
    pitfalls: [
      'Using <code>NORM_L2</code> with ORB: binary descriptors must use <code>NORM_HAMMING</code>.',
      '<code>BFMatcher(..., crossCheck=True)</code> with <code>knnMatch(k=2)</code> breaks the ratio test; use one or the other.',
      'A homography is only exact for a planar object or a camera that purely rotates; general 3D scenes need the fundamental/essential matrix.',
      'With fewer than 4 good matches <code>findHomography</code> returns <code>None</code>; always check the inlier count in <code>mask</code>.'
    ],
    uses: [
      'Panorama stitching (warp every photo into one plane).',
      'Augmented reality on posters, book covers and markers.',
      'Visual odometry / SLAM and image retrieval (find this object in a database).'
    ],
    interview: [
      { q: 'Why use a ratio test instead of a fixed distance threshold?', a: 'Distances vary by image and texture; if the best match is not clearly better than the second best, the match is ambiguous (repeated pattern) and likely wrong.' },
      { q: 'Why is RANSAC needed for the homography?', a: 'Least squares on all matches is pulled badly by outliers; RANSAC fits minimal 4-point samples and keeps the model with the most inliers within a pixel threshold.' },
      { q: 'Homography vs affine transform?', a: 'Affine (6 DOF) keeps parallel lines parallel; a homography (8 DOF) also models perspective, where parallel lines can converge.' }
    ]
  },

  'clip': {
    facts: [
      ['Training data', '400M web image–text pairs, batch 32,768'],
      ['Embedding', '512-d (ViT-B/32), 768-d (ViT-L/14), L2-normalised; similarity = cosine'],
      ['Temperature', 'learned; initialised to 0.07 and logit scale capped at 100'],
      ['Zero-shot ImageNet', '76.2% top-1 (ViT-L/14 @ 336 px) without seeing ImageNet labels']
    ],
    pitfalls: [
      'Prompt wording matters: “a photo of a {c}” and averaging several templates beats the bare class name by several points.',
      'Forgetting to L2-normalise before the dot product makes scores depend on vector length.',
      'Weak at counting, fine-grained classes and spatial relations (“left of”); it can be fooled by text written on the object.',
      'Web data carries social biases into the embeddings; audit before using it for decisions about people.'
    ],
    uses: [
      'Zero-shot classification and text-to-image search / retrieval.',
      'Text encoder conditioning image generators (Stable Diffusion v1 uses CLIP ViT-L/14 text).',
      'Dataset filtering by image–caption score (LAION) and open-vocabulary detection (OWL-ViT).'
    ],
    interview: [
      { q: 'Why is the CLIP loss symmetric?', a: 'Cross-entropy over rows trains image→text retrieval and over columns trains text→image; averaging both aligns the two encoders in both directions.' },
      { q: 'Why does CLIP need such large batches?', a: 'Every other caption in the batch is a negative; more negatives make the contrastive task harder and the embeddings more discriminative.' },
      { q: 'How does zero-shot classification work?', a: 'Turn each class name into a text prompt, embed the prompts and the image, and pick the class whose text embedding has the highest cosine similarity (softmax gives probabilities).' }
    ]
  }
};
