/* Fine-Tuning track — cheat sheet (all 12 lessons) + mini project (rendered by renderResource in player.js).
 * Written by builder B. Prices and companies in the lessons are fictional examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Prompt, RAG or fine-tune?',
      rows: [
        ['Prompting', 'Change the input only: fastest to try, no training, but a long prompt is paid for on every call'],
        ['RAG', 'Fetch documents at question time: for facts that change or must be cited'],
        ['Fine-tuning', 'Change the weights with many examples: for a stable format, style, tone or labelling task'],
        ['Order to try', 'Prompt → prompt + examples → RAG (missing facts) → fine-tune (behaviour still wrong)'],
        ['Rule of thumb', 'Fine-tune the <b>behaviour</b>; retrieve or look up the <b>facts</b>']
      ]
    },
    {
      h: 'Training data',
      rows: [
        ['Format', 'Chat-format <b>JSONL</b>: one example per line, a list of system / user / assistant messages'],
        ['Clean', 'Drop empty and duplicate rows (normalised text), mask personal data, remove stale facts'],
        ['Split', 'Hold out 10–20% for validation <b>after</b> de-duplication; split by date when data arrives over time'],
        ['Quality over size', 'Hundreds to thousands of clean, consistent examples beat many noisy ones']
      ]
    },
    {
      h: 'Supervised fine-tuning (SFT)',
      rows: [
        ['SFT', 'Train on (prompt, ideal answer) pairs with the normal next-token loss'],
        ['Loss mask', 'Prompt tokens get weight 0; only the answer tokens are learned'],
        ['Cross-entropy', '<code>−log p(right token)</code>: 0 when sure and right, large when the right token was unlikely'],
        ['Teacher forcing', 'At each position the model sees the true previous tokens, not its own guesses']
      ]
    },
    {
      h: 'LoRA, QLoRA & memory',
      rows: [
        ['LoRA', 'Freeze the base; train small matrices B·A beside chosen layers. Params per matrix = <code>r × (d_in + d_out)</code>'],
        ['Adapters', 'One base in memory, many adapters (per customer or task); or merge <code>W + B·A</code> for serving'],
        ['Full FT memory', '≈ 16 B per parameter (weight 2 + grad 2 + fp32 copy 4 + Adam 8) + activations: 7B → ~112 GB + activations'],
        ['LoRA memory', 'Frozen base 2 B / param + 16 B per adapter param + activations: 7B → ~18 GB'],
        ['QLoRA', 'Frozen base stored in 4 bits (0.5 B / param), adapters in 16-bit: 7B → ~8 GB; a little slower per step'],
        ['Out of memory?', 'Gradient checkpointing, smaller micro-batch + gradient accumulation, shorter sequences']
      ]
    },
    {
      h: 'Hyperparameters, overfitting & forgetting',
      rows: [
        ['Steps', '<code>steps per epoch = examples ÷ batch size</code>; fine-tunes often use 1–3 epochs'],
        ['Learning rate', 'Warm up, then decay. Rough starts: LoRA ~1e-4 to 2e-4, full fine-tuning ~1e-5'],
        ['Overfitting', 'Training loss falls while validation loss rises: stop early, fewer epochs'],
        ['Forgetting', 'A narrow fine-tune hurts general skills: mix in general data, lower the LR, use LoRA']
      ]
    },
    {
      h: 'Evaluating a fine-tune',
      rows: [
        ['Baseline', 'Beat the base model <b>with your best prompt</b> (and RAG), not the raw base'],
        ['Leak check', 'Remove eval items that match training items after normalising; score only the clean set'],
        ['Paired view', 'Same items, both models: count wins and losses, and read the losses'],
        ['Regression suite', 'Fixed general skills (format, safety, reasoning) with a maximum allowed drop'],
        ['Gate', 'Clean task win <b>and</b> no blocking regression → ship; otherwise re-train and re-run the same gate']
      ]
    },
    {
      h: 'Synthetic data',
      rows: [
        ['Teacher', 'A stronger model writes candidates from a few real seeds'],
        ['Filters', 'Valid format + label → near-duplicates → length → second-labeller agreement (expect to drop ~40%+)'],
        ['Balance', 'Cap common labels; write seeds for rare ones'],
        ['Checks', 'Human spot check of a random sample against a quality gate (e.g. ≥ 90%)'],
        ['Never', 'Synthetic items in the eval set; record the teacher and check its terms allow training on outputs']
      ]
    },
    {
      h: 'In production',
      rows: [
        ['Classifier', 'Time-based split, per-class recall, confidence threshold → unsure items to people, retrain on a schedule'],
        ['Brand voice', 'Style guide → automatic checks + blind preference test; prices and other facts come from a lookup'],
        ['Cost per request', '<code>(in_tokens × in_price + out_tokens × out_price) / 1e6</code>'],
        ['Break-even', '<code>fixed monthly cost ÷ (cost per request saved)</code>: below it, keep prompting'],
        ['Hidden costs', 'Labelling, evals per retrain, re-tuning when the base model is retired, on-call for own GPUs']
      ]
    }
  ],
  project: {
    title: 'Fine-tune a tiny classifier head and beat a prompt',
    intro: 'Put the track into practice on a laptop: train a small classifier <b>head</b> on top of frozen text embeddings — the same idea as an adapter on a frozen model — and compare it with a prompt-only baseline on held-out examples. The starter uses only Python and numpy: <code>embed()</code> is a stand-in hashing encoder and <code>prompt_only()</code> is a stand-in for a prompted LLM, so it runs offline. Swap in a real embedding model and a real prompt later.',
    steps: [
      '<b>Run the starter.</b> It trains a softmax head on 18 support tickets and prints the accuracy of the head and of the prompt-only baseline on 6 held-out tickets.',
      '<b>Grow the data.</b> Write 20 more tickets per label in your own words. De-duplicate them with a normalised key and keep a held-out test set you never train on.',
      '<b>Check for leaks.</b> Make sure no test ticket matches a training ticket after lower-casing and collapsing spaces.',
      '<b>Tune.</b> Try three learning rates and three epoch counts. Keep a validation split and pick the setting by validation accuracy, not test accuracy.',
      '<b>Read the errors.</b> Print a confusion table (true label × predicted label) for both models and read every miss.',
      '<b>Add a threshold.</b> Route predictions with softmax confidence below a threshold to “human”. Report the share auto-routed and their accuracy.',
      '<b>Decide.</b> Write three lines: which approach you would ship, at what threshold, and what you would watch after launch.'
    ],
    starter: [
      'import zlib',
      'import numpy as np',
      '',
      'LABELS = ["billing", "shipping", "account"]',
      'DATA = [',
      '    ("I was charged twice this month", 0),',
      '    ("refund the extra payment please", 0),',
      '    ("my invoice has the wrong amount", 0),',
      '    ("why is my card billed again", 0),',
      '    ("please send a copy of my receipt", 0),',
      '    ("the price on my bill is too high", 0),',
      '    ("where is my parcel", 1),',
      '    ("the courier has not arrived yet", 1),',
      '    ("package says delivered, not here", 1),',
      '    ("change the delivery address", 1),',
      '    ("tracking number does not work", 1),',
      '    ("the box arrived late and damaged", 1),',
      '    ("I cannot log in to my profile", 2),',
      '    ("reset my password please", 2),',
      '    ("how do I change my email address", 2),',
      '    ("my login code never arrives", 2),',
      '    ("delete my profile and data", 2),',
      '    ("two step sign in keeps failing", 2),',
      ']',
      'TEST = [',
      '    ("I got billed twice for one order", 0),',
      '    ("money taken from my card again", 0),',
      '    ("parcel still not delivered", 1),',
      '    ("courier left the package outside", 1),',
      '    ("forgot my password", 2),',
      '    ("cannot sign in after the update", 2),',
      ']',
      'D = 64',
      '',
      'def embed(text):          # stand-in encoder',
      '    v = np.zeros(D)',
      '    for w in text.lower().split():',
      '        h = zlib.crc32(w.encode())',
      '        v[h % D] += 1.0',
      '    n = np.linalg.norm(v)',
      '    return v / n if n else v',
      '',
      'def prompt_only(text):    # stand-in "LLM"',
      '    t = text.lower()',
      '    if "bill" in t or "charge" in t:',
      '        return 0',
      '    if "parcel" in t or "deliver" in t:',
      '        return 1',
      '    return 2',
      '',
      'def softmax(z):',
      '    z = z - z.max(axis=1, keepdims=True)',
      '    e = np.exp(z)',
      '    return e / e.sum(axis=1, keepdims=True)',
      '',
      'def train_head(X, y, lr=0.5, epochs=200):',
      '    W = np.zeros((D, len(LABELS)))',
      '    b = np.zeros(len(LABELS))',
      '    Y = np.eye(len(LABELS))[y]',
      '    for _ in range(epochs):',
      '        P = softmax(X @ W + b)',
      '        G = (P - Y) / len(X)',
      '        W -= lr * X.T @ G',
      '        b -= lr * G.sum(axis=0)',
      '    return W, b',
      '',
      'def accuracy(pred, y):',
      '    hits = np.array(pred) == y',
      '    return float(hits.mean())',
      '',
      'X = np.array([embed(t) for t, _ in DATA])',
      'y = np.array([l for _, l in DATA])',
      'Xt = np.array([embed(t) for t, _ in TEST])',
      'yt = np.array([l for _, l in TEST])',
      '',
      'W, b = train_head(X, y)',
      'head = list((Xt @ W + b).argmax(axis=1))',
      'base = [prompt_only(t) for t, _ in TEST]',
      'print("prompt-only:", accuracy(base, yt))',
      'print("tuned head: ", accuracy(head, yt))'
    ].join('\n'),
    lang: 'python',
    stretch: [
      '<b>Synthetic data:</b> write 5 seeds per label, generate paraphrases (by hand or with a template), filter near-duplicates and see if test accuracy moves.',
      '<b>Forgetting check:</b> add a fourth label later, fine-tune only on it, and measure how accuracy on the first three labels changes; then mix old data back in.',
      '<b>Cost sheet:</b> assume prices per request for both approaches and compute the monthly break-even volume.',
      '<b>Real embeddings:</b> replace <code>embed()</code> with a sentence-embedding model and compare.'
    ]
  }
};
