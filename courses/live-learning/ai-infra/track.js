/* AI Infrastructure track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Hardware numbers and prices are example values for teaching; check your own provider and hardware. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Memory math',
      rows: [
        ['Weights', 'Parameters × bytes per weight: fp16 = 2, int8 = 1, int4 = 0.5 (7B in fp16 = 14 GB)'],
        ['Training memory', 'About 16 bytes per parameter with mixed precision and Adam, before activations'],
        ['KV cache per token', '2 × layers × KV heads × head size × bytes per number'],
        ['KV cache per user', 'Per-token size × context length; 128 KiB × 8,192 tokens = 1 GiB'],
        ['Users per GPU', '(GPU memory − weights − runtime) ÷ cache per user; often the real capacity limit']
      ]
    },
    {
      h: 'Latency metrics',
      rows: [
        ['TTFT', 'Time to first token: queue wait + prefill; grows with prompt length and load'],
        ['TPOT', 'Time per output token during decode; grows with batch size'],
        ['Decode bound', 'Single-user tokens/s ≤ memory bandwidth ÷ bytes of weights read per token'],
        ['Percentiles', 'p50 = typical user, p95 / p99 = the tail; never set targets on the mean'],
        ['SLO and error budget', 'For example 95% of first tokens within 800 ms; the other 5% is the budget']
      ]
    },
    {
      h: 'Serving techniques',
      rows: [
        ['Continuous batching', 'Refill a slot after every decode step; more throughput, shorter waits'],
        ['Paged KV cache', 'Cache handed out in small pages as a chat grows; no memory held for unused length'],
        ['Quantization', 'Fewer bits per weight: fewer GPUs, less memory traffic; measure quality on your own tests'],
        ['Context limits', 'Cap prompt and answer length per request so one feature cannot fill the cache'],
        ['Separate queues', 'Send very long prompts to their own queue so short requests keep a low TTFT']
      ]
    },
    {
      h: 'Scaling out',
      rows: [
        ['Data parallel', 'A full copy per GPU or group; adds capacity, needs the model to fit'],
        ['Tensor parallel', 'Each layer split over GPUs; all-reduce after every layer, so keep it inside one server'],
        ['Pipeline parallel', 'Blocks of layers per GPU; bubble = (stages − 1) ÷ (micro-batches + stages − 1)'],
        ['Autoscaling signal', 'Queue depth, requests in flight or KV cache use; not CPU use'],
        ['Cold start', 'Node + image + weight loading + warm-up; often minutes, so scale before known peaks']
      ]
    },
    {
      h: 'Cost and planning',
      rows: [
        ['Cost per 1M tokens', 'GPU price per hour ÷ (tokens/s × 3,600) × 1,000,000'],
        ['Utilisation', 'Real cost = full-use cost ÷ share of paid hours the GPU is busy'],
        ['Break-even', 'Self-host fixed cost per month ÷ API cost per request'],
        ['Little’s law', 'Requests in flight = arrival rate × time per request'],
        ['Capacity chain', 'Users → peak requests/s → in flight → ÷ streams per GPU → + headroom → zones']
      ]
    }
  ],
  project: {
    title: 'GPU Capacity and Cost Calculator',
    intro: 'Build a small command-line calculator that turns a model and a traffic forecast into a GPU plan: does the model fit, how many users each GPU holds, how many GPUs the peak needs, and what a million tokens costs. It brings every lesson of the track into one tool you can reuse in real planning meetings.',
    steps: [
      '<b>Model memory.</b> Write <code>weights_gb(params, bytes_per_weight)</code> and <code>kv_bytes_per_token(layers, kv_heads, head_dim, bytes)</code>.',
      '<b>Users per GPU.</b> Write <code>users_per_gpu(gpu_gib, weights_gib, runtime_gib, kv_per_token, context)</code> and refuse (raise an error) when the weights do not fit.',
      '<b>Peak load.</b> Write <code>in_flight(daily_users, chats, peak_share, seconds)</code> using the peak-hour share and Little’s law.',
      '<b>GPUs.</b> Combine them: GPUs needed = ceil(in flight ÷ streams per GPU), where streams per GPU is the smaller of the KV cache limit and the load-test limit; then add headroom.',
      '<b>Cost.</b> Add <code>cost_per_million(price_per_hour, tokens_per_s, utilisation)</code> and a monthly cost for the planned GPUs (730 hours).',
      '<b>Report.</b> Print one clear table, and test the calculator against the numbers from the lessons (60 users at 8K, 16 GPUs, $3.47).'
    ],
    starter: [
      '"""GPU capacity and cost calculator (standard library only). Example numbers."""',
      'import math',
      '',
      'HOURS_PER_MONTH = 730',
      '',
      'def weights_gb(params, bytes_per_weight):',
      '    return params * bytes_per_weight / 1e9',
      '',
      'def kv_bytes_per_token(layers, kv_heads, head_dim, bytes_per=2):',
      '    return 2 * layers * kv_heads * head_dim * bytes_per',
      '',
      'def users_per_gpu(gpu_gib, weights_gib, runtime_gib, kv_per_token, context):',
      '    free = gpu_gib - weights_gib - runtime_gib',
      '    if free <= 0:',
      '        raise ValueError("model does not fit on this GPU")',
      '    # TODO: divide the free memory by the cache one user needs',
      '    ...',
      '',
      'def in_flight(daily_users, chats, peak_share, seconds):',
      '    # TODO: peak requests per second x seconds per request',
      '    ...',
      '',
      'def cost_per_million(price_per_hour, tokens_per_s, utilisation=1.0):',
      '    return price_per_hour / (tokens_per_s * 3600) * 1_000_000 / utilisation',
      '',
      'if __name__ == "__main__":',
      '    kv = kv_bytes_per_token(32, 8, 128)          # 131072',
      '    print(users_per_gpu(80, 15, 5, kv, 8192))    # expect 60',
      '    print(round(cost_per_million(3.00, 480, 0.5), 2))   # 3.47'
    ].join('\n'),
    done: [
      'users_per_gpu(80, 15, 5, 131072, 8192) returns 60 and 240 at 2,048 tokens',
      'in_flight(200000, 3, 0.15, 8) returns 200, and the plan with 16 streams per GPU and 20% headroom gives 16 GPUs',
      'cost_per_million(3.00, 480, 0.5) prints 3.47',
      'A model that does not fit raises a clear error instead of returning a negative number',
      'The report shows inputs and results in one table that a manager could read'
    ],
    stretch: [
      'Add quantization: let the user pick fp16, int8 or int4 and show GPUs and cost for each.',
      'Add an API comparison with a break-even volume, as in the API or self-hosted lesson.',
      'Read the inputs from a small JSON file so several scenarios can be compared side by side.'
    ]
  }
};
