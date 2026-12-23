/* DevOps track — "Check yourself" quizzes and "Try it" tasks for the Foundations lessons (scenes.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ci-cd': {
    quiz: [
      {
        q: 'In run #41, <code>npm test</code> reports <b>47 passed, 1 failed</b>. What happens to the <code>npm run build</code> step?',
        o: [
          'It runs anyway, so the artifact is ready',
          'It is skipped — a failed step stops the job',
          'It runs only on the staging server',
          'It waits for a reviewer to approve'
        ],
        a: 1,
        why: 'Steps in a job run in order and the first failure ends the job. Later steps show as skipped, and the red check blocks the merge.'
      },
      {
        q: 'Why do the staging and production jobs <b>download</b> the <code>web-dist</code> artifact instead of running <code>npm run build</code> again?',
        o: [
          'Downloading is the only way to read files in CI',
          'Building twice would use too much disk',
          'So the exact files that passed the tests are the ones that get deployed',
          'Because production servers cannot run npm'
        ],
        a: 2,
        why: '“Build once, deploy many.” A rebuild could pick up different dependency versions, so what reaches production might not be what was tested.'
      },
      {
        q: 'What does <code>environment: production  # approval</code> do in the lesson’s pipeline?',
        o: [
          'The production job waits until a reviewer approves it',
          'It sets the <code>NODE_ENV</code> variable only',
          'It deploys straight to production on every pull request',
          'It runs the job on a faster runner'
        ],
        a: 0,
        why: 'A protected environment adds a gate. Staging deploys automatically after main passes; production pauses for a human approval.'
      },
      {
        q: 'Which part of the workflow makes the <code>staging</code> job run only after a push to <code>main</code>, not for pull requests?',
        o: [
          '<code>needs: build</code>',
          '<code>runs-on: ubuntu-latest</code>',
          '<code>pull_request:</code> under <code>on:</code>',
          "<code>if: github.ref == 'refs/heads/main'</code>"
        ],
        a: 3,
        why: '<code>needs</code> sets the order (after build), but the <code>if</code> condition decides whether the job runs at all. On a pull-request run the ref is not main, so deploy jobs are skipped.'
      }
    ],
    tryit: {
      task: 'Change the lesson’s workflow: add an <code>e2e</code> job that runs <code>npm run e2e</code> after <code>build</code> (download the <code>web-dist</code> artifact first), and make <code>staging</code> wait for <b>both</b> <code>build</code> and <code>e2e</code>. Also cache npm downloads in the build job to make it faster.',
      hint: '<code>needs</code> accepts a list: <code>needs: [build, e2e]</code>. <code>actions/setup-node</code> has a <code>cache: npm</code> option.',
      solution: [
        'jobs:',
        '  build:',
        '    runs-on: ubuntu-latest',
        '    steps:',
        '      - uses: actions/checkout@v4',
        '      - uses: actions/setup-node@v4',
        '        with: { node-version: 20, cache: npm }',
        '      - run: npm ci',
        '      - run: npm run lint',
        '      - run: npm test',
        '      - run: npm run build',
        '      - uses: actions/upload-artifact@v4',
        '        with: { name: web-dist, path: dist/ }',
        '',
        '  e2e:',
        '    needs: build',
        '    runs-on: ubuntu-latest',
        '    steps:',
        '      - uses: actions/checkout@v4',
        '      - uses: actions/download-artifact@v4',
        '        with: { name: web-dist, path: dist/ }',
        '      - run: npm ci',
        '      - run: npm run e2e',
        '',
        '  staging:',
        '    needs: [build, e2e]',
        "    if: github.ref == 'refs/heads/main'",
        '    runs-on: ubuntu-latest',
        '    environment: staging',
        '    steps:',
        '      - uses: actions/download-artifact@v4',
        '        with: { name: web-dist }',
        '      - run: ./deploy.sh staging'
      ].join('\n'),
      lang: 'yaml'
    }
  },

  'docker': {
    quiz: [
      {
        q: 'What is the main difference between a container and a virtual machine?',
        o: [
          'Containers can only run Linux shell scripts',
          'A container shares the host’s kernel; a VM runs its own full guest OS on a hypervisor',
          'A VM is always faster to start',
          'Containers need a hypervisor, VMs do not'
        ],
        a: 1,
        why: 'Without a guest OS, a container image is megabytes instead of gigabytes and starts in seconds. The trade-off is weaker isolation than a VM.'
      },
      {
        q: 'Why does the Dockerfile copy <code>package*.json</code> and run <code>npm ci</code> <b>before</b> <code>COPY . .</code>?',
        o: [
          'npm refuses to run when source files are present',
          'It makes the final image smaller',
          'It is required by the Dockerfile syntax',
          'Editing app code then only invalidates the last layer, so the slow install step comes from cache'
        ],
        a: 3,
        why: 'A change invalidates its layer and every layer after it. Dependencies change rarely, code changes often — so code goes last and rebuilds take about 1 s instead of 35 s.'
      },
      {
        q: 'Which instructions in the lesson’s Dockerfile add <b>no</b> layer to the image?',
        o: [
          '<code>EXPOSE 80</code> and <code>CMD ["node", "server.js"]</code>',
          '<code>FROM</code> and <code>WORKDIR</code>',
          '<code>RUN npm ci --omit=dev</code>',
          '<code>COPY . .</code>'
        ],
        a: 0,
        why: '<code>EXPOSE</code> and <code>CMD</code> only set metadata (a documented port and the default command). File-changing instructions such as <code>COPY</code> and <code>RUN</code> create layers.'
      },
      {
        q: 'After <code>docker run -d -p 8080:80 web:1.0</code>, how do you reach the app from the host?',
        o: [
          '<code>curl localhost:80</code>',
          '<code>curl web:1.0</code>',
          '<code>curl localhost:8080</code> — host port 8080 forwards to port 80 inside the container',
          'You cannot; containers have no network'
        ],
        a: 2,
        why: 'The mapping is <code>host:container</code>. The app listens on 80 inside its own network namespace; Docker forwards the host’s 8080 to it.'
      }
    ],
    tryit: {
      task: 'This Dockerfile reinstalls every dependency on each code change and ships the dev tools:<br><code>FROM node:20-alpine / WORKDIR /app / COPY . . / RUN npm install / CMD ["node","server.js"]</code><br>Rewrite it so code edits reuse the cached install layer, only production dependencies are installed, and the app does not run as root. Add a <code>.dockerignore</code> too.',
      hint: 'Copy the package files first, then <code>RUN npm ci --omit=dev</code>, then the rest. The <code>node</code> images include a user called <code>node</code>. Ignore <code>node_modules</code> and <code>.git</code> so they are not sent to the build.',
      solution: [
        'FROM node:20-alpine',
        'WORKDIR /app',
        'COPY package*.json ./',
        'RUN npm ci --omit=dev',
        'COPY . .',
        'USER node',
        'EXPOSE 80',
        'CMD ["node", "server.js"]',
        '',
        '# .dockerignore',
        '# node_modules',
        '# .git',
        '# *.log',
        '# .env'
      ].join('\n'),
      lang: 'dockerfile'
    }
  },

  'kubernetes': {
    quiz: [
      {
        q: 'After <code>kubectl apply -f web.yaml</code>, what does Kubernetes store in etcd?',
        o: [
          'The container image itself',
          'A list of shell commands to run',
          'The logs of every pod',
          'The desired state: a Deployment named web with 3 replicas'
        ],
        a: 3,
        why: 'The API server saves your declared object in etcd. Controllers, the scheduler and kubelets then work to make reality match it.'
      },
      {
        q: 'Pod <b>web-b2</b> dies and only 2 of 3 pods are running. What happens next?',
        o: [
          'The controller sees 2 ≠ 3 and creates a replacement pod',
          'Nothing until someone runs <code>kubectl apply</code> again',
          'The Service stops sending any traffic',
          'The whole Deployment restarts'
        ],
        a: 0,
        why: 'This is the reconcile loop: compare desired with actual, then act on the difference. It is why Kubernetes is called self-healing.'
      },
      {
        q: 'How does the <code>web</code> Service know which pods to send traffic to?',
        o: [
          'It uses a fixed list of pod IP addresses',
          'Through its label selector: every ready pod labelled <code>app: web</code>',
          'It sends traffic to every pod in the cluster',
          'By the pod names web-a1, web-b2, …'
        ],
        a: 1,
        why: 'Pods come and go with new IPs. The selector matches labels, so replacement pods join the Service automatically.'
      },
      {
        q: 'In the manifest, why must <code>spec.selector.matchLabels</code> match <code>template.metadata.labels</code>?',
        o: [
          'It does not have to; the values are only comments',
          'Labels decide which node a pod runs on',
          'The Deployment finds and counts its own pods by those labels',
          'It sets the container port'
        ],
        a: 2,
        why: 'The Deployment owns the pods its selector matches. If the template’s labels did not match, it could never count them, and the API server rejects such a manifest.'
      }
    ],
    tryit: {
      task: 'Change <code>web.yaml</code> so the Deployment runs <b>5</b> replicas of <code>web:1.1</code>, and each container gets a <b>readiness probe</b> on <code>GET /health</code> port 80 plus resource requests of 100m CPU and 128Mi memory. Then write the commands to apply it and wait for the rollout to finish.',
      hint: 'Probes and resources go under the container in <code>spec.template.spec.containers[0]</code>. <code>kubectl rollout status deployment/web</code> waits until all new pods are ready.',
      solution: [
        'apiVersion: apps/v1',
        'kind: Deployment',
        'metadata:',
        '  name: web',
        'spec:',
        '  replicas: 5',
        '  selector:',
        '    matchLabels:',
        '      app: web',
        '  template:',
        '    metadata:',
        '      labels:',
        '        app: web',
        '    spec:',
        '      containers:',
        '        - name: web',
        '          image: web:1.1',
        '          ports:',
        '            - containerPort: 80',
        '          readinessProbe:',
        '            httpGet: { path: /health, port: 80 }',
        '            periodSeconds: 5',
        '          resources:',
        '            requests: { cpu: 100m, memory: 128Mi }',
        '',
        '# $ kubectl apply -f web.yaml',
        '# $ kubectl rollout status deployment/web',
        '# $ kubectl get pods -l app=web'
      ].join('\n'),
      lang: 'yaml'
    }
  },

  'infrastructure-as-code': {
    quiz: [
      {
        q: 'What does <code>terraform plan</code> do?',
        o: [
          'Creates the resources immediately',
          'Compares the code with the state (and real infrastructure) and shows the changes, without making them',
          'Deletes the state file',
          'Downloads the latest AMI'
        ],
        a: 1,
        why: '<code>plan</code> is a preview. Only <code>apply</code> changes anything — and it does exactly what the reviewed plan showed.'
      },
      {
        q: 'You change <code>count = 2</code> to <code>3</code>, change <code>t3.small</code> to <code>t3.medium</code>, and delete the bucket block. What does the plan say?',
        o: [
          '3 to add, 0 to change, 0 to destroy',
          '1 to add, 0 to change, 1 to destroy',
          '0 to add, 3 to change, 1 to destroy',
          '1 to add, 2 to change, 1 to destroy'
        ],
        a: 3,
        why: 'One new server (web[2]), two existing servers resized in place (web[0], web[1]), and the bucket destroyed because it is no longer in the code.'
      },
      {
        q: 'Why does Terraform keep a <b>state file</b>?',
        o: [
          'To remember which real resource (e.g. <code>i-0a1b2c3d</code>) belongs to each resource in the code',
          'To store the cloud password',
          'To cache provider downloads',
          'It is only a log for humans to read'
        ],
        a: 0,
        why: 'Without state, Terraform could not tell “create web[2]” from “web[2] already exists”. Teams keep state in a shared, locked remote backend.'
      },
      {
        q: 'Someone resizes <b>web[1]</b> to <code>t3.large</code> in the cloud console. What does the next <code>terraform plan</code> show?',
        o: [
          'Nothing — Terraform only reads the code',
          'It updates the code to t3.large automatically',
          'Drift on web[1], and a change to put it back to t3.medium as the code says',
          'It destroys and recreates every server'
        ],
        a: 2,
        why: 'Plan refreshes real infrastructure, notices it no longer matches code and state, and proposes to restore the declared value. Code is the source of truth.'
      }
    ],
    tryit: {
      task: 'Make the lesson’s <code>main.tf</code> reusable: turn the instance count and type into <b>variables</b> (defaults 2 and <code>t3.small</code>), add a <code>tags</code> block with the environment name, and an <b>output</b> listing the instance IDs. Show how to plan a production run with 4 × <code>t3.medium</code>.',
      hint: 'Declare <code>variable "web_count" { default = 2 }</code> and refer to it as <code>var.web_count</code>. A splat expression <code>aws_instance.web[*].id</code> lists every ID.',
      solution: [
        'variable "web_count" {',
        '  type    = number',
        '  default = 2',
        '}',
        '',
        'variable "web_type" {',
        '  type    = string',
        '  default = "t3.small"',
        '}',
        '',
        'variable "env" {',
        '  type    = string',
        '  default = "dev"',
        '}',
        '',
        'resource "aws_instance" "web" {',
        '  count         = var.web_count',
        '  ami           = "ami-0abc1234"',
        '  instance_type = var.web_type',
        '  tags = {',
        '    Name = "web-${count.index}"',
        '    Env  = var.env',
        '  }',
        '}',
        '',
        'output "web_ids" {',
        '  value = aws_instance.web[*].id',
        '}',
        '',
        '# $ terraform plan -var env=prod -var web_count=4 -var web_type=t3.medium'
      ].join('\n'),
      lang: 'hcl'
    }
  },

  'blue-green': {
    quiz: [
      {
        q: 'Green (v2) is deployed and passing smoke tests, but the switch has not flipped yet. How much user traffic does green get?',
        o: ['None — 0%', 'Half', '10% as a canary', 'All of it'],
        a: 0,
        why: 'Green runs next to blue with no user traffic. Smoke tests reach it directly, so you can check v2 in the real environment before anyone uses it.'
      },
      {
        q: 'v2 has a bug and 4% of requests fail. How is rollback done in the lesson?',
        o: [
          'Rebuild v1 from git and deploy it',
          'Restore a database backup',
          'Point the Service selector back to <code>color=blue</code> — blue is still running, so it takes seconds',
          'Scale green to zero and wait for users to retry'
        ],
        a: 2,
        why: 'Rollback is the same flip in reverse. Because blue was never shut down, there is nothing to rebuild or start.'
      },
      {
        q: 'What is the main <b>cost</b> of blue-green deployment?',
        o: [
          'Users must log in again after each release',
          'You need room to run two full copies of the environment during a release',
          'It only works for static websites',
          'Rollbacks take longer than with rolling updates'
        ],
        a: 1,
        why: 'Both colours are full size at the same time. That doubles capacity during the switch — the price of an instant, tested release and rollback.'
      },
      {
        q: 'Blue and green share one database. v2 wants to rename a column. What is the safe approach?',
        o: [
          'Rename the column right before flipping traffic',
          'Give green its own empty database',
          'Stop blue first, then rename the column',
          'Change the schema in steps that work for both v1 and v2 (add the new column first, remove the old one only after blue is retired)'
        ],
        a: 3,
        why: 'During the release — and after a rollback — v1 still reads the same database. “Expand, then contract” keeps both versions working.'
      }
    ],
    tryit: {
      task: 'Write <code>release.sh</code> that automates the lesson: deploy green, wait until it is ready, smoke-test <code>/health</code> and check it reports <code>version=v2</code>, and flip the Service <b>only</b> if the check passes. If anything fails, leave blue live and exit with an error.',
      hint: 'Start with <code>set -eu</code> so any failed command stops the script. <code>kubectl rollout status deployment/web-green --timeout=120s</code> waits for readiness; <code>grep -q</code> checks the response text.',
      solution: [
        '#!/bin/sh',
        'set -eu',
        '',
        'kubectl apply -f web-green.yaml',
        'kubectl rollout status deployment/web-green --timeout=120s',
        '',
        'body=$(curl -fsS http://web-green/health) || {',
        '  echo "green health check failed - blue stays live" >&2',
        '  exit 1',
        '}',
        'echo "$body" | grep -q "version=v2" || {',
        '  echo "green reports the wrong version: $body" >&2',
        '  exit 1',
        '}',
        '',
        'kubectl set selector svc web app=web,color=green',
        'echo "green is live; rollback with:"',
        'echo "  kubectl set selector svc web app=web,color=blue"'
      ].join('\n'),
      lang: 'shell'
    }
  },

  'observability': {
    quiz: [
      {
        q: 'The lesson’s summary is “metrics say when, logs say what, traces say where”. Which signal first showed the checkout problem?',
        o: [
          'A trace',
          'The p95 latency <b>metric</b> crossing the 500 ms line',
          'An error log line',
          'A user email'
        ],
        a: 1,
        why: 'Metrics are cheap numbers over time, ideal for alerts. Logs and traces then explain what happened and where the time went.'
      },
      {
        q: 'The alert rule is <code>p95(http_seconds) &gt; 0.5 for 5m</code>. p95 crosses 500 ms at 14:05 and stays above. When does the alert fire?',
        o: ['14:05', '14:06', '14:00', '14:10'],
        a: 3,
        why: 'The <code>for 5m</code> clause waits until the condition has held for five minutes. That avoids paging people for a short spike.'
      },
      {
        q: 'Trace <code>7f3a</code> took 1,240 ms, and its <code>db SELECT</code> span took 960 ms. What does that tell you?',
        o: [
          'The database query is where most of the time goes — the likely root cause',
          'The gateway is slow',
          'The payment provider is down',
          'The trace is broken because spans overlap'
        ],
        a: 0,
        why: 'Spans are timed parts of one request. 960 of 1,240 ms in one span points straight at that operation.'
      },
      {
        q: 'Why alert on <b>p95</b> latency rather than the average?',
        o: [
          'The average cannot be computed from a histogram',
          'p95 is always lower, so there are fewer alerts',
          'A few very slow requests barely move the average, but p95 shows what the slowest 5% of users feel',
          'p95 is cheaper to store'
        ],
        a: 2,
        why: 'Averages hide the tail. If 5% of checkouts take 3 s, many real customers suffer while the average still looks fine.'
      }
    ],
    tryit: {
      task: 'Write the alert logic in Python. <code>p95(values)</code> returns the 95th percentile (nearest-rank method). <code>should_fire(per_minute_p95, threshold=0.5, minutes=5)</code> returns the index of the minute when the alert fires, or <code>None</code>. Like <code>for 5m</code>, it fires once the value has <b>stayed</b> above the threshold for 5 full minutes: first above at minute <i>s</i> → fires at <i>s</i> + 5 if still above.',
      hint: 'Nearest rank: sort the values and take the item at position <code>ceil(0.95 × n) − 1</code>. For the alert, remember the minute the value first went above the threshold, and forget it when a value drops back below.',
      solution: [
        'import math',
        '',
        'def p95(values):',
        '    s = sorted(values)',
        '    return s[math.ceil(0.95 * len(s)) - 1]',
        '',
        'def should_fire(series, threshold=0.5, minutes=5):',
        '    start = None                  # first minute above',
        '    for i, v in enumerate(series):',
        '        if v <= threshold:',
        '            start = None',
        '            continue',
        '        if start is None:',
        '            start = i',
        '        if i - start >= minutes:',
        '            return i',
        '    return None',
        '',
        'print(p95([0.12, 0.18, 0.2, 0.17, 1.3] * 4))   # 1.3: the tail shows',
        '# minute 0 = 14:00; p95 goes above 0.5 from 14:05',
        'series = [0.18, 0.19, 0.18, 0.2, 0.19, 0.6, 0.8, 0.9, 1.1, 1.24, 1.2]',
        'print(should_fire(series))   # 10 -> 14:10, as in the lesson',
        'print(should_fire([0.6, 0.7, 0.2, 0.6, 0.7]))  # None: run was broken'
      ].join('\n'),
      lang: 'python'
    }
  }
});
