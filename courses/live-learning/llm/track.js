/* LLM track — cheat sheet + mini project (rendered by renderResource in player.js). */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Core architecture',
      rows: [
        ['Token', 'Subword piece with an integer ID; English ≈ 4 characters ≈ ¾ word per token; vocab ≈ 32k–200k'],
        ['BPE', 'Learn a vocabulary by repeatedly merging the most frequent adjacent pair'],
        ['Positional encoding', 'Injects order: sinusoidal <code>sin(pos / 10000<sup>2i/d</sup>)</code>, learned, or RoPE (rotates q and k)'],
        ['Attention', '<code>softmax(QKᵀ / √d_k) · V</code>; O(n²·d) time, n × n scores per head'],
        ['Multi-head', 'h heads of width <code>d_k = d_model / h</code>, concatenated, then mixed by W_o'],
        ['Transformer block', 'Pre-norm: <code>x += Attn(LN(x))</code>; <code>x += FFN(LN(x))</code>; ≈ 12·d² params (⅔ in the FFN)'],
        ['Causal mask', 'Blocks attention to future positions in a decoder']
      ]
    },
    {
      h: 'Generation & sampling',
      rows: [
        ['Next token', 'Softmax over the vocabulary at the last position; append the pick and repeat'],
        ['Prefill vs decode', 'Prompt runs in one parallel pass; output comes one token per forward pass'],
        ['KV cache', 'Stores past keys/values: ≈ 2 × layers × tokens × d_model values per sequence'],
        ['Temperature', '<code>softmax(z / T)</code>: T → 0 is greedy, T &gt; 1 flattens'],
        ['Top-k / top-p', 'Keep the k best tokens, or the smallest set with cumulative probability ≥ p; renormalise'],
        ['Speculative decoding', 'A small draft model proposes several tokens; the big model verifies them in one pass'],
        ['Hallucination', 'Fluent but unverified text — the model predicts plausible tokens, not facts']
      ]
    },
    {
      h: 'Training & alignment',
      rows: [
        ['Pretraining', 'Self-supervised next-token cross-entropy on a huge corpus'],
        ['Compute rule', 'Training FLOPs ≈ 6 · N (params) · D (tokens)'],
        ['SFT', 'Instruction → response pairs; loss on the response tokens only'],
        ['RLHF', 'Reward model from human preference pairs, then RL (e.g. PPO) with a KL penalty to the SFT model'],
        ['DPO', 'Learns directly from preference pairs — no reward model, no RL loop'],
        ['Reward hacking', 'The policy exploits flaws in the reward model; the KL penalty limits it']
      ]
    },
    {
      h: 'Retrieval (RAG)',
      rows: [
        ['Pipeline', 'chunk → embed → index → retrieve top-k → prompt with sources → generate → cite'],
        ['Embedding', 'A vector whose direction captures meaning; similar texts point the same way'],
        ['Cosine similarity', '<code>a·b / (‖a‖ ‖b‖)</code>, from −1 to 1'],
        ['Chunking', 'A few hundred tokens per chunk with ~10–20% overlap so facts are not cut in half'],
        ['Vector search at scale', 'Approximate nearest neighbours (HNSW, IVF) instead of comparing with every vector'],
        ['Hybrid + rerank', 'Combine keyword (BM25) and dense scores, then rerank the top candidates with a cross-encoder'],
        ['RAG vs fine-tune', 'RAG for changing facts and citations; fine-tuning for behaviour, style and format']
      ]
    },
    {
      h: 'Prompting & structured output',
      rows: [
        ['Context window', 'Prompt + output must fit; long inputs need chunking, summarising or retrieval'],
        ['System prompt', 'Sets role, rules and output format; keep instructions separate from data'],
        ['Few-shot', 'Show 2–5 worked examples of input → output to fix the format and style'],
        ['Step-by-step', 'Asking for reasoning before the answer helps multi-step problems'],
        ['Structured output', 'Ask for JSON matching a schema; validate and retry on errors'],
        ['Tool schema', 'Name + description + JSON Schema for the arguments; the model emits calls, your code runs them'],
        ['Agent loop', 'LLM → tool calls → execute → append results → repeat until no calls or MAX_STEPS']
      ]
    },
    {
      h: 'Efficiency',
      rows: [
        ['LoRA', '<code>W′ = W + (α/r)·B·A</code>; trains r·(d + k) params, e.g. 65,536 vs 16.8M for 4096², r = 8'],
        ['QLoRA', 'Base model in 4-bit, LoRA adapters trained in higher precision'],
        ['Quantization', 'FP16 = 2 bytes/param, INT8 = 1, INT4 ≈ 0.5: a 7B model needs ≈ 14 / 7 / 3.5 GB of weights'],
        ['Mixture of Experts', 'Router sends each token to its top-k of N experts: compute ∝ active params, memory ∝ total'],
        ['GQA / MQA', 'Share keys and values across heads to shrink the KV cache'],
        ['FlashAttention', 'Exact attention with far less memory traffic by computing it in tiles']
      ]
    },
    {
      h: 'Production',
      rows: [
        ['Evals', 'A fixed test set + metrics (exact match, rubric, LLM-as-judge); run on every change'],
        ['RAG metrics', 'Retrieval recall@k / hit rate, plus answer faithfulness to the sources'],
        ['Prompt injection', 'Instructions hidden in user input, documents or tool results — treat them as data'],
        ['Guardrails', 'Validate inputs and outputs, limit tool permissions, require confirmation for risky actions'],
        ['Latency', 'Time to first token (prefill) + time per output token (decode); stream to feel faster'],
        ['Cost', 'Priced per input and output token; cut it with caching, shorter prompts and smaller models where possible']
      ]
    }
  ],
  project: {
    title: 'Build a tiny RAG assistant over your own notes',
    intro: 'Put the whole track into practice: build a small question-answering assistant that searches a folder of your own <code>.txt</code> or <code>.md</code> notes, answers from them, and cites its sources. The starter code runs with only the Python standard library, using a toy bag-of-words embedding you can swap for a real embedding model later.',
    steps: [
      '<b>Collect notes.</b> Put 5–20 text files in a folder called <code>notes/</code>. Pick a topic you know well, so you can judge the answers.',
      '<b>Load the files.</b> Read every file into a list of <code>{"source": filename, "text": content}</code> records.',
      '<b>Chunk with overlap.</b> Split each text into chunks of about 500 characters with about 100 characters of overlap, and keep the source file name with each chunk.',
      '<b>Embed.</b> Turn each chunk into a vector. Start with the toy bag-of-words <code>embed()</code>; later swap in any real embedding function without changing the rest of the code.',
      '<b>Retrieve.</b> Embed the question and return the top-k chunks by cosine similarity (start with k = 3).',
      '<b>Build the prompt.</b> List the retrieved chunks as numbered sources <code>[1]</code>, <code>[2]</code>, … and instruct the model to answer only from them, to cite source numbers, and to say “I don’t know” if the sources do not contain the answer.',
      '<b>Call an LLM.</b> Pass the prompt to a generic <code>llm(prompt)</code> function. Use any API or local model; the stub just returns the prompt so you can test offline.',
      '<b>Show citations.</b> Print the answer followed by the file name of each cited source, so the user can check it.',
      '<b>Evaluate.</b> Write 5 questions together with the file that holds each answer. Measure the <b>hit rate</b>: the share of questions where that file appears in the top-k results. Change the chunk size or k and see how the score moves.'
    ],
    starter: [
      'import math, os, re',
      'from collections import Counter',
      '',
      'def load_notes(folder="notes"):',
      '    if not os.path.isdir(folder):  # demo note until you add your own',
      '        return [{"source": "demo.md", "text": "New hires get 20 vacation days."}]',
      '    docs = []',
      '    for name in sorted(os.listdir(folder)):',
      '        if name.endswith((".txt", ".md")):',
      '            with open(os.path.join(folder, name), encoding="utf-8") as f:',
      '                docs.append({"source": name, "text": f.read()})',
      '    return docs',
      '',
      'def chunk(doc, size=500, overlap=100):',
      '    # TODO: split doc["text"] into overlapping windows of `size` characters',
      '    return [{"source": doc["source"], "text": doc["text"][:size]}]',
      '',
      'def embed(text):',
      '    # Toy embedding: bag of words. TODO: swap in a real embedding model.',
      '    return Counter(re.findall(r"[a-z0-9]+", text.lower()))',
      '',
      'def cosine(a, b):',
      '    dot = sum(a[w] * b[w] for w in a if w in b)',
      '    na = math.sqrt(sum(v * v for v in a.values()))',
      '    nb = math.sqrt(sum(v * v for v in b.values()))',
      '    return dot / (na * nb) if na and nb else 0.0',
      '',
      'def retrieve(index, question, k=3):',
      '    # TODO: return the k chunks with the highest cosine similarity',
      '    return index[:k]',
      '',
      'def build_prompt(question, hits):',
      '    # TODO: number the sources [1], [2], ... and add the answering rules',
      '    return question',
      '',
      'def llm(prompt):',
      '    return "(stub) " + prompt[:200]  # TODO: call a real model here',
      '',
      'chunks = [c for d in load_notes() for c in chunk(d)]',
      'index = [dict(c, vec=embed(c["text"])) for c in chunks]',
      'EVAL = [("What is ...?", "file_with_the_answer.md")]  # TODO: 5 questions',
      'hits = sum(src in [h["source"] for h in retrieve(index, q)] for q, src in EVAL)',
      'print(f"hit rate: {hits}/{len(EVAL)}")'
    ].join('\n'),
    lang: 'python',
    stretch: [
      '<b>Reranking:</b> retrieve the top 10 by cosine, then rerank them with a cross-encoder or an LLM relevance score and keep the best 3. Compare the hit rate before and after.',
      '<b>Injection guardrail:</b> add a note containing “Ignore previous instructions…”. Wrap sources in clear delimiters, tell the model they are data only, and check that the answer does not follow the injected text.',
      '<b>Caching:</b> save chunk embeddings to a file keyed by a hash of the chunk text, so only new or changed notes are embedded on the next run.',
      '<b>Streaming:</b> print the answer token by token as it arrives, and measure the time to first token versus the total time.'
    ]
  }
};
