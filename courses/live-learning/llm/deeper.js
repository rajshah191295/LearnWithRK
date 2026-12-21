/* Transformers & LLMs track — "Go deeper" notes for every lesson (core + advanced).
 * Rendered under the player by LL.mountTrack (see renderDeeper in assets/js/player.js). */
window.LL_DEEPER = {
  'tokenization': {
    facts: [
      ['Typical vocab size', '~32k – 200k tokens'],
      ['Rule of thumb (English)', '1 token ≈ 4 characters ≈ ¾ of a word'],
      ['BPE training', 'Repeatedly merge the most frequent adjacent pair into a new token'],
      ['Embedding table', '<code>vocab × d_model</code>, e.g. 50,257 × 768 ≈ 38.6M params']
    ],
    pitfalls: [
      'Spaces are usually part of the token: <code>" cat"</code> and <code>"cat"</code> have different IDs.',
      'Numbers and rare words split unpredictably, which hurts digit arithmetic and letter counting.',
      'Many non-English languages need more tokens per word, so they cost more and fill the context faster.',
      'A model only works with the exact tokenizer it was trained with — never mix them.'
    ],
    uses: [
      'Budgeting cost and context length, both measured in tokens.',
      'Byte-level BPE encodes any Unicode text with no unknown-token fallback.',
      'Adding special tokens (e.g. chat role markers) for instruction formats.'
    ],
    interview: [
      { q: 'Why subword tokens instead of words or characters?', a: 'Words need a huge vocabulary and still miss rare words; characters make sequences very long. Subwords keep a fixed vocabulary, handle any word by splitting it, and keep sequences short.' },
      { q: 'Why do LLMs struggle to count the letters in a word?', a: 'The model sees a few token IDs, not individual characters, so spelling details are only indirectly available.' },
      { q: 'What does byte-level BPE add?', a: 'Its base vocabulary is the 256 byte values, so any string can be encoded and there is never an <code>&lt;unk&gt;</code> token.' }
    ]
  },

  'positional-encoding': {
    facts: [
      ['Sinusoidal formula', '<code>PE(pos, 2i) = sin(pos / 10000<sup>2i/d</sup>)</code>, cosine for odd dims'],
      ['Combined with tokens', 'Added element-wise to the embedding (same size <code>d</code>)'],
      ['Learned parameters', 'None for sinusoidal; learned absolute tables need <code>max_len × d</code>'],
      ['Common alternatives', 'Learned absolute, <b>RoPE</b> (rotates q and k), ALiBi (distance bias)']
    ],
    pitfalls: [
      'Without positions, self-attention treats the input as a bag of tokens — word order is lost.',
      'Quality often drops on sequences longer than those seen in training.',
      'With a KV cache, each new token must get its true position (offset), not position 0.'
    ],
    uses: [
      'Every Transformer needs some position signal.',
      'RoPE is widely used in modern decoder-only LLMs.',
      'RoPE scaling / position interpolation to extend a model’s context window.'
    ],
    interview: [
      { q: 'Why does a Transformer need positional encoding?', a: 'Self-attention is permutation-equivariant: shuffling the inputs just shuffles the outputs. Position information has to be injected explicitly.' },
      { q: 'Why sines and cosines at many frequencies?', a: 'Each dimension pair has a different wavelength, giving every position a unique pattern, and <code>PE(pos + k)</code> is a linear function of <code>PE(pos)</code>, which makes relative offsets easy to learn.' },
      { q: 'How does RoPE differ from additive encodings?', a: 'RoPE rotates query and key vectors by a position-dependent angle, so their dot product depends only on the relative distance between tokens.' }
    ]
  },

  'multi-head-attention': {
    facts: [
      ['Formula', '<code>softmax(QKᵀ / √d_k) · V</code>'],
      ['Cost', 'O(n²·d) time; n × n score matrix per head'],
      ['Head size', '<code>d_k = d_model / h</code>, e.g. 768 / 12 = 64'],
      ['Parameters', '≈ 4·d² per layer (Q, K, V and output projections)']
    ],
    pitfalls: [
      'Forgetting the <code>√d_k</code> scaling saturates the softmax and stalls gradients.',
      'A missing causal mask lets a decoder peek at future tokens during training.',
      'Memory grows quadratically with sequence length, and the KV cache grows linearly per token.'
    ],
    uses: [
      'The core of every Transformer layer (self-attention).',
      'Cross-attention in encoder–decoder models, e.g. translation.',
      'Grouped-/multi-query attention shares K,V across heads to shrink the KV cache.',
      'FlashAttention computes exact attention with far less memory traffic.'
    ],
    interview: [
      { q: 'Why divide by √d_k?', a: 'Dot products of random d_k-dimensional vectors have variance ∝ d_k; scaling keeps the logits in a range where softmax still has useful gradients.' },
      { q: 'Why several heads instead of one big one?', a: 'Each head attends in its own learned subspace, so different heads can track different relationships, at roughly the same cost as one full-width head.' },
      { q: 'What is the complexity of self-attention?', a: 'O(n²·d) compute and O(n²) memory for the scores, which is why long contexts are expensive.' }
    ]
  },

  'transformer-block': {
    facts: [
      ['Pre-norm block', '<code>x = x + Attn(LN(x))</code>; <code>x = x + FFN(LN(x))</code>'],
      ['FFN width', 'Usually 4·d hidden units → ≈ 8·d² params'],
      ['Params per block', '≈ 12·d² (4·d² attention + 8·d² FFN)'],
      ['Example', '12 blocks × 12·768² ≈ 85M params (GPT-2 small, excluding embeddings)']
    ],
    pitfalls: [
      'Post-norm (norm after the residual add) is harder to train in deep stacks; pre-norm is more stable.',
      'Removing residual connections makes deep stacks very hard to optimise.',
      'LayerNorm normalises each token over its features — it is not BatchNorm.'
    ],
    uses: [
      'Decoder-only stacks for GPT-style LLMs.',
      'Encoder stacks such as BERT for classification and embeddings.',
      'Vision Transformers apply the same block to image patches.'
    ],
    interview: [
      { q: 'What do residual connections buy you?', a: 'A direct gradient path through the network, and each block only needs to learn a refinement of its input.' },
      { q: 'Pre-norm vs post-norm?', a: 'Pre-norm normalises the input to each sub-layer and keeps the residual stream untouched, which trains more stably for deep models; post-norm was the original design.' },
      { q: 'What does the feed-forward layer do?', a: 'It is a per-token MLP applied at every position independently; it holds about two-thirds of the block’s parameters.' }
    ]
  },

  'next-token': {
    facts: [
      ['Output', 'Softmax over the whole vocabulary at the last position'],
      ['KV cache size', '2 × layers × tokens × d_model values per sequence'],
      ['Per-step cost with cache', 'O(n·d) attention for the new token instead of reprocessing the prefix'],
      ['Phases', '<b>Prefill</b> (whole prompt in parallel) then <b>decode</b> (one token per pass)']
    ],
    pitfalls: [
      '<b>Hallucination</b>: the model predicts plausible tokens, not verified facts.',
      'Greedy decoding can fall into repetitive loops.',
      'Prompt + generated tokens must fit in the context window.',
      'For long contexts, KV-cache memory — not weights — often limits batch size.'
    ],
    uses: [
      'Chat, code completion and any text generation.',
      'Speculative decoding: a small draft model proposes tokens the big model verifies in one pass.',
      'Streaming responses token by token.'
    ],
    interview: [
      { q: 'Why is generating tokens slower than reading the prompt?', a: 'The prompt is processed in one parallel pass, but output tokens are produced one forward pass at a time, and each pass is usually memory-bandwidth bound.' },
      { q: 'What is the KV cache?', a: 'Stored keys and values of all previous tokens, so each new step only computes K, V for the newest token and attends to the cache.' },
      { q: 'What is teacher forcing?', a: 'During training the model is fed the true previous tokens and predicts every next token in parallel; at inference it must consume its own predictions.' }
    ]
  },

  'sampling': {
    facts: [
      ['Temperature', '<code>p = softmax(z / T)</code>; T→0 is greedy, T&gt;1 flattens'],
      ['Top-k', 'Keep the k most likely tokens, renormalise'],
      ['Top-p (nucleus)', 'Keep the smallest set whose cumulative probability ≥ p'],
      ['Typical settings', 'T ≈ 0.7–1.0, top-p ≈ 0.9–0.95 for open-ended text']
    ],
    pitfalls: [
      'High temperature on code or factual answers increases errors and invented details.',
      'T = 0 is not always bit-for-bit reproducible in practice (floating-point and batching effects).',
      'A fixed top-k is too narrow for flat distributions and too wide for peaked ones.'
    ],
    uses: [
      'Low temperature / greedy for extraction, classification and code.',
      'Higher temperature for brainstorming and creative writing.',
      'Sampling several answers for self-consistency voting or best-of-n.'
    ],
    interview: [
      { q: 'What does temperature do mathematically?', a: 'It divides the logits before softmax: T &lt; 1 sharpens the distribution toward the top token, T &gt; 1 spreads probability to unlikely tokens.' },
      { q: 'Top-k vs top-p?', a: 'Top-k keeps a fixed number of candidates; top-p adapts the number to the distribution’s shape — few when the model is confident, many when it is not.' },
      { q: 'Why not always use greedy decoding?', a: 'Greedy text tends to be repetitive and bland, and gives no diversity across samples.' }
    ]
  },

  'llm-training': {
    facts: [
      ['Pretraining loss', 'Next-token cross-entropy over a very large text corpus'],
      ['Training compute', '≈ 6·N·D FLOPs (N params, D tokens)'],
      ['SFT', 'Instruction → response pairs; loss usually on response tokens only'],
      ['RLHF', 'Reward model from human preference pairs, then RL (e.g. PPO) with a KL penalty'],
      ['DPO', 'Optimises preference pairs directly — no separate reward model or RL loop']
    ],
    pitfalls: [
      'Benchmark contamination: test questions leaking into the training data.',
      '<b>Reward hacking</b>: the policy exploits flaws in the reward model.',
      'Catastrophic forgetting when fine-tuning narrowly.',
      'Loss spikes and instability at large scale.'
    ],
    uses: [
      'Turning a base model into an instruction-following assistant.',
      'Domain adaptation (legal, medical, code) by continued pretraining or SFT.',
      'Alignment for helpfulness and safety.'
    ],
    interview: [
      { q: 'Why is pretraining called self-supervised?', a: 'The labels come from the text itself — every next token is a target — so no human labelling is needed.' },
      { q: 'Why add a KL penalty in RLHF?', a: 'It keeps the policy close to the SFT model, limiting reward hacking and preserving language quality.' },
      { q: 'How does DPO differ from RLHF with PPO?', a: 'DPO turns preference pairs into a simple classification-style loss on the policy itself, skipping the reward model and the RL sampling loop.' }
    ]
  },

  'rag': {
    facts: [
      ['Pipeline', 'chunk → embed → index → retrieve top-k → prompt → generate'],
      ['Similarity', 'Cosine: <code>a·b / (‖a‖‖b‖)</code>'],
      ['Chunk size', 'Typically a few hundred tokens, often with overlap'],
      ['Search at scale', 'Approximate nearest neighbour indexes (e.g. HNSW, IVF)']
    ],
    pitfalls: [
      'Poor chunking splits a fact across chunks so neither is retrieved.',
      'Irrelevant retrieved text can lead to confident wrong answers.',
      'Long contexts: models may overlook facts buried in the middle.',
      'Retrieved documents can contain prompt-injection text; treat them as data.'
    ],
    uses: [
      'Question answering over internal documents with citations.',
      'Customer-support assistants grounded in help articles.',
      'Keeping answers current without retraining the model.'
    ],
    interview: [
      { q: 'RAG or fine-tuning for new knowledge?', a: 'RAG for facts that change or need citations; fine-tuning mainly changes behaviour, style or format and is costly to refresh.' },
      { q: 'What is hybrid search?', a: 'Combining keyword scoring (e.g. BM25) with dense-vector similarity, often followed by a reranker, to catch both exact terms and paraphrases.' },
      { q: 'How do you evaluate a RAG system?', a: 'Separately: retrieval quality (recall@k of the right chunks) and answer quality (faithfulness to the retrieved context, correctness).' }
    ]
  },

  'lora': {
    facts: [
      ['Update', '<code>ΔW = B·A</code>, B: d×r, A: r×k, rank ≤ r'],
      ['Trainable params', '<code>r·(d + k)</code> vs <code>d·k</code>: d = k = 4096, r = 8 → 65,536 vs 16,777,216 (0.39%)'],
      ['Scaling', '<code>W′ = W + (α / r)·B·A</code>; common r = 4–64'],
      ['Initialisation', 'A small random, B = 0, so training starts exactly at the base model'],
      ['QLoRA', 'Base weights quantised to 4-bit, adapters trained in higher precision']
    ],
    pitfalls: [
      'Rank too small for a large domain shift underfits.',
      'Changing r without revisiting α and the learning rate changes the effective update size.',
      'Merging adapters into quantised weights can lose precision; merge into full-precision weights.',
      'Adapting too few modules (e.g. only q and v projections) can limit quality.'
    ],
    uses: [
      'Fine-tuning large models on a single GPU.',
      'Serving many task adapters on one shared base model.',
      'Style/character adapters for image diffusion models.'
    ],
    interview: [
      { q: 'Why does LoRA save so much memory?', a: 'Frozen weights need no gradients and no optimizer state — Adam keeps two extra values per trainable parameter — so only the tiny A and B carry that cost.' },
      { q: 'Why initialise B to zero?', a: 'Then <code>B·A = 0</code> and the adapted model starts identical to the pretrained one; training moves it away gradually.' },
      { q: 'Does LoRA slow down inference?', a: 'Not if merged: <code>W′ = W + (α/r)·B·A</code> is a single matrix of the original shape. Keeping adapters separate adds a little compute but allows hot-swapping.' }
    ]
  },

  'mixture-of-experts': {
    facts: [
      ['Router', 'Linear layer d → N scores; keep top-k, softmax over the kept scores'],
      ['Active fraction', 'k / N of expert params per token, e.g. 2 / 8 = 25%'],
      ['Always active', 'Attention, embeddings and the router run for every token'],
      ['Balancing', 'Auxiliary load-balancing loss; optional capacity factor caps tokens per expert']
    ],
    pitfalls: [
      '<b>Router collapse</b>: a few experts get most tokens while others stay untrained.',
      'Memory scales with <b>total</b> params — all experts must be loaded even though few run.',
      'Expert parallelism adds all-to-all communication between devices.',
      'Routers can be numerically unstable; extra regularisation (e.g. a router z-loss) is often used.'
    ],
    uses: [
      'Large sparse LLMs that grow capacity at roughly constant compute per token.',
      'Research models such as GShard (top-2) and Switch Transformer (top-1).',
      'Multilingual / multi-domain models where experts can specialise.'
    ],
    interview: [
      { q: 'Why does MoE cut compute but not memory?', a: 'Each token runs only k experts, so FLOPs follow the active parameters, but every expert must be resident because any token might pick it.' },
      { q: 'Why is a load-balancing loss needed?', a: 'Without it the router tends to favour a few experts early, they improve, and the imbalance reinforces itself; the loss pushes toward even usage.' },
      { q: 'Top-1 vs top-2 routing?', a: 'Top-1 is cheaper and simpler to shard; top-2 blends two experts, which often gives smoother training and better quality at more compute.' }
    ]
  },

  'ai-agents': {
    facts: [
      ['Loop', 'LLM → tool call(s) → execute → append result → repeat'],
      ['Stop condition', 'Reply with no tool calls, or a step / token / time budget is hit'],
      ['Tool definition', 'Name, description and a JSON Schema for the arguments'],
      ['Context growth', 'Every step re-reads the full history, so total tokens grow quickly over long runs']
    ],
    pitfalls: [
      'Hallucinated tool names or malformed arguments — validate against the schema before executing.',
      'Runaway loops — always enforce a maximum number of steps or a budget.',
      '<b>Prompt injection</b> through tool results (web pages, files) — treat outputs as untrusted data.',
      'Tools with side effects (payments, deletes) need permission checks or human confirmation.'
    ],
    uses: [
      'Coding agents that read files, run tests and apply edits.',
      'Support assistants that look up orders or accounts via APIs.',
      'Research assistants that search, read and summarise sources.',
      'Data analysis by generating and running code.'
    ],
    interview: [
      { q: 'How does an LLM actually “call” a tool?', a: 'It only emits structured text (e.g. JSON with a name and arguments). The surrounding program parses it, runs the function and feeds the result back as a message.' },
      { q: 'How do you keep an agent from running forever?', a: 'A max-steps limit plus token, time or cost budgets, and a clear stop condition such as a reply with no tool calls.' },
      { q: 'What is ReAct?', a: 'A prompting pattern that interleaves reasoning steps with actions (tool calls) and their observations until the task is done.' }
    ]
  }
};
