/* MLOps track — "Check yourself" quizzes and "Try it" tasks for the Foundations (core) lessons in scenes.js. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ml-lifecycle': {
    quiz: [
      {
        q: 'What is the main problem with the notebook at the start of the lesson?',
        o: [
          'Notebooks cannot train models with high accuracy',
          'The model was trained once, by hand, so nobody can repeat or update it reliably',
          'The accuracy of 0.91 is too low to ship',
          'Notebooks cannot read CSV files'
        ],
        a: 1,
        why: 'The notebook model reached 0.91, which is fine. The problem is that it was a manual one-off, so there is no repeatable way to rebuild or refresh it.'
      },
      {
        q: 'In the lesson’s loop, what decides whether a newly trained model is registered and deployed?',
        o: [
          'Whether training finished without errors',
          'Whether it is newer than the model in production',
          'Whether its holdout accuracy is at least 0.90',
          'Whether a data scientist emails it to the team'
        ],
        a: 2,
        why: 'The code says <code>if acc &gt;= 0.90:</code> before <code>register</code> and <code>deploy</code>. Evaluation on a holdout set is the gate.'
      },
      {
        q: 'Weeks after v1 ships, monitoring shows accuracy falling from 0.91 to 0.84. What happens next in the lifecycle?',
        o: [
          'The feedback restarts the loop with fresh data, and the next pass can ship v2',
          'Nothing: deployment is the last stage',
          'v1 is deleted from the registry',
          'The threshold is lowered to 0.84 so v1 still passes'
        ],
        a: 0,
        why: 'Monitoring feeds back into data collection. The loop runs again and, if the new model passes evaluation, ships as v2.'
      },
      {
        q: 'Why does the registry stage store each model as a numbered version?',
        o: [
          'Version numbers make the model run faster',
          'Only numbered models can be deployed to an API',
          'It saves disk space',
          'So each deployed model can be traced back to its data and code, and an older one can be found again'
        ],
        a: 3,
        why: 'The lesson notes that v1 is “traceable to its data and code”. Versions give lineage and a way back.'
      }
    ],
    tryit: {
      task: 'Write <code>run_loop(accuracies, threshold=0.90)</code>. Each number in <code>accuracies</code> is the holdout accuracy of one pass of the loop. Return the list of version names that were deployed, numbering only the passes that met the threshold. Test with <code>[0.91, 0.87, 0.93]</code>.',
      hint: 'Keep a counter that only goes up when <code>acc &gt;= threshold</code>, exactly like <code>version += 1</code> in the lesson.',
      solution: [
        'def run_loop(accuracies, threshold=0.90):',
        '    version, deployed = 0, []',
        '    for acc in accuracies:',
        '        if acc >= threshold:',
        '            version += 1',
        '            deployed.append(f"v{version}")',
        '    return deployed',
        '',
        'print(run_loop([0.91, 0.87, 0.93]))   # [\'v1\', \'v2\']'
      ].join('\n'),
      lang: 'python'
    }
  },

  'experiment-tracking': {
    quiz: [
      {
        q: 'In the lesson, which of these is logged as a <b>param</b> rather than a metric?',
        o: ['val_acc', 'loss', 'batch_size', 'the model file'],
        a: 2,
        why: 'Params are the settings you choose before training (<code>lr</code>, <code>batch_size</code>). Metrics such as loss and val_acc are results; the model file is an artifact.'
      },
      {
        q: 'Why is <code>loss</code> logged with <code>step=epoch</code>?',
        o: [
          'So the tracker can draw a curve of loss over epochs',
          'Because MLflow refuses metrics without a step',
          'To make training faster',
          'So the loss is saved as an artifact'
        ],
        a: 0,
        why: 'Logging one value per step gives a series, which the tracker plots as the loss curve you saw for each run.'
      },
      {
        q: 'Which run did the lesson register, and why?',
        o: [
          'Run 1, because it was trained first',
          'Run 3, because it used the smallest learning rate',
          'Run 3, because it used the largest batch size',
          'Run 2, because it had the best val_acc (0.93) and the lowest final loss (0.22)'
        ],
        a: 3,
        why: '<code>search_runs</code> ordered by <code>val_acc DESC</code> put run 2 (lr 0.01) first, and its artifact was registered as churn v1.'
      },
      {
        q: 'What is the main benefit of tracking every run this way?',
        o: [
          'It removes the need for a holdout set',
          'Results are reproducible and the choice of model is backed by evidence, not memory',
          'It guarantees the best possible model',
          'It makes the model smaller'
        ],
        a: 1,
        why: 'With params, metrics and artifacts stored per run, anyone can compare runs later and see why a model was chosen.'
      }
    ],
    tryit: {
      task: 'Without any library, keep a list of runs as dicts with <code>lr</code>, <code>bs</code> and <code>val_acc</code>. Write <code>best_run(runs)</code> that returns the run with the highest <code>val_acc</code>. Use the three runs from the lesson.',
      hint: '<code>max(runs, key=lambda r: r["val_acc"])</code> does the same job as <code>order_by=["metrics.val_acc DESC"]</code> plus taking the first row.',
      solution: [
        'runs = [',
        '    {"lr": 0.1,   "bs": 32, "val_acc": 0.86},',
        '    {"lr": 0.01,  "bs": 32, "val_acc": 0.93},',
        '    {"lr": 0.001, "bs": 64, "val_acc": 0.89},',
        ']',
        '',
        'def best_run(runs):',
        '    return max(runs, key=lambda r: r["val_acc"])',
        '',
        'print(best_run(runs))   # lr 0.01, val_acc 0.93'
      ].join('\n'),
      lang: 'python'
    }
  },

  'ml-pipeline': {
    quiz: [
      {
        q: 'What is the difference between the two triggers in the lesson?',
        o: [
          'CI runs only tests; CT runs only training',
          'CI runs on a schedule; CT runs on a git push',
          'CI is triggered by a code push, CT by new data — both run the same pipeline',
          'CI deploys to staging; CT deploys to production'
        ],
        a: 2,
        why: '<code>on_git_push</code> and <code>on_new_data</code> both call <code>pipeline()</code>. Only the trigger differs.'
      },
      {
        q: 'The first run scores 0.87. What happens?',
        o: [
          'The gate raises <code>GateFailed</code>, the run stops and production stays on v7',
          'The model is registered as v8 but not deployed',
          'The pipeline retries training until it reaches 0.90',
          'The model is deployed with a warning'
        ],
        a: 0,
        why: '0.87 &lt; 0.90, so <code>raise GateFailed(acc)</code> runs before <code>register</code>. Nothing changes in production.'
      },
      {
        q: 'Why do unit tests and data validation run <b>before</b> training?',
        o: [
          'Training needs the test results as input',
          'They are cheap and catch broken code or bad data before spending time on training',
          'The registry requires it',
          'Because evaluation uses the test results'
        ],
        a: 1,
        why: 'Failing fast on cheap checks saves compute and stops a model being trained on broken data.'
      },
      {
        q: 'In the second run, what version ends up in production?',
        o: ['v7', 'v9', 'Nothing, the gate fails again', 'v8'],
        a: 3,
        why: 'New data gave accuracy 0.92 ≥ 0.90, so the model was registered as v8 and deployed.'
      }
    ],
    tryit: {
      task: 'Write <code>pipeline(acc, current)</code> that returns the version serving after one pipeline run: if <code>acc</code> is below 0.90 it raises <code>GateFailed</code>; otherwise it returns <code>current + 1</code>. Then call it with 0.87 and 0.92 starting from version 7, keeping production unchanged when the gate fails.',
      hint: 'Wrap the call in <code>try / except GateFailed</code> and only update <code>prod</code> when no exception is raised.',
      solution: [
        'class GateFailed(Exception):',
        '    pass',
        '',
        'def pipeline(acc, current, threshold=0.90):',
        '    if acc < threshold:',
        '        raise GateFailed(acc)',
        '    return current + 1',
        '',
        'prod = 7',
        'for acc in [0.87, 0.92]:',
        '    try:',
        '        prod = pipeline(acc, prod)',
        '    except GateFailed:',
        '        print("gate failed, still v", prod)',
        'print("production: v", prod)   # v 8'
      ].join('\n'),
      lang: 'python'
    }
  },

  'model-serving': {
    quiz: [
      {
        q: 'Why does the service call <code>joblib.load("model.pkl")</code> at the top of the file and not inside <code>predict()</code>?',
        o: [
          'Python does not allow loading files inside functions',
          'FastAPI requires all files to be loaded at import time',
          'So the model loads once at start-up and every request reuses it from memory',
          'So the model is reloaded with fresh weights on every request'
        ],
        a: 2,
        why: 'Loading a model is slow. Loading it once keeps each request fast (18 ms in the lesson).'
      },
      {
        q: 'One replica handles at most 435 req/s at 100% CPU. Traffic is 400 req/s spread over 3 replicas. About what CPU does each replica use?',
        o: ['92%', '31%', '13%', '46%'],
        a: 1,
        why: '400 / 3 ≈ 133 req/s per replica, and 133 / 435 ≈ 31% CPU, as the lesson’s autoscaling step shows.'
      },
      {
        q: 'What does the pydantic <code>Features</code> class give the API?',
        o: [
          'It checks the incoming JSON has the right fields and types before the model sees it',
          'It trains the model on each request',
          'It caches predictions',
          'It balances load across replicas'
        ],
        a: 0,
        why: 'FastAPI validates the request body against <code>Features</code>; a missing or wrongly typed field returns an error instead of a bad prediction.'
      },
      {
        q: 'When is <b>batch</b> serving a better fit than a real-time API?',
        o: [
          'When each user needs an answer within milliseconds',
          'When the input arrives one request at a time from an app',
          'When you need to scale replicas with traffic',
          'When you need scores for millions of rows on a schedule, such as nightly'
        ],
        a: 3,
        why: 'The lesson contrasts real-time (1 request → 1 answer, ms) with batch (2M rows → a table, nightly job, no API).'
      }
    ],
    tryit: {
      task: 'Write <code>replicas_needed(rps, cap=435, target=0.6)</code> that returns how many replicas keep CPU at or below <code>target</code> (60%). Check it for 40 and 400 req/s.',
      hint: 'Each replica may take <code>cap * target</code> req/s. Divide and round <b>up</b> with <code>math.ceil</code>.',
      solution: [
        'import math',
        '',
        'def replicas_needed(rps, cap=435, target=0.6):',
        '    return max(1, math.ceil(rps / (cap * target)))',
        '',
        'print(replicas_needed(40))    # 1',
        'print(replicas_needed(400))   # 2  (400 / 261 = 1.53)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'drift-monitoring': {
    quiz: [
      {
        q: 'What does PSI compare?',
        o: [
          'Training accuracy with production accuracy',
          'The share of values per bin in training data with the share per bin in production data',
          'The model’s latency today with last week',
          'Two different models on the same data'
        ],
        a: 1,
        why: 'PSI sums <code>(a − e)·ln(a/e)</code> over bins, where <code>e</code> is the training (reference) share and <code>a</code> the production share.'
      },
      {
        q: 'In week 4, PSI is 0.29 with an alert threshold of 0.2. What does the lesson’s code do?',
        o: [
          'Nothing until accuracy drops below 0.80',
          'It deletes the drifted rows',
          'It raises an alert and triggers retraining',
          'It lowers the threshold to 0.3'
        ],
        a: 2,
        why: '<code>if score &gt; 0.2:</code> calls <code>alert(...)</code> and <code>trigger_retraining()</code>.'
      },
      {
        q: 'Why monitor input drift instead of only watching accuracy?',
        o: [
          'True labels often arrive late, so input drift is an earlier warning',
          'Accuracy cannot be measured in production',
          'PSI is cheaper to compute than accuracy, and that is the only reason',
          'Drift always means accuracy has already dropped'
        ],
        a: 0,
        why: 'The accuracy chart is labelled “labels arrive late”. The inputs are available at once, so drift shows trouble before most users notice.'
      },
      {
        q: 'After retraining on recent data, why does PSI drop back to 0.00?',
        o: [
          'Because production data went back to its old shape',
          'Because PSI is reset every month',
          'Because the alert was switched off',
          'Because the reference distribution is now the recent data the new model was trained on'
        ],
        a: 3,
        why: 'Retraining moves the reference: v2’s training data is the week-4 data, so production matches it again.'
      }
    ],
    tryit: {
      task: 'Write <code>psi(expected, actual)</code> for two lists of bin shares, then compute PSI for the lesson’s training shares <code>[0.10, 0.20, 0.40, 0.20, 0.10]</code> and week-4 shares <code>[0.04, 0.11, 0.31, 0.30, 0.24]</code>. Print whether it crosses 0.2.',
      hint: 'Add a tiny <code>eps</code> (1e-6) to both shares before taking the log so an empty bin does not break the formula.',
      solution: [
        'from math import log',
        '',
        'def psi(expected, actual, eps=1e-6):',
        '    return sum((a - e) * log((a + eps) / (e + eps))',
        '               for e, a in zip(expected, actual))',
        '',
        'train = [0.10, 0.20, 0.40, 0.20, 0.10]',
        'week4 = [0.04, 0.11, 0.31, 0.30, 0.24]',
        'score = psi(train, week4)',
        'print(round(score, 2), score > 0.2)   # 0.29 True'
      ].join('\n'),
      lang: 'python'
    }
  },

  'canary-deployment': {
    quiz: [
      {
        q: 'In <b>shadow</b> mode, what do users see?',
        o: [
          'Only v1’s answers; v2 gets a copy of each request and its answers are ignored',
          'A mix of v1 and v2 answers',
          'Only v2’s answers',
          'An error page while v2 warms up'
        ],
        a: 0,
        why: '<code>shadow(v2, request)</code> sends a copy, but the function still returns <code>v1.predict(request)</code>.'
      },
      {
        q: 'With <code>weights["v2"] = 0.05</code>, about how many of 200 requests per second reach v2?',
        o: ['5', '20', '1', '10'],
        a: 3,
        why: '5% of 200 is 10 per second — 1 in every 20 requests.'
      },
      {
        q: 'Why did the first v2 get rolled back?',
        o: [
          'Its conversion was 3.4%, which is too high',
          'Its p95 latency was 110 ms',
          'Its error rate of 4.8% broke the 1% guardrail',
          'It had been running for more than 30 minutes'
        ],
        a: 2,
        why: '<code>if error_rate("v2") &gt; 0.01: set_canary(0.0)</code> — 4.8% is far above 1%, so traffic went straight back to v1.'
      },
      {
        q: 'What is the main reason to start a new model at 5% instead of 100%?',
        o: [
          'It makes v2 train faster',
          'It limits the blast radius: if v2 is bad, only a small slice of users is affected',
          'It keeps cloud costs exactly the same',
          'A/B tests need exactly 5% traffic'
        ],
        a: 1,
        why: 'Only 5% of users saw the broken v2 before the rollback. Ramping up step by step keeps the damage small.'
      }
    ],
    tryit: {
      task: 'Write <code>rollout(error_by_step, limit=0.01)</code>. It walks through the steps <code>[0.05, 0.25, 0.50, 1.0]</code>, reading v2’s error rate at each step from <code>error_by_step</code>. Return the final share of traffic for v2: 0.0 after a rollback, otherwise 1.0.',
      hint: 'Loop over the steps with <code>zip</code>. If an error rate is above the limit, return 0.0 at once.',
      solution: [
        'STEPS = [0.05, 0.25, 0.50, 1.0]',
        '',
        'def rollout(error_by_step, limit=0.01):',
        '    share = 0.0',
        '    for pct, err in zip(STEPS, error_by_step):',
        '        share = pct',
        '        if err > limit:',
        '            return 0.0          # rollback',
        '    return share',
        '',
        'print(rollout([0.048]))                    # 0.0',
        'print(rollout([0.003, 0.003, 0.003, 0.003]))  # 1.0'
      ].join('\n'),
      lang: 'python'
    }
  }
});
