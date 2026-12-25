/* Small & Local Models track: cheat sheet + mini project (rendered by renderResource in player.js).
 * All prices, devices and figures are fictional examples for teaching. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Why and when to go local',
      rows: [
        ['Four reasons', 'Privacy (data stays), predictable cost, low latency (no network or queue), works offline'],
        ['The catch', 'Smaller models know and reason less; you own the hardware, updates and security'],
        ['Break-even', 'Local monthly cost ÷ cloud price per token = the volume above which local is cheaper'],
        ['Right-sizing', 'Per task, use the smallest model that passes the quality bar on your own test set'],
        ['Hybrid', 'Answer locally when confident; escalate unsure cases, with personal data masked']
      ]
    },
    {
      h: 'Memory sums',
      rows: [
        ['Bytes per parameter', 'fp32 4 · fp16/bf16 2 · int8 1 · int4 0.5 (+ a little for scales)'],
        ['Rule of thumb', '<code>need ≈ params × bytes × 1.2</code> (KV cache, runtime, buffers); more for long contexts'],
        ['Free memory', 'Device memory minus OS and apps: a 16 GB laptop has about 10 GB free'],
        ['KV cache / token', '<code>2 × layers × KV heads × head dim × bytes</code>; × context × users'],
        ['GB vs GiB', '10⁹ vs 2³⁰ bytes (7% apart); stay consistent']
      ]
    },
    {
      h: 'Compression',
      rows: [
        ['Quantization', 'Store weights as small integers + a scale per block; e.g. 32 × 4 bits + 16 = 4.5 bits per weight'],
        ['Outliers', 'One big weight makes the scale coarse; smaller blocks and outlier handling limit the damage'],
        ['Distillation', 'A large teacher labels your data (soft labels); a small student learns to copy it'],
        ['LoRA', 'Freeze W, train thin B·A (rank r); under 1% of the numbers, a small adapter file'],
        ['QLoRA', 'LoRA on a 4-bit frozen base: an 8B model trains in about 4 GB plus activations']
      ]
    },
    {
      h: 'Speed',
      rows: [
        ['Decode', 'Bandwidth-bound: <code>tokens/s ≤ GB/s ÷ model GB</code>; real runs reach roughly 70%'],
        ['Prefill', 'Compute-bound: the prompt is read in parallel; time to first token = prompt ÷ prefill speed'],
        ['Layer offload', 'Fit as many layers on the GPU as you can; CPU layers dominate the time per token'],
        ['Batching', 'One weight read serves every request in the batch: total throughput rises a lot'],
        ['Cheapest speed-ups', 'Smaller quantized file, shorter prompt, capped answer length']
      ]
    },
    {
      h: 'Running and shipping',
      rows: [
        ['Runtime', 'llama.cpp, Ollama, LM Studio and others load a model file (often GGUF) and serve it'],
        ['Local API', 'OpenAI-style endpoint on localhost: switch local or cloud by changing the base URL'],
        ['Settings', 'Context length (memory), max tokens (time), temperature (low for facts)'],
        ['Release rules', 'Gate on your own test set, roll out 5% → 25% → 100%, keep the last good model on device'],
        ['Telemetry', 'Counts and rates per model version, not user content']
      ]
    },
    {
      h: 'Sizing a server',
      rows: [
        ['Peak rate', 'staff × share active at peak × requests per hour ÷ 3,600'],
        ['Little’s law', 'In progress = rate × seconds per request; add headroom → slots'],
        ['Memory', 'weights + slots × KV per slot + runtime ≤ GPU memory'],
        ['Choose', 'The cheapest option that passes the client’s own test; plan redundancy and operations']
      ]
    }
  ],
  project: {
    title: 'Local Model Planner',
    intro: 'Build a small command-line tool that tells you which models and formats fit a device, how fast they will be, and how well they answer your own test questions through a local API. You will use it every time someone asks “can we run this on our hardware?”.',
    steps: [
      '<b>Describe the device.</b> Total memory, memory used by the OS, memory bandwidth in GB/s. Start with a 16 GB laptop: 6 GB used, 120 GB/s.',
      '<b>List candidates.</b> Each model has a name and parameter count; each format has bytes per parameter (fp16 2, int8 1, int4 0.5).',
      '<b>Check fit.</b> For every model and format compute <code>params × bytes × 1.2</code> and mark it fits or not against free memory.',
      '<b>Estimate speed.</b> For those that fit, estimate tokens/s as bandwidth ÷ weight size × 0.7, and total time for a 2,000-token prompt (prefill 400 tok/s) plus a 300-token answer.',
      '<b>Rank.</b> Sort the fitting options by estimated speed and print a table.',
      '<b>Test quality.</b> If a local OpenAI-style server is running, send 10 of your own questions with expected answers and count exact or keyword matches. If no server is running, print a clear message instead of crashing.',
      '<b>Recommend.</b> Print the smallest option that fits, reaches 15 tokens/s and passes your bar, or say why none does.'
    ],
    starter: [
      'import json, urllib.request',
      '',
      'DEVICE = {"total": 16, "used": 6, "bw": 120}   # GB, GB, GB/s',
      'MODELS = {"tiny-3b": 3e9, "mid-8b": 8e9, "big-14b": 14e9}',
      'BYTES = {"fp16": 2, "int8": 1, "int4": 0.5}',
      'URL = "http://localhost:8080/v1/chat/completions"',
      'TESTS = [("Capital of Japan?", "tokyo")]       # add 9 more',
      '',
      'def need_gb(params, b):',
      '    return params * b / 1e9 * 1.2',
      '',
      'def tps(params, b, bw, eff=0.7):',
      '    # TODO: bandwidth / weight GB * eff',
      '    pass',
      '',
      'def ask(q):',
      '    body = {"messages": [{"role": "user", "content": q}],',
      '            "max_tokens": 50, "temperature": 0}',
      '    req = urllib.request.Request(URL, data=json.dumps(body).encode(),',
      '                                 headers={"Content-Type": "application/json"})',
      '    with urllib.request.urlopen(req, timeout=30) as r:',
      '        return json.load(r)["choices"][0]["message"]["content"]',
      '',
      'free = DEVICE["total"] - DEVICE["used"]',
      'for name, p in MODELS.items():',
      '    for fmt, b in BYTES.items():',
      '        # TODO: fit check, speed, total time; collect rows',
      '        pass',
      '# TODO: sort, print the table, run TESTS, recommend'
    ].join('\n'),
    done: [
      'The table lists every model × format with memory needed and fits / does not fit',
      'mid-8b at int4 shows about 4.8 GB, fits, and about 21 tokens/s on the example laptop',
      'big-14b at fp16 is marked as not fitting',
      'With no local server running, the tool prints a message and still gives a recommendation',
      'The recommendation names one option and the reason (fit, speed, quality)'
    ],
    stretch: [
      'Add a KV cache term: context length × KV bytes per token, and show how a 32k context changes the fit.',
      'Read devices and models from a JSON file so colleagues can add their own.',
      'Add a phone profile (8 GB, 4.5 GB used, 50 GB/s) and a GPU server profile, and print all three side by side.',
      'Score your test questions in Japanese and English separately.'
    ]
  }
};
