/* Docker & Kubernetes track: cheat sheet + mini project (rendered by renderResource in player.js).
 * People, companies and figures are fictional examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Docker CLI',
      rows: [
        ['docker build -t app:1.0 .', 'Build an image from the Dockerfile in this folder and tag it'],
        ['docker run -d --name web -p 3000:8080 app:1.0', 'Start a container in the background; host port 3000 → container port 8080'],
        ['docker run -v data:/var/lib/x app:1.0', 'Mount the named volume data so files outlive the container'],
        ['docker ps / docker ps -a', 'List running containers / all containers, stopped ones too'],
        ['docker logs -f web', 'Follow a container’s output (stdout and stderr)'],
        ['docker exec -it web sh', 'Open a shell inside a running container'],
        ['docker history app:1.0', 'Show each layer and its size'],
        ['docker rm -f web / docker image prune', 'Remove a container / clean up unused images']
      ]
    },
    {
      h: 'Dockerfile',
      rows: [
        ['FROM image:tag [AS name]', 'Base image; a second FROM starts a new stage'],
        ['WORKDIR /app', 'Create and switch to a folder for later steps'],
        ['COPY src dest / COPY --from=build …', 'Copy from the build context, or from an earlier stage'],
        ['RUN cmd', 'Run a command at build time; its changes become a layer'],
        ['ENV KEY=value', 'Default environment variable'],
        ['EXPOSE 8080', 'Document the listening port (does not publish it)'],
        ['USER name', 'Run as a non-root user'],
        ['CMD ["prog", "arg"]', 'Default start command, in exec (JSON) form'],
        ['.dockerignore', 'Keep node_modules, .env, .git out of the build context']
      ]
    },
    {
      h: 'Docker Compose',
      rows: [
        ['compose.yaml', 'One file describing services, networks and volumes'],
        ['docker compose up -d', 'Build if needed and start every service'],
        ['docker compose down [-v]', 'Stop and remove containers (and volumes with -v)'],
        ['depends_on + condition: service_healthy', 'Start a service only after another passes its health check'],
        ['Service name as host name', 'Containers on the same network reach each other by name (db:5432)']
      ]
    },
    {
      h: 'kubectl',
      rows: [
        ['kubectl apply -f app.yaml', 'Create or update objects from a file (declarative)'],
        ['kubectl get pods -o wide', 'List pods with their node and IP'],
        ['kubectl describe pod NAME', 'Events, probe failures, scheduling problems'],
        ['kubectl logs NAME --previous', 'Logs of the last crashed container'],
        ['kubectl rollout status / undo deploy/NAME', 'Watch a rollout / go back to the previous version'],
        ['kubectl scale deploy/NAME --replicas=5', 'Change the number of pods by hand'],
        ['kubectl top pods', 'Current CPU and memory use (needs metrics-server)']
      ]
    },
    {
      h: 'Kubernetes objects',
      rows: [
        ['Pod', 'One or more containers that share a network address; the smallest unit'],
        ['Deployment', 'Keeps N identical pods running and rolls out new versions'],
        ['Service', 'A stable name and IP that load-balances to pods matching a label selector'],
        ['ConfigMap / Secret', 'Settings / sensitive values, given to pods as env vars or files'],
        ['Probes', 'startup, liveness (restart if failing), readiness (no traffic until ready)'],
        ['requests / limits', 'Scheduling reservation / hard cap (CPU throttled, memory OOMKilled)'],
        ['HorizontalPodAutoscaler', 'Changes replicas from metrics: desired = ceil(current × actual / target)']
      ]
    },
    {
      h: 'Troubleshooting',
      rows: [
        ['CrashLoopBackOff', 'The container keeps exiting; read logs --previous and describe'],
        ['ImagePullBackOff', 'Wrong image name or tag, or no registry credentials'],
        ['OOMKilled (exit 137)', 'The container used more memory than its limit'],
        ['Pending', 'No node has enough requested CPU/memory, or a volume is not ready'],
        ['Running but 0/1 Ready', 'Readiness probe failing: the Service sends it no traffic']
      ]
    }
  ],
  project: {
    title: 'Ship KumoCart’s stock API: from Dockerfile to Kubernetes',
    intro: 'Take a tiny Python service, package it as a small, non-root image, run it with Redis in Docker Compose, then deploy it to a local Kubernetes cluster (kind or minikube) with health checks, resource limits and autoscaling. It is the same path a real service takes from laptop to cluster.',
    steps: [
      '<b>Run it bare.</b> Save the starter as app.py and run <code>python app.py</code>. Check <code>curl localhost:8080/healthz</code> and <code>/stock/apple</code>.',
      '<b>Write the Dockerfile.</b> python:3.12-slim base, WORKDIR /app, copy the code, a non-root USER, exec-form CMD. Add a .dockerignore.',
      '<b>Build and measure.</b> <code>docker build -t stock:1.0 .</code>, then <code>docker history stock:1.0</code>. Note the size.',
      '<b>Run with ports and env.</b> <code>docker run -d -p 3000:8080 -e STORE=Shibuya stock:1.0</code> and call it from your laptop.',
      '<b>Compose it.</b> Write compose.yaml with the api and a redis:7 service, a named volume for Redis, and a health check on the api.',
      '<b>Deploy to Kubernetes.</b> Load the image into your local cluster, then apply a Deployment (2 replicas), a Service and a ConfigMap that sets STORE.',
      '<b>Make it reliable.</b> Add readiness and liveness probes on /healthz, requests (100m CPU, 64Mi) and limits (128Mi). Change STORE and roll out with <code>kubectl rollout restart</code>.',
      '<b>Scale and break it.</b> Add an HPA (2–6 replicas, 70% CPU). Then set a wrong image tag, watch the rollout stall, and run <code>kubectl rollout undo</code>.'
    ],
    starter: [
      '# stock API: standard library only. Run: python app.py',
      'import json, os',
      'from http.server import BaseHTTPRequestHandler, HTTPServer',
      '',
      'STORE = os.environ.get("STORE", "Tokyo")',
      'STOCK = {"apple": 42, "tea": 7, "rice": 0}   # example data',
      '',
      'class Handler(BaseHTTPRequestHandler):',
      '    def do_GET(self):',
      '        if self.path == "/healthz":',
      '            return self.reply(200, {"ok": True})',
      '        item = self.path.rsplit("/", 1)[-1]',
      '        if self.path.startswith("/stock/") and item in STOCK:',
      '            return self.reply(200, {"store": STORE, "item": item, "qty": STOCK[item]})',
      '        self.reply(404, {"error": "not found"})',
      '',
      '    def reply(self, code, body):',
      '        data = json.dumps(body).encode()',
      '        self.send_response(code)',
      '        self.send_header("Content-Type", "application/json")',
      '        self.end_headers()',
      '        self.wfile.write(data)',
      '',
      'if __name__ == "__main__":',
      '    port = int(os.environ.get("PORT", "8080"))',
      '    print("stock API for", STORE, "on port", port, flush=True)',
      '    HTTPServer(("0.0.0.0", port), Handler).serve_forever()'
    ].join('\n'),
    lang: 'python',
    done: [
      'docker build succeeds and docker run as a non-root user answers /healthz',
      'The image has no .env, .git or test files in it (check with docker history and a shell)',
      'docker compose up starts api and redis; redis data survives docker compose down and up',
      'kubectl get pods shows 2/2 Ready, and the Service answers from inside the cluster',
      'Changing the ConfigMap and restarting the rollout changes the STORE in responses with no failed requests',
      'A bad image tag is rolled back with kubectl rollout undo'
    ],
    stretch: [
      'Turn the Dockerfile into a multi-stage build on a distroless Python base and compare sizes.',
      'Scan the image with an open-source scanner in a CI job and fail on critical findings.',
      'Generate load (for example with a loop of curl calls) and watch the HPA add pods.',
      'Store a fake API key in a Secret, mount it as a file, and read it in the app.'
    ]
  }
};
