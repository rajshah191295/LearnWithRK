/* MLOps track — "Go deeper" notes for every lesson (core + advanced). */
window.LL_DEEPER = {
  'ml-lifecycle': {
    facts: [
      ['Stages', 'data → validate → train → evaluate → register → deploy → monitor'],
      ['Loop trigger', 'schedule, new data, or a monitoring alert (drift, accuracy drop)'],
      ['Versioned together', 'code + data + config + model, so any version can be rebuilt'],
      ['Maturity', 'manual notebook → automated pipeline → automated retraining (CT)']
    ],
    pitfalls: [
      'Treating deployment as the finish line — models decay as the world changes.',
      'Not versioning the <b>data</b> a model was trained on, so results can’t be reproduced.',
      'Evaluating on data that overlaps the training set (<b>leakage</b>) and shipping an over-optimistic model.',
      'No owner for the model after launch: alerts fire and nobody acts.'
    ],
    uses: [
      'Experiment trackers and model registries (e.g. MLflow) for lineage.',
      'Workflow orchestrators (e.g. Kubeflow Pipelines, Airflow) to automate the loop.',
      'Monitoring tools (e.g. Evidently) to close the feedback loop.'
    ],
    interview: [
      { q: 'How is MLOps different from DevOps?', a: 'ML systems depend on <b>data</b> as well as code, so you must also version data, validate it, and monitor model quality in production. Models can degrade with no code change at all, which is why continuous training exists.' },
      { q: 'What makes a model reproducible?', a: 'Pinning the code commit, the exact data snapshot, hyperparameters, random seeds and the environment (library versions/container), and recording all of them with the model artifact.' }
    ]
  },

  'experiment-tracking': {
    facts: [
      ['Run records', '<b>params</b> (inputs), <b>metrics</b> (outputs, optionally per step), <b>artifacts</b> (files, models)'],
      ['Also log', 'git commit, data version, environment, random seed'],
      ['Registry', 'promotes a run’s model to a named, versioned entry with lineage back to the run'],
      ['Comparison', 'sort/filter runs by a metric on the <b>validation</b> set, not the test set']
    ],
    pitfalls: [
      'Picking the best of many runs on the test set — that overfits to the test set; keep it for the final check.',
      'Logging metrics but not the data version, so the “best” run can’t be re-created.',
      'Comparing runs evaluated on different splits or metrics definitions.',
      'Untracked “quick tries” in notebooks that later become the production model.'
    ],
    uses: [
      'Open-source trackers such as MLflow, plus hosted experiment-tracking services.',
      'Hyperparameter search tools (e.g. Optuna, Ray Tune) that log every trial as a run.',
      'Audit trails for regulated models: who trained what, on which data.'
    ],
    interview: [
      { q: 'What is the difference between a param, a metric and an artifact?', a: 'A param is an input you set (learning rate), a metric is a measured output (loss, accuracy — possibly per step), and an artifact is a file the run produces (model weights, plots).' },
      { q: 'Why log loss with a <code>step</code>?', a: 'It turns single values into a curve, so you can see convergence, overfitting or instability and compare runs epoch by epoch.' }
    ]
  },

  'ml-pipeline': {
    facts: [
      ['CI', 'code change → tests + data checks + build'],
      ['CD', 'automatically deploy a model/service that passed the gates'],
      ['CT', 'continuous training: <b>new data</b> re-runs the same pipeline'],
      ['Quality gate', 'blocks promotion if metrics fall below a threshold or the current model']
    ],
    pitfalls: [
      'A gate with only an absolute threshold — also compare against the model currently in production.',
      'Skipping data validation, so a broken upstream feed silently trains a bad model.',
      'Non-deterministic steps (unpinned versions, unseeded randomness) that make reruns differ.',
      'Training in the pipeline with different preprocessing code than serving uses (<b>training/serving skew</b>).'
    ],
    uses: [
      'Pipeline orchestrators such as Kubeflow Pipelines, Airflow, or Argo Workflows.',
      'CI services running unit tests and data checks (e.g. Great Expectations) on each push.',
      'Scheduled or event-driven retraining when new labelled data lands.'
    ],
    interview: [
      { q: 'What is continuous training (CT)?', a: 'Automatically retraining and re-validating a model when new data arrives or a trigger fires, using the same pipeline as the original training, so production models stay fresh.' },
      { q: 'What should a model quality gate check?', a: 'Metrics on a held-out set against a minimum <b>and</b> against the current production model, plus checks such as per-segment performance, latency and model size.' }
    ]
  },

  'model-serving': {
    facts: [
      ['Online', 'request/response API, latency in milliseconds'],
      ['Batch', 'score a whole table on a schedule; latency doesn’t matter, throughput does'],
      ['Load once', 'load the model at start-up, not per request'],
      ['Scale', 'stateless replicas behind a load balancer; autoscale on CPU, latency or queue length']
    ],
    pitfalls: [
      'Re-implementing feature preprocessing in the API differently from training (<b>training/serving skew</b>).',
      'Loading the model inside the request handler — every call pays seconds of load time.',
      'Watching average latency only; tail latency (p95/p99) is what users feel.',
      'No input validation: malformed or out-of-range features produce silent garbage predictions.'
    ],
    uses: [
      'Web frameworks (e.g. FastAPI) in a container behind a load balancer.',
      'Dedicated model servers such as TorchServe, Triton Inference Server or KServe.',
      'Batch scoring jobs on Spark or a warehouse for nightly predictions.'
    ],
    interview: [
      { q: 'Online vs batch inference — how do you choose?', a: 'Use online when a prediction is needed at request time (fraud check, recommendations); use batch when predictions can be precomputed (nightly churn scores), which is cheaper and simpler.' },
      { q: 'Why package the model in a container?', a: 'The image pins the model, code and library versions, so the same artifact runs identically in testing and production and can be scaled by adding replicas.' }
    ]
  },

  'drift-monitoring': {
    facts: [
      ['Data drift', 'input distribution P(x) changes'],
      ['Concept drift', 'the relationship P(y | x) changes — same inputs, different right answer'],
      ['PSI', '<code>Σ (a − e) · ln(a / e)</code> over bins of the feature'],
      ['PSI rule of thumb', '&lt; 0.1 stable · 0.1–0.25 moderate · &gt; 0.25 major (this lesson alerts at 0.2)']
    ],
    pitfalls: [
      'Waiting for labels to measure accuracy — they often arrive weeks late; watch input drift as an early signal.',
      'Alerting on every small shift: too many features × noisy tests = alert fatigue.',
      'Empty bins make PSI blow up — add a small epsilon or merge bins.',
      'Assuming no drift means no problem: concept drift can hurt accuracy with stable inputs.'
    ],
    uses: [
      'Drift and data-quality reports with tools like Evidently or whylogs.',
      'Dashboards and alerts on feature statistics and prediction distributions.',
      'Triggering the retraining pipeline automatically when drift crosses a threshold.'
    ],
    interview: [
      { q: 'What is the difference between data drift and concept drift?', a: 'Data drift is a change in the input distribution; concept drift is a change in how inputs map to the target. Data drift can be detected without labels, concept drift usually needs them.' },
      { q: 'How would you monitor a model whose labels arrive late?', a: 'Monitor input feature drift (PSI, KS test) and the prediction distribution as proxies, then compute real accuracy once labels arrive.' }
    ]
  },

  'canary-deployment': {
    facts: [
      ['Shadow', 'new model gets a copy of traffic; its answers are logged, never returned'],
      ['Canary', 'a small slice (e.g. 5%) of real users; ramp up while guardrails hold'],
      ['A/B test', 'split traffic to compare business metrics with statistical significance'],
      ['Rollback', 'route 100% back to the old version — no redeploy needed']
    ],
    pitfalls: [
      'Too little canary traffic or time to see a real difference — check sample size first.',
      'Guardrails on system metrics only (errors, latency) while model quality silently drops.',
      'Sticky sessions missing: one user flipping between models pollutes an A/B comparison.',
      'Peeking at A/B results and stopping early inflates false positives.'
    ],
    uses: [
      'Service meshes and gateways (e.g. Istio, Envoy) for weighted traffic splitting.',
      'Progressive-delivery controllers (e.g. Argo Rollouts, Flagger) with automated analysis.',
      'Feature-flag systems routing users to model versions for experiments.'
    ],
    interview: [
      { q: 'Shadow deployment vs canary — what does each tell you?', a: 'Shadow tests the new model on real inputs with zero user impact (latency, errors, prediction differences); canary exposes real users, so you can also measure outcomes, with a limited blast radius.' },
      { q: 'What makes rollback fast in a canary setup?', a: 'Both versions run side by side and a router decides the split, so rollback is just setting the weight back to 100% old — seconds, not a redeploy.' }
    ]
  },

  'feature-store': {
    facts: [
      ['Offline store', 'full timestamped history (warehouse/files) for building training sets'],
      ['Online store', 'latest value per entity key (key-value store) for low-latency serving'],
      ['Point-in-time join', 'for each label at time t, take the latest feature value with timestamp ≤ t (within the TTL)'],
      ['Materialization', 'copies latest values from offline to online on a schedule or stream'],
      ['Main win', 'one feature definition reused by training and serving → no skew']
    ],
    pitfalls: [
      'A plain join on entity id (no timestamp) pulls in <b>future</b> values — label leakage that looks great offline and fails live.',
      'Computing features one way in the training SQL and another way in the serving code (<b>training/serving skew</b>).',
      'Stale online values when materialization lags or fails silently — monitor feature freshness.',
      'Too-short TTL returns nulls in the training set; too-long TTL serves very old values.'
    ],
    uses: [
      'Open-source feature stores such as Feast; managed feature stores in cloud ML platforms.',
      'Real-time fraud and recommendation models needing millisecond feature lookups.',
      'Sharing vetted features across teams instead of re-implementing them per model.'
    ],
    interview: [
      { q: 'What is a point-in-time correct join and why does it matter?', a: 'For each training example it uses only feature values known at the example’s timestamp. Without it, future information leaks into training and offline metrics overstate real performance.' },
      { q: 'Why does a feature store have both an offline and an online store?', a: 'Training needs large historical scans (cheap, high-throughput storage), while serving needs the latest value for one key in milliseconds (a key-value store). The same definition feeds both.' },
      { q: 'What does <code>get_online_features</code> return vs <code>get_historical_features</code>?', a: 'Online returns the latest materialized values for the given entity keys; historical returns a training dataframe with features point-in-time joined to each row of the entity dataframe.' }
    ]
  },

  'distributed-training': {
    facts: [
      ['Data parallel', 'each GPU holds a full model copy and a different shard of the batch'],
      ['Global batch', 'per-GPU batch × number of GPUs (64 × 4 = 256)'],
      ['All-reduce', 'DDP averages gradients across processes during <code>backward()</code>, overlapping with compute'],
      ['Model / tensor parallel', 'split layers or individual weight matrices across GPUs when the model doesn’t fit'],
      ['Pipeline parallel', 'split layers into stages and stream micro-batches to shrink idle “bubbles”']
    ],
    pitfalls: [
      'Forgetting <code>sampler.set_epoch(epoch)</code>: every epoch reuses the same shuffle order.',
      'Scaling GPUs without adjusting the learning rate (and warm-up) for the larger global batch.',
      'Logging or saving checkpoints from every rank instead of only rank 0.',
      'Communication becomes the bottleneck on slow interconnects, so speed-up falls well below N×.'
    ],
    uses: [
      'PyTorch DDP launched with <code>torchrun</code> on one or many nodes.',
      'Sharded training (FSDP, DeepSpeed ZeRO) that splits optimizer state, gradients and parameters.',
      'Large-model frameworks combining data, tensor and pipeline parallelism.'
    ],
    interview: [
      { q: 'How does DistributedDataParallel keep model copies identical?', a: 'It broadcasts the initial weights from rank 0, then all-reduces (averages) gradients every step, so each replica applies the same optimizer update.' },
      { q: 'Data parallelism vs model parallelism?', a: 'Data parallelism replicates the model and splits the data to increase throughput; model parallelism splits the model itself across devices when it is too large for one GPU’s memory.' },
      { q: 'What is the pipeline “bubble”?', a: 'With S stages and M micro-batches, GPUs sit idle while the pipeline fills and drains; the idle fraction is about (S − 1)/(M + S − 1), so more micro-batches shrink it.' }
    ]
  },

  'model-optimization': {
    facts: [
      ['Affine quantization', '<code>q = round(x / scale) + zero_point</code>, <code>x̂ = (q − zero_point) · scale</code>'],
      ['INT8 vs FP32', '1 byte vs 4 bytes per weight → about 4× smaller; error per value ≤ scale/2 (inside the range)'],
      ['Types', 'dynamic (weights INT8, activations quantized on the fly), static (calibrated activations), quantization-aware training'],
      ['Distillation', 'student matches the teacher’s temperature-softened outputs; KL term scaled by T²'],
      ['Pruning', 'unstructured (scattered zeros) vs structured (remove channels/heads)']
    ],
    pitfalls: [
      'Outlier weights or activations stretch the range, making <code>scale</code> large and precision poor — use per-channel scales or clipping.',
      'Expecting unstructured pruning to cut latency on its own: dense kernels still multiply the zeros.',
      'Measuring only size: always re-check accuracy on the eval set and latency on the real target hardware.',
      'Calibrating static quantization on unrepresentative data.'
    ],
    uses: [
      'Deploying models on CPUs, mobile and edge devices (e.g. via ONNX Runtime or TensorRT).',
      'Smaller distilled language models for cheaper, faster inference.',
      'Cutting cloud serving cost per prediction at high traffic.'
    ],
    interview: [
      { q: 'How do scale and zero point work in INT8 quantization?', a: 'Scale maps the float range onto 256 integer steps, <code>(max − min) / 255</code>; the zero point is the integer that represents 0.0 exactly, so <code>q = round(x / scale) + zero_point</code>.' },
      { q: 'Why does distillation use a temperature?', a: 'Dividing logits by T &gt; 1 softens the teacher’s distribution, exposing how similar wrong classes are (“dark knowledge”) — a richer training signal than the one-hot label.' },
      { q: 'Quantization, distillation or pruning — which first?', a: 'Post-training quantization is usually the cheapest first win; distillation needs a training run but can shrink the architecture; structured pruning plus fine-tuning helps when compute, not just size, matters.' }
    ]
  }
};
