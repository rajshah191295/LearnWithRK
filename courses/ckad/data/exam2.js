/* CKAD course data. Everything is our own writing: explanations, practice tasks and questions
   (CONTRIBUTING.md). People, companies and figures are fictional examples. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.exams.push({
 "id": "exam2",
 "title": "Practice Exam 2",
 "durationMinutes": 120,
 "description": "48 scenario questions in 120 minutes, with the domain mix following the official weights (20/20/15/25/20). The real exam is 15–20 hands-on tasks in a live cluster; this paper leans on troubleshooting: read the events, logs or manifest and choose the fix. Set at the fictional company Sakura Systems.",
 "questions": [
  {
   "id": "e2-q1",
   "domain": 4,
   "skill": "4.1.1",
   "type": "single",
   "difficulty": "medium",
   "question": "An Operator for `RedisCluster` is installed. `kubectl get rediscluster -n payments` returns: the server doesn't have a resource type \"rediscluster\". Which command shows the right resource name and group?",
   "options": [
    "`kubectl get pods -n operators`",
    "`kubectl api-resources | grep -i redis`",
    "`kubectl explain pods`",
    "`helm list -A`"
   ],
   "answer": [
    1
   ],
   "explanation": "`kubectl api-resources` lists every kind with its plural name, short names and group, including those added by CRDs. It shows what name to use with `kubectl get`."
  },
  {
   "id": "e2-q2",
   "domain": 2,
   "skill": "2.1.1",
   "type": "single",
   "difficulty": "medium",
   "question": "Deployment `api` (10 replicas) uses `maxSurge: 25%` and `maxUnavailable: 25%`. During a rolling update, what is the most Pods that may exist and the fewest that must be available?",
   "options": [
    "13 total, 8 available",
    "12 total, 7 available",
    "10 total, 10 available",
    "15 total, 5 available"
   ],
   "answer": [
    0
   ],
   "explanation": "maxSurge rounds up (25% of 10 = 2.5, so 3 extra: 13 total), and maxUnavailable rounds down (2 may be unavailable, so 8 stay available)."
  },
  {
   "id": "e2-q3",
   "domain": 4,
   "skill": "4.4.1",
   "type": "single",
   "difficulty": "easy",
   "question": "Which command adds every key of ConfigMap `batch-env` as environment variables to Deployment `etl` in namespace `batch`?",
   "options": [
    "`kubectl -n batch create configmap batch-env --from-deploy=etl`",
    "`kubectl -n batch set volume deploy/etl --configmap=batch-env`",
    "`kubectl -n batch annotate deploy/etl env=batch-env`",
    "`kubectl -n batch set env deploy/etl --from=configmap/batch-env`"
   ],
   "answer": [
    3
   ],
   "explanation": "`kubectl set env --from=configmap/NAME` imports all keys as variables in the Pod template. An annotation does not change the container's environment."
  },
  {
   "id": "e2-q4",
   "domain": 5,
   "skill": "5.1.1",
   "type": "single",
   "difficulty": "medium",
   "question": "Service `ledger` in namespace `payments` has `port: 80` and `targetPort: http`. The container defines `ports: [{name: web, containerPort: 8080}]`. Requests fail. What is the fix?",
   "options": [
    "Change the Service `port` to `http`",
    "Use type NodePort",
    "Name the container port `http` (or set `targetPort: 8080`)",
    "Add `hostPort: 80` to the container"
   ],
   "answer": [
    2
   ],
   "explanation": "A named targetPort must match a named container port; `http` does not exist, only `web`. Renaming the port or using the number fixes the mapping."
  },
  {
   "id": "e2-q5",
   "domain": 1,
   "skill": "1.4.1",
   "type": "single",
   "difficulty": "medium",
   "question": "Containers `writer` and `uploader` in Pod `batcher` must share `/work`, and data must survive container restarts but not Pod deletion. What do you add?",
   "options": [
    "A `configMap` volume mounted at `/work`",
    "An `emptyDir` volume mounted at `/work` in both containers",
    "Two separate PVCs, one per container",
    "`readOnlyRootFilesystem: false`"
   ],
   "answer": [
    1
   ],
   "explanation": "An emptyDir lives for the Pod's lifetime, survives container restarts and can be mounted by both containers. ConfigMap volumes are read-only, and two separate PVCs would not be shared."
  },
  {
   "id": "e2-q6",
   "domain": 4,
   "skill": "4.3.1",
   "type": "multi",
   "difficulty": "hard",
   "question": "A container has `requests: {cpu: 250m, memory: 128Mi}` and `limits: {cpu: 500m, memory: 128Mi}`. Which are true? (Select TWO.)",
   "options": [
    "Using more than 500m CPU gets it throttled, not killed.",
    "The Pod's QoS class is Guaranteed.",
    "The scheduler reserves 500m CPU for it.",
    "Requests may be higher than limits here.",
    "Using more than 128Mi memory gets the container OOMKilled."
   ],
   "answer": [
    0,
    4
   ],
   "explanation": "Memory over the limit is killed and CPU over the limit is throttled. CPU requests and limits differ, so the class is Burstable, and the scheduler reserves the request (250m), not the limit."
  },
  {
   "id": "e2-q7",
   "domain": 5,
   "skill": "5.1.2",
   "type": "multi",
   "difficulty": "hard",
   "question": "Service `billing` has endpoints, port 80, targetPort 8080. From a test Pod, `wget billing.payments` gives connection refused; `kubectl -n payments exec POD -- netstat -tln` shows the app listening on `127.0.0.1:8080`. What fixes it? (Select TWO.)",
   "options": [
    "Add a readiness probe",
    "Change the Service to type NodePort",
    "Configure the app to listen on `0.0.0.0:8080`",
    "Understand that traffic from the Service arrives on the Pod IP, not on localhost",
    "Change the Service to `targetPort: 127.0.0.1`"
   ],
   "answer": [
    2,
    3
   ],
   "explanation": "An app bound to 127.0.0.1 only accepts connections from inside its own Pod; Service traffic arrives on the Pod IP. Binding to 0.0.0.0 fixes it. Service types and probes do not change where the app listens."
  },
  {
   "id": "e2-q8",
   "domain": 5,
   "skill": "5.3.1",
   "type": "single",
   "difficulty": "medium",
   "question": "In namespace `payments`, Pods labelled `app=ledger` must accept traffic only from Pods labelled `role=frontend` in namespaces labelled `env=prod`. Which `from` is correct?",
   "options": [
    "`from: [{namespaceSelector: {matchLabels: {env: prod}}}, {podSelector: {matchLabels: {role: frontend}}}]`",
    "`from: [{podSelector: {matchLabels: {role: frontend, env: prod}}}]`",
    "`from: [{namespaceSelector: {matchLabels: {env: prod}}, podSelector: {matchLabels: {role: frontend}}}]`",
    "`to: [{namespaceSelector: {matchLabels: {env: prod}}}]`"
   ],
   "answer": [
    2
   ],
   "explanation": "One item with both selectors means frontend Pods inside prod namespaces (AND). Two items would mean any Pod in prod namespaces OR frontend Pods in `payments`, which is broader."
  },
  {
   "id": "e2-q9",
   "domain": 5,
   "skill": "5.1.2",
   "type": "single",
   "difficulty": "hard",
   "question": "From a busybox Pod, `wget -qO- http://reports.reports:8080` times out, but `kubectl -n reports port-forward svc/reports 8080:8080` works. The Service has endpoints. What is the most likely cause?",
   "options": [
    "The Service selector is wrong",
    "A NetworkPolicy in `reports` blocks traffic from the busybox Pod's namespace or labels",
    "The container port is wrong",
    "The Pods are not ready"
   ],
   "answer": [
    1
   ],
   "explanation": "port-forward goes through the API server and kubelet and is not subject to NetworkPolicy, while Pod-to-Service traffic is. Endpoints exist, so selector and readiness are fine, and a wrong port would also break port-forward."
  },
  {
   "id": "e2-q10",
   "domain": 1,
   "skill": "1.2.2",
   "type": "multi",
   "difficulty": "hard",
   "question": "Job `etl` in namespace `batch` is applied with `restartPolicy: Always` in its Pod template. What happens, and how do you fix it? (Select TWO.)",
   "options": [
    "Set `backoffLimit: 0` to allow `Always`.",
    "The API server rejects it: Jobs allow only `Never` or `OnFailure`.",
    "Change `restartPolicy` to `OnFailure` (or `Never`).",
    "The Job runs forever, restarting even after success.",
    "Change `kind` to `CronJob` to allow `Always`."
   ],
   "answer": [
    1,
    2
   ],
   "explanation": "Validation rejects `Always` for Job Pod templates, so you set `OnFailure` or `Never`. CronJob templates have the same rule, and backoffLimit does not change it."
  },
  {
   "id": "e2-q11",
   "domain": 5,
   "skill": "5.2.1",
   "type": "single",
   "difficulty": "medium",
   "question": "One Ingress must route `api.sakura.test` to Service `api` and `www.sakura.test` to Service `web`. How?",
   "options": [
    "Two Ingress classes",
    "One rule with two `pathType` values",
    "Two `tls` sections and no rules",
    "Two `rules`, each with its own `host` and backend"
   ],
   "answer": [
    3
   ],
   "explanation": "Each rule matches one host and lists its paths and backends, so two rules handle two hosts. Classes choose the controller, not the routing."
  },
  {
   "id": "e2-q12",
   "domain": 4,
   "skill": "4.5.1",
   "type": "single",
   "difficulty": "medium",
   "question": "A Pod in namespace `reports` runs as ServiceAccount `report-sa`. The app logs: forbidden: User \"system:serviceaccount:reports:report-sa\" cannot list resource \"pods\". What do you do?",
   "options": [
    "Set `automountServiceAccountToken: false`",
    "Recreate the ServiceAccount",
    "Create a Role allowing list on pods in `reports` and a RoleBinding to ServiceAccount `reports:report-sa`",
    "Add the Pod to the `default` ServiceAccount"
   ],
   "answer": [
    2
   ],
   "explanation": "The ServiceAccount authenticates but has no permission, so it needs a Role and RoleBinding. Turning off the token would make it anonymous and fail completely."
  },
  {
   "id": "e2-q13",
   "domain": 2,
   "skill": "2.1.1",
   "type": "single",
   "difficulty": "medium",
   "question": "`kubectl rollout history deploy/billing -n payments` shows CHANGE-CAUSE `<none>` for every revision. How do you record a reason for the current revision?",
   "options": [
    "`kubectl -n payments label deploy/billing change-cause=bump`",
    "`kubectl -n payments annotate deploy/billing kubernetes.io/change-cause=\"bump to 3.4\"`",
    "`kubectl -n payments rollout history deploy/billing --cause=bump`",
    "`kubectl -n payments set env deploy/billing CAUSE=bump`"
   ],
   "answer": [
    1
   ],
   "explanation": "CHANGE-CAUSE comes from the `kubernetes.io/change-cause` annotation. A label is not read by rollout history, and a new env var would create another revision."
  },
  {
   "id": "e2-q14",
   "domain": 5,
   "skill": "5.1.2",
   "type": "single",
   "difficulty": "medium",
   "question": "Which command shows the IP addresses actually behind Service `edge-api` in namespace `edge`?",
   "options": [
    "`kubectl -n edge get endpointslices -l kubernetes.io/service-name=edge-api`",
    "`kubectl -n edge get svc edge-api -o wide --ips`",
    "`kubectl -n edge top svc edge-api`",
    "`kubectl -n edge logs svc/edge-api`"
   ],
   "answer": [
    0
   ],
   "explanation": "EndpointSlices carry the `kubernetes.io/service-name` label and list the backing Pod IPs. `get svc -o wide` shows the selector but not the endpoints."
  },
  {
   "id": "e2-q15",
   "domain": 4,
   "skill": "4.5.1",
   "type": "single",
   "difficulty": "easy",
   "question": "You need a short-lived API token for ServiceAccount `ci` in namespace `batch` for a test. Which command?",
   "options": [
    "`kubectl -n batch get secret ci-token -o yaml`",
    "`kubectl -n batch describe sa ci --token`",
    "`kubectl -n batch create secret token ci`",
    "`kubectl -n batch create token ci`"
   ],
   "answer": [
    3
   ],
   "explanation": "`kubectl create token` requests a short-lived token through the TokenRequest API. Long-lived token Secrets are no longer created automatically, so `ci-token` usually does not exist."
  },
  {
   "id": "e2-q16",
   "domain": 5,
   "skill": "5.2.1",
   "type": "single",
   "difficulty": "medium",
   "question": "An Ingress backend points to Service `portal` port `8080`, but `kubectl describe ingress` shows an error for that backend. Service `portal` has `port: 80, targetPort: 8080`. What do you change?",
   "options": [
    "Change the Service targetPort to 80",
    "Set `pathType: Exact`",
    "Set the backend `service.port.number` to `80`",
    "Add a NodePort"
   ],
   "answer": [
    2
   ],
   "explanation": "Ingress backends use the Service port (80), and the Service then forwards to the targetPort (8080). The container port is not referenced by the Ingress."
  },
  {
   "id": "e2-q17",
   "domain": 5,
   "skill": "5.3.1",
   "type": "multi",
   "difficulty": "hard",
   "question": "Which statements about NetworkPolicies are true? (Select TWO.)",
   "options": [
    "NetworkPolicies are cluster-scoped.",
    "They work with any CNI plugin.",
    "If two policies select the same Pod, the allowed traffic is the union of both.",
    "A policy with `podSelector: {}` applies to every Pod in its namespace.",
    "A NetworkPolicy can explicitly deny traffic from one Pod."
   ],
   "answer": [
    2,
    3
   ],
   "explanation": "Policies are additive allow-lists and an empty podSelector selects all Pods in the namespace. There are no deny rules, policies are namespaced, and enforcement depends on the CNI."
  },
  {
   "id": "e2-q18",
   "domain": 3,
   "skill": "3.3.1",
   "type": "single",
   "difficulty": "medium",
   "question": "You must list Pods in namespace `reports` with their name and node only, as columns NAME and NODE. Which command?",
   "options": [
    "`kubectl -n reports get pods -o custom-columns=NAME:.metadata.name,NODE:.spec.nodeName`",
    "`kubectl -n reports get pods -o wide --columns=NAME,NODE`",
    "`kubectl -n reports top pods --node`",
    "`kubectl -n reports describe pods | grep Node`"
   ],
   "answer": [
    0
   ],
   "explanation": "custom-columns prints exactly the fields you name with your own headers. `-o wide` shows many columns and has no `--columns` flag."
  },
  {
   "id": "e2-q19",
   "domain": 3,
   "skill": "3.4.1",
   "type": "single",
   "difficulty": "hard",
   "question": "Pod `ledger` shows `CrashLoopBackOff`. `kubectl describe` shows Last State: Terminated, Reason: Error, Exit Code: 1. `kubectl logs --previous` says: DB_HOST is not set. The Deployment uses `envFrom: [{configMapRef: {name: ledger-config}}]`, and the ConfigMap has key `db_host`. What is the fix?",
   "options": [
    "Raise the memory limit",
    "Add a readiness probe",
    "Change `restartPolicy` to `OnFailure`",
    "Rename the ConfigMap key to `DB_HOST` (or map it with `env.valueFrom.configMapKeyRef`) and restart the Pods"
   ],
   "answer": [
    3
   ],
   "explanation": "envFrom copies keys as variable names exactly, and names are case-sensitive, so `db_host` does not set `DB_HOST`. Exit code 1 with that message is an app config error, not memory (137) or probes."
  },
  {
   "id": "e2-q20",
   "domain": 1,
   "skill": "1.4.1",
   "type": "single",
   "difficulty": "medium",
   "question": "Pod `ledger` in namespace `payments` is `Pending`. Events: persistentvolumeclaim \"ledger-data\" not found. What do you do?",
   "options": [
    "Create a PV named `ledger-data` in namespace `payments`",
    "Change the volume to `hostPath`",
    "Create PVC `ledger-data` in namespace `payments` (or fix `claimName` to the existing PVC)",
    "Raise the Pod's CPU request"
   ],
   "answer": [
    2
   ],
   "explanation": "The Pod refers to a PVC by `claimName` in its own namespace, and that claim does not exist. PVs are cluster-scoped and are not referenced directly by Pods."
  },
  {
   "id": "e2-q21",
   "domain": 4,
   "skill": "4.4.1",
   "type": "single",
   "difficulty": "medium",
   "question": "Pod `report-gen` mounts ConfigMap `templates` as a volume. You updated the ConfigMap, and after a minute the files changed except `header.html`, which is mounted with `subPath`. Why?",
   "options": [
    "The ConfigMap is immutable",
    "Files mounted with `subPath` do not get ConfigMap updates",
    "HTML files are cached by the kubelet forever",
    "The Pod needs `envFrom`"
   ],
   "answer": [
    1
   ],
   "explanation": "Projected ConfigMap volumes update in place, but a subPath mount is a fixed copy. Restart the Pod to pick up the change, or avoid subPath."
  },
  {
   "id": "e2-q22",
   "domain": 2,
   "skill": "2.2.1",
   "type": "multi",
   "difficulty": "hard",
   "question": "Deployments `pay-blue` and `pay-green` both use selector `app=pay`. Service `pay` selects `app=pay, color=blue`. Since green was created, Pod counts behave strangely. What is the problem and fix? (Select TWO.)",
   "options": [
    "Delete the Service and use an Ingress instead.",
    "Set `maxSurge: 0` on both Deployments.",
    "The Deployments' selectors overlap, so their ReplicaSets can fight over Pods.",
    "Give each Deployment a unique selector, such as `app=pay, color=blue` and `app=pay, color=green`.",
    "Services cannot select two labels."
   ],
   "answer": [
    2,
    3
   ],
   "explanation": "Overlapping Deployment selectors make controllers claim each other's Pods. Each Deployment needs its own unique selector; Services can select on several labels without problems."
  },
  {
   "id": "e2-q23",
   "domain": 4,
   "skill": "4.2.1",
   "type": "single",
   "difficulty": "medium",
   "question": "A ClusterRole `secret-reader` exists. ServiceAccount `vault-sync` in namespace `payments` must read Secrets only in `payments`. What do you create?",
   "options": [
    "A ClusterRoleBinding to `secret-reader` for `vault-sync`",
    "A new ClusterRole with `--namespace=payments`",
    "A ResourceQuota on Secrets",
    "A RoleBinding in `payments` that references ClusterRole `secret-reader` and subject `payments:vault-sync`"
   ],
   "answer": [
    3
   ],
   "explanation": "A RoleBinding can reference a ClusterRole and grants its rules only in the binding's namespace. A ClusterRoleBinding would grant Secret access in every namespace."
  },
  {
   "id": "e2-q24",
   "domain": 3,
   "skill": "3.2.1",
   "type": "single",
   "difficulty": "medium",
   "question": "A gRPC service on port 9090 implements the standard gRPC health protocol. Which probe is simplest?",
   "options": [
    "`livenessProbe: {httpGet: {path: /grpc, port: 9090}}`",
    "`livenessProbe: {exec: {command: [grpc]}}`",
    "`livenessProbe: {grpc: {port: 9090}}`",
    "`livenessProbe: {tcpSocket: {port: 80}}`"
   ],
   "answer": [
    2
   ],
   "explanation": "The `grpc` probe type calls the gRPC health check directly. An HTTP GET would not speak gRPC, and a TCP check on the wrong port tests nothing useful."
  },
  {
   "id": "e2-q25",
   "domain": 2,
   "skill": "2.4.1",
   "type": "single",
   "difficulty": "medium",
   "question": "An overlay must create ConfigMap `reports-cfg` from `app.properties` and roll the Deployment's Pods whenever the file changes. Which kustomization field helps?",
   "options": [
    "`resources: [app.properties]`",
    "`configMapGenerator: [{name: reports-cfg, files: [app.properties]}]`",
    "`commonLabels: {cfg: app.properties}`",
    "`images: [{name: app.properties}]`"
   ],
   "answer": [
    1
   ],
   "explanation": "configMapGenerator creates the ConfigMap with a content hash in its name and updates references, so changes produce a new name and roll the Pods. Listing the properties file as a resource fails because it is not a manifest."
  },
  {
   "id": "e2-q26",
   "domain": 4,
   "skill": "4.4.2",
   "type": "single",
   "difficulty": "medium",
   "question": "Deployment `gateway` must read the key `tls.key` from Secret `edge-tls` as the variable `TLS_KEY`. Which container snippet is correct?",
   "options": [
    "`env: [{name: TLS_KEY, valueFrom: {secretKeyRef: {name: edge-tls, key: tls.key}}}]`",
    "`env: [{name: TLS_KEY, valueFrom: {configMapKeyRef: {name: edge-tls, key: tls.key}}}]`",
    "`envFrom: [{secretRef: {name: edge-tls, key: tls.key}}]`",
    "`env: [{name: TLS_KEY, value: secret/edge-tls/tls.key}]`"
   ],
   "answer": [
    0
   ],
   "explanation": "`secretKeyRef` maps one Secret key to one variable. `configMapKeyRef` reads ConfigMaps, and `envFrom` has no `key` field."
  },
  {
   "id": "e2-q27",
   "domain": 2,
   "skill": "2.3.1",
   "type": "single",
   "difficulty": "medium",
   "question": "`helm install metrics sakura/exporter -n monitoring` fails: cannot re-use a name that is still in use. You want to apply the new settings to the existing release. Which command?",
   "options": [
    "`helm install metrics sakura/exporter -n monitoring --replace-all`",
    "`helm rollback metrics -n monitoring`",
    "`helm create metrics -n monitoring`",
    "`helm upgrade metrics sakura/exporter -n monitoring`"
   ],
   "answer": [
    3
   ],
   "explanation": "An existing release is changed with `helm upgrade` (or `upgrade --install`). Rollback goes back to an old revision and `create` scaffolds a chart."
  },
  {
   "id": "e2-q28",
   "domain": 2,
   "skill": "2.4.1",
   "type": "single",
   "difficulty": "medium",
   "question": "`kubectl apply -f overlays/staging/` creates objects without the `stg-` prefix and in the wrong namespace, even though the kustomization sets both. Why?",
   "options": [
    "Kustomize does not support namePrefix",
    "The namespace must also be set with `kubectl config`",
    "`-f` applies the raw files and ignores `kustomization.yaml`; use `kubectl apply -k overlays/staging`",
    "The overlay needs `--recursive`"
   ],
   "answer": [
    2
   ],
   "explanation": "Only `-k` runs Kustomize. With `-f`, kubectl applies each YAML file as written."
  },
  {
   "id": "e2-q29",
   "domain": 5,
   "skill": "5.1.1",
   "type": "single",
   "difficulty": "medium",
   "question": "Which Service type creates a DNS CNAME to `db.legacy.sakura.test` without proxying traffic?",
   "options": [
    "`type: ClusterIP` with `clusterIP: None`",
    "`type: ExternalName` with `externalName: db.legacy.sakura.test`",
    "`type: NodePort` with `externalIPs`",
    "`type: LoadBalancer`"
   ],
   "answer": [
    1
   ],
   "explanation": "ExternalName returns a CNAME record and has no endpoints or proxy. A headless ClusterIP still selects Pods inside the cluster."
  },
  {
   "id": "e2-q30",
   "domain": 1,
   "skill": "1.2.1",
   "type": "single",
   "difficulty": "medium",
   "question": "You generated a Deployment manifest and changed `kind` to `DaemonSet` for a node agent in namespace `edge`. `kubectl apply` fails with unknown field \"spec.replicas\" and \"spec.strategy\". What do you do?",
   "options": [
    "Remove `replicas` and `strategy` from the spec",
    "Set `replicas` to the number of nodes",
    "Change `apiVersion` to `v1`",
    "Add `--force` to apply"
   ],
   "answer": [
    0
   ],
   "explanation": "DaemonSets have no `replicas` and use `updateStrategy` instead of `strategy`, so those Deployment fields must go. A DaemonSet stays in `apps/v1`."
  },
  {
   "id": "e2-q31",
   "domain": 1,
   "skill": "1.2.2",
   "type": "single",
   "difficulty": "medium",
   "question": "CronJob `nightly-report` in namespace `reports` failed last night. You must run it once now without waiting for the schedule. Which command?",
   "options": [
    "`kubectl -n reports rollout restart cronjob/nightly-report`",
    "`kubectl -n reports patch cronjob nightly-report -p '{\"spec\":{\"schedule\":\"now\"}}'`",
    "`kubectl -n reports run nightly-report --from=cronjob`",
    "`kubectl -n reports create job manual-1 --from=cronjob/nightly-report`"
   ],
   "answer": [
    3
   ],
   "explanation": "`create job --from=cronjob/NAME` makes a Job from the CronJob template immediately. CronJobs cannot be rolled out, and `now` is not a cron schedule."
  },
  {
   "id": "e2-q32",
   "domain": 5,
   "skill": "5.3.1",
   "type": "single",
   "difficulty": "medium",
   "question": "After applying a default-deny egress policy in namespace `batch`, Jobs cannot reach `db.payments` on TCP 5432. Which egress rule allows it along with DNS?",
   "options": [
    "`ingress: [{from: [{namespaceSelector: {}}]}]`",
    "`egress: [{ports: [{port: 5432}]}]` only",
    "`egress: [{to: [{namespaceSelector: {matchLabels: {kubernetes.io/metadata.name: payments}}}], ports: [{protocol: TCP, port: 5432}]}, {ports: [{protocol: UDP, port: 53}, {protocol: TCP, port: 53}]}]`",
    "`policyTypes: [Ingress]`"
   ],
   "answer": [
    2
   ],
   "explanation": "Egress needs both the database rule and DNS on port 53, or names will not resolve. An ingress rule does not open outbound traffic, and a 5432-only rule still blocks DNS."
  },
  {
   "id": "e2-q33",
   "domain": 4,
   "skill": "4.3.1",
   "type": "single",
   "difficulty": "medium",
   "question": "Deployment `reports` shows 0/3 ready. `kubectl describe rs` shows: exceeded quota: batch-quota, requested: requests.cpu=500m, used: requests.cpu=3800m, limited: requests.cpu=4. What is happening?",
   "options": [
    "The nodes have no CPU left",
    "New Pods would push the namespace above its CPU request quota, so they are rejected",
    "The CPU limit is too low and Pods are throttled",
    "The Deployment needs a LimitRange"
   ],
   "answer": [
    1
   ],
   "explanation": "ResourceQuota admission rejects Pods whose requests would exceed the namespace total (3800m + 500m > 4). Node capacity problems would show FailedScheduling on Pods instead."
  },
  {
   "id": "e2-q34",
   "domain": 2,
   "skill": "2.3.1",
   "type": "multi",
   "difficulty": "hard",
   "question": "Which statements about Helm are true? (Select TWO.)",
   "options": [
    "`helm list` without `-n` shows releases in every namespace.",
    "`helm repo add` installs every chart in the repository.",
    "Helm releases are cluster-scoped.",
    "`helm template` renders manifests locally without installing anything.",
    "`helm uninstall` removes the release's resources from the cluster."
   ],
   "answer": [
    3,
    4
   ],
   "explanation": "`helm template` only prints manifests, and `uninstall` deletes the release's objects. `helm list` uses the current namespace unless you pass `-n` or `-A`, and releases are stored per namespace."
  },
  {
   "id": "e2-q35",
   "domain": 1,
   "skill": "1.1.1",
   "type": "single",
   "difficulty": "medium",
   "question": "Sakura Systems' Containerfile in `/opt/reports` builds a 1.2 GB image because it keeps the whole Go toolchain. What change makes the final image small while still compiling in the build?",
   "options": [
    "Add `RUN rm -rf /usr/local/go` at the end of the same stage",
    "Use `docker save` with compression",
    "Set `imagePullPolicy: IfNotPresent`",
    "Use a multi-stage build: compile in a `golang` stage and `COPY --from=build` only the binary into a small base"
   ],
   "answer": [
    3
   ],
   "explanation": "A multi-stage build leaves the toolchain in an earlier stage, so only the binary reaches the final image. Deleting files in a later layer does not shrink earlier layers that still contain them."
  },
  {
   "id": "e2-q36",
   "domain": 4,
   "skill": "4.2.1",
   "type": "single",
   "difficulty": "easy",
   "question": "Which command lists everything user `aoi` may do in namespace `reports`?",
   "options": [
    "`kubectl get rolebindings -n reports --user=aoi`",
    "`kubectl describe user aoi -n reports`",
    "`kubectl auth can-i --list -n reports --as=aoi`",
    "`kubectl auth whoami --as=aoi`"
   ],
   "answer": [
    2
   ],
   "explanation": "`auth can-i --list` prints the allowed verbs and resources for the impersonated user. There is no User object to describe, and `whoami` only shows identity."
  },
  {
   "id": "e2-q37",
   "domain": 2,
   "skill": "2.1.1",
   "type": "single",
   "difficulty": "easy",
   "question": "Which command scales Deployment `worker` in namespace `batch` to 6 replicas?",
   "options": [
    "`kubectl -n batch set replicas deploy/worker 6`",
    "`kubectl -n batch scale deploy/worker --replicas=6`",
    "`kubectl -n batch rollout scale deploy/worker 6`",
    "`kubectl -n batch autoscale deploy/worker --replicas=6`"
   ],
   "answer": [
    1
   ],
   "explanation": "`kubectl scale --replicas` sets the count directly. `autoscale` creates an HPA with min/max values, not a fixed count."
  },
  {
   "id": "e2-q38",
   "domain": 2,
   "skill": "2.2.1",
   "type": "single",
   "difficulty": "medium",
   "question": "Canary `reports-v2` (1 replica) runs beside `reports-v1` (3 replicas) behind one Service. Error rates rose on v2. How do you stop sending it traffic fastest while keeping it for debugging?",
   "options": [
    "Remove the shared Service label from the v2 Pod template (for example, edit its labels) or scale v2 to 0",
    "Delete the Service",
    "Run `kubectl rollout undo deploy/reports-v1`",
    "Raise v1 to 30 replicas"
   ],
   "answer": [
    0
   ],
   "explanation": "Taking v2 Pods out of the Service selector (or scaling to 0) stops its traffic. Raising v1 only shrinks v2's share, and deleting the Service breaks everything."
  },
  {
   "id": "e2-q39",
   "domain": 2,
   "skill": "2.1.1",
   "type": "single",
   "difficulty": "hard",
   "question": "Rollout of Deployment `gateway` in namespace `edge` is stuck: `kubectl rollout status` waits, 2 new Pods are in `ImagePullBackOff`, old Pods still serve. What is the best immediate action?",
   "options": [
    "`kubectl -n edge delete pods --all`",
    "`kubectl -n edge scale deploy/gateway --replicas=0`",
    "`kubectl -n edge rollout pause deploy/gateway` and leave it",
    "`kubectl -n edge rollout undo deploy/gateway`"
   ],
   "answer": [
    3
   ],
   "explanation": "Undo returns the template to the working revision, and the broken new ReplicaSet is scaled down. Deleting all Pods or scaling to 0 causes an outage, and pausing leaves the broken Pods in place."
  },
  {
   "id": "e2-q40",
   "domain": 3,
   "skill": "3.3.1",
   "type": "single",
   "difficulty": "easy",
   "question": "Container `worker` of Pod `etl-x2` in namespace `batch` crashed and restarted. Which command saves the crashed instance's log to `/opt/out/crash.log`?",
   "options": [
    "`kubectl -n batch logs etl-x2 -c worker -f > /opt/out/crash.log`",
    "`kubectl -n batch describe pod etl-x2 > /opt/out/crash.log`",
    "`kubectl -n batch logs etl-x2 -c worker -p > /opt/out/crash.log`",
    "`kubectl -n batch get events > /opt/out/crash.log`"
   ],
   "answer": [
    2
   ],
   "explanation": "`-p` (`--previous`) reads the last terminated instance. `-f` would follow the new instance and never end."
  },
  {
   "id": "e2-q41",
   "domain": 4,
   "skill": "4.4.2",
   "type": "multi",
   "difficulty": "medium",
   "question": "You wrote a Secret manifest with `data: {password: s3cret}` and the apply fails with an illegal base64 error. Which fixes work? (Select TWO.)",
   "options": [
    "Put the base64-encoded value (`echo -n s3cret | base64`) under `data`",
    "Change `type` to `kubernetes.io/tls`",
    "Wrap the value in quotes under `data`",
    "Move the value to `metadata.annotations`",
    "Use `stringData: {password: s3cret}` instead"
   ],
   "answer": [
    0,
    4
   ],
   "explanation": "`data` needs base64 values; `stringData` takes plain text and the server encodes it. Quotes do not make plain text valid base64, and the TLS type needs certificate keys."
  },
  {
   "id": "e2-q42",
   "domain": 3,
   "skill": "3.4.1",
   "type": "single",
   "difficulty": "medium",
   "question": "Pod `edge-proxy` is `Pending` and events show: 0/3 nodes are available: 3 node(s) didn't match Pod's node affinity/selector. The Pod has `nodeSelector: {disk: ssd}`. Which command checks whether any node has that label?",
   "options": [
    "`kubectl get nodes -l disk=ssd`",
    "`kubectl top nodes --label disk=ssd`",
    "`kubectl describe pod edge-proxy --nodes`",
    "`kubectl get pods -l disk=ssd`"
   ],
   "answer": [
    0
   ],
   "explanation": "Listing nodes with the label selector shows whether any node matches the nodeSelector. Pod labels are irrelevant to node selection."
  },
  {
   "id": "e2-q43",
   "domain": 4,
   "skill": "4.2.1",
   "type": "multi",
   "difficulty": "hard",
   "question": "Creating a Pod in namespace `edge` fails: pods \"probe\" is forbidden: violates PodSecurity \"restricted:latest\": allowPrivilegeEscalation != false, unrestricted capabilities, runAsNonRoot != true. Which changes let it in? (Select TWO.)",
   "options": [
    "Set `allowPrivilegeEscalation: false` and `capabilities: {drop: [ALL]}` in the container securityContext",
    "Set `runAsNonRoot: true` (with a non-root user) in the securityContext",
    "Create a RoleBinding granting `create pods`",
    "Add an imagePullSecret",
    "Raise the namespace ResourceQuota"
   ],
   "answer": [
    0,
    1
   ],
   "explanation": "The message lists the restricted-level checks that failed, and fixing those fields lets the Pod pass admission. It is an admission rejection, not an RBAC denial, so bindings do not help."
  },
  {
   "id": "e2-q44",
   "domain": 3,
   "skill": "3.2.1",
   "type": "multi",
   "difficulty": "hard",
   "question": "Pod `api` restarts every few minutes. `kubectl describe` shows: Liveness probe failed: Get \"http://10.0.3.7:8080/healthz\": context deadline exceeded. The endpoint does a database query that takes about 2 seconds under load. What fixes it? (Select TWO.)",
   "options": [
    "Change the liveness probe to a readiness probe only and drop liveness entirely without checking",
    "Set `restartPolicy: Never`",
    "Raise the CPU limit to 10 cores",
    "Make `/healthz` check only the process itself, not the database",
    "Raise `timeoutSeconds` above the default of 1 second"
   ],
   "answer": [
    3,
    4
   ],
   "explanation": "The probe times out after 1 second by default, while the slow database check takes 2. A lighter liveness check or a longer timeout stops false restarts. Disabling restarts hides the problem."
  },
  {
   "id": "e2-q45",
   "domain": 4,
   "skill": "4.6.1",
   "type": "multi",
   "difficulty": "hard",
   "question": "Pod `scanner` sets Pod-level `runAsUser: 1000` and `fsGroup: 3000`, and mounts an emptyDir at `/data`. The container sets `runAsUser: 2000`. Which are true? (Select TWO.)",
   "options": [
    "Without `privileged: true`, the volume cannot be written.",
    "The container process runs as UID 2000.",
    "Files created in `/data` are group-owned by GID 3000.",
    "The container runs as UID 1000 because the Pod level always wins.",
    "`fsGroup` can also be set at container level to override."
   ],
   "answer": [
    1,
    2
   ],
   "explanation": "Container-level runAsUser overrides the Pod value, and fsGroup sets the group on supported volumes such as emptyDir. fsGroup exists only at Pod level, and writing to volumes does not need privileged mode."
  },
  {
   "id": "e2-q46",
   "domain": 1,
   "skill": "1.1.1",
   "type": "single",
   "difficulty": "easy",
   "question": "You built `reports:1.0` with podman and must also tag it as `registry.sakura.test/batch/reports:1.0`. Which command?",
   "options": [
    "`podman tag reports:1.0 registry.sakura.test/batch/reports:1.0`",
    "`podman build --retag reports:1.0 registry.sakura.test/batch/reports:1.0`",
    "`podman rename reports:1.0 registry.sakura.test/batch/reports:1.0`",
    "`podman save reports:1.0 registry.sakura.test/batch/reports:1.0`"
   ],
   "answer": [
    0
   ],
   "explanation": "`podman tag SOURCE TARGET` adds another name to the same image. `save` writes an archive and the other commands are not valid for this."
  },
  {
   "id": "e2-q47",
   "domain": 1,
   "skill": "1.3.1",
   "type": "single",
   "difficulty": "hard",
   "question": "Job `export` in namespace `batch` has an app container and a log-shipping container in `containers`. The app finishes, but the Job never completes because the shipper keeps running. Which change fixes it on current Kubernetes?",
   "options": [
    "Set `activeDeadlineSeconds: 1`",
    "Give the shipper a liveness probe",
    "Set `parallelism: 2`",
    "Move the shipper into `initContainers` with `restartPolicy: Always` (native sidecar)"
   ],
   "answer": [
    3
   ],
   "explanation": "A native sidecar is stopped after the main containers finish, so the Job can complete. A tiny deadline would kill the Job as failed, and probes or parallelism do not end the shipper."
  },
  {
   "id": "e2-q48",
   "domain": 3,
   "skill": "3.1.1",
   "type": "single",
   "difficulty": "medium",
   "question": "Applying `hpa.yaml` prints: Warning: autoscaling/v2beta2 HorizontalPodAutoscaler is deprecated. What should you do?",
   "options": [
    "Ignore it; warnings never become errors",
    "Change `kind` to `Deployment`",
    "Change `apiVersion` to `autoscaling/v2` and check the fields with `kubectl explain hpa --api-version=autoscaling/v2`",
    "Delete the metrics-server"
   ],
   "answer": [
    2
   ],
   "explanation": "A deprecation warning means the version will be removed; move to the stable `autoscaling/v2`. Ignoring it means the manifest breaks after the removal release."
  }
 ]
});
