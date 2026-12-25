/* Course facts, study roadmap and reference pages for the CKAD course. examInfo facts change: they come
   from the official Linux Foundation / CNCF pages listed in `sources` (checked 2026-12). Everything else is
   our own writing. People, companies and figures are fictional examples. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.examInfo = {
  "code": "CKAD",
  "name": "Certified Kubernetes Application Developer",
  "level": "Professional, hands-on (CNCF / The Linux Foundation)",
  "status": "Current exam, curriculum aligned to a recent Kubernetes minor version (checked 2026-12)",
  "questions": "About 15–20 performance-based tasks solved on the command line in live Kubernetes clusters (no multiple choice); check the official page for the current count",
  "duration": "120 minutes",
  "durationNote": "Two hours of hands-on work in a remote desktop with a terminal and a browser limited to the official Kubernetes and Helm documentation.",
  "scoring": "Each task carries a weight; partial credit is possible. Pass mark 66%. Our practice exams estimate this on the 100–1,000 scale, where 660 matches 66%.",
  "passingScore": 660,
  "price": "445 USD at the time of checking, including one free retake and two sessions of the exam simulator; check the official page for the current price and offers",
  "languages": "English; check the official page for other language versions",
  "delivery": "Online, remotely proctored (webcam, quiet room, government ID); you book a slot through the Linux Foundation training portal",
  "validity": "2 years (check the official page for the current certification policy)",
  "retake": "One free retake within the 12-month eligibility period after purchase",
  "officialUrl": "https://training.linuxfoundation.org/certification/certified-kubernetes-application-developer-ckad/",
  "domains": [
    { "n": 1, "title": "Application Design and Build", "weight": 20 },
    { "n": 2, "title": "Application Deployment", "weight": 20 },
    { "n": 3, "title": "Application Observability and Maintenance", "weight": 15 },
    { "n": 4, "title": "Application Environment, Configuration and Security", "weight": 25 },
    { "n": 5, "title": "Services and Networking", "weight": 20 }
  ],
  "audience": "Developers and DevOps engineers who design, build, configure and expose cloud-native applications on Kubernetes. No prerequisite; comfort with Linux, containers and YAML is expected.",
  "notes": [
    "This is an independent study guide. It is not affiliated with, endorsed by or sponsored by The Linux Foundation or the Cloud Native Computing Foundation (CNCF). CKAD is a trademark of The Linux Foundation.",
    "The real exam is hands-on: you solve tasks with kubectl, YAML, helm and a container tool in live clusters. Our quizzes and practice exams are scenario multiple-choice that test the same skills; the practice tasks inside each lesson are for you to type out in your own cluster (kind, minikube or k3d).",
    "Domain weights are from the official CNCF curriculum (20 / 20 / 15 / 25 / 20).",
    "Price, task count, language versions and validity change over time: confirm them on the official page before you book."
  ],
  "sources": [
    { "title": "CKAD official exam page (The Linux Foundation)", "url": "https://training.linuxfoundation.org/certification/certified-kubernetes-application-developer-ckad/" },
    { "title": "CNCF curriculum repository (CKAD curriculum PDF)", "url": "https://github.com/cncf/curriculum" },
    { "title": "Linux Foundation certification documentation (exam rules and FAQ)", "url": "https://docs.linuxfoundation.org/tc-docs/certification/lf-handbook2" },
    { "title": "CNCF: Certified Kubernetes Application Developer", "url": "https://www.cncf.io/training/certification/ckad/" }
  ],
  "examsIntro": "Two timed practice exams, 40 and 48 questions, 120 minutes each, with the domain mix following the official weights. The real CKAD has no multiple choice: it is about 15–20 hands-on tasks in live clusters. So every question here is written as a task at the terminal (which kubectl command, which YAML change, what the events and logs say and what fixes it). Your score is shown on a 100–1,000 scale where 660 matches the official 66% pass mark. To be ready, also do the practice tasks in each lesson for real in your own cluster, against the clock.",
  "servicesTitle": "Kubernetes objects and tools cheat sheet"
};
/* Study plan shown on the Roadmap page. */
window.COURSE_DATA.roadmap = [
  { n: 1, label: "Week", title: "Set up and Domain 1 · Application Design and Build (20%)", hours: "6–8 h", items: [
    { id: "r1a", t: "Install kind, minikube or k3d and set the alias `k=kubectl` with bash completion", link: "#reference" },
    { id: "r1b", t: "Images and workload resources (tasks 1.1, 1.2)", link: "#learn-d1", auto: "task:1.1,1.2" },
    { id: "r1c", t: "Multi-container Pods and volumes (tasks 1.3, 1.4)", link: "#learn-d1", auto: "task:1.3,1.4" },
    { id: "r1d", t: "Score 80%+ on the Domain 1 quiz", link: "#quiz-d1", auto: "quiz:d1" }] },
  { n: 2, label: "Week", title: "Domain 2 · Application Deployment (20%)", hours: "6 h", items: [
    { id: "r2a", t: "Rolling updates and deployment strategies (tasks 2.1, 2.2)", link: "#learn-d2", auto: "task:2.1,2.2" },
    { id: "r2b", t: "Helm and Kustomize (tasks 2.3, 2.4)", link: "#learn-d2", auto: "task:2.3,2.4" },
    { id: "r2c", t: "Score 80%+ on the Domain 2 quiz", link: "#quiz-d2", auto: "quiz:d2" }] },
  { n: 3, label: "Week", title: "Domain 3 · Observability and Maintenance (15%)", hours: "5 h", items: [
    { id: "r3a", t: "API deprecations, probes, monitoring and logs (tasks 3.1–3.3)", link: "#learn-d3", auto: "task:3.1,3.2,3.3" },
    { id: "r3b", t: "Debugging (task 3.4): break Pods on purpose and fix them", link: "#learn-d3", auto: "task:3.4" },
    { id: "r3c", t: "Score 80%+ on the Domain 3 quiz", link: "#quiz-d3", auto: "quiz:d3" }] },
  { n: 4, label: "Week", title: "Domain 4 · Environment, Configuration and Security (25%)", hours: "8 h", items: [
    { id: "r4a", t: "CRDs, RBAC, admission and resources (tasks 4.1–4.3)", link: "#learn-d4", auto: "task:4.1,4.2,4.3" },
    { id: "r4b", t: "ConfigMaps, Secrets, ServiceAccounts and securityContexts (tasks 4.4–4.6)", link: "#learn-d4", auto: "task:4.4,4.5,4.6" },
    { id: "r4c", t: "Score 80%+ on the Domain 4 quiz", link: "#quiz-d4", auto: "quiz:d4" }] },
  { n: 5, label: "Week", title: "Domain 5 · Services and Networking (20%)", hours: "6 h", items: [
    { id: "r5a", t: "Services and troubleshooting (task 5.1)", link: "#learn-d5", auto: "task:5.1" },
    { id: "r5b", t: "Ingress and NetworkPolicies (tasks 5.2, 5.3)", link: "#learn-d5", auto: "task:5.2,5.3" },
    { id: "r5c", t: "Score 80%+ on the Domain 5 quiz", link: "#quiz-d5", auto: "quiz:d5" }] },
  { n: 6, label: "Week", title: "Practice exams and speed", hours: "8 h", items: [
    { id: "r6a", t: "Sit Practice Exam 1 (timed, no notes)", link: "#exams", auto: "exam:exam1" },
    { id: "r6b", t: "Run a weak-skills quiz on what you missed", link: "#quiz-weak", auto: "quizany:weak" },
    { id: "r6c", t: "Sit Practice Exam 2", link: "#exams", auto: "exam:exam2" },
    { id: "r6d", t: "Redo every lesson practice task in your cluster in under 6 minutes each", link: "#learn-d1" },
    { id: "r6e", t: "Use the official exam simulator sessions that come with your exam purchase", link: "#reference" }] }
];
window.COURSE_DATA.resources = [
  { "category": "Official exam", "title": "CKAD exam page (The Linux Foundation)", "url": "https://training.linuxfoundation.org/certification/certified-kubernetes-application-developer-ckad/", "why": "Price, booking, what the purchase includes, and the current exam details." },
  { "category": "Official exam", "title": "CNCF curriculum repository", "url": "https://github.com/cncf/curriculum", "why": "The official CKAD curriculum with domains and weights; this course follows it." },
  { "category": "Official exam", "title": "Linux Foundation certification handbook", "url": "https://docs.linuxfoundation.org/tc-docs/certification/lf-handbook2", "why": "Exam rules, ID and room checks, retakes and scoring." },
  { "category": "Kubernetes docs", "title": "Kubernetes documentation", "url": "https://kubernetes.io/docs/home/", "why": "The documentation you may open during the exam; learn where things are." },
  { "category": "Kubernetes docs", "title": "kubectl quick reference", "url": "https://kubernetes.io/docs/reference/kubectl/quick-reference/", "why": "Aliases, completion, and the commands you will type most." },
  { "category": "Kubernetes docs", "title": "Kubernetes tasks", "url": "https://kubernetes.io/docs/tasks/", "why": "Step-by-step pages whose YAML you can copy during the exam." },
  { "category": "Tools", "title": "Helm documentation", "url": "https://helm.sh/docs/", "why": "Install, upgrade and roll back charts." },
  { "category": "Tools", "title": "kind (Kubernetes in Docker)", "url": "https://kind.sigs.k8s.io/", "why": "A free local cluster to practise every lesson task." }
];
window.COURSE_DATA.services = [
  { "name": "kubectl generators", "what": "`kubectl run`, `create deployment|job|cronjob|configmap|secret|service|ingress|role|rolebinding|sa|quota` with `--dry-run=client -o yaml`.", "businessUse": "Write correct manifests in seconds instead of typing YAML.", "pricing": "Built in", "chooseWhen": "Any task that creates a resource.", "examAngle": "The single biggest time saver on the exam.", "sources": [{ "title": "kubectl reference", "url": "https://kubernetes.io/docs/reference/kubectl/" }] },
  { "name": "Pod", "what": "One or more containers sharing network and volumes; the unit that runs.", "businessUse": "Runs your container image.", "pricing": "Core API (v1)", "chooseWhen": "One-off tests and debugging; otherwise use a controller.", "examAngle": "Most fields are immutable: use `kubectl replace --force -f`.", "sources": [{ "title": "Pods", "url": "https://kubernetes.io/docs/concepts/workloads/pods/" }] },
  { "name": "Deployment", "what": "Manages ReplicaSets for stateless apps; rolling updates and rollbacks.", "businessUse": "Web front ends and APIs.", "pricing": "apps/v1", "chooseWhen": "Stateless, scalable workloads.", "examAngle": "`set image`, `rollout status|history|undo`, `scale`, maxSurge/maxUnavailable.", "sources": [{ "title": "Deployments", "url": "https://kubernetes.io/docs/concepts/workloads/controllers/deployment/" }] },
  { "name": "StatefulSet / DaemonSet", "what": "Stable identity and storage per Pod / one Pod per node.", "businessUse": "Databases and queues / node agents.", "pricing": "apps/v1", "chooseWhen": "Ordered, named Pods with own PVCs / per-node daemons.", "examAngle": "No `kubectl create daemonset`: convert a Deployment manifest.", "sources": [{ "title": "StatefulSets", "url": "https://kubernetes.io/docs/concepts/workloads/controllers/statefulset/" }] },
  { "name": "Job / CronJob", "what": "Run-to-completion Pods / Jobs on a cron schedule.", "businessUse": "Batch imports, reports, clean-ups.", "pricing": "batch/v1", "chooseWhen": "Work that ends.", "examAngle": "completions, parallelism, backoffLimit, concurrencyPolicy, `create job --from=cronjob/`.", "sources": [{ "title": "Jobs", "url": "https://kubernetes.io/docs/concepts/workloads/controllers/job/" }] },
  { "name": "ConfigMap / Secret", "what": "Configuration and sensitive data as key/value pairs.", "businessUse": "One image for every environment.", "pricing": "v1", "chooseWhen": "Env vars or config files.", "examAngle": "env valueFrom, envFrom, volumes; Secrets are base64, not encrypted.", "sources": [{ "title": "ConfigMaps", "url": "https://kubernetes.io/docs/concepts/configuration/configmap/" }] },
  { "name": "ServiceAccount + RBAC", "what": "Pod identity plus Roles and bindings for permissions.", "businessUse": "Least-privilege API access for apps and users.", "pricing": "v1 / rbac.authorization.k8s.io/v1", "chooseWhen": "A Pod or user calls the API.", "examAngle": "`kubectl auth can-i ... --as=system:serviceaccount:NS:NAME`.", "sources": [{ "title": "RBAC", "url": "https://kubernetes.io/docs/reference/access-authn-authz/rbac/" }] },
  { "name": "Requests, limits, LimitRange, ResourceQuota", "what": "Per-container resources and per-namespace guardrails.", "businessUse": "Fair sharing and cost control.", "pricing": "v1", "chooseWhen": "Every production Pod; every shared namespace.", "examAngle": "OOMKilled vs throttling; quota forces Pods to set values.", "sources": [{ "title": "Resource management", "url": "https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/" }] },
  { "name": "Probes", "what": "Liveness, readiness and startup health checks run by the kubelet.", "businessUse": "Self-healing and safe traffic routing.", "pricing": "Pod spec", "chooseWhen": "Every long-running container.", "examAngle": "Liveness restarts, readiness removes from endpoints, startup delays the others.", "sources": [{ "title": "Configure probes", "url": "https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/" }] },
  { "name": "Service", "what": "Stable virtual IP and DNS name in front of selected Pods.", "businessUse": "Service discovery and load balancing.", "pricing": "v1", "chooseWhen": "Anything other Pods or users must reach.", "examAngle": "port vs targetPort vs nodePort; empty endpoints = selector or readiness.", "sources": [{ "title": "Service", "url": "https://kubernetes.io/docs/concepts/services-networking/service/" }] },
  { "name": "Ingress", "what": "HTTP(S) routing by host and path to Services, served by a controller.", "businessUse": "One entry point for many web apps.", "pricing": "networking.k8s.io/v1", "chooseWhen": "External HTTP traffic.", "examAngle": "ingressClassName, pathType Prefix/Exact, TLS Secret, `kubectl create ingress --rule`.", "sources": [{ "title": "Ingress", "url": "https://kubernetes.io/docs/concepts/services-networking/ingress/" }] },
  { "name": "NetworkPolicy", "what": "Allow-list rules for Pod ingress and egress traffic.", "businessUse": "Zero-trust segmentation between apps.", "pricing": "networking.k8s.io/v1", "chooseWhen": "Limit who can talk to whom.", "examAngle": "Default deny, AND vs OR selectors, allow DNS on port 53.", "sources": [{ "title": "Network Policies", "url": "https://kubernetes.io/docs/concepts/services-networking/network-policies/" }] },
  { "name": "Helm and Kustomize", "what": "Package manager for charts / template-free overlays built into kubectl.", "businessUse": "Repeatable installs and per-environment config.", "pricing": "Open source", "chooseWhen": "Install third-party apps / vary your own manifests.", "examAngle": "`helm install|upgrade|rollback -n`, `kubectl apply -k`.", "sources": [{ "title": "Helm docs", "url": "https://helm.sh/docs/" }] }
];
window.COURSE_DATA.glossary = [
  { "term": "Pod", "def": "The smallest deployable unit: one or more containers sharing network and storage.", "domain": 1 },
  { "term": "Container image", "def": "A packaged, layered file system plus metadata that a container runs from.", "domain": 1 },
  { "term": "Dockerfile", "def": "A text file of build instructions (FROM, RUN, COPY, CMD…) used to build an image.", "domain": 1 },
  { "term": "Deployment", "def": "A controller for stateless Pods with rolling updates and rollbacks.", "domain": 2 },
  { "term": "ReplicaSet", "def": "Keeps a fixed number of identical Pods running; created by a Deployment.", "domain": 1 },
  { "term": "StatefulSet", "def": "A controller giving Pods stable names, ordered rollout and their own storage.", "domain": 1 },
  { "term": "DaemonSet", "def": "Runs one copy of a Pod on every matching node.", "domain": 1 },
  { "term": "Job", "def": "Runs Pods until a set number complete successfully.", "domain": 1 },
  { "term": "CronJob", "def": "Creates Jobs on a cron schedule.", "domain": 1 },
  { "term": "Init container", "def": "Runs to completion before the app containers start.", "domain": 1 },
  { "term": "Sidecar container", "def": "A helper container running beside the main container for the Pod's life.", "domain": 1 },
  { "term": "Volume", "def": "A directory available to containers in a Pod, backed by some storage.", "domain": 1 },
  { "term": "PersistentVolumeClaim", "def": "A namespaced request for storage that binds to a PersistentVolume.", "domain": 1 },
  { "term": "StorageClass", "def": "Describes how PersistentVolumes are provisioned dynamically.", "domain": 1 },
  { "term": "Rolling update", "def": "Replacing Pods gradually with a new version while the app stays available.", "domain": 2 },
  { "term": "Rollback", "def": "Returning a Deployment to an earlier revision with kubectl rollout undo.", "domain": 2 },
  { "term": "Blue/green", "def": "Switching all traffic from the old to the new version at once, usually by Service selector.", "domain": 2 },
  { "term": "Canary", "def": "Sending a small share of traffic to a new version before rolling it out fully.", "domain": 2 },
  { "term": "Helm chart", "def": "A package of templated Kubernetes manifests with default values.", "domain": 2 },
  { "term": "Helm release", "def": "An installed instance of a chart in a namespace, with revision history.", "domain": 2 },
  { "term": "Kustomize", "def": "A template-free way to customise YAML with bases, overlays and patches (kubectl apply -k).", "domain": 2 },
  { "term": "Deprecated API", "def": "An API version that still works but will be removed in a later release.", "domain": 3 },
  { "term": "Liveness probe", "def": "A health check whose failure restarts the container.", "domain": 3 },
  { "term": "Readiness probe", "def": "A check whose failure removes the Pod from Service endpoints.", "domain": 3 },
  { "term": "Startup probe", "def": "A check that holds back liveness and readiness until a slow app has started.", "domain": 3 },
  { "term": "metrics-server", "def": "Add-on that provides CPU and memory metrics for kubectl top and autoscaling.", "domain": 3 },
  { "term": "CrashLoopBackOff", "def": "A container keeps exiting and the kubelet waits longer between restarts.", "domain": 3 },
  { "term": "Ephemeral container", "def": "A temporary debugging container added to a running Pod with kubectl debug.", "domain": 3 },
  { "term": "CustomResourceDefinition", "def": "Adds a new resource kind to the Kubernetes API.", "domain": 4 },
  { "term": "Operator", "def": "A controller that manages an application through custom resources.", "domain": 4 },
  { "term": "RBAC", "def": "Role-based access control using Roles, ClusterRoles and bindings.", "domain": 4 },
  { "term": "Admission controller", "def": "Checks or changes API requests after authorization and before storage.", "domain": 4 },
  { "term": "ResourceQuota", "def": "Limits total resource use and object counts in a namespace.", "domain": 4 },
  { "term": "LimitRange", "def": "Sets default, minimum and maximum container resources in a namespace.", "domain": 4 },
  { "term": "ConfigMap", "def": "Stores non-secret configuration as key/value pairs.", "domain": 4 },
  { "term": "Secret", "def": "Stores sensitive data base64-encoded; protect it with RBAC and encryption at rest.", "domain": 4 },
  { "term": "ServiceAccount", "def": "A namespaced identity for processes running in Pods.", "domain": 4 },
  { "term": "SecurityContext", "def": "Pod or container settings for user, group, privileges and file-system access.", "domain": 4 },
  { "term": "Service", "def": "A stable virtual IP and DNS name that load-balances to selected Pods.", "domain": 5 },
  { "term": "ClusterIP", "def": "The default Service type, reachable only inside the cluster.", "domain": 5 },
  { "term": "NodePort", "def": "A Service type that opens the same port (30000–32767 by default) on every node.", "domain": 5 },
  { "term": "EndpointSlice", "def": "Lists the ready Pod addresses behind a Service.", "domain": 5 },
  { "term": "Ingress", "def": "HTTP(S) routing rules from outside the cluster to Services.", "domain": 5 },
  { "term": "Ingress controller", "def": "The proxy that implements Ingress rules, chosen by ingressClassName.", "domain": 5 },
  { "term": "NetworkPolicy", "def": "Allow-list rules for traffic to and from selected Pods.", "domain": 5 },
  { "term": "CNI plugin", "def": "The network plugin that gives Pods IPs and, if it supports them, enforces NetworkPolicies.", "domain": 5 }
];
