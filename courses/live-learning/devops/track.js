/* DevOps track — cheat sheet + mini project for all four levels (rendered by renderResource in player.js). */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Delivery pipeline',
      rows: [
        ['CI', 'Every push is built and tested automatically; a red required check blocks the merge'],
        ['CD', 'The same tested artifact is promoted staging → approval → production; never rebuild per environment'],
        ['Workflow', '<code>on:</code> triggers, <code>jobs:</code> run in parallel unless <code>needs:</code> links them'],
        ['Critical path', 'Longest chain of dependent jobs = wall time; speed up only steps on it'],
        ['Cache', 'Key on a hash of the lockfile: <code>hashFiles(\'*-lock.json\')</code>; a miss reinstalls once'],
        ['Shard tests', 'Split a suite over N runners (<code>matrix</code>); wall time drops, runner minutes rise a little']
      ]
    },
    {
      h: 'Containers & Kubernetes',
      rows: [
        ['Image layers', 'Each Dockerfile instruction is a cached layer; a change rebuilds it and every layer after it, so copy code last'],
        ['Port mapping', '<code>docker run -p 8080:80</code>: host port 8080 → container port 80'],
        ['Desired state', 'You declare it (<code>replicas: 3</code>); controllers keep fixing reality to match'],
        ['Service', 'One stable address that load-balances to every pod with matching labels'],
        ['HPA', '<code>desired = ceil(current × metric / target)</code>, clamped to min/max; needs CPU <code>requests</code>'],
        ['Cluster autoscaler', 'Adds a node when pods are Pending; removes idle nodes later'],
        ['OOMKilled', 'Container used more memory than its limit; set the limit above measured peak']
      ]
    },
    {
      h: 'Config, infrastructure & secrets',
      rows: [
        ['Terraform', '<code>plan</code> diffs code against state; <code>apply</code> makes it real; state records real IDs'],
        ['Drift', 'Reality changed outside code; the next plan (or GitOps selfHeal) puts it back'],
        ['Helm', 'One chart, values per environment; later layers win (<code>--set</code> last); <code>helm rollback</code> by revision'],
        ['GitOps', 'Git is the source of truth; an in-cluster agent pulls and syncs; rollback = <code>git revert</code>'],
        ['Secret store', 'Identity in, short-lived lease out, every read audited, revoke at once; never secrets in git']
      ]
    },
    {
      h: 'Releasing safely',
      rows: [
        ['Blue-green', 'Run v2 next to v1, smoke-test, flip the router; flip back to roll back in seconds'],
        ['Shared database', 'Schema changes must work for the old and new version at the same time'],
        ['Feature flag', 'Deploy dark, release by config; stable hash buckets for % rollouts; keep a kill switch; delete old flags'],
        ['Traffic shift', 'Move 10% → 50% → 100% while watching errors; keep the old path running until done'],
        ['Migration order', 'Stateless and low-risk first, critical paths later, stateful last (or never)']
      ]
    },
    {
      h: 'Observability & reliability',
      rows: [
        ['Signals', 'Metrics say <b>when</b>, logs say <b>what</b>, traces say <b>where</b>'],
        ['Trace context', '<code>traceparent</code> header carries trace id + parent span; put the ids in every log line'],
        ['SLI / SLO', 'Good events ÷ valid events; target over a window, e.g. 99.9% over 30 days'],
        ['Error budget', '(1 − SLO) × valid events; 99.9% of 12 M = 12,000 failures ≈ 43 min outage'],
        ['Burn rate', 'error rate ÷ (1 − SLO); page at 14.4× over 1 h (2% of budget), ticket at 1× over 3 days'],
        ['Chaos experiment', 'Steady state → hypothesis → small blast radius with auto-abort → fix → rerun'],
        ['Resilience', 'Timeouts, a retry with backoff, and a circuit breaker with a fallback']
      ]
    },
    {
      h: 'Incidents',
      rows: [
        ['First moves', 'Acknowledge, open an incident, set severity by customer impact'],
        ['Roles', 'Incident lead decides, ops fixes, comms updates the status page'],
        ['Mitigate first', 'Roll back or switch off before hunting the root cause'],
        ['MTTA / MTTR', 'Alert → acknowledged / alert → resolved'],
        ['Postmortem', 'Blameless; timeline, causes, action items with an owner and a date']
      ]
    }
  ],
  project: {
    title: 'Ship a small service the DevOps way',
    intro: 'Take a tiny web service from a laptop to a cluster with a real pipeline, safe releases and an SLO. Everything runs locally: Docker, a local Kubernetes cluster such as kind or minikube, and a free CI runner. Use any small app; a “hello” HTTP server with a <code>/health</code> endpoint is enough.',
    steps: [
      '<b>Containerise.</b> Write a Dockerfile that copies the dependency files first, installs, then copies the code. Rebuild after changing one source file and check that only the last layer re-runs.',
      '<b>Pipeline.</b> Add a CI workflow: lint and test as parallel jobs, a dependency cache keyed on the lockfile, then a build job that <code>needs</code> both and produces one image tagged with the commit SHA.',
      '<b>Deploy.</b> Write a Deployment (3 replicas, CPU and memory requests and limits, a readiness probe on <code>/health</code>) and a Service. Apply it, delete a pod, and watch it come back.',
      '<b>Config per environment.</b> Turn the manifests into a Helm chart with <code>values-dev.yaml</code> and <code>values-prod.yaml</code> (different replicas and memory). Upgrade, then <code>helm rollback</code>.',
      '<b>Autoscale.</b> Add an HPA with a 60% CPU target. Put load on the service and record replicas over time.',
      '<b>Release safely.</b> Put a new feature behind a flag with a percentage rollout and a kill switch. Ramp it 10% → 50% → 100%.',
      '<b>SLO and alert.</b> Count good and total requests. Pick an SLO, compute the error budget, and write a burn-rate check that “pages” (prints) at 14.4× over the last hour.',
      '<b>Game day.</b> Inject a fault (kill pods, add latency to a dependency), follow a short runbook, and write a one-page blameless postmortem with two action items.'
    ],
    starter: [
      '# .github/workflows/ci.yml — starter (fill in the TODOs)',
      'on: [push]',
      'jobs:',
      '  lint:',
      '    runs-on: ubuntu-latest',
      '    steps:',
      '      - uses: actions/checkout@v4',
      '      - uses: actions/cache@v4',
      '        with:',
      '          path: ~/.npm',
      "          key: ${{ hashFiles('*-lock.json') }}",
      '      - run: npm ci --prefer-offline',
      '      - run: npm run lint',
      '  test:',
      '    runs-on: ubuntu-latest',
      '    # TODO: shard with a matrix once the suite takes more than a few minutes',
      '    steps:',
      '      - uses: actions/checkout@v4',
      '      - run: npm ci',
      '      - run: npm test',
      '  build:',
      '    needs: [lint, test]',
      '    runs-on: ubuntu-latest',
      '    steps:',
      '      - uses: actions/checkout@v4',
      '      - run: docker build -t web:${{ github.sha }} .',
      '      # TODO: push the image, then deploy the same tag to every environment',
      '---',
      '# k8s/web.yaml — starter Deployment',
      'apiVersion: apps/v1',
      'kind: Deployment',
      'metadata: { name: web }',
      'spec:',
      '  replicas: 3',
      '  selector: { matchLabels: { app: web } }',
      '  template:',
      '    metadata: { labels: { app: web } }',
      '    spec:',
      '      containers:',
      '        - name: web',
      '          image: web:dev           # TODO: the SHA tag from CI',
      '          ports: [{ containerPort: 8080 }]',
      '          resources:',
      '            requests: { cpu: 100m, memory: 128Mi }',
      '            limits: { memory: 256Mi }   # TODO: set from measured peak',
      '          readinessProbe:',
      '            httpGet: { path: /health, port: 8080 }'
    ].join('\n'),
    lang: 'yaml',
    stretch: [
      '<b>GitOps:</b> keep the manifests in their own repo and let an in-cluster agent sync them. Change replicas only through pull requests and watch selfHeal undo a manual <code>kubectl scale</code>.',
      '<b>Secrets:</b> move the database password out of the repo into a secret store and give the app a short-lived credential.',
      '<b>Tracing:</b> pass a <code>traceparent</code> header between two services and put the trace id in every log line, then find one request across both.',
      '<b>Pipeline budget:</b> record the pipeline time for every run for a week; set a goal (for example under 10 minutes) and cut the critical path until you meet it.'
    ]
  }
};
