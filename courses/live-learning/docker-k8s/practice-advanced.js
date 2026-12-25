/* Docker & Kubernetes track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons in advanced.js. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'pods-deployments': {
    quiz: [
      { q: 'KumoCart’s web Deployment has replicas: 3. Someone deletes one of its pods. What happens next?',
        o: ['Nothing until someone runs kubectl apply again', 'The ReplicaSet creates a new pod from the template', 'The kubelet restarts the same pod with the same name', 'The Deployment scales itself down to 2'], a: 1,
        why: 'The ReplicaSet sees 2 matching pods but wants 3, so it creates a new one from the template, with a new name and IP. Nobody has to re-apply anything; that is the reconciliation loop.' },
      { q: 'How does a ReplicaSet decide which pods are “its” pods?',
        o: ['By the pod name prefix', 'By the node the pods run on', 'By the image the pods use', 'By its label selector'], a: 3,
        why: 'Controllers find pods by labels. The selector (app: web) must match the labels in the pod template; names are generated and not used for counting.' },
      { q: 'You run kubectl scale deployment/web --replicas=5 while 3 pods are running. What do you expect?',
        o: ['2 more pods are created and spread by the scheduler', '5 new pods replace the 3 old ones', 'An error: replicas can only be changed in YAML', 'The 3 pods each get more CPU'], a: 0,
        why: 'Scaling just changes the desired number. The ReplicaSet adds the 2 missing pods; existing pods are untouched.' },
      { q: 'A teammate fixes a bug by editing a running pod’s container image with kubectl edit pod. Why is this a bad idea?',
        o: ['Pods cannot be edited at all', 'It restarts every pod in the cluster', 'The fix is lost when the pod is replaced, because the template is unchanged', 'It deletes the Deployment'], a: 2,
        why: 'The Deployment’s template is the source of truth. The next replacement or rollout brings back the old image. Change the Deployment instead.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> KumoCart’s <b>api</b> (image registry.kumocart.example/api:2.3.0, port 8000) runs as a single bare pod and went down during a node reboot. Write a Deployment that keeps <b>3</b> copies alive and survives the next reboot.',
      hint: 'You need apps/v1, replicas, a selector, and a template whose labels match the selector.',
      solution: [
        'apiVersion: apps/v1',
        'kind: Deployment',
        'metadata:',
        '  name: api',
        'spec:',
        '  replicas: 3',
        '  selector:',
        '    matchLabels:',
        '      app: api',
        '  template:',
        '    metadata:',
        '      labels:',
        '        app: api',
        '    spec:',
        '      containers:',
        '      - name: api',
        '        image: registry.kumocart.example/api:2.3.0',
        '        ports:',
        '        - containerPort: 8000',
        '# kubectl apply -f api.yaml && kubectl get pods -l app=api -o wide'
      ].join('\n'),
      lang: 'yaml'
    }
  },
  'k8s-services': {
    quiz: [
      { q: 'An api pod is replaced and its IP changes from 10.244.2.4 to 10.244.2.11. What must the web pods change to keep calling the api?',
        o: ['Their config, to the new pod IP', 'Nothing: they call the Service name, and its endpoints update', 'Their DNS cache TTL to 0', 'They must be restarted'], a: 1,
        why: 'web calls http://api/. The Service’s ClusterIP and name stay the same, and the EndpointSlice is updated with the new pod IP automatically.' },
      { q: 'The Service api has port: 80 and targetPort: 8000. What does that mean?',
        o: ['Clients call port 8000; the app listens on 80', 'Both ports are open on every node', 'Clients call port 80; traffic is forwarded to port 8000 in the pod', 'Port 80 is for HTTP and 8000 for HTTPS'], a: 2,
        why: 'port is what clients use on the Service; targetPort is where the container actually listens. kube-proxy translates between them.' },
      { q: 'One of the three api pods starts failing its readiness probe. What happens to its traffic?',
        o: ['The pod is restarted at once', 'It keeps getting a third of the traffic', 'The whole Service stops until it recovers', 'It is removed from the endpoints and gets no new connections'], a: 3,
        why: 'Only ready pods are listed as serving endpoints. The pod keeps running (readiness does not restart it) and rejoins when it passes again.' },
      { q: 'A new Service shows no endpoints, though the pods are Running and Ready. What is the most likely cause?',
        o: ['The selector does not match the pods’ labels', 'The Service type is ClusterIP', 'The pods have no CPU limits', 'kube-proxy needs a restart after each new Service'], a: 0,
        why: 'Endpoints come from the selector. A label typo (app: apii) gives an empty endpoint list. Compare kubectl get pods --show-labels with the selector.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> KumoCart’s <b>cache</b> pods (label app: cache, Redis on port 6379) run in namespace <b>shop</b>. Write a Service so the api can reach them at <b>cache:6379</b>, and give two commands to check it.',
      hint: 'ClusterIP is enough for traffic inside the cluster. Check the endpoints, then try a connection from a temporary pod.',
      solution: [
        'apiVersion: v1',
        'kind: Service',
        'metadata:',
        '  name: cache',
        '  namespace: shop',
        'spec:',
        '  selector:',
        '    app: cache',
        '  ports:',
        '  - port: 6379',
        '    targetPort: 6379',
        '# kubectl get endpointslices -n shop -l kubernetes.io/service-name=cache',
        '# kubectl run -n shop t --rm -it --image=redis:7 -- redis-cli -h cache ping'
      ].join('\n'),
      lang: 'yaml'
    }
  },
  'config-secrets': {
    quiz: [
      { q: 'A Secret contains DB_PASSWORD: czNjcjN0LWV4YW1wbGU=. How well is the password protected by this?',
        o: ['Well: it is encrypted with the cluster key', 'Not at all by itself: base64 is an encoding anyone can reverse', 'Partly: only cluster admins can decode base64', 'Well, as long as the Secret type is Opaque'], a: 1,
        why: 'base64 only makes binary data safe to store as text. Protection comes from RBAC on who can read Secrets, encryption at rest in etcd, and keeping them out of Git.' },
      { q: 'You change LOG_LEVEL from info to debug in a ConfigMap. The api reads LOG_LEVEL as an env var. What does the running pod see?',
        o: ['debug, within about a minute', 'debug, immediately', 'An error until the pod restarts', 'Still info, until the pod is restarted'], a: 3,
        why: 'Env vars are copied in when the container starts. Restart the pods (kubectl rollout restart) or read the value from a mounted file instead.' },
      { q: 'Which way of using a ConfigMap lets the app see changes without restarting?',
        o: ['Mounting it as a volume (not with subPath) and re-reading the file', 'Using envFrom instead of env', 'Setting the ConfigMap to immutable: true', 'Putting the values in the image'], a: 0,
        why: 'The kubelet refreshes mounted ConfigMap files after a short delay. envFrom is still env vars; immutable ConfigMaps never change; baking values into the image defeats the purpose.' },
      { q: 'Which is NOT a good way to protect Secrets in a cluster?',
        o: ['Enable encryption at rest for etcd', 'Restrict get/list on Secrets with RBAC', 'Commit the Secret YAML to Git so changes are reviewed', 'Sync values from an external secret manager'], a: 2,
        why: 'Plain Secret YAML in Git leaks the values to everyone with repo access, forever in history. Use a secret manager, or encrypt the file (for example with Sealed Secrets or SOPS).' }
    ],
    tryit: {
      task: '<b>What would you do?</b> The api needs <b>PAYMENT_URL</b> (not secret) and <b>PAYMENT_KEY</b> (secret). Create both objects from the command line, then wire them into the api container as env vars.',
      hint: 'kubectl create configmap / secret generic with --from-literal; then env with configMapKeyRef and secretKeyRef.',
      solution: [
        '# kubectl create configmap pay-config --from-literal=PAYMENT_URL=https://pay.example.test',
        '# kubectl create secret generic pay-cred --from-literal=PAYMENT_KEY=replace-me',
        '# in the api container:',
        'env:',
        '- name: PAYMENT_URL',
        '  valueFrom: { configMapKeyRef: { name: pay-config, key: PAYMENT_URL } }',
        '- name: PAYMENT_KEY',
        '  valueFrom: { secretKeyRef: { name: pay-cred, key: PAYMENT_KEY } }',
        '# then: kubectl rollout restart deployment/api'
      ].join('\n'),
      lang: 'yaml'
    }
  },
  'probes-rollouts': {
    quiz: [
      { q: 'A pod deadlocks: the process runs but never answers. Which probe gets it working again, and how?',
        o: ['Readiness: it restarts the container', 'Liveness: after 3 failures in a row the kubelet restarts the container', 'Startup: it reschedules the pod to another node', 'None: Kubernetes only reacts when the process exits'], a: 1,
        why: 'Liveness failures restart the container. Readiness only removes the pod from traffic; startup only delays the other probes while the app boots.' },
      { q: 'The web Deployment has replicas: 4, maxSurge: 1, maxUnavailable: 0. During a rollout, what are the limits?',
        o: ['At most 4 pods, at least 3 ready', 'At most 8 pods, at least 4 ready', 'At most 5 pods, at least 3 ready', 'At most 5 pods, at least 4 ready'], a: 3,
        why: 'maxSurge 1 allows 4 + 1 = 5 pods in total; maxUnavailable 0 means all 4 must stay ready. The defaults would be 25% / 25%.' },
      { q: 'web:1.6.0 never passes readiness. With maxUnavailable: 0, what happens to the rollout?',
        o: ['It stalls: old pods keep serving and the Deployment reports ProgressDeadlineExceeded', 'It completes, and all traffic fails', 'Kubernetes rolls back automatically', 'The old pods are deleted after 600 s'], a: 0,
        why: 'No new pod becomes ready, so no old pod is removed. After progressDeadlineSeconds (default 600) the Deployment is marked as not progressing. A Deployment does not roll back by itself; you run kubectl rollout undo.' },
      { q: 'Why is checking the database inside a liveness probe risky?',
        o: ['Liveness probes cannot make network calls', 'It makes the probe too slow to run every 10 s', 'A short database outage would make every pod fail liveness and restart at once', 'It exposes the database password'], a: 2,
        why: 'Restarting the app does not fix the database, and restarting all pods together turns a small blip into an outage. Put dependency checks in readiness, if anywhere.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> The api takes up to <b>90 s</b> to load its model at start, serves <b>/ready</b> when it can take traffic, and <b>/live</b> while the process is healthy. Write the three probes (port 8000) so it is never killed during boot.',
      hint: 'startupProbe: periodSeconds × failureThreshold must be at least 90. Liveness and readiness only start after startup passes.',
      solution: [
        'startupProbe:',
        '  httpGet: { path: /live, port: 8000 }',
        '  periodSeconds: 5',
        '  failureThreshold: 20      # 5 × 20 = 100 s ≥ 90 s',
        'readinessProbe:',
        '  httpGet: { path: /ready, port: 8000 }',
        '  periodSeconds: 5',
        'livenessProbe:',
        '  httpGet: { path: /live, port: 8000 }',
        '  periodSeconds: 10',
        '  failureThreshold: 3',
        '# kubectl rollout status deployment/api --timeout=5m || kubectl rollout undo deployment/api'
      ].join('\n'),
      lang: 'yaml'
    }
  }
});
