/* CKAD course data. Everything is our own writing: explanations, practice tasks and questions
   (CONTRIBUTING.md). People, companies and figures are fictional examples. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d1"] = {
 "id": "d1",
 "number": 1,
 "title": "Application Design and Build",
 "weight": 20,
 "summary": "This domain checks that you can package and shape an application for Kubernetes: build and change container images, choose the right workload resource (Deployment, StatefulSet, DaemonSet, Job, CronJob), design multi-container Pods with init containers and sidecars, and give Pods the storage they need. On the real exam every item is a hands-on task in a live cluster, so speed with `kubectl create … --dry-run=client -o yaml` and careful YAML edits matter as much as knowing the concepts.",
 "objectives": [
  "Build, tag, save and load container images with docker or podman.",
  "Explain how Pod command and args relate to ENTRYPOINT and CMD.",
  "Choose between Deployment, StatefulSet and DaemonSet for a given application.",
  "Generate manifests quickly with kubectl create and --dry-run=client -o yaml.",
  "Create Jobs and CronJobs and tune completions, parallelism, backoffLimit and concurrencyPolicy.",
  "Design Pods with init containers, native sidecars, adapters and ambassadors.",
  "Share data between containers with emptyDir and mount configuration as volumes.",
  "Request persistent storage with PVCs and troubleshoot a Pending claim."
 ],
 "tasks": [
  {
   "id": "1.1",
   "title": "Define, build and modify container images",
   "lessons": [
    {
     "id": "1.1.1",
     "skill": "Build, tag, modify and export container images from a Dockerfile.",
     "title": "Building and Modifying Container Images",
     "minutes": 14,
     "content": [
      {
       "type": "p",
       "text": "Every Pod runs one or more **container images**. On the CKAD exam you may be asked to build an image from a `Dockerfile` (also called a `Containerfile`), change it, tag it and save it to a file, using `docker` or `podman`. The commands are almost identical in both tools, so learn one set well."
      },
      {
       "type": "h",
       "text": "How an image is made"
      },
      {
       "type": "ul",
       "items": [
        "Each instruction in a Dockerfile (`FROM`, `RUN`, `COPY`, `ENV`, `WORKDIR`, `USER`, `EXPOSE`, `CMD`, `ENTRYPOINT`) adds a layer or metadata.",
        "`FROM` picks the base image; small bases such as `alpine` or distroless images mean fewer packages to patch.",
        "A **multi-stage build** compiles in one stage (`FROM golang:1.23 AS build`) and copies only the result into a small final stage (`COPY --from=build /out/app /app`).",
        "`USER 1001` makes the container run as a non-root user by default."
       ]
      },
      {
       "type": "table",
       "headers": [
        "Task",
        "Command"
       ],
       "rows": [
        [
         "Build and tag from the current folder",
         "`podman build -t registry.local/shop/web:1.1 .`"
        ],
        [
         "Build from a named file",
         "`docker build -f Containerfile.prod -t web:1.1 .`"
        ],
        [
         "Add a second tag",
         "`docker tag web:1.1 web:latest`"
        ],
        [
         "Save to a tar archive",
         "`podman save -o /root/web-1.1.tar web:1.1`"
        ],
        [
         "Load from an archive",
         "`docker load -i web-1.1.tar`"
        ],
        [
         "List local images",
         "`podman images`"
        ]
       ]
      },
      {
       "type": "callout",
       "kind": "exam-tip",
       "title": "Read the image reference",
       "text": "An image reference is `registry/repository:tag` or `registry/repository@sha256:digest`. A tag can be moved to new content; a digest always means the same bytes, which is why production manifests often pin digests."
      },
      {
       "type": "scenario",
       "situation": "PaperKite asks you to change the image in `/opt/web/Dockerfile` so the app listens on port 8080 (set `ENV PORT=8080`), build it as `web:2.0` with podman, and save it to `/opt/web/web-2.0.tar`.",
       "question": "What do you do?",
       "answer": "Edit the Dockerfile and add `ENV PORT=8080`. Then run `cd /opt/web && podman build -t web:2.0 .` and `podman save -o /opt/web/web-2.0.tar web:2.0`. Verify with `podman images | grep web` and `ls -l /opt/web/web-2.0.tar`. Note the trailing `.`: it is the build context."
      },
      {
       "type": "callout",
       "kind": "warning",
       "title": "CMD versus ENTRYPOINT",
       "text": "In a Pod, `command` overrides the image `ENTRYPOINT` and `args` overrides `CMD`. Mixing these up is a common reason a container starts the wrong process."
      }
     ],
     "keyTerms": [
      {
       "term": "Image layer",
       "def": "A read-only file-system change created by a Dockerfile instruction; layers are cached and shared."
      },
      {
       "term": "Multi-stage build",
       "def": "A Dockerfile with several FROM stages, where only the final stage becomes the image."
      },
      {
       "term": "Tag",
       "def": "A human-friendly, movable name for an image version, such as web:1.1."
      },
      {
       "term": "Digest",
       "def": "An immutable sha256 hash that identifies the exact image content."
      },
      {
       "term": "Build context",
       "def": "The folder sent to the builder; COPY can only read files inside it."
      }
     ],
     "examTips": [
      "Watch for the trailing `.` (build context) in build commands.",
      "`save`/`load` work with tar archives of images; `export` works with a container file system: the exam usually wants `save`.",
      "Pod `command` replaces ENTRYPOINT and `args` replaces CMD."
     ],
     "sources": [
      {
       "title": "Docker docs: Dockerfile reference",
       "url": "https://docs.docker.com/reference/dockerfile/"
      },
      {
       "title": "Kubernetes: Images",
       "url": "https://kubernetes.io/docs/concepts/containers/images/"
      },
      {
       "title": "Kubernetes: Define a command and arguments for a container",
       "url": "https://kubernetes.io/docs/tasks/inject-data-application/define-command-argument-container/"
      }
     ]
    }
   ]
  },
  {
   "id": "1.2",
   "title": "Choose and use the right workload resource (Deployment, DaemonSet, CronJob and others)",
   "lessons": [
    {
     "id": "1.2.1",
     "skill": "Choose between Pods, Deployments, StatefulSets and DaemonSets and generate their manifests quickly.",
     "title": "Choosing the Right Workload Resource",
     "minutes": 14,
     "content": [
      {
       "type": "p",
       "text": "A bare **Pod** runs once and is not replaced if its node fails. Real applications use a **controller** that keeps the desired number of Pods running. Picking the right controller is the first decision in many CKAD tasks."
      },
      {
       "type": "table",
       "headers": [
        "Resource",
        "Use it for",
        "Key behaviour"
       ],
       "rows": [
        [
         "Deployment",
         "Stateless apps (web, APIs)",
         "ReplicaSet underneath; rolling updates and rollbacks"
        ],
        [
         "StatefulSet",
         "Databases, queues needing stable identity",
         "Stable names (db-0, db-1), ordered start, one PVC per Pod via volumeClaimTemplates"
        ],
        [
         "DaemonSet",
         "One Pod per node (log agents, node exporters)",
         "New nodes get a Pod automatically; no replicas field"
        ],
        [
         "Job / CronJob",
         "Run-to-completion and scheduled work",
         "Covered in the next lesson"
        ]
       ]
      },
      {
       "type": "h",
       "text": "Generate, do not type"
      },
      {
       "type": "ul",
       "items": [
        "`kubectl run web --image=nginx:1.27 --port=80 --labels=app=web` creates a Pod.",
        "`kubectl create deployment web --image=nginx:1.27 --replicas=3` creates a Deployment.",
        "Add `--dry-run=client -o yaml > web.yaml` to write the manifest instead of creating it, then edit and `kubectl apply -f web.yaml`.",
        "There is no `kubectl create daemonset`: generate a Deployment, change `kind: DaemonSet`, and delete `replicas` and `strategy`."
       ]
      },
      {
       "type": "callout",
       "kind": "exam-tip",
       "title": "Labels tie it together",
       "text": "A Deployment's `spec.selector.matchLabels` must match `spec.template.metadata.labels`. Services and NetworkPolicies find Pods by the same labels."
      },
      {
       "type": "scenario",
       "situation": "In namespace `media` create a Deployment `thumbs` with image `paperkite/thumbs:3.2`, 2 replicas and the label `tier=worker` on its Pods.",
       "question": "Which commands are fastest?",
       "answer": "`kubectl -n media create deployment thumbs --image=paperkite/thumbs:3.2 --replicas=2 --dry-run=client -o yaml > thumbs.yaml`, add `tier: worker` under `spec.template.metadata.labels` (and the selector if you want it there), then `kubectl apply -f thumbs.yaml`. Verify with `kubectl -n media get pods -l tier=worker`."
      }
     ],
     "keyTerms": [
      {
       "term": "Controller",
       "def": "A control loop that keeps actual state equal to the desired state in a resource spec."
      },
      {
       "term": "ReplicaSet",
       "def": "Keeps a set number of identical Pods; managed by a Deployment."
      },
      {
       "term": "StatefulSet",
       "def": "Controller for Pods that need stable names, ordered rollout and their own storage."
      },
      {
       "term": "DaemonSet",
       "def": "Controller that runs one copy of a Pod on each (matching) node."
      },
      {
       "term": "--dry-run=client -o yaml",
       "def": "kubectl flags that print a manifest without creating anything."
      }
     ],
     "examTips": [
      "Use `--dry-run=client -o yaml` for any resource you need to edit before creating.",
      "Make a DaemonSet from a generated Deployment manifest.",
      "Always check the namespace a task asks for; use `-n` or `kubectl config set-context --current --namespace=...`."
     ],
     "sources": [
      {
       "title": "Kubernetes: Deployments",
       "url": "https://kubernetes.io/docs/concepts/workloads/controllers/deployment/"
      },
      {
       "title": "Kubernetes: StatefulSets",
       "url": "https://kubernetes.io/docs/concepts/workloads/controllers/statefulset/"
      },
      {
       "title": "Kubernetes: DaemonSet",
       "url": "https://kubernetes.io/docs/concepts/workloads/controllers/daemonset/"
      }
     ]
    },
    {
     "id": "1.2.2",
     "skill": "Create and tune Jobs and CronJobs for batch and scheduled work.",
     "title": "Jobs and CronJobs",
     "minutes": 13,
     "content": [
      {
       "type": "p",
       "text": "A **Job** runs Pods until a set number finish successfully. A **CronJob** creates a Job on a schedule written in cron format. Both belong to `batch/v1`."
      },
      {
       "type": "table",
       "headers": [
        "Field",
        "Meaning"
       ],
       "rows": [
        [
         "`completions`",
         "How many successful Pods are needed (default 1)"
        ],
        [
         "`parallelism`",
         "How many Pods may run at once"
        ],
        [
         "`backoffLimit`",
         "Retries before the Job is marked failed (default 6)"
        ],
        [
         "`activeDeadlineSeconds`",
         "Hard time limit for the whole Job"
        ],
        [
         "`ttlSecondsAfterFinished`",
         "Delete the Job automatically after it finishes"
        ],
        [
         "`restartPolicy`",
         "Must be `Never` or `OnFailure` in a Job's Pod template"
        ]
       ]
      },
      {
       "type": "h",
       "text": "CronJob fields"
      },
      {
       "type": "ul",
       "items": [
        "`schedule: \"*/15 * * * *\"` = every 15 minutes (minute, hour, day of month, month, day of week).",
        "`concurrencyPolicy`: `Allow` (default), `Forbid` (skip if the last run is still going) or `Replace`.",
        "`successfulJobsHistoryLimit` (default 3) and `failedJobsHistoryLimit` (default 1) control how many old Jobs are kept.",
        "`startingDeadlineSeconds` limits how late a missed run may still start; `suspend: true` pauses the schedule."
       ]
      },
      {
       "type": "scenario",
       "situation": "In namespace `checkout` create a CronJob `cleanup` that runs `busybox:1.36` with `rm -rf /tmp/cache/*` every night at 02:30, never runs two at once, and keeps only 1 successful Job. Then test it now.",
       "question": "Which commands do you run?",
       "answer": "`kubectl -n checkout create cronjob cleanup --image=busybox:1.36 --schedule=\"30 2 * * *\" --dry-run=client -o yaml -- sh -c 'rm -rf /tmp/cache/*' > cj.yaml`, add `concurrencyPolicy: Forbid` and `successfulJobsHistoryLimit: 1` under `spec`, apply it, then run once with `kubectl -n checkout create job cleanup-test --from=cronjob/cleanup` and check `kubectl -n checkout get jobs,pods`."
      },
      {
       "type": "callout",
       "kind": "warning",
       "title": "restartPolicy Always is rejected",
       "text": "A Job template with `restartPolicy: Always` (the Pod default) fails validation. Generated manifests already set `Never` or `OnFailure`; keep it when you edit."
      }
     ],
     "keyTerms": [
      {
       "term": "Job",
       "def": "A controller that runs Pods to successful completion a given number of times."
      },
      {
       "term": "CronJob",
       "def": "Creates Jobs on a cron schedule."
      },
      {
       "term": "backoffLimit",
       "def": "Number of retries before a Job is considered failed."
      },
      {
       "term": "concurrencyPolicy",
       "def": "CronJob setting that allows, forbids or replaces overlapping runs."
      },
      {
       "term": "activeDeadlineSeconds",
       "def": "Maximum run time of a Job; when exceeded, its Pods are stopped and it fails."
      }
     ],
     "examTips": [
      "`kubectl create job NAME --from=cronjob/CRON` runs a CronJob immediately: a quick way to test.",
      "Put the container command after `--` in `kubectl create job/cronjob`.",
      "Remember cron order: minute hour day-of-month month day-of-week."
     ],
     "sources": [
      {
       "title": "Kubernetes: Jobs",
       "url": "https://kubernetes.io/docs/concepts/workloads/controllers/job/"
      },
      {
       "title": "Kubernetes: CronJob",
       "url": "https://kubernetes.io/docs/concepts/workloads/controllers/cron-jobs/"
      }
     ]
    }
   ]
  },
  {
   "id": "1.3",
   "title": "Understand multi-container Pod design patterns (sidecar, init and others)",
   "lessons": [
    {
     "id": "1.3.1",
     "skill": "Design Pods with init containers and sidecar, adapter and ambassador containers.",
     "title": "Multi-Container Pods: Init Containers and Sidecars",
     "minutes": 15,
     "content": [
      {
       "type": "p",
       "text": "Containers in one Pod share the **network namespace** (they reach each other on `localhost`) and can share **volumes**. That makes a Pod a good home for small helper containers that support the main app."
      },
      {
       "type": "table",
       "headers": [
        "Pattern",
        "What it does",
        "Example"
       ],
       "rows": [
        [
         "Init container",
         "Runs to completion before app containers start, one after another",
         "Wait for a database, download config"
        ],
        [
         "Sidecar",
         "Runs alongside the app for its whole life",
         "Ship logs, refresh certificates, proxy"
        ],
        [
         "Adapter",
         "Converts the app's output to a standard form",
         "Reformat metrics for a monitoring system"
        ],
        [
         "Ambassador",
         "Proxies the app's outbound connections",
         "Local proxy to a sharded cache"
        ]
       ]
      },
      {
       "type": "h",
       "text": "Native sidecars"
      },
      {
       "type": "p",
       "text": "Kubernetes supports **native sidecars**: an entry in `initContainers` with `restartPolicy: Always`. It starts before the app containers, keeps running, and is stopped after them. This also lets a Job finish even though it has a logging sidecar. (Stable since v1.33; on by default since v1.29.)"
      },
      {
       "type": "ol",
       "items": [
        "`initContainers:`",
        "`- name: wait-db`",
        "`  image: busybox:1.36`",
        "`  command: ['sh', '-c', 'until nc -z db 5432; do sleep 2; done']`",
        "`- name: log-shipper`",
        "`  image: fluent/fluent-bit:3.1`",
        "`  restartPolicy: Always`"
       ]
      },
      {
       "type": "scenario",
       "situation": "Pod `report` in namespace `media` writes logs to `/var/log/app/app.log`. Add a sidecar `tail` (image `busybox:1.36`) that prints that file to its own stdout.",
       "question": "What changes do you make?",
       "answer": "Export the Pod (`kubectl -n media get pod report -o yaml > report.yaml`), add an `emptyDir` volume `logs` mounted at `/var/log/app` in both containers, add the container `tail` with `command: ['sh','-c','tail -F /var/log/app/app.log']`, then `kubectl replace --force -f report.yaml` (Pod containers cannot be added in place). Verify with `kubectl -n media logs report -c tail`."
      },
      {
       "type": "callout",
       "kind": "exam-tip",
       "title": "Pick the container",
       "text": "With more than one container, `kubectl logs` and `kubectl exec` need `-c NAME`. Init container status shows as `Init:0/2` in `kubectl get pods`."
      }
     ],
     "keyTerms": [
      {
       "term": "Init container",
       "def": "A container that must finish successfully before the app containers start."
      },
      {
       "term": "Sidecar",
       "def": "A helper container that runs for the whole life of the Pod beside the main container."
      },
      {
       "term": "Native sidecar",
       "def": "An init container with restartPolicy: Always that keeps running alongside the app."
      },
      {
       "term": "Adapter pattern",
       "def": "A helper that transforms the main container's output into a standard format."
      },
      {
       "term": "Ambassador pattern",
       "def": "A helper that proxies the main container's connections to outside services."
      }
     ],
     "examTips": [
      "`Init:CrashLoopBackOff` means an init container is failing: read its logs with `-c`.",
      "Most Pod spec fields are immutable: use `kubectl replace --force -f` to recreate a Pod after editing.",
      "Shared files between containers need a shared volume, usually `emptyDir`."
     ],
     "sources": [
      {
       "title": "Kubernetes: Init Containers",
       "url": "https://kubernetes.io/docs/concepts/workloads/pods/init-containers/"
      },
      {
       "title": "Kubernetes: Sidecar Containers",
       "url": "https://kubernetes.io/docs/concepts/workloads/pods/sidecar-containers/"
      }
     ]
    }
   ]
  },
  {
   "id": "1.4",
   "title": "Use persistent and ephemeral volumes",
   "lessons": [
    {
     "id": "1.4.1",
     "skill": "Use ephemeral volumes and persistent storage (PV, PVC, StorageClass) in Pods.",
     "title": "Ephemeral and Persistent Volumes",
     "minutes": 16,
     "content": [
      {
       "type": "p",
       "text": "A container's own file system is lost when it restarts. **Volumes** fix that. Ephemeral volumes live as long as the Pod; persistent volumes outlive it."
      },
      {
       "type": "table",
       "headers": [
        "Volume",
        "Lifetime",
        "Typical use"
       ],
       "rows": [
        [
         "`emptyDir`",
         "Pod",
         "Scratch space, sharing files between containers (`medium: Memory` for tmpfs)"
        ],
        [
         "`configMap` / `secret`",
         "Pod (content from the API)",
         "Config files and credentials as files"
        ],
        [
         "`projected`",
         "Pod",
         "Combine ConfigMaps, Secrets, downward API and service account tokens in one folder"
        ],
        [
         "`persistentVolumeClaim`",
         "Beyond the Pod",
         "Database files, uploads"
        ]
       ]
      },
      {
       "type": "h",
       "text": "Persistent storage in three objects"
      },
      {
       "type": "ul",
       "items": [
        "**PersistentVolume (PV)**: a piece of storage in the cluster (cluster-scoped), made by an admin or by dynamic provisioning.",
        "**PersistentVolumeClaim (PVC)**: a namespaced request for storage: size, `accessModes` (`ReadWriteOnce`, `ReadOnlyMany`, `ReadWriteMany`, `ReadWriteOncePod`) and optional `storageClassName`.",
        "**StorageClass**: tells a provisioner how to create PVs on demand; `reclaimPolicy` `Delete` or `Retain`.",
        "A PVC binds to a PV only if size, access mode and storage class match; otherwise it stays `Pending`."
       ]
      },
      {
       "type": "scenario",
       "situation": "In namespace `shop` create a PVC `uploads` of 2Gi, `ReadWriteOnce`, class `standard`, and mount it at `/data` in the Deployment `api`.",
       "question": "What do you write?",
       "answer": "PVC: `apiVersion: v1`, `kind: PersistentVolumeClaim`, `spec: {accessModes: [ReadWriteOnce], storageClassName: standard, resources: {requests: {storage: 2Gi}}}`. In the Deployment Pod template add `volumes: [{name: uploads, persistentVolumeClaim: {claimName: uploads}}]` and in the container `volumeMounts: [{name: uploads, mountPath: /data}]`. Verify with `kubectl -n shop get pvc uploads` (STATUS Bound) and `kubectl -n shop exec deploy/api -- df -h /data`."
      },
      {
       "type": "callout",
       "kind": "exam-tip",
       "title": "subPath and readOnly",
       "text": "`subPath: app.conf` mounts one file from a volume instead of hiding the whole folder. `readOnly: true` on a volumeMount stops writes. Files mounted with subPath do not receive ConfigMap updates."
      },
      {
       "type": "callout",
       "kind": "warning",
       "title": "Pending PVC",
       "text": "If `kubectl describe pvc` says no persistent volumes available or waiting for first consumer, check the class name, size and access mode, and whether the class uses `volumeBindingMode: WaitForFirstConsumer` (it binds only when a Pod uses it)."
      }
     ],
     "keyTerms": [
      {
       "term": "emptyDir",
       "def": "An empty volume created with the Pod and deleted with it."
      },
      {
       "term": "PersistentVolume (PV)",
       "def": "Cluster-scoped storage resource with a size, access modes and reclaim policy."
      },
      {
       "term": "PersistentVolumeClaim (PVC)",
       "def": "A namespaced request for storage that binds to a matching PV."
      },
      {
       "term": "StorageClass",
       "def": "Describes a provisioner and parameters used to create PVs dynamically."
      },
      {
       "term": "Access mode",
       "def": "How a volume can be mounted: ReadWriteOnce, ReadOnlyMany, ReadWriteMany or ReadWriteOncePod."
      }
     ],
     "examTips": [
      "PVs are cluster-scoped; PVCs are namespaced.",
      "The Pod refers to the PVC by `claimName`, never to the PV directly.",
      "Use `emptyDir` when two containers in one Pod must share files."
     ],
     "sources": [
      {
       "title": "Kubernetes: Volumes",
       "url": "https://kubernetes.io/docs/concepts/storage/volumes/"
      },
      {
       "title": "Kubernetes: Persistent Volumes",
       "url": "https://kubernetes.io/docs/concepts/storage/persistent-volumes/"
      },
      {
       "title": "Kubernetes: Configure a Pod to use a PersistentVolume",
       "url": "https://kubernetes.io/docs/tasks/configure-pod-container/configure-persistent-volume-storage/"
      }
     ]
    }
   ]
  }
 ],
 "quiz": [
  {
   "id": "d1-q1",
   "skill": "1.1.1",
   "type": "single",
   "difficulty": "easy",
   "question": "You must build an image from the Containerfile in `/opt/api` and tag it `api:3.0` with podman. Which command works?",
   "options": [
    "`podman build /opt/api --name api:3.0`",
    "`podman build -t api:3.0 /opt/api`",
    "`podman create -t api:3.0 /opt/api`",
    "`podman commit api:3.0 /opt/api`"
   ],
   "answer": [
    1
   ],
   "explanation": "`podman build -t NAME:TAG CONTEXT` builds from the folder given as context. `--name` is not a build flag, and `create`/`commit` work with containers, not with a Containerfile."
  },
  {
   "id": "d1-q2",
   "skill": "1.1.1",
   "type": "single",
   "difficulty": "medium",
   "question": "A task says: save the local image `web:1.4` to `/root/web.tar` so it can be moved to an offline node. Which command is correct?",
   "options": [
    "`docker export web:1.4 > /root/web.tar`",
    "`docker push web:1.4 /root/web.tar`",
    "`docker image ls web:1.4 -o /root/web.tar`",
    "`docker save -o /root/web.tar web:1.4`"
   ],
   "answer": [
    3
   ],
   "explanation": "`docker save` writes an image with its layers and tags to a tar archive, and `docker load` reads it back. `docker export` is tempting but exports a container's flat file system, not an image."
  },
  {
   "id": "d1-q3",
   "skill": "1.2.1",
   "type": "single",
   "difficulty": "medium",
   "question": "A log agent must run exactly one Pod on every node, including nodes added later. Which resource do you create?",
   "options": [
    "A Deployment with replicas equal to the node count",
    "A StatefulSet with podAntiAffinity",
    "A DaemonSet",
    "A Job with parallelism equal to the node count"
   ],
   "answer": [
    2
   ],
   "explanation": "A DaemonSet schedules one Pod per matching node and adds Pods to new nodes automatically. A Deployment with a fixed replica count does not follow the node count and may put two Pods on one node."
  },
  {
   "id": "d1-q4",
   "skill": "1.2.1",
   "type": "single",
   "difficulty": "easy",
   "question": "Which command writes a Deployment manifest for `nginx:1.27` with 3 replicas to a file without creating anything?",
   "options": [
    "`kubectl create deployment web --image=nginx:1.27 --replicas=3 --dry-run=client -o yaml > web.yaml`",
    "`kubectl run web --image=nginx:1.27 --replicas=3 > web.yaml`",
    "`kubectl apply deployment web --image=nginx:1.27 -o yaml > web.yaml`",
    "`kubectl get deployment web --image=nginx:1.27 -o yaml > web.yaml`"
   ],
   "answer": [
    0
   ],
   "explanation": "`create deployment` with `--dry-run=client -o yaml` prints the manifest only. `kubectl run` creates Pods and no longer has a `--replicas` flag; `apply` and `get` do not generate new objects."
  },
  {
   "id": "d1-q5",
   "skill": "1.2.2",
   "type": "single",
   "difficulty": "medium",
   "question": "A Job must succeed 6 times with at most 2 Pods running at the same time. Which spec fields do you set?",
   "options": [
    "`replicas: 6` and `maxSurge: 2`",
    "`completions: 6` and `parallelism: 2`",
    "`backoffLimit: 6` and `parallelism: 2`",
    "`completions: 2` and `parallelism: 6`"
   ],
   "answer": [
    1
   ],
   "explanation": "`completions` is the number of successful Pods needed and `parallelism` caps how many run at once. `backoffLimit` is the retry count for failures, not the success target."
  },
  {
   "id": "d1-q6",
   "skill": "1.2.2",
   "type": "single",
   "difficulty": "medium",
   "question": "A CronJob `export` runs every 10 minutes but sometimes takes 15 minutes, and runs pile up. You want a new run skipped while one is still going. What do you set?",
   "options": [
    "`concurrencyPolicy: Replace`",
    "`startingDeadlineSeconds: 600`",
    "`concurrencyPolicy: Forbid`",
    "`suspend: true`"
   ],
   "answer": [
    2
   ],
   "explanation": "`Forbid` skips a scheduled run if the previous Job is still running. `Replace` would stop the running Job and start a new one, and `suspend` stops every future run."
  },
  {
   "id": "d1-q7",
   "skill": "1.2.2",
   "type": "multi",
   "difficulty": "hard",
   "question": "Which statements about Jobs are true? (Select TWO.)",
   "options": [
    "`activeDeadlineSeconds` only applies to a single Pod, not the whole Job.",
    "Jobs belong to the `apps/v1` API group.",
    "The Pod template's `restartPolicy` must be `Never` or `OnFailure`.",
    "`kubectl create job test --from=cronjob/nightly` starts a one-off run from a CronJob's template.",
    "A Job keeps restarting Pods forever unless you delete it."
   ],
   "answer": [
    2,
    3
   ],
   "explanation": "Jobs need `Never` or `OnFailure`, and `--from=cronjob/` creates a Job from a CronJob template. A Job stops retrying after `backoffLimit`, `activeDeadlineSeconds` limits the whole Job, and Jobs are `batch/v1`, not `apps/v1`."
  },
  {
   "id": "d1-q8",
   "skill": "1.3.1",
   "type": "single",
   "difficulty": "medium",
   "question": "Pod `api` must not start its app container until a schema migration script has finished. What is the right design?",
   "options": [
    "Add the migration as a second app container with `restartPolicy: Never`",
    "Add a startup probe that runs the migration",
    "Put the migration in an init container",
    "Run the migration in a sidecar with `restartPolicy: Always`"
   ],
   "answer": [
    2
   ],
   "explanation": "Init containers run to completion, in order, before app containers start. A native sidecar (`restartPolicy: Always`) keeps running and does not block the app until it finishes its work."
  },
  {
   "id": "d1-q9",
   "skill": "1.3.1",
   "type": "multi",
   "difficulty": "hard",
   "question": "Pod `web` has containers `app` and `proxy`. Which statements are true? (Select TWO.)",
   "options": [
    "`kubectl logs web` without `-c` picks `proxy` if it was declared last.",
    "To share files, both containers mount the same Pod volume, for example an `emptyDir`.",
    "Each container gets its own Pod IP address.",
    "`proxy` can reach `app` on `localhost` at the port `app` listens on.",
    "Both containers automatically share their whole file systems."
   ],
   "answer": [
    1,
    3
   ],
   "explanation": "Containers in a Pod share one network namespace (one IP, reach each other on localhost) and share files only through volumes they both mount. File systems are not shared by default, and `kubectl logs` asks you to choose with `-c` (or uses the default-container annotation)."
  },
  {
   "id": "d1-q10",
   "skill": "1.4.1",
   "type": "single",
   "difficulty": "medium",
   "question": "PVC `data` stays `Pending`. `kubectl describe pvc data` shows it requests 5Gi `ReadWriteMany` with class `fast`; the only PV is 10Gi `ReadWriteOnce`, class `fast`. What is the cause?",
   "options": [
    "The PVC is too small for the PV",
    "The access mode does not match",
    "PVCs must name the PV in `claimName`",
    "The PV must be in the same namespace as the PVC"
   ],
   "answer": [
    1
   ],
   "explanation": "A PV can satisfy a claim only if it offers the requested access mode; RWO cannot serve a RWX request. A larger PV is fine for a smaller claim, and PVs are cluster-scoped, so namespace is not the issue."
  },
  {
   "id": "d1-q11",
   "skill": "1.4.1",
   "type": "single",
   "difficulty": "easy",
   "question": "Two containers in one Pod must share temporary files that may be lost when the Pod is deleted. Which volume type fits best?",
   "options": [
    "`persistentVolumeClaim`",
    "`hostPath`",
    "`configMap`",
    "`emptyDir`"
   ],
   "answer": [
    3
   ],
   "explanation": "`emptyDir` is created empty with the Pod, can be mounted by every container in it, and is deleted with the Pod. A PVC works but adds storage you do not need; `hostPath` ties the Pod to a node and is a security risk."
  }
 ]
};
