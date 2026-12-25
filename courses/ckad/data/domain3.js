/* CKAD course data. Everything is our own writing: explanations, practice tasks and questions
   (CONTRIBUTING.md). People, companies and figures are fictional examples. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d3"] = {
 "id": "d3",
 "number": 3,
 "title": "Application Observability and Maintenance",
 "weight": 15,
 "summary": "This domain is about keeping applications healthy: knowing which API versions are current and fixing manifests that use removed ones, adding liveness, readiness and startup probes, watching applications with kubectl, reading container logs, and debugging Pods that will not start or keep crashing. On the real exam this is all hands-on: you read status, events and logs in a live cluster and change the manifest until it works.",
 "objectives": [
  "Find served API versions and resource details with api-resources and explain.",
  "Update manifests from deprecated or removed APIs, including changed fields.",
  "Choose and configure liveness, readiness and startup probes.",
  "Monitor Pods with get, describe, events, top, jsonpath and custom columns.",
  "Read logs from specific, previous and multiple containers.",
  "Map Pod statuses such as Pending, ImagePullBackOff, CrashLoopBackOff and OOMKilled to their causes.",
  "Debug from inside with exec, ephemeral containers, temporary Pods and port-forward."
 ],
 "tasks": [
  {
   "id": "3.1",
   "title": "Understand API deprecations",
   "lessons": [
    {
     "id": "3.1.1",
     "skill": "Find current API versions and update manifests that use deprecated or removed APIs.",
     "title": "API Versions and Deprecations",
     "minutes": 12,
     "content": [
      {
       "type": "p",
       "text": "Every manifest starts with `apiVersion` and `kind`. Kubernetes APIs move from **alpha** (`v1alpha1`) to **beta** (`v1beta1`) to **stable** (`v1`), and older versions are **deprecated** and later **removed**. A manifest that uses a removed version fails with an error such as no matches for kind Ingress in version extensions/v1beta1."
      },
      {
       "type": "table",
       "headers": [
        "Command",
        "Use"
       ],
       "rows": [
        [
         "`kubectl api-resources`",
         "Every kind with its short name, API group and whether it is namespaced"
        ],
        [
         "`kubectl api-versions`",
         "Every group/version the server serves"
        ],
        [
         "`kubectl explain ingress --api-version=networking.k8s.io/v1`",
         "Fields of a kind in a given version"
        ],
        [
         "`kubectl explain deploy.spec.strategy --recursive`",
         "The whole field tree below a path"
        ],
        [
         "`kubectl convert -f old.yaml --output-version apps/v1`",
         "Rewrite a manifest to a new version (the kubectl-convert plugin)"
        ]
       ]
      },
      {
       "type": "h",
       "text": "The deprecation policy in short"
      },
      {
       "type": "ul",
       "items": [
        "Stable (GA) API versions are not removed within a major version.",
        "Beta versions are served for at least 9 months or 3 releases after deprecation, whichever is longer.",
        "The API server returns a **warning** when you use a deprecated version, for example in `kubectl apply` output.",
        "Familiar examples: Deployments moved to `apps/v1`, Ingress to `networking.k8s.io/v1`, CronJob to `batch/v1`, PodDisruptionBudget to `policy/v1`, HorizontalPodAutoscaler to `autoscaling/v2`."
       ]
      },
      {
       "type": "scenario",
       "situation": "`/opt/legacy/web-ingress.yaml` uses `apiVersion: extensions/v1beta1` and fails to apply. Fix it for the current cluster.",
       "question": "What do you change?",
       "answer": "Check the served version with `kubectl api-resources | grep -i ingress` (networking.k8s.io/v1). Change `apiVersion` to `networking.k8s.io/v1` and update the backend shape: v1 uses `pathType` (for example `Prefix`) and `backend: {service: {name: web, port: {number: 80}}}` instead of `serviceName`/`servicePort`. Check with `kubectl apply -f web-ingress.yaml --dry-run=server`, then apply."
      },
      {
       "type": "callout",
       "kind": "exam-tip",
       "title": "Server dry run",
       "text": "`--dry-run=server` sends the object to the API server for validation and admission without saving it: a quick way to see if a manifest is accepted."
      }
     ],
     "keyTerms": [
      {
       "term": "API group",
       "def": "A collection of related kinds, such as apps or networking.k8s.io."
      },
      {
       "term": "Deprecation",
       "def": "Notice that an API version will be removed in a future release."
      },
      {
       "term": "kubectl explain",
       "def": "Shows the documented fields of a resource kind from the server's schema."
      },
      {
       "term": "kubectl convert",
       "def": "A kubectl plugin that rewrites manifests to another API version."
      }
     ],
     "examTips": [
      "`kubectl api-resources` shows group/version and short names in one table.",
      "When fixing a removed API, also fix fields that changed shape.",
      "Deprecated versions give warnings; removed ones give errors."
     ],
     "sources": [
      {
       "title": "Kubernetes: Deprecation Policy",
       "url": "https://kubernetes.io/docs/reference/using-api/deprecation-policy/"
      },
      {
       "title": "Kubernetes: Deprecated API Migration Guide",
       "url": "https://kubernetes.io/docs/reference/using-api/deprecation-guide/"
      }
     ]
    }
   ]
  },
  {
   "id": "3.2",
   "title": "Implement probes and health checks",
   "lessons": [
    {
     "id": "3.2.1",
     "skill": "Configure liveness, readiness and startup probes and predict their effect.",
     "title": "Liveness, Readiness and Startup Probes",
     "minutes": 15,
     "content": [
      {
       "type": "p",
       "text": "The kubelet runs **probes** to decide whether a container is healthy. Each probe type has a different consequence, and the exam tests that you choose the right one."
      },
      {
       "type": "table",
       "headers": [
        "Probe",
        "When it fails",
        "Use it for"
       ],
       "rows": [
        [
         "Liveness",
         "The container is killed and restarted (per restartPolicy)",
         "Detect a hung process"
        ],
        [
         "Readiness",
         "The Pod is removed from Service endpoints; no restart",
         "Warm-up, temporary overload, dependency down"
        ],
        [
         "Startup",
         "Liveness and readiness wait until it succeeds; failing it too long restarts the container",
         "Slow-starting apps"
        ]
       ]
      },
      {
       "type": "h",
       "text": "Probe mechanisms and timing"
      },
      {
       "type": "ul",
       "items": [
        "`httpGet` (path, port): success is a status from 200 to 399.",
        "`tcpSocket` (port): success if the port accepts a connection.",
        "`exec` (command): success if the command exits 0.",
        "`grpc` (port): uses the gRPC health checking protocol.",
        "Timing fields: `initialDelaySeconds`, `periodSeconds` (default 10), `timeoutSeconds` (default 1), `failureThreshold` (default 3), `successThreshold`."
       ]
      },
      {
       "type": "ol",
       "items": [
        "`readinessProbe:`",
        "`  httpGet: {path: /ready, port: 8080}`",
        "`  periodSeconds: 5`",
        "`livenessProbe:`",
        "`  httpGet: {path: /healthz, port: 8080}`",
        "`  initialDelaySeconds: 10`",
        "`startupProbe:`",
        "`  httpGet: {path: /healthz, port: 8080}`",
        "`  failureThreshold: 30`",
        "`  periodSeconds: 10`"
       ]
      },
      {
       "type": "scenario",
       "situation": "In namespace `checkout`, Pods of Deployment `pay` take up to 4 minutes to start and are restarted by their liveness probe before they finish. Fix this without making failure detection slower once the app runs.",
       "question": "What do you add?",
       "answer": "Add a `startupProbe` on the same endpoint with `periodSeconds: 10` and `failureThreshold: 30` (up to 300 seconds). Liveness does not run until the startup probe succeeds, so the existing short liveness settings stay. Apply with `kubectl -n checkout edit deploy pay` and watch `kubectl -n checkout get pods -w`; `kubectl describe pod` shows probe failures as events."
      },
      {
       "type": "callout",
       "kind": "warning",
       "title": "Liveness is not readiness",
       "text": "A liveness probe that checks a database restarts healthy app Pods every time the database blips. Put dependency checks in readiness, keep liveness for the process itself."
      }
     ],
     "keyTerms": [
      {
       "term": "Liveness probe",
       "def": "Health check whose failure makes the kubelet restart the container."
      },
      {
       "term": "Readiness probe",
       "def": "Check whose failure removes the Pod from Service endpoints."
      },
      {
       "term": "Startup probe",
       "def": "Check that delays other probes until a slow app has started."
      },
      {
       "term": "failureThreshold",
       "def": "Consecutive failures before a probe counts as failed."
      }
     ],
     "examTips": [
      "Restarts with probe failures in events = liveness; Pod Running but 0/1 READY = readiness.",
      "Startup max time ≈ failureThreshold × periodSeconds.",
      "Probe ports must match the port the app listens on (name or number)."
     ],
     "sources": [
      {
       "title": "Kubernetes: Configure Liveness, Readiness and Startup Probes",
       "url": "https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/"
      },
      {
       "title": "Kubernetes: Pod lifecycle (container probes)",
       "url": "https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/"
      }
     ]
    }
   ]
  },
  {
   "id": "3.3",
   "title": "Use built-in CLI tools to monitor applications and use container logs",
   "lessons": [
    {
     "id": "3.3.1",
     "skill": "Monitor applications and read container logs with built-in kubectl tools.",
     "title": "Monitoring with kubectl and Container Logs",
     "minutes": 15,
     "content": [
      {
       "type": "p",
       "text": "The exam has no dashboards: you watch applications with **kubectl**. Know how to get status, resource use, events and logs quickly, and how to filter the output."
      },
      {
       "type": "table",
       "headers": [
        "Need",
        "Command"
       ],
       "rows": [
        [
         "Status, node and IP of Pods",
         "`kubectl get pods -o wide`"
        ],
        [
         "Watch changes live",
         "`kubectl get pods -w`"
        ],
        [
         "Full details and recent events",
         "`kubectl describe pod NAME`"
        ],
        [
         "Events sorted by time",
         "`kubectl get events -n shop --sort-by=.lastTimestamp`"
        ],
        [
         "CPU and memory use (needs metrics-server)",
         "`kubectl top pods -n shop --sort-by=memory`, `kubectl top nodes`"
        ],
        [
         "Custom fields",
         "`kubectl get pods -o custom-columns=NAME:.metadata.name,RESTARTS:.status.containerStatuses[0].restartCount`"
        ],
        [
         "One value",
         "`kubectl get pod web -o jsonpath='{.status.podIP}'`"
        ]
       ]
      },
      {
       "type": "h",
       "text": "Logs"
      },
      {
       "type": "ul",
       "items": [
        "`kubectl logs web` prints stdout/stderr of the only container; add `-c sidecar` to choose one, or `--all-containers`.",
        "`kubectl logs web --previous` (`-p`) shows the log of the last crashed instance: key for CrashLoopBackOff.",
        "`-f` follows, `--tail=50` limits lines, `--since=10m` limits time, `--timestamps` adds times.",
        "`kubectl logs deploy/api` reads from one Pod of a Deployment; `kubectl logs -l app=api --prefix` reads from all matching Pods."
       ]
      },
      {
       "type": "scenario",
       "situation": "The team asks which Pod in namespace `media` uses the most memory, and to save the last 100 log lines of its `app` container to `/opt/out/top.log`.",
       "question": "Which commands do you run?",
       "answer": "`kubectl -n media top pods --sort-by=memory` (the first line is the largest), then `kubectl -n media logs POD -c app --tail=100 > /opt/out/top.log`. Check with `wc -l /opt/out/top.log`."
      },
      {
       "type": "callout",
       "kind": "exam-tip",
       "title": "Write answers to files exactly",
       "text": "Tasks often ask you to write output to a file. Redirect the command output with `>` and check the path; do not paste by hand."
      }
     ],
     "keyTerms": [
      {
       "term": "metrics-server",
       "def": "Cluster add-on that collects CPU and memory use for kubectl top and autoscaling."
      },
      {
       "term": "Event",
       "def": "A record of something that happened to an object, such as scheduling or probe failure."
      },
      {
       "term": "jsonpath",
       "def": "kubectl output format that extracts fields from an object."
      },
      {
       "term": "--previous",
       "def": "kubectl logs flag that shows the log of the previous, terminated container instance."
      }
     ],
     "examTips": [
      "`kubectl top` fails if metrics-server is missing: that is not your app's fault.",
      "Use `--previous` for containers that keep restarting.",
      "`--sort-by` works for `get` (JSON path) and for `top` (cpu or memory)."
     ],
     "sources": [
      {
       "title": "Kubernetes: kubectl quick reference",
       "url": "https://kubernetes.io/docs/reference/kubectl/quick-reference/"
      },
      {
       "title": "Kubernetes: Logging Architecture",
       "url": "https://kubernetes.io/docs/concepts/cluster-administration/logging/"
      },
      {
       "title": "Kubernetes: Resource metrics pipeline",
       "url": "https://kubernetes.io/docs/tasks/debug/debug-cluster/resource-metrics-pipeline/"
      }
     ]
    }
   ]
  },
  {
   "id": "3.4",
   "title": "Debugging in Kubernetes",
   "lessons": [
    {
     "id": "3.4.1",
     "skill": "Diagnose and fix common Pod failures with describe, logs, exec, debug and events.",
     "title": "Debugging Pods and Applications",
     "minutes": 16,
     "content": [
      {
       "type": "p",
       "text": "Debugging on the exam follows one loop: **look at the status, read the events, read the logs, test from inside, fix the spec**. The Pod status usually tells you which part to check."
      },
      {
       "type": "table",
       "headers": [
        "Status / reason",
        "Usual cause",
        "Where to look"
       ],
       "rows": [
        [
         "`Pending`",
         "No node fits: requests too big, taints, node selector, unbound PVC",
         "`kubectl describe pod` events (FailedScheduling)"
        ],
        [
         "`ImagePullBackOff` / `ErrImagePull`",
         "Wrong image name or tag, private registry without imagePullSecrets",
         "Events"
        ],
        [
         "`CrashLoopBackOff`",
         "Process exits: bad command, missing config, app error",
         "`kubectl logs --previous`"
        ],
        [
         "`OOMKilled` (last state)",
         "Memory above the limit",
         "`describe` → Last State, raise limit or fix leak"
        ],
        [
         "`CreateContainerConfigError`",
         "Referenced ConfigMap/Secret or key missing",
         "Events"
        ],
        [
         "Running but 0/1 READY",
         "Readiness probe failing",
         "Events, probe path and port"
        ]
       ]
      },
      {
       "type": "h",
       "text": "Tools for testing from inside"
      },
      {
       "type": "ul",
       "items": [
        "`kubectl exec -it web -- sh` opens a shell; `kubectl exec web -- env` checks variables.",
        "`kubectl debug -it web --image=busybox:1.36 --target=app` adds an **ephemeral container** to a running Pod, useful for distroless images with no shell.",
        "`kubectl debug web -it --copy-to=web-debug --container=app -- sh` debugs a copy instead of the original.",
        "`kubectl run tmp --rm -it --image=busybox:1.36 --restart=Never -- wget -qO- http://api:8080` tests a Service from a throwaway Pod.",
        "`kubectl port-forward svc/api 8080:80` reaches a Service from your terminal."
       ]
      },
      {
       "type": "scenario",
       "situation": "In namespace `shop`, Pod `invoice` is in `CrashLoopBackOff`. `kubectl logs invoice --previous` shows: config file /etc/invoice/app.yaml not found. The Pod mounts ConfigMap `invoice-config` at `/etc/config`.",
       "question": "How do you fix it?",
       "answer": "The file is mounted at the wrong path. Export the Pod (`kubectl -n shop get pod invoice -o yaml > invoice.yaml`), change the volumeMount `mountPath` to `/etc/invoice` (or set the app's config path), and recreate it with `kubectl replace --force -f invoice.yaml`. If it is owned by a Deployment, edit the Deployment instead. Verify with `kubectl -n shop get pod -w` and `kubectl -n shop logs invoice`."
      },
      {
       "type": "callout",
       "kind": "exam-tip",
       "title": "Fix the owner, not the Pod",
       "text": "If a Pod belongs to a Deployment, editing or deleting the Pod does not last: the ReplicaSet recreates it from the template. Use `kubectl get pod NAME -o jsonpath='{.metadata.ownerReferences[0].kind}'` to check."
      }
     ],
     "keyTerms": [
      {
       "term": "CrashLoopBackOff",
       "def": "State where a container keeps exiting and the kubelet waits longer between restarts."
      },
      {
       "term": "ImagePullBackOff",
       "def": "The kubelet cannot pull the image and is backing off between retries."
      },
      {
       "term": "OOMKilled",
       "def": "Termination reason when a container uses more memory than its limit."
      },
      {
       "term": "Ephemeral container",
       "def": "A temporary container added to a running Pod for debugging with kubectl debug."
      },
      {
       "term": "port-forward",
       "def": "kubectl command that forwards a local port to a Pod or Service."
      }
     ],
     "examTips": [
      "Read `describe` events from the bottom up: the latest event is usually the cause.",
      "Exit code 137 = killed (often OOM); exit code 1 = app error.",
      "Use a temporary busybox Pod with `--rm -it --restart=Never` to test networking."
     ],
     "sources": [
      {
       "title": "Kubernetes: Debug Pods",
       "url": "https://kubernetes.io/docs/tasks/debug/debug-application/debug-pods/"
      },
      {
       "title": "Kubernetes: Debug Running Pods",
       "url": "https://kubernetes.io/docs/tasks/debug/debug-application/debug-running-pod/"
      },
      {
       "title": "Kubernetes: Determine the Reason for Pod Failure",
       "url": "https://kubernetes.io/docs/tasks/debug/debug-application/determine-reason-pod-failure/"
      }
     ]
    }
   ]
  }
 ],
 "quiz": [
  {
   "id": "d3-q1",
   "skill": "3.1.1",
   "type": "single",
   "difficulty": "medium",
   "question": "`kubectl apply -f cron.yaml` fails with: no matches for kind CronJob in version batch/v1beta1. What is the right fix?",
   "options": [
    "Install the batch API with a CRD",
    "Change `apiVersion` to `batch/v1`",
    "Change `kind` to `Job`",
    "Add `--validate=false` to the apply command"
   ],
   "answer": [
    1
   ],
   "explanation": "CronJob is served as `batch/v1`; the beta version was removed. Turning off validation does not help, because the server does not serve that version at all."
  },
  {
   "id": "d3-q2",
   "skill": "3.1.1",
   "type": "single",
   "difficulty": "easy",
   "question": "Which command lists every resource kind with its short name, API group/version and whether it is namespaced?",
   "options": [
    "`kubectl api-versions`",
    "`kubectl explain --all`",
    "`kubectl api-resources`",
    "`kubectl get all -A`"
   ],
   "answer": [
    2
   ],
   "explanation": "`kubectl api-resources` prints NAME, SHORTNAMES, APIVERSION, NAMESPACED and KIND. `api-versions` lists only group/versions, without kinds."
  },
  {
   "id": "d3-q3",
   "skill": "3.2.1",
   "type": "single",
   "difficulty": "medium",
   "question": "Pods of `api` show `Running` but READY `0/1`, with no restarts. Events show `Readiness probe failed: HTTP probe failed with statuscode: 404`. What is most likely?",
   "options": [
    "The readiness probe path is wrong",
    "The liveness probe is killing the container",
    "The image cannot be pulled",
    "The Pod is over its memory limit"
   ],
   "answer": [
    0
   ],
   "explanation": "A failing readiness probe keeps the Pod out of service but never restarts it, and a 404 means the path does not exist. A failing liveness probe would show restarts."
  },
  {
   "id": "d3-q4",
   "skill": "3.2.1",
   "type": "single",
   "difficulty": "medium",
   "question": "An app needs up to 3 minutes to start; after that, a hang should be detected within about 30 seconds. Which design fits?",
   "options": [
    "Liveness probe with `initialDelaySeconds: 180` only",
    "Readiness probe with `failureThreshold: 18`",
    "Startup probe with `periodSeconds: 10`, `failureThreshold: 18`, plus a liveness probe with `periodSeconds: 10`, `failureThreshold: 3`",
    "No probes; rely on restartPolicy"
   ],
   "answer": [
    2
   ],
   "explanation": "The startup probe allows 180 seconds, then liveness takes over with a 30-second failure window. A long initialDelaySeconds also delays checks if a restart is fast, and readiness never restarts a hung process."
  },
  {
   "id": "d3-q5",
   "skill": "3.2.1",
   "type": "multi",
   "difficulty": "hard",
   "question": "Which statements about probes are true? (Select TWO.)",
   "options": [
    "Probes run in the API server.",
    "An `httpGet` probe succeeds for any status code from 200 to 399.",
    "A failing readiness probe restarts the container after `failureThreshold` failures.",
    "While a startup probe has not yet succeeded, liveness and readiness probes do not run.",
    "An `exec` probe succeeds if the command prints any output."
   ],
   "answer": [
    1,
    3
   ],
   "explanation": "HTTP probes accept 200–399, and startup probes hold back the other probes until they succeed. Readiness failures never restart a container, exec probes check the exit code (0), and the kubelet runs probes on the node."
  },
  {
   "id": "d3-q6",
   "skill": "3.3.1",
   "type": "single",
   "difficulty": "easy",
   "question": "Container `app` in Pod `worker` restarts often. Which command shows the log of the instance that crashed?",
   "options": [
    "`kubectl logs worker -c app --previous`",
    "`kubectl logs worker -c app -f`",
    "`kubectl describe logs worker`",
    "`kubectl events worker --previous`"
   ],
   "answer": [
    0
   ],
   "explanation": "`--previous` reads the log of the last terminated instance, where the crash message is. `-f` follows the current, new instance, which may not have failed yet."
  },
  {
   "id": "d3-q7",
   "skill": "3.3.1",
   "type": "single",
   "difficulty": "medium",
   "question": "`kubectl top pods` returns: error: Metrics API not available. What does this mean?",
   "options": [
    "The Pods have no resource requests",
    "metrics-server is not installed or not working",
    "You need cluster-admin rights for kubectl top",
    "kubectl top only works on nodes"
   ],
   "answer": [
    1
   ],
   "explanation": "`kubectl top` reads the Metrics API served by metrics-server. Pods without requests still show usage, so missing requests are not the cause."
  },
  {
   "id": "d3-q8",
   "skill": "3.3.1",
   "type": "single",
   "difficulty": "medium",
   "question": "Which command lists events in namespace `media` with the newest last?",
   "options": [
    "`kubectl get events -n media --sort-by=.lastTimestamp`",
    "`kubectl describe events -n media --latest`",
    "`kubectl logs events -n media`",
    "`kubectl get events -n media -o wide --reverse`"
   ],
   "answer": [
    0
   ],
   "explanation": "`--sort-by=.lastTimestamp` sorts events by time, oldest first, so the newest are at the end. `--reverse` and `--latest` are not kubectl flags."
  },
  {
   "id": "d3-q9",
   "skill": "3.4.1",
   "type": "single",
   "difficulty": "medium",
   "question": "`kubectl describe pod web` shows `Warning FailedScheduling 0/3 nodes are available: 3 Insufficient memory.` The Pod requests 8Gi memory. What do you do?",
   "options": [
    "Fix the image tag",
    "Lower the memory request to a size the nodes can fit, as the task allows",
    "Add a liveness probe",
    "Delete the Pod's ServiceAccount"
   ],
   "answer": [
    1
   ],
   "explanation": "FailedScheduling with Insufficient memory means no node has 8Gi free to reserve. Lowering the request (or adding capacity) lets the scheduler place it; image or probe changes do not affect scheduling."
  },
  {
   "id": "d3-q10",
   "skill": "3.4.1",
   "type": "multi",
   "difficulty": "hard",
   "question": "A Pod runs a distroless image with no shell, and you need to check DNS from inside its network namespace. Which approaches work? (Select TWO.)",
   "options": [
    "`kubectl attach POD --image=busybox`",
    "`kubectl debug -it POD --image=busybox:1.36 --target=app`",
    "`kubectl exec -it POD -- sh`",
    "`kubectl debug POD -it --copy-to=pod-dbg --image=busybox:1.36 --share-processes -- sh`",
    "`kubectl logs POD --shell`"
   ],
   "answer": [
    1,
    3
   ],
   "explanation": "An ephemeral debug container, or a copy of the Pod with a busybox container, shares the Pod network and has the tools you need. `exec ... sh` fails because there is no shell in the image, and the other flags do not exist."
  },
  {
   "id": "d3-q11",
   "skill": "3.4.1",
   "type": "single",
   "difficulty": "medium",
   "question": "A Pod shows `CreateContainerConfigError`. Events say: secret \"db-creds\" not found. What fixes it?",
   "options": [
    "Create the Secret `db-creds` in the Pod's namespace with the keys it uses",
    "Increase the memory limit",
    "Change `restartPolicy` to `Never`",
    "Add a readiness probe"
   ],
   "answer": [
    0
   ],
   "explanation": "The container cannot be created until the referenced Secret exists in the same namespace. Memory, restart policy or probes do not matter before the container is created."
  }
 ]
};
