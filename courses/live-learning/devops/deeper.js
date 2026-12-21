/* DevOps track — "Go deeper" notes for every lesson (core + advanced). */
window.LL_DEEPER = {
  'ci-cd': {
    facts: [
      ['CI', 'every push is built and tested automatically, so <code>main</code> stays releasable'],
      ['CD', '<b>delivery</b>: every green build is deployable (manual approval); <b>deployment</b>: it ships automatically'],
      ['Typical stages', 'lint → test → build artifact → deploy to staging → gate → production'],
      ['Build once', 'the same immutable artifact (e.g. image digest) is promoted through every environment']
    ],
    pitfalls: [
      'Rebuilding the artifact per environment, so what reached production is not what was tested.',
      'Flaky tests that teams learn to re-run or ignore — a red build must mean something.',
      'Secrets hard-coded in pipeline files instead of the CI secret store or a vault.',
      'Slow pipelines (30+ min) that push people to batch changes; cache dependencies and run jobs in parallel.'
    ],
    uses: [
      'Hosted or self-hosted runners driven by YAML workflows (e.g. GitHub Actions, GitLab CI, Jenkins).',
      'Required status checks that block merging a pull request until the pipeline passes.',
      'Automatic promotion to staging and gated, approval-based releases to production.'
    ],
    interview: [
      { q: 'What is the difference between continuous delivery and continuous deployment?', a: 'Both keep every change releasable through an automated pipeline. With continuous delivery the final production release is a manual decision; with continuous deployment every change that passes the pipeline goes to production automatically.' },
      { q: 'Why fail fast in a pipeline?', a: 'Cheap checks such as lint and unit tests run first, so most mistakes are reported in seconds and expensive stages (integration tests, image builds, deploys) only run on changes that are likely to pass.' },
      { q: 'What is a quality gate?', a: 'A condition a build must meet before moving on — tests passing, coverage or security-scan thresholds, or a manual approval. A failed gate stops the pipeline.' }
    ]
  },

  'docker': {
    facts: [
      ['Container vs VM', 'containers share the host kernel (namespaces + cgroups); a VM boots its own kernel on a hypervisor'],
      ['Image', 'read-only stack of layers, one per filesystem-changing instruction (<code>RUN</code>, <code>COPY</code>, <code>ADD</code>)'],
      ['Layer cache', 'a cached layer is reused until its instruction or inputs change — then it and every layer after it rebuild'],
      ['Port mapping', '<code>-p 8080:80</code> maps host port 8080 to container port 80']
    ],
    pitfalls: [
      'Copying the whole source before installing dependencies, so every code edit busts the dependency layer — copy the lock file first.',
      'Using <code>:latest</code> tags in production; pin a version or, better, an image digest.',
      'Storing data in the container’s writable layer — it is lost when the container is removed; use volumes.',
      'Running as root and shipping build tools; use a multi-stage build and a non-root <code>USER</code>.'
    ],
    uses: [
      'Identical dev, CI and production environments from one image.',
      'Packaging microservices for an orchestrator such as Kubernetes.',
      'Disposable, isolated build and test environments in CI.'
    ],
    interview: [
      { q: 'Why does instruction order matter in a Dockerfile?', a: 'Docker caches layer by layer and invalidates everything after the first changed layer. Putting rarely-changing steps (base image, dependency install) before frequently-changing ones (copying app code) keeps rebuilds fast.' },
      { q: 'What does a multi-stage build give you?', a: 'You compile in a full build image, then copy only the output into a small runtime image. The final image is smaller, has fewer vulnerabilities and contains no compilers or source.' },
      { q: 'What is the difference between CMD and ENTRYPOINT?', a: '<code>ENTRYPOINT</code> sets the executable that always runs; <code>CMD</code> supplies default arguments (or a default command) that <code>docker run</code> arguments override.' }
    ]
  },

  'kubernetes': {
    facts: [
      ['Control plane', 'API server, etcd (cluster state), scheduler, controller manager'],
      ['Node agents', '<code>kubelet</code> runs the pods; kube-proxy (or a CNI equivalent) wires up Service networking'],
      ['Deployment', 'manages ReplicaSets, which keep N identical pods running and enable rolling updates'],
      ['Service', 'a stable virtual IP / DNS name that load-balances to the pods matching its label selector']
    ],
    pitfalls: [
      'No readiness probe: traffic is sent to pods before the app can serve it.',
      'No CPU/memory requests and limits, leading to bad scheduling, noisy neighbours and OOM kills.',
      'Running single bare pods — nothing recreates them if the node dies; use a Deployment.',
      'Storing secrets in plain ConfigMaps or committing Secret manifests unencrypted to Git.'
    ],
    uses: [
      'Running stateless web services and APIs with rolling updates and self-healing.',
      'Batch jobs and scheduled work via Job and CronJob.',
      'A common deployment target across clouds and on-premises clusters.'
    ],
    interview: [
      { q: 'What happens when a pod’s node dies?', a: 'The node controller marks the node NotReady and its pods are evicted after a timeout; the ReplicaSet sees fewer pods than desired and creates replacements, which the scheduler places on healthy nodes.' },
      { q: 'Liveness vs readiness probe?', a: 'A failing <b>liveness</b> probe makes the kubelet restart the container. A failing <b>readiness</b> probe only removes the pod from Service endpoints until it recovers.' },
      { q: 'How does a Service find its pods?', a: 'By label selector: the endpoints controller keeps the list of ready pods whose labels match, and traffic to the Service IP is spread across them.' }
    ]
  },

  'infrastructure-as-code': {
    facts: [
      ['Declarative', 'you describe the desired resources; the tool works out create / update / delete'],
      ['Workflow', '<code>terraform init</code> → <code>plan</code> (preview diff) → <code>apply</code>'],
      ['State', 'maps config to real resource IDs; keep it in a remote backend with locking'],
      ['Drift', 'a change made outside the code; <code>plan</code> shows it as a diff to reconcile']
    ],
    pitfalls: [
      'Local or committed state files: no locking, easy to lose, and they can contain secrets.',
      'Applying without reviewing the plan — a renamed resource can mean destroy-and-recreate.',
      'Clicking fixes in the console, causing drift the next <code>apply</code> silently reverts.',
      'One giant state for everything; split by environment/component to limit blast radius.'
    ],
    uses: [
      'Provisioning networks, clusters, databases and DNS reproducibly per environment.',
      'Plan output posted on pull requests for review before apply.',
      'Reusable modules shared across teams for standard building blocks.'
    ],
    interview: [
      { q: 'Why does Terraform need a state file?', a: 'It records which real resources correspond to which blocks in the config, plus their attributes, so Terraform can compute a precise diff and track dependencies without rediscovering everything.' },
      { q: 'How do you handle drift?', a: 'Detect it with a regular <code>terraform plan</code>; then either apply to restore the declared state or update the code (or import the resource) if the manual change should be kept.' },
      { q: 'Declarative vs imperative IaC?', a: 'Declarative tools take the desired end state and compute the steps; imperative scripts list the steps themselves, so re-running them safely (idempotency) is your job.' }
    ]
  },

  'blue-green': {
    facts: [
      ['Setup', 'two identical environments; <b>blue</b> serves live traffic, <b>green</b> gets the new version'],
      ['Release', 'test green, then switch the router / load balancer / Service selector to it at once'],
      ['Rollback', 'switch traffic back to blue — seconds, no redeploy'],
      ['Cost', 'roughly double capacity during the release window']
    ],
    pitfalls: [
      'Database schema changes that break the old version, making “instant rollback” impossible — use backward-compatible (expand/contract) migrations.',
      'Tearing down blue too early, losing the rollback target.',
      'Long-lived connections and sessions that stay on blue unless drained or shared.',
      'DNS-based switches whose TTL caching delays the cutover.'
    ],
    uses: [
      'Kubernetes: flip a Service’s label selector from <code>version: blue</code> to <code>version: green</code>.',
      'Load balancers that swap target groups between two environments.',
      'Releases that need a fast, all-at-once cutover with a known-good fallback.'
    ],
    interview: [
      { q: 'Blue-green vs canary?', a: 'Blue-green switches all traffic at once between two full environments. A canary shifts a small percentage of traffic to the new version first and widens it gradually while watching metrics.' },
      { q: 'How do you handle the database in blue-green?', a: 'Both versions usually share one database, so schema changes must work with old and new code: add columns or tables first, deploy, then remove old structures in a later release.' }
    ]
  },

  'observability': {
    facts: [
      ['Metrics', 'cheap numeric time series for dashboards and alerts (rate, errors, duration)'],
      ['Logs', 'timestamped event records; structured (JSON) logs are searchable'],
      ['Traces', 'one request’s path across services as spans sharing a trace ID'],
      ['Alerting', 'page on user-facing symptoms (SLO burn), not every internal cause']
    ],
    pitfalls: [
      'Alerting on causes like high CPU instead of symptoms — noisy pages and alert fatigue.',
      'High-cardinality metric labels (user ID, request ID) that blow up storage.',
      'Logs without a trace or request ID, so you can’t connect them to one request.',
      'Averages hiding tail latency — watch p95/p99.'
    ],
    uses: [
      'Metrics with Prometheus and dashboards in Grafana.',
      'Vendor-neutral instrumentation with OpenTelemetry for traces, metrics and logs.',
      'SLO-based alerting routed to an on-call rotation with runbooks.'
    ],
    interview: [
      { q: 'Monitoring vs observability?', a: 'Monitoring checks known failure modes against predefined dashboards and alerts. Observability means the system emits rich enough telemetry to answer new questions about failures you didn’t predict.' },
      { q: 'What are the RED and USE methods?', a: 'RED (Rate, Errors, Duration) describes request-driven services; USE (Utilization, Saturation, Errors) describes resources like CPU, disks and queues.' },
      { q: 'What makes a good alert?', a: 'It is actionable, tied to user impact (e.g. error-budget burn rate), and links to a runbook. Anything nobody needs to act on right away should be a ticket or a dashboard, not a page.' }
    ]
  },

  'gitops': {
    facts: [
      ['Principles', 'declarative, versioned in Git, <b>pulled</b> automatically, continuously reconciled'],
      ['Pull model', 'an agent in the cluster pulls from Git, so CI needs no cluster credentials'],
      ['Self-heal', 'manual changes (drift) are detected and reverted to what Git says'],
      ['Rollback', '<code>git revert</code> — a new commit, with full history and review'],
      ['Tools', 'open-source controllers such as Argo CD and Flux']
    ],
    pitfalls: [
      'Putting plain-text secrets in the repo; use sealed/encrypted secrets or an external secret store.',
      'Hot-fixing with <code>kubectl</code> and being surprised when self-heal undoes it.',
      'Letting an HPA own <code>replicas</code> while Git also sets it — they fight; omit or ignore the field.',
      'Mixing app source and environment config in one repo, so every code commit triggers deploys.'
    ],
    uses: [
      'Managing many clusters and environments from one config repo (per-env folders or overlays).',
      'Audit trails for compliance: every production change is a reviewed commit.',
      'CI builds and pushes an image, then opens a PR bumping the tag; the agent deploys it.'
    ],
    interview: [
      { q: 'How is GitOps different from a CI pipeline running kubectl apply?', a: 'A push pipeline applies once and needs cluster credentials. A GitOps agent pulls from inside the cluster and keeps reconciling, so it also detects and corrects drift.' },
      { q: 'How do you roll back in GitOps?', a: 'Revert the commit (or point the target revision at an earlier one); the agent syncs the cluster back. The rollback is itself versioned and reviewable.' },
      { q: 'What do prune and selfHeal do in an automated sync?', a: '<code>prune</code> deletes cluster objects that were removed from Git; <code>selfHeal</code> re-syncs when the live state is changed outside Git.' }
    ]
  },

  'k8s-autoscaling': {
    facts: [
      ['HPA formula', 'desired = ceil(current × currentMetric / target) — e.g. ceil(3 × 90 / 60) = 5'],
      ['Tolerance', 'no change while the ratio is within ~10% of 1.0 (default 0.1)'],
      ['Scale-down', 'default 300 s stabilization window: uses the highest recommendation seen in it'],
      ['Cluster autoscaler', 'adds nodes for unschedulable (Pending) pods; removes underused nodes whose pods fit elsewhere'],
      ['VPA', 'adjusts pod CPU/memory requests instead of the replica count']
    ],
    pitfalls: [
      'No CPU requests: utilization targets are a percentage of the request, so the HPA can’t compute them.',
      'Scaling on CPU for I/O-bound services; use request rate or queue length (custom/external metrics).',
      'Running HPA and VPA on the same CPU/memory metric — they fight.',
      'Ignoring node boot time: new nodes can take minutes, so keep headroom or overprovision.'
    ],
    uses: [
      'Web APIs with daily traffic cycles scaling pods automatically.',
      'Queue workers scaled on queue depth via external metrics (e.g. KEDA).',
      'Cost savings: empty nodes are removed overnight.'
    ],
    interview: [
      { q: '3 pods average 90% CPU with a 60% target. What does the HPA do?', a: 'desired = ceil(3 × 90 / 60) = ceil(4.5) = 5, so it scales to 5 replicas (within min/max). The same load then averages about 54% per pod.' },
      { q: 'Why does the HPA scale down slowly?', a: 'To avoid flapping: during the stabilization window it keeps the highest recommendation, so a short dip in load doesn’t remove pods that are needed again moments later.' },
      { q: 'HPA vs cluster autoscaler?', a: 'The HPA changes how many pods a workload has; the cluster autoscaler changes how many nodes the cluster has, reacting to pods that can’t be scheduled. They are usually used together.' }
    ]
  },

  'chaos-engineering': {
    facts: [
      ['Loop', 'steady state → hypothesis → inject fault → observe → fix → rerun'],
      ['Steady state', 'user-facing metrics (success rate, p95 latency), not CPU'],
      ['Blast radius', 'start small (one pod, a few % of traffic) with automatic abort conditions'],
      ['Fault types', 'kill pods/nodes, add latency, drop packets, fail a dependency, exhaust CPU/disk'],
      ['Tools', 'open-source options such as Chaos Mesh, LitmusChaos and Chaos Toolkit']
    ],
    pitfalls: [
      'Running experiments without monitoring or an abort switch — that’s just an outage.',
      'Starting in production at full scale instead of growing the blast radius gradually.',
      'Retries without timeouts, backoff or jitter, which amplify load on a struggling dependency.',
      'Finding weaknesses but never fixing them or re-running the experiment to prove the fix.'
    ],
    uses: [
      'Verifying timeouts, retries and circuit breakers between microservices.',
      'Game days where teams practise incident response against a planned failure.',
      'Checking that pod or zone loss is absorbed by replicas and autoscaling.'
    ],
    interview: [
      { q: 'Why define steady state before injecting faults?', a: 'It gives a measurable baseline and a pass/fail criterion: the hypothesis is that steady state holds under the fault, and any deviation is a weakness you have found.' },
      { q: 'What does a circuit breaker do?', a: 'After repeated failures it opens and fails calls immediately (often to a fallback) instead of waiting on a broken dependency; after a cool-down it lets a trial call through and closes again if it succeeds.' },
      { q: 'Why are timeouts needed when a dependency gets slow?', a: 'Without them, callers hold threads and connections while waiting, queues build up and the slowdown cascades upstream. A timeout bounds the wait so the caller can fail fast or degrade gracefully.' }
    ]
  }
};
