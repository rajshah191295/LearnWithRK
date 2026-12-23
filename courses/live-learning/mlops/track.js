/* MLOps track — cheat sheet + mini project (rendered by renderResource in player.js). Covers all four levels. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Lifecycle & tracking',
      rows: [
        ['ML lifecycle', 'data → validate → train → evaluate → register → deploy → monitor, then loop'],
        ['Versioned together', 'Code commit + data version + config + model, so any model can be rebuilt'],
        ['Experiment run', 'Log <b>params</b>, <b>metrics</b> and <b>artifacts</b>, plus commit, data version and seed'],
        ['Pick the best run', 'Compare on the <b>validation</b> set; keep the test set for the final check'],
        ['Data versioning', 'Name a dataset by a hash of its content; git keeps a small pointer, storage keeps the bytes'],
        ['Model registry', 'Immutable versions with lineage; serving loads an <b>alias</b> such as <code>prod</code> or <code>champion</code>']
      ]
    },
    {
      h: 'Pipelines & testing',
      rows: [
        ['CI', 'A code change runs tests and data checks, then builds'],
        ['CD', 'Automatically deploys what passed the gates'],
        ['CT', 'Continuous training: new data re-runs the same pipeline'],
        ['Quality gate', 'Block promotion if a metric falls below a threshold or below the current model'],
        ['Data tests', 'Schema, types, ranges, nulls and freshness, before training and on live inputs'],
        ['Behaviour tests', 'Invariance, directional and minimum-functionality cases, plus a threshold per customer slice']
      ]
    },
    {
      h: 'Serving',
      rows: [
        ['Online', 'An API scores one request at a time; latency in milliseconds'],
        ['Batch', 'A scheduled job scores every row into a table; reads are fast, scores are as old as the last run'],
        ['Hybrid', 'Heavy features in batch, fresh signals at request time'],
        ['Scale out', 'Load the model once at start-up; stateless replicas behind a load balancer'],
        ['Instances', '<code>max(min, ceil(peak × headroom ÷ req/s per instance))</code>'],
        ['Monthly cost', 'instances × $/hour × ≈ 730 h; utilisation = peak ÷ total capacity']
      ]
    },
    {
      h: 'Monitoring & releases',
      rows: [
        ['Data drift', 'The input distribution P(x) changes'],
        ['Concept drift', 'P(y | x) changes: same inputs, different right answer'],
        ['PSI', '<code>Σ (a − e) · ln(a / e)</code> over bins; &lt; 0.1 stable, &gt; 0.2–0.25 act'],
        ['Shadow', 'The new model gets a copy of traffic; its answers are logged, never returned'],
        ['Canary', 'A small slice (e.g. 5%) of real traffic; ramp up while guardrails hold, else roll back'],
        ['Rollback', 'Move the alias or route back to the old version; no retraining needed']
      ]
    },
    {
      h: 'Scale & efficiency',
      rows: [
        ['Feature store', 'One definition → offline history for training + online latest value for serving'],
        ['Point-in-time join', 'For a label at time t, use the latest feature value with timestamp ≤ t (within the TTL)'],
        ['Data parallel', 'Full model copy per GPU; all-reduce averages gradients; global batch = per-GPU × GPUs'],
        ['Model / pipeline parallel', 'Split layers when the model does not fit; micro-batches shrink the idle bubble'],
        ['Quantization', '<code>q = round(x / scale) + zp</code>; INT8 is 4× smaller than FP32, error ≤ scale / 2'],
        ['Distill / prune', 'A student learns the teacher’s softened outputs (KL × T²); pruning zeroes small weights']
      ]
    },
    {
      h: 'Real-world decisions',
      rows: [
        ['When to retrain', 'Minimise retrain cost + stale-model cost; simulate schedule vs trigger on past weeks'],
        ['Trigger signal', 'Live quality if labels are fast; input / prediction drift if labels are late'],
        ['Incident first step', 'Put deploys, data changes and alerts on one timeline; check input stats'],
        ['Rollback vs roll forward', 'Roll back the part that changed; if the input broke, fix the input'],
        ['Pick hardware', 'Load-test each build; filter by p95 and quality; choose the cheapest that passes'],
        ['Platform priorities', 'Hours saved per quarter ÷ build weeks; payback = build hours ÷ hours saved per quarter']
      ]
    }
  ],
  project: {
    title: 'Build a tiny MLOps loop in one file',
    intro: 'Put the whole track into practice with a small, local version of the production loop: version the data, train a simple model, log the run, register it behind an alias, gate the release, serve predictions, watch for drift, and retrain when it pays. The starter code uses only the Python standard library and a toy one-feature threshold model, so you can focus on the loop rather than the algorithm.',
    steps: [
      '<b>Make data.</b> Generate 1,000 rows of <code>(spend, churned)</code> with a fixed random seed. Customers with high spend churn less. Save it as <code>data_v1.csv</code>.',
      '<b>Version the data.</b> Compute the SHA-256 hash of the file and use its first 12 characters as the dataset id.',
      '<b>Train and evaluate.</b> Split 80/20 with a fixed seed. “Train” a threshold model by trying cut-offs and keeping the one with the best training accuracy. Report validation accuracy.',
      '<b>Track the run.</b> Append one JSON line to <code>runs.jsonl</code> with the run id, dataset id, threshold, accuracy and time.',
      '<b>Register with a gate.</b> Save the model to <code>registry/v{n}.json</code>. Move the <code>prod</code> alias to it only if its accuracy is at least the current prod model’s.',
      '<b>Serve.</b> Write <code>predict(spend)</code> that loads the model the <code>prod</code> alias points to, so a rollback is just moving the alias.',
      '<b>Monitor drift.</b> Generate a “week 4” dataset where spend has shifted up. Compute PSI over 5 bins of spend between training and live data, and alert above 0.2.',
      '<b>Retrain on the trigger.</b> When the alert fires, run steps 2–5 on the new data, so a new version is registered only if it passes the gate.',
      '<b>Roll back.</b> Add <code>rollback()</code> that points <code>prod</code> to the previous version, and test that <code>predict()</code> changes back.'
    ],
    starter: [
      'import hashlib, json, math, os, random, time',
      '',
      'def make_data(path, n=1000, shift=0.0, seed=1):',
      '    rnd = random.Random(seed)',
      '    with open(path, "w") as f:',
      '        for _ in range(n):',
      '            spend = max(0.0, rnd.gauss(50 + shift, 20))',
      '            churned = rnd.random() < 1 / (1 + math.exp((spend - 45) / 8))',
      '            f.write(f"{spend:.2f},{int(churned)}\\n")',
      '',
      'def load(path):',
      '    with open(path) as f:',
      '        return [(float(a), int(b)) for a, b in (l.strip().split(",") for l in f)]',
      '',
      'def data_id(path):',
      '    with open(path, "rb") as f:',
      '        return hashlib.sha256(f.read()).hexdigest()[:12]',
      '',
      'def train(rows):',
      '    # model: predict churn if spend < threshold',
      '    acc = lambda t: sum((s < t) == bool(y) for s, y in rows) / len(rows)',
      '    return max(range(0, 101), key=acc)',
      '',
      'def accuracy(t, rows):',
      '    return sum((s < t) == bool(y) for s, y in rows) / len(rows)',
      '',
      'def psi(expected, actual, edges):',
      '    # TODO: share of values per bin for both lists, then',
      '    # sum((a - e) * ln(a / e)) with a small epsilon',
      '    return 0.0',
      '',
      'def register(model, registry="registry"):',
      '    # TODO: save registry/v{n}.json and move the prod alias',
      '    # only if model["acc"] >= the current prod accuracy',
      '    os.makedirs(registry, exist_ok=True)',
      '',
      'def predict(spend, registry="registry"):',
      '    # TODO: read registry/prod.json, load that version, apply it',
      '    raise NotImplementedError',
      '',
      'make_data("data_v1.csv")',
      'rows = load("data_v1.csv")',
      'random.Random(7).shuffle(rows)',
      'tr, va = rows[:800], rows[800:]',
      't = train(tr)',
      'run = {"run": int(time.time()), "data": data_id("data_v1.csv"),',
      '       "threshold": t, "acc": round(accuracy(t, va), 3)}',
      'with open("runs.jsonl", "a") as f:',
      '    f.write(json.dumps(run) + "\\n")',
      'print(run)'
    ].join('\n'),
    lang: 'python',
    stretch: [
      '<b>Canary:</b> route a configurable share of <code>predict()</code> calls to a candidate version and log which version answered each call.',
      '<b>Slice test:</b> before registering, check accuracy separately for low and high spenders and block the model if either slice drops below 0.7.',
      '<b>Input check:</b> store the median spend with each model and alert when the live median moves more than 3×, as in the incident case.',
      '<b>Cost of retraining:</b> give each retrain a cost and each point of lost accuracy a weekly cost, then compare “retrain weekly” with “retrain on PSI &gt; 0.2” over 8 simulated weeks.'
    ]
  }
};
