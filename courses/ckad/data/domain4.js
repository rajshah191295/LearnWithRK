/* CKAD course data. Everything is our own writing: explanations, practice tasks and questions
   (CONTRIBUTING.md). People, companies and figures are fictional examples. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d4"] = {
 "id": "d4",
 "number": 4,
 "title": "Application Environment, Configuration and Security",
 "weight": 25,
 "summary": "The largest domain covers what an application needs around it: extension through CRDs and Operators, the request path of authentication, RBAC authorization and admission control, resource requests, limits and quotas, configuration through ConfigMaps and Secrets, ServiceAccounts, and container hardening with securityContexts. On the real exam these are hands-on tasks: create the object with kubectl, wire it into a Pod spec, and prove it works with commands such as `kubectl auth can-i` and `kubectl exec`.",
 "objectives": [
  "Find and use custom resources defined by CRDs, and explain what an Operator does.",
  "Describe authentication, authorization and admission control in the API request path.",
  "Grant least-privilege access with Roles, ClusterRoles and bindings, and test with auth can-i.",
  "Recognise Pod Security Admission levels and namespace labels.",
  "Set requests and limits and work within LimitRanges and ResourceQuotas.",
  "Create ConfigMaps and Secrets and use them as env vars, envFrom and volumes.",
  "Create ServiceAccounts, assign them to Pods, and control token mounting.",
  "Harden containers with runAsUser, runAsNonRoot, readOnlyRootFilesystem and capabilities."
 ],
 "tasks": [
  {
   "id": "4.1",
   "title": "Discover and use resources that extend Kubernetes (CRD, Operators)",
   "lessons": [
    {
     "id": "4.1.1",
     "skill": "Discover custom resources and use CRDs and Operators to manage applications.",
     "title": "Custom Resources, CRDs and Operators",
     "minutes": 12,
     "content": [
      {
       "type": "p",
       "text": "Kubernetes can be extended with new kinds. A **CustomResourceDefinition (CRD)** adds a new resource type to the API, such as `Backup` or `Certificate`. An **Operator** is a controller that watches those custom resources and does the work, for example creating a database cluster when you create a `PostgresCluster` object."
      },
      {
       "type": "table",
       "headers": [
        "Command",
        "What it shows"
       ],
       "rows": [
        [
         "`kubectl get crd`",
         "All CRDs installed in the cluster"
        ],
        [
         "`kubectl api-resources --api-group=stable.paperkite.io`",
         "The kinds a group adds, their short names and scope"
        ],
        [
         "`kubectl explain backup.spec`",
         "Fields of a custom resource (from the CRD schema)"
        ],
        [
         "`kubectl get backups -A`",
         "Instances of a custom resource"
        ],
        [
         "`kubectl describe crd backups.stable.paperkite.io`",
         "Versions, scope and schema"
        ]
       ]
      },
      {
       "type": "ul",
       "items": [
        "A CRD name is `<plural>.<group>`, for example `backups.stable.paperkite.io`.",
        "Custom resources are used like built-in ones: `kubectl apply`, `get`, `describe`, `delete`.",
        "Without a controller (Operator), creating a custom resource only stores data; nothing happens."
       ]
      },
      {
       "type": "scenario",
       "situation": "A CRD `backups.stable.paperkite.io` is installed. Create a Backup named `nightly` in namespace `shop` that sets `spec.schedule` to `0 1 * * *` and `spec.target` to `orders-db`.",
       "question": "How do you find the fields and create it?",
       "answer": "Find the version with `kubectl get crd backups.stable.paperkite.io -o jsonpath='{.spec.versions[*].name}'` and the fields with `kubectl explain backup.spec`. Write `apiVersion: stable.paperkite.io/v1`, `kind: Backup`, `metadata: {name: nightly, namespace: shop}`, `spec: {schedule: \"0 1 * * *\", target: orders-db}` and apply it. Check with `kubectl -n shop get backups`."
      },
      {
       "type": "callout",
       "kind": "exam-tip",
       "title": "explain works on CRDs",
       "text": "If the CRD has a structural schema, `kubectl explain` documents its fields just like built-in kinds. Use it instead of guessing field names."
      }
     ],
     "keyTerms": [
      {
       "term": "CustomResourceDefinition (CRD)",
       "def": "An object that adds a new resource kind to the Kubernetes API."
      },
      {
       "term": "Custom resource",
       "def": "An instance of a kind defined by a CRD."
      },
      {
       "term": "Operator",
       "def": "A controller that manages an application using custom resources and domain knowledge."
      },
      {
       "term": "API group",
       "def": "The group part of apiVersion, such as stable.paperkite.io in stable.paperkite.io/v1."
      }
     ],
     "examTips": [
      "The apiVersion of a custom resource is `<group>/<version>` from the CRD.",
      "Use `kubectl api-resources` to see whether a custom kind is namespaced.",
      "A custom resource does nothing without its controller."
     ],
     "sources": [
      {
       "title": "Kubernetes: Custom Resources",
       "url": "https://kubernetes.io/docs/concepts/extend-kubernetes/api-extension/custom-resources/"
      },
      {
       "title": "Kubernetes: Operator pattern",
       "url": "https://kubernetes.io/docs/concepts/extend-kubernetes/operator/"
      }
     ]
    }
   ]
  },
  {
   "id": "4.2",
   "title": "Understand authentication, authorization and admission control",
   "lessons": [
    {
     "id": "4.2.1",
     "skill": "Explain authentication, RBAC authorization and admission control, and grant least-privilege access.",
     "title": "Authentication, Authorization (RBAC) and Admission Control",
     "minutes": 16,
     "content": [
      {
       "type": "p",
       "text": "Every API request passes three gates: **authentication** (who are you: certificate, token, OIDC), **authorization** (are you allowed: usually RBAC) and **admission control** (should this object be accepted or changed: quotas, defaults, Pod Security)."
      },
      {
       "type": "table",
       "headers": [
        "RBAC object",
        "Scope",
        "Purpose"
       ],
       "rows": [
        [
         "Role",
         "Namespace",
         "Allowed verbs on resources in one namespace"
        ],
        [
         "ClusterRole",
         "Cluster",
         "Allowed verbs cluster-wide, or a reusable set of rules"
        ],
        [
         "RoleBinding",
         "Namespace",
         "Gives a Role (or ClusterRole) to users, groups or ServiceAccounts in one namespace"
        ],
        [
         "ClusterRoleBinding",
         "Cluster",
         "Gives a ClusterRole in every namespace"
        ]
       ]
      },
      {
       "type": "h",
       "text": "Create and test"
      },
      {
       "type": "ul",
       "items": [
        "`kubectl create role pod-reader --verb=get,list,watch --resource=pods -n shop`",
        "`kubectl create rolebinding ana-pod-reader --role=pod-reader --user=ana -n shop`",
        "Bind to a ServiceAccount: `--serviceaccount=shop:builder` (namespace:name).",
        "Test: `kubectl auth can-i list pods -n shop --as=ana` (yes/no) and `kubectl auth can-i --list --as=system:serviceaccount:shop:builder -n shop`."
       ]
      },
      {
       "type": "h",
       "text": "Admission control"
      },
      {
       "type": "p",
       "text": "Admission controllers run after authorization. Examples: **LimitRanger** (applies default requests/limits), **ResourceQuota** (rejects objects over quota), **PodSecurity** (enforces the Pod Security Standards). Pod Security Admission is set per namespace with labels such as `pod-security.kubernetes.io/enforce=restricted`; Pods that break the level are rejected."
      },
      {
       "type": "scenario",
       "situation": "In namespace `checkout`, the user `dev-lee` must be able to view and update Deployments but nothing else.",
       "question": "Which commands do you run, and how do you test?",
       "answer": "`kubectl -n checkout create role deploy-editor --verb=get,list,watch,update,patch --resource=deployments` and `kubectl -n checkout create rolebinding dev-lee-deploy --role=deploy-editor --user=dev-lee`. Test with `kubectl auth can-i update deployments -n checkout --as=dev-lee` (yes) and `kubectl auth can-i delete pods -n checkout --as=dev-lee` (no)."
      },
      {
       "type": "callout",
       "kind": "warning",
       "title": "Forbidden vs rejected",
       "text": "An error saying a user cannot list resource pods is RBAC (authorization). An error saying a Pod violates PodSecurity restricted, or exceeded quota, is admission control. The fix is different."
      }
     ],
     "keyTerms": [
      {
       "term": "Authentication",
       "def": "Proving the identity of a user or ServiceAccount to the API server."
      },
      {
       "term": "RBAC",
       "def": "Role-based access control: permissions from Roles granted through bindings."
      },
      {
       "term": "RoleBinding",
       "def": "Grants a Role or ClusterRole to subjects inside one namespace."
      },
      {
       "term": "Admission controller",
       "def": "Code that checks or changes API requests after authorization, before saving."
      },
      {
       "term": "Pod Security Admission",
       "def": "Built-in admission controller that enforces privileged, baseline or restricted levels per namespace."
      }
     ],
     "examTips": [
      "`kubectl auth can-i VERB RESOURCE --as=USER -n NS` is the fastest RBAC test.",
      "A RoleBinding can reference a ClusterRole to grant it in one namespace only.",
      "ServiceAccount subjects are written `system:serviceaccount:NS:NAME` in `--as`."
     ],
     "sources": [
      {
       "title": "Kubernetes: Using RBAC Authorization",
       "url": "https://kubernetes.io/docs/reference/access-authn-authz/rbac/"
      },
      {
       "title": "Kubernetes: Admission Control",
       "url": "https://kubernetes.io/docs/reference/access-authn-authz/admission-controllers/"
      },
      {
       "title": "Kubernetes: Pod Security Admission",
       "url": "https://kubernetes.io/docs/concepts/security/pod-security-admission/"
      }
     ]
    }
   ]
  },
  {
   "id": "4.3",
   "title": "Understand requests, limits and quotas",
   "lessons": [
    {
     "id": "4.3.1",
     "skill": "Set requests and limits and work within LimitRanges and ResourceQuotas.",
     "title": "Requests, Limits, LimitRanges and Quotas",
     "minutes": 15,
     "content": [
      {
       "type": "p",
       "text": "**Requests** are what the scheduler reserves for a container; **limits** are the most it may use. CPU is measured in cores or millicores (`250m` = a quarter core); memory in bytes (`256Mi`, `1Gi`)."
      },
      {
       "type": "table",
       "headers": [
        "Over the limit",
        "What happens"
       ],
       "rows": [
        [
         "CPU",
         "The container is throttled (slowed down), not killed"
        ],
        [
         "Memory",
         "The container is killed with reason `OOMKilled` and restarted"
        ],
        [
         "Requests larger than any node's free capacity",
         "The Pod stays `Pending` (FailedScheduling)"
        ]
       ]
      },
      {
       "type": "h",
       "text": "QoS classes"
      },
      {
       "type": "ul",
       "items": [
        "**Guaranteed**: every container has requests equal to limits for CPU and memory.",
        "**Burstable**: at least one request or limit set, but not Guaranteed.",
        "**BestEffort**: no requests or limits; evicted first under node pressure."
       ]
      },
      {
       "type": "h",
       "text": "Namespace guardrails"
      },
      {
       "type": "ul",
       "items": [
        "**LimitRange** sets default requests/limits and min/max per container in a namespace; it applies when Pods are created.",
        "**ResourceQuota** caps totals in a namespace, such as `requests.cpu: \"4\"`, `limits.memory: 8Gi`, `pods: \"20\"`.",
        "When a quota covers CPU or memory, every new Pod must state those values (or get them from a LimitRange), or it is rejected: must specify limits.cpu.",
        "Create quickly: `kubectl create quota team-a --hard=requests.cpu=2,requests.memory=4Gi,pods=10 -n team-a`."
       ]
      },
      {
       "type": "scenario",
       "situation": "In namespace `media`, set the container `encoder` of Deployment `encode` to request 500m CPU and 512Mi memory, with limits 1 CPU and 1Gi.",
       "question": "Which command does it in one step?",
       "answer": "`kubectl -n media set resources deploy/encode -c encoder --requests=cpu=500m,memory=512Mi --limits=cpu=1,memory=1Gi`. Check with `kubectl -n media get deploy encode -o jsonpath='{.spec.template.spec.containers[0].resources}'` and confirm new Pods roll out."
      },
      {
       "type": "callout",
       "kind": "exam-tip",
       "title": "Read quota errors",
       "text": "`kubectl describe quota -n NS` shows Used versus Hard. A Deployment whose Pods are rejected by quota shows the error in `kubectl describe rs`, not on the Deployment itself."
      }
     ],
     "keyTerms": [
      {
       "term": "Request",
       "def": "The CPU or memory the scheduler reserves for a container."
      },
      {
       "term": "Limit",
       "def": "The maximum CPU or memory a container may use."
      },
      {
       "term": "LimitRange",
       "def": "Namespace policy for default, minimum and maximum container resources."
      },
      {
       "term": "ResourceQuota",
       "def": "Namespace cap on total resources or object counts."
      },
      {
       "term": "QoS class",
       "def": "Guaranteed, Burstable or BestEffort, based on requests and limits."
      }
     ],
     "examTips": [
      "CPU over limit = throttled; memory over limit = OOMKilled.",
      "Quota on cpu/memory means Pods must set them.",
      "`kubectl set resources` edits requests and limits without opening an editor."
     ],
     "sources": [
      {
       "title": "Kubernetes: Resource Management for Pods and Containers",
       "url": "https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/"
      },
      {
       "title": "Kubernetes: Resource Quotas",
       "url": "https://kubernetes.io/docs/concepts/policy/resource-quotas/"
      },
      {
       "title": "Kubernetes: Limit Ranges",
       "url": "https://kubernetes.io/docs/concepts/policy/limit-range/"
      }
     ]
    }
   ]
  },
  {
   "id": "4.4",
   "title": "Understand ConfigMaps and create and consume Secrets",
   "lessons": [
    {
     "id": "4.4.1",
     "skill": "Create ConfigMaps and consume them as environment variables and files.",
     "title": "ConfigMaps",
     "minutes": 13,
     "content": [
      {
       "type": "p",
       "text": "A **ConfigMap** holds non-secret configuration as key/value pairs, so the same image can run in every environment."
      },
      {
       "type": "table",
       "headers": [
        "Create from",
        "Command"
       ],
       "rows": [
        [
         "Literals",
         "`kubectl create configmap web-cfg --from-literal=MODE=prod --from-literal=WORKERS=4`"
        ],
        [
         "A file (key = file name)",
         "`kubectl create configmap nginx-conf --from-file=nginx.conf`"
        ],
        [
         "A file with a chosen key",
         "`kubectl create configmap app --from-file=config.yaml=./prod.yaml`"
        ],
        [
         "An env file",
         "`kubectl create configmap env --from-env-file=app.env`"
        ]
       ]
      },
      {
       "type": "h",
       "text": "Three ways to use it"
      },
      {
       "type": "ul",
       "items": [
        "One variable: `env: [{name: MODE, valueFrom: {configMapKeyRef: {name: web-cfg, key: MODE}}}]`.",
        "All keys as variables: `envFrom: [{configMapRef: {name: web-cfg}}]`.",
        "As files: a volume `configMap: {name: nginx-conf}` mounted at `/etc/nginx/conf.d`; each key becomes a file."
       ]
      },
      {
       "type": "scenario",
       "situation": "In namespace `shop`, create ConfigMap `api-cfg` with `LOG_LEVEL=info` and `REGION=ap-northeast-1`, and give all keys to Deployment `api` as environment variables.",
       "question": "What do you run?",
       "answer": "`kubectl -n shop create configmap api-cfg --from-literal=LOG_LEVEL=info --from-literal=REGION=ap-northeast-1`, then `kubectl -n shop set env deploy/api --from=configmap/api-cfg` (or add `envFrom` with `configMapRef` in the template). Verify with `kubectl -n shop exec deploy/api -- env | grep -E 'LOG_LEVEL|REGION'`."
      },
      {
       "type": "callout",
       "kind": "warning",
       "title": "Updates",
       "text": "Files from a mounted ConfigMap update after a short delay (not with subPath). Environment variables never update in a running container: restart the Pods with `kubectl rollout restart`."
      }
     ],
     "keyTerms": [
      {
       "term": "ConfigMap",
       "def": "An object that stores non-confidential configuration data as key/value pairs."
      },
      {
       "term": "envFrom",
       "def": "Container field that turns every key of a ConfigMap or Secret into environment variables."
      },
      {
       "term": "configMapKeyRef",
       "def": "Reference to one key of a ConfigMap for one environment variable."
      },
      {
       "term": "immutable",
       "def": "ConfigMap or Secret field that blocks changes, protecting apps and reducing API load."
      }
     ],
     "examTips": [
      "`--from-file` uses the file name as the key unless you write `key=path`.",
      "Env vars from a ConfigMap need a Pod restart to change.",
      "A missing referenced ConfigMap gives CreateContainerConfigError unless `optional: true`."
     ],
     "sources": [
      {
       "title": "Kubernetes: ConfigMaps",
       "url": "https://kubernetes.io/docs/concepts/configuration/configmap/"
      },
      {
       "title": "Kubernetes: Configure a Pod to Use a ConfigMap",
       "url": "https://kubernetes.io/docs/tasks/configure-pod-container/configure-pod-configmap/"
      }
     ]
    },
    {
     "id": "4.4.2",
     "skill": "Create Secrets of the right type and consume them safely in Pods.",
     "title": "Secrets",
     "minutes": 13,
     "content": [
      {
       "type": "p",
       "text": "A **Secret** stores sensitive data such as passwords, tokens and keys. Values are **base64-encoded, not encrypted**: anyone who can read the Secret can decode it. Protect Secrets with RBAC and, at cluster level, encryption at rest."
      },
      {
       "type": "table",
       "headers": [
        "Type",
        "Create with"
       ],
       "rows": [
        [
         "`Opaque` (generic)",
         "`kubectl create secret generic db-creds --from-literal=user=app --from-literal=password='S3cr3t!'`"
        ],
        [
         "`kubernetes.io/tls`",
         "`kubectl create secret tls web-tls --cert=tls.crt --key=tls.key`"
        ],
        [
         "`kubernetes.io/dockerconfigjson`",
         "`kubectl create secret docker-registry regcred --docker-server=registry.paperkite.test --docker-username=ci --docker-password=...`"
        ]
       ]
      },
      {
       "type": "ul",
       "items": [
        "Env var: `valueFrom: {secretKeyRef: {name: db-creds, key: password}}`; all keys: `envFrom: [{secretRef: {name: db-creds}}]`.",
        "Files: volume `secret: {secretName: db-creds, defaultMode: 0400}` mounted read-only.",
        "Private images: `imagePullSecrets: [{name: regcred}]` in the Pod spec (or on the ServiceAccount).",
        "Decode to check: `kubectl get secret db-creds -o jsonpath='{.data.password}' | base64 -d`."
       ]
      },
      {
       "type": "scenario",
       "situation": "In namespace `checkout`, create Secret `pay-key` with key `API_KEY=k-7781` and mount it as files at `/etc/pay` in Pod `pay`, read-only.",
       "question": "What do you write?",
       "answer": "`kubectl -n checkout create secret generic pay-key --from-literal=API_KEY=k-7781`. In the Pod: `volumes: [{name: pay-key, secret: {secretName: pay-key}}]` and in the container `volumeMounts: [{name: pay-key, mountPath: /etc/pay, readOnly: true}]`. Recreate the Pod and check `kubectl -n checkout exec pay -- cat /etc/pay/API_KEY`."
      },
      {
       "type": "callout",
       "kind": "exam-tip",
       "title": "data vs stringData",
       "text": "In YAML, `data` needs base64 values; `stringData` takes plain text and the API server encodes it. Writing plain text under `data` is a common error."
      }
     ],
     "keyTerms": [
      {
       "term": "Secret",
       "def": "An object for small amounts of sensitive data, stored base64-encoded."
      },
      {
       "term": "base64",
       "def": "An encoding, not encryption; anyone can decode it."
      },
      {
       "term": "imagePullSecrets",
       "def": "Pod or ServiceAccount field naming docker-registry Secrets for pulling private images."
      },
      {
       "term": "stringData",
       "def": "Secret field that accepts plain-text values, encoded by the API server."
      }
     ],
     "examTips": [
      "The secret volume field is `secretName`, but a ConfigMap volume uses `name`.",
      "`echo -n value | base64` (no trailing newline) when writing `data` by hand.",
      "ImagePullBackOff from a private registry often means a missing imagePullSecret."
     ],
     "sources": [
      {
       "title": "Kubernetes: Secrets",
       "url": "https://kubernetes.io/docs/concepts/configuration/secret/"
      },
      {
       "title": "Kubernetes: Distribute Credentials Securely Using Secrets",
       "url": "https://kubernetes.io/docs/tasks/inject-data-application/distribute-credentials-secure/"
      },
      {
       "title": "Kubernetes: Pull an Image from a Private Registry",
       "url": "https://kubernetes.io/docs/tasks/configure-pod-container/pull-image-private-registry/"
      }
     ]
    }
   ]
  },
  {
   "id": "4.5",
   "title": "Understand ServiceAccounts",
   "lessons": [
    {
     "id": "4.5.1",
     "skill": "Create ServiceAccounts, attach them to Pods, control token mounting and grant them RBAC.",
     "title": "ServiceAccounts",
     "minutes": 13,
     "content": [
      {
       "type": "p",
       "text": "Users are people; **ServiceAccounts** are identities for Pods. Every namespace has a `default` ServiceAccount, and a Pod uses it unless you set `serviceAccountName`."
      },
      {
       "type": "ul",
       "items": [
        "Create: `kubectl create serviceaccount builder -n shop`.",
        "Use: `spec.serviceAccountName: builder` in the Pod template (`kubectl set serviceaccount deploy/api builder` for a Deployment).",
        "The kubelet mounts a short-lived, auto-rotated **projected token** at `/var/run/secrets/kubernetes.io/serviceaccount/token`.",
        "Turn mounting off with `automountServiceAccountToken: false` on the ServiceAccount or the Pod (the Pod setting wins).",
        "Get a token for testing: `kubectl create token builder -n shop --duration=1h`.",
        "Grant rights with a RoleBinding: `kubectl create rolebinding builder-view --clusterrole=view --serviceaccount=shop:builder -n shop`."
       ]
      },
      {
       "type": "table",
       "headers": [
        "Check",
        "Command"
       ],
       "rows": [
        [
         "Which SA does a Pod use?",
         "`kubectl get pod api -o jsonpath='{.spec.serviceAccountName}'`"
        ],
        [
         "What can it do?",
         "`kubectl auth can-i --list -n shop --as=system:serviceaccount:shop:builder`"
        ],
        [
         "Can it list Secrets?",
         "`kubectl auth can-i list secrets -n shop --as=system:serviceaccount:shop:builder`"
        ]
       ]
      },
      {
       "type": "scenario",
       "situation": "In namespace `media`, Deployment `indexer` must read ConfigMaps through the API using its own identity `indexer-sa`, and no other Pod should get API rights.",
       "question": "What do you create?",
       "answer": "`kubectl -n media create sa indexer-sa`; `kubectl -n media create role cm-reader --verb=get,list,watch --resource=configmaps`; `kubectl -n media create rolebinding indexer-cm --role=cm-reader --serviceaccount=media:indexer-sa`; `kubectl -n media set serviceaccount deploy/indexer indexer-sa`. Test with `kubectl auth can-i list configmaps -n media --as=system:serviceaccount:media:indexer-sa`."
      },
      {
       "type": "callout",
       "kind": "warning",
       "title": "serviceAccountName is not changeable on a running Pod",
       "text": "Changing the ServiceAccount of a bare Pod needs the Pod recreated. For Deployments, the template change rolls out new Pods."
      }
     ],
     "keyTerms": [
      {
       "term": "ServiceAccount",
       "def": "A namespaced identity used by processes in Pods to call the API."
      },
      {
       "term": "serviceAccountName",
       "def": "Pod spec field that picks the ServiceAccount."
      },
      {
       "term": "automountServiceAccountToken",
       "def": "Setting that controls whether the API token is mounted in a Pod."
      },
      {
       "term": "Projected token",
       "def": "A short-lived, audience-bound token mounted by the kubelet and rotated automatically."
      }
     ],
     "examTips": [
      "Pods without serviceAccountName use `default`.",
      "Bind RBAC to `--serviceaccount=NS:NAME`, test with `--as=system:serviceaccount:NS:NAME`.",
      "`kubectl create token` makes a short-lived token; long-lived token Secrets are no longer created automatically."
     ],
     "sources": [
      {
       "title": "Kubernetes: Service Accounts",
       "url": "https://kubernetes.io/docs/concepts/security/service-accounts/"
      },
      {
       "title": "Kubernetes: Configure Service Accounts for Pods",
       "url": "https://kubernetes.io/docs/tasks/configure-pod-container/configure-service-account/"
      }
     ]
    }
   ]
  },
  {
   "id": "4.6",
   "title": "Understand application security (SecurityContexts, capabilities)",
   "lessons": [
    {
     "id": "4.6.1",
     "skill": "Harden Pods and containers with securityContext settings and Linux capabilities.",
     "title": "SecurityContexts and Capabilities",
     "minutes": 15,
     "content": [
      {
       "type": "p",
       "text": "A **securityContext** controls the user, group, privileges and file-system access of a Pod or container. Set it at **Pod level** (`spec.securityContext`) for all containers, and at **container level** to override; the container value wins."
      },
      {
       "type": "table",
       "headers": [
        "Field",
        "Level",
        "Effect"
       ],
       "rows": [
        [
         "`runAsUser: 1000`",
         "Pod or container",
         "Run processes with this user ID"
        ],
        [
         "`runAsGroup: 3000`",
         "Pod or container",
         "Primary group ID"
        ],
        [
         "`fsGroup: 2000`",
         "Pod only",
         "Group that owns mounted volumes"
        ],
        [
         "`runAsNonRoot: true`",
         "Pod or container",
         "Refuse to start if the image would run as UID 0"
        ],
        [
         "`readOnlyRootFilesystem: true`",
         "Container only",
         "Container root file system is read-only"
        ],
        [
         "`allowPrivilegeEscalation: false`",
         "Container only",
         "Blocks setuid and similar escalation"
        ],
        [
         "`privileged: true`",
         "Container only",
         "Nearly full host access: avoid"
        ],
        [
         "`capabilities: {add: [NET_BIND_SERVICE], drop: [ALL]}`",
         "Container only",
         "Fine-grained root powers"
        ]
       ]
      },
      {
       "type": "callout",
       "kind": "exam-tip",
       "title": "Where each field lives",
       "text": "`capabilities`, `readOnlyRootFilesystem`, `privileged` and `allowPrivilegeEscalation` exist only at container level. `fsGroup` exists only at Pod level. Putting them at the wrong level is rejected by strict field validation."
      },
      {
       "type": "scenario",
       "situation": "In namespace `shop`, Pod `web` must run as user 101, group 101, with a read-only root file system, no privilege escalation and all capabilities dropped except `NET_BIND_SERVICE`. It writes to `/tmp`.",
       "question": "What securityContext do you set?",
       "answer": "Pod level: `securityContext: {runAsUser: 101, runAsGroup: 101, runAsNonRoot: true}`. Container level: `securityContext: {readOnlyRootFilesystem: true, allowPrivilegeEscalation: false, capabilities: {drop: [ALL], add: [NET_BIND_SERVICE]}}`. Add an `emptyDir` mounted at `/tmp` so the app can still write. Recreate the Pod and check `kubectl -n shop exec web -- id` and `kubectl -n shop exec web -- touch /test` (should fail)."
      },
      {
       "type": "callout",
       "kind": "warning",
       "title": "runAsNonRoot needs a numeric user",
       "text": "If the image's user is a name (not a number) and no `runAsUser` is set, the kubelet cannot verify it is non-root and the container fails with CreateContainerConfigError."
      }
     ],
     "keyTerms": [
      {
       "term": "securityContext",
       "def": "Pod or container settings for user, group, privileges and file-system access."
      },
      {
       "term": "runAsNonRoot",
       "def": "Makes the kubelet refuse to start a container that would run as root."
      },
      {
       "term": "Linux capabilities",
       "def": "Split-up root privileges that can be added or dropped per container."
      },
      {
       "term": "readOnlyRootFilesystem",
       "def": "Makes the container's root file system read-only."
      },
      {
       "term": "fsGroup",
       "def": "Pod-level group ID applied to mounted volumes."
      }
     ],
     "examTips": [
      "Container-level settings override Pod-level ones.",
      "Drop ALL capabilities, then add back only what is needed.",
      "With a read-only root file system, give writable paths with emptyDir."
     ],
     "sources": [
      {
       "title": "Kubernetes: Configure a Security Context for a Pod or Container",
       "url": "https://kubernetes.io/docs/tasks/configure-pod-container/security-context/"
      },
      {
       "title": "Kubernetes: Pod Security Standards",
       "url": "https://kubernetes.io/docs/concepts/security/pod-security-standards/"
      }
     ]
    }
   ]
  }
 ],
 "quiz": [
  {
   "id": "d4-q1",
   "skill": "4.1.1",
   "type": "single",
   "difficulty": "easy",
   "question": "You need to see which CustomResourceDefinitions are installed in the cluster. Which command?",
   "options": [
    "`kubectl get crd`",
    "`kubectl get customresources -A`",
    "`kubectl api-versions --crd`",
    "`kubectl get operators`"
   ],
   "answer": [
    0
   ],
   "explanation": "CRDs are themselves resources of kind CustomResourceDefinition, listed with `kubectl get crd`. The other commands use kinds or flags that do not exist by default."
  },
  {
   "id": "d4-q2",
   "skill": "4.1.1",
   "type": "single",
   "difficulty": "medium",
   "question": "A CRD named `caches.data.sakura.test` serves version `v1beta2`. What `apiVersion` does a `Cache` object use?",
   "options": [
    "`v1beta2`",
    "`caches.data.sakura.test/v1beta2`",
    "`data.sakura.test/v1beta2`",
    "`apiextensions.k8s.io/v1`"
   ],
   "answer": [
    2
   ],
   "explanation": "A custom resource uses `<group>/<version>`, here `data.sakura.test/v1beta2`. `apiextensions.k8s.io/v1` is the apiVersion of the CRD object itself, not of its instances."
  },
  {
   "id": "d4-q3",
   "skill": "4.2.1",
   "type": "single",
   "difficulty": "medium",
   "question": "User `mio` must list and get Pods in namespace `shop` only. Which pair of commands grants exactly that?",
   "options": [
    "`kubectl create clusterrole pod-read --verb=get,list --resource=pods` and `kubectl create clusterrolebinding mio --clusterrole=pod-read --user=mio`",
    "`kubectl create role pod-read --verb=get,list --resource=pods -n shop` and `kubectl create rolebinding mio --role=pod-read --user=mio -n shop`",
    "`kubectl create role pod-read --verb=* --resource=pods -n shop` and `kubectl create rolebinding mio --role=pod-read --user=mio -n shop`",
    "`kubectl create sa mio -n shop` and `kubectl label ns shop reader=mio`"
   ],
   "answer": [
    1
   ],
   "explanation": "A Role plus RoleBinding in `shop` limits the rights to that namespace and those verbs. A ClusterRoleBinding would grant the rights in every namespace, and `--verb=*` gives more than needed."
  },
  {
   "id": "d4-q4",
   "skill": "4.2.1",
   "type": "single",
   "difficulty": "easy",
   "question": "How do you check whether ServiceAccount `ci` in namespace `build` may create Deployments there?",
   "options": [
    "`kubectl auth can-i create deployments -n build --as=system:serviceaccount:build:ci`",
    "`kubectl auth can-i create deployments -n build --as=ci`",
    "`kubectl get rolebinding ci -n build --check`",
    "`kubectl describe sa ci -n build --permissions`"
   ],
   "answer": [
    0
   ],
   "explanation": "ServiceAccounts are impersonated as `system:serviceaccount:NAMESPACE:NAME`. `--as=ci` would test a user named ci, which is a different subject."
  },
  {
   "id": "d4-q5",
   "skill": "4.2.1",
   "type": "multi",
   "difficulty": "hard",
   "question": "Namespace `apps` has the label `pod-security.kubernetes.io/enforce=restricted`. Which are true? (Select TWO.)",
   "options": [
    "Only Deployments are checked, not bare Pods.",
    "A Pod with `privileged: true` is rejected at admission.",
    "The label is enforced by RBAC.",
    "A Pod that does not set `allowPrivilegeEscalation: false` and drop ALL capabilities is rejected.",
    "Existing running Pods are deleted immediately when the label is added."
   ],
   "answer": [
    1,
    3
   ],
   "explanation": "The restricted level requires no privileged containers, no privilege escalation and dropped capabilities, and Pod Security Admission rejects Pods that break it. It is an admission controller, not RBAC; existing Pods only produce warnings, and Pods are checked however they are created."
  },
  {
   "id": "d4-q6",
   "skill": "4.3.1",
   "type": "single",
   "difficulty": "medium",
   "question": "A container with a 256Mi memory limit keeps restarting. `kubectl describe pod` shows Last State: Terminated, Reason: OOMKilled, Exit Code: 137. What is the most direct fix?",
   "options": [
    "Raise the CPU limit",
    "Add a readiness probe",
    "Raise the memory limit (or reduce the app's memory use)",
    "Set `restartPolicy: Never`"
   ],
   "answer": [
    2
   ],
   "explanation": "OOMKilled means the container went over its memory limit. CPU over the limit is only throttled, so a CPU change does not stop OOM kills."
  },
  {
   "id": "d4-q7",
   "skill": "4.3.1",
   "type": "multi",
   "difficulty": "medium",
   "question": "Namespace `team-b` has a ResourceQuota with `limits.memory: 4Gi`. A new Pod without resources is rejected: must specify limits.memory. Which fixes work? (Select TWO.)",
   "options": [
    "Delete the namespace's default ServiceAccount",
    "Set `requests.cpu` only",
    "Add `resources.limits.memory` to the Pod's containers",
    "Create a LimitRange in `team-b` with a default memory limit",
    "Add a PriorityClass to the Pod"
   ],
   "answer": [
    2,
    3
   ],
   "explanation": "When a quota tracks limits.memory, each new container needs a memory limit, set directly or defaulted by a LimitRange. A CPU request alone, priority or ServiceAccounts do not satisfy the quota."
  },
  {
   "id": "d4-q8",
   "skill": "4.3.1",
   "type": "single",
   "difficulty": "easy",
   "question": "Which Pod gets the Guaranteed QoS class?",
   "options": [
    "Each container has CPU and memory requests equal to its limits",
    "Only memory limits are set",
    "No requests or limits are set",
    "Requests are set higher than limits"
   ],
   "answer": [
    0
   ],
   "explanation": "Guaranteed needs requests equal to limits for both CPU and memory in every container. No values is BestEffort, partial values is Burstable, and requests above limits are invalid."
  },
  {
   "id": "d4-q9",
   "skill": "4.4.1",
   "type": "single",
   "difficulty": "medium",
   "question": "Deployment `web` reads `MODE` from ConfigMap `web-cfg` through `env.valueFrom`. You changed `MODE` in the ConfigMap, but the Pods still see the old value. What do you do?",
   "options": [
    "Nothing; it updates within a minute",
    "Run `kubectl rollout restart deploy/web`",
    "Delete and recreate the ConfigMap",
    "Add `immutable: true` to the ConfigMap"
   ],
   "answer": [
    1
   ],
   "explanation": "Environment variables are read when a container starts, so Pods must be restarted. Mounted ConfigMap files update after a delay, but env vars never do, and recreating the ConfigMap does not change running containers."
  },
  {
   "id": "d4-q10",
   "skill": "4.4.1",
   "type": "single",
   "difficulty": "easy",
   "question": "Which command creates ConfigMap `nginx-conf` whose key is `default.conf` with the content of `./site.conf`?",
   "options": [
    "`kubectl create configmap nginx-conf --from-file=./site.conf`",
    "`kubectl create configmap nginx-conf --from-literal=default.conf=./site.conf`",
    "`kubectl create configmap nginx-conf --from-env-file=./site.conf`",
    "`kubectl create configmap nginx-conf --from-file=default.conf=./site.conf`"
   ],
   "answer": [
    3
   ],
   "explanation": "`--from-file=KEY=PATH` sets the key name. Without `KEY=` the key would be `site.conf`, and `--from-literal` would store the path text, not the file content."
  },
  {
   "id": "d4-q11",
   "skill": "4.4.2",
   "type": "multi",
   "difficulty": "medium",
   "question": "Which statements about Secrets are true? (Select TWO.)",
   "options": [
    "A Secret can be used by Pods in any namespace.",
    "`kubectl create secret tls` needs `--cert` and `--key` files.",
    "Secrets are always encrypted at rest without any cluster setting.",
    "A secret volume is written `secret: {name: x}`.",
    "Values under `data` are base64-encoded, which is not encryption."
   ],
   "answer": [
    1,
    4
   ],
   "explanation": "base64 is only an encoding, and TLS Secrets are made from a certificate and key. Secrets are namespaced, encryption at rest needs cluster configuration, and the volume field is `secretName`."
  },
  {
   "id": "d4-q12",
   "skill": "4.5.1",
   "type": "single",
   "difficulty": "medium",
   "question": "Pods of Deployment `api` must not get an API token mounted, but other Pods using the same ServiceAccount should. Where do you set `automountServiceAccountToken: false`?",
   "options": [
    "On the ServiceAccount",
    "On the namespace",
    "In the Deployment's Pod template spec",
    "In a ConfigMap named `automount`"
   ],
   "answer": [
    2
   ],
   "explanation": "The Pod-level field affects only those Pods and takes precedence over the ServiceAccount setting. Setting it on the ServiceAccount would affect every Pod that uses it."
  },
  {
   "id": "d4-q13",
   "skill": "4.6.1",
   "type": "single",
   "difficulty": "hard",
   "question": "A Pod sets `securityContext.runAsUser: 1000` at Pod level, and container `app` sets `securityContext.runAsUser: 2000`. Container `sidecar` sets nothing. Which user IDs run?",
   "options": [
    "Both run as 1000",
    "`app` runs as 2000 and `sidecar` as 1000",
    "Both run as 2000",
    "`app` runs as 1000 and `sidecar` as root"
   ],
   "answer": [
    1
   ],
   "explanation": "Container-level settings override the Pod level for that container only; other containers inherit the Pod value. So app uses 2000 and sidecar 1000."
  },
  {
   "id": "d4-q14",
   "skill": "4.6.1",
   "type": "single",
   "difficulty": "medium",
   "question": "A container must bind to port 80 as a non-root user while holding no other root powers. Which container securityContext fits?",
   "options": [
    "`privileged: true`",
    "`capabilities: {drop: [ALL], add: [NET_BIND_SERVICE]}`",
    "`runAsUser: 0`",
    "`allowPrivilegeEscalation: true`"
   ],
   "answer": [
    1
   ],
   "explanation": "NET_BIND_SERVICE allows binding ports below 1024, and dropping ALL removes the rest. Privileged mode or running as UID 0 give far more power than needed."
  }
 ]
};
