/* CKAD course data. Everything is our own writing: explanations, practice tasks and questions
   (CONTRIBUTING.md). People, companies and figures are fictional examples. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.exams.push({
 "id": "exam1",
 "title": "Practice Exam 1",
 "durationMinutes": 120,
 "description": "40 scenario questions in 120 minutes, with the domain mix following the official weights (20/20/15/25/20). The real exam is 15–20 hands-on tasks in a live cluster; each question here mirrors such a task: a kubectl command, a manifest change or a diagnosis. Set at the fictional company PaperKite.",
 "questions": [
  {
   "id": "e1-q1",
   "domain": 3,
   "skill": "3.2.1",
   "type": "multi",
   "difficulty": "hard",
   "question": "A container has `livenessProbe: {httpGet: {path: /healthz, port: 8080}, periodSeconds: 5, failureThreshold: 3}`. The app listens on 8081. What happens? (Select TWO.)",
   "options": [
    "After about 15 seconds of failures the container is restarted.",
    "The Pod is only removed from endpoints; it is never restarted.",
    "The probe automatically tries the container's other ports.",
    "The Pod stays Pending.",
    "The probe fails because nothing answers on 8080."
   ],
   "answer": [
    0,
    4
   ],
   "explanation": "The probe hits a port with no listener, so it fails; three failures 5 seconds apart lead to a restart, causing CrashLoopBackOff over time. Probes never guess ports, and endpoint removal is readiness behaviour."
  },
  {
   "id": "e1-q2",
   "domain": 1,
   "skill": "1.4.1",
   "type": "single",
   "difficulty": "medium",
   "question": "In namespace `shop`, a PVC `media-store` requests `storageClassName: fast`, but the cluster only has StorageClasses `standard` and `premium`. What happens?",
   "options": [
    "It stays `Pending` because no class named `fast` can provision it",
    "It binds to `standard` automatically",
    "The API server rejects the PVC",
    "It binds to any PV with enough space"
   ],
   "answer": [
    0
   ],
   "explanation": "A PVC naming a class that does not exist stays Pending; nothing provisions or matches it. Only a PVC with no class set gets the default class."
  },
  {
   "id": "e1-q3",
   "domain": 4,
   "skill": "4.2.1",
   "type": "single",
   "difficulty": "medium",
   "question": "User `ken` gets: deployments.apps is forbidden: User \"ken\" cannot list resource \"deployments\" in API group \"apps\" in the namespace \"shop\". Which step fixes it with least privilege?",
   "options": [
    "Bind ClusterRole `cluster-admin` to `ken`",
    "Add `ken` to the Pod Security Admission labels",
    "Create a ResourceQuota for `ken`",
    "Create a Role in `shop` allowing get/list on deployments and a RoleBinding to `ken`"
   ],
   "answer": [
    3
   ],
   "explanation": "The error is an RBAC denial in one namespace, so a namespaced Role and RoleBinding fix it narrowly. cluster-admin is far too broad, and quotas and Pod Security are admission controls, not authorization."
  },
  {
   "id": "e1-q4",
   "domain": 3,
   "skill": "3.1.1",
   "type": "single",
   "difficulty": "medium",
   "question": "A manifest in `/opt/old/pdb.yaml` uses `apiVersion: policy/v1beta1`, which the cluster no longer serves. What do you change it to?",
   "options": [
    "`apps/v1`",
    "`batch/v1`",
    "`policy/v1`",
    "`autoscaling/v2`"
   ],
   "answer": [
    2
   ],
   "explanation": "PodDisruptionBudget is stable in `policy/v1`. The other groups hold Deployments, Jobs and HPAs, not PDBs."
  },
  {
   "id": "e1-q5",
   "domain": 4,
   "skill": "4.1.1",
   "type": "single",
   "difficulty": "medium",
   "question": "The cluster has a CRD for kind `Certificate` from an Operator. You need to know which fields `spec` accepts. Which command helps most?",
   "options": [
    "`kubectl describe operator certificate`",
    "`kubectl explain certificate.spec`",
    "`kubectl get certificate --schema`",
    "`kubectl api-versions certificate`"
   ],
   "answer": [
    1
   ],
   "explanation": "`kubectl explain` reads the CRD's OpenAPI schema just as for built-in kinds. The other commands do not print field documentation."
  },
  {
   "id": "e1-q6",
   "domain": 3,
   "skill": "3.4.1",
   "type": "single",
   "difficulty": "medium",
   "question": "Pod `media-api` shows `ImagePullBackOff`. Events say: manifest for paperkite/media-api:2.10 not found. The registry has tags 2.1 and 2.9. What do you do?",
   "options": [
    "Fix the image tag to an existing one, such as `2.9`, as the task requires",
    "Add an imagePullSecret",
    "Raise the memory limit",
    "Set `imagePullPolicy: Never`"
   ],
   "answer": [
    0
   ],
   "explanation": "Manifest not found means the tag does not exist. A pull secret helps with authorization errors, and `Never` would only use a local image that is not there."
  },
  {
   "id": "e1-q7",
   "domain": 1,
   "skill": "1.3.1",
   "type": "single",
   "difficulty": "medium",
   "question": "Pod `thumbs` in namespace `media` shows STATUS `Init:CrashLoopBackOff`. Which command shows why?",
   "options": [
    "`kubectl -n media logs thumbs`",
    "`kubectl -n media top pod thumbs`",
    "`kubectl -n media get pod thumbs -o wide`",
    "`kubectl -n media logs thumbs -c <init-container-name>`"
   ],
   "answer": [
    3
   ],
   "explanation": "An init container is failing, so read its log with `-c` and its name (from `kubectl describe`). Plain `kubectl logs` targets the app container, which has not started yet."
  },
  {
   "id": "e1-q8",
   "domain": 2,
   "skill": "2.1.1",
   "type": "multi",
   "difficulty": "hard",
   "question": "You want to change the image, an env var and resources of Deployment `api` and have all three go out as a single rollout. Which sequence works? (Select TWO.)",
   "options": [
    "`kubectl rollout pause deploy/api`, make the three changes, then `kubectl rollout resume deploy/api`",
    "Make all three changes in one `kubectl edit deploy/api` session",
    "Run three `kubectl set` commands with `--record`",
    "Scale the Deployment to 0 between each change",
    "Run `kubectl rollout undo` after each change"
   ],
   "answer": [
    0,
    1
   ],
   "explanation": "Pausing holds back rollouts until resume, and one edit saves all changes as a single template update. `--record` is deprecated and does not batch changes; scaling to 0 causes downtime."
  },
  {
   "id": "e1-q9",
   "domain": 4,
   "skill": "4.2.1",
   "type": "multi",
   "difficulty": "hard",
   "question": "Which statements are true about the API request path? (Select TWO.)",
   "options": [
    "RBAC runs after the object is saved to etcd.",
    "ResourceQuota is an authorization mode.",
    "Authorization is skipped for ServiceAccounts.",
    "Authentication runs before authorization.",
    "Admission controllers can change (mutate) an object before it is stored."
   ],
   "answer": [
    3,
    4
   ],
   "explanation": "A request is authenticated, then authorized, then passed through admission, where mutating controllers can change it before validation and storage. Quota is enforced by admission, and ServiceAccounts are authorized like any subject."
  },
  {
   "id": "e1-q10",
   "domain": 4,
   "skill": "4.3.1",
   "type": "single",
   "difficulty": "medium",
   "question": "In namespace `shop`, which command sets container `web` of Deployment `web` to request 200m CPU and limit memory to 300Mi?",
   "options": [
    "`kubectl -n shop set resources deploy/web -c web --requests=cpu=200m --limits=memory=300Mi`",
    "`kubectl -n shop scale deploy/web --cpu=200m --memory=300Mi`",
    "`kubectl -n shop set limits deploy/web cpu=200m memory=300Mi`",
    "`kubectl -n shop autoscale deploy/web --cpu=200m`"
   ],
   "answer": [
    0
   ],
   "explanation": "`kubectl set resources` edits requests and limits of the named container. `scale` and `autoscale` change replica counts, and `set limits` does not exist."
  },
  {
   "id": "e1-q11",
   "domain": 5,
   "skill": "5.1.1",
   "type": "single",
   "difficulty": "easy",
   "question": "Which command exposes Deployment `cart` in namespace `checkout` inside the cluster on port 80, forwarding to container port 9000?",
   "options": [
    "`kubectl -n checkout expose deploy cart --port=9000 --target-port=80`",
    "`kubectl -n checkout create ingress cart --port=80`",
    "`kubectl -n checkout port-forward deploy/cart 80:9000`",
    "`kubectl -n checkout expose deploy cart --port=80 --target-port=9000`"
   ],
   "answer": [
    3
   ],
   "explanation": "`expose` creates a ClusterIP Service with `port` 80 and `targetPort` 9000 using the Deployment's selector. `port-forward` only opens a temporary tunnel from your terminal."
  },
  {
   "id": "e1-q12",
   "domain": 2,
   "skill": "2.4.1",
   "type": "single",
   "difficulty": "medium",
   "question": "Base folder `/opt/shop/base` has a Deployment `web`. The overlay `prod` must run 5 replicas and image tag `2.0` of `paperkite/web`. Which overlay kustomization is correct?",
   "options": [
    "`bases: web`, `spec.replicas: 5`, `image: paperkite/web:2.0`",
    "`resources: [../base]`, `patches: replicas=5`, `tag: 2.0`",
    "`resources: [../base]`, `replicas: [{name: web, count: 5}]`, `images: [{name: paperkite/web, newTag: \"2.0\"}]`",
    "`include: ../base`, `scale: 5`, `images: 2.0`"
   ],
   "answer": [
    2
   ],
   "explanation": "`replicas` and `images` are Kustomize transformers that change counts and tags by name without editing the base. The other options use fields that Kustomize does not recognise."
  },
  {
   "id": "e1-q13",
   "domain": 5,
   "skill": "5.2.1",
   "type": "multi",
   "difficulty": "medium",
   "question": "An Ingress must serve `pay.paperkite.test` over HTTPS. The certificate and key are in files. What do you need? (Select TWO.)",
   "options": [
    "`kubectl create secret tls pay-tls --cert=tls.crt --key=tls.key` in the Ingress's namespace",
    "A `tls` section with `hosts: [pay.paperkite.test]` and `secretName: pay-tls`",
    "A generic Secret in `kube-system`",
    "A NodePort on 443 for each backend Service",
    "`pathType: TLS` on the path"
   ],
   "answer": [
    0,
    1
   ],
   "explanation": "The Ingress references a `kubernetes.io/tls` Secret in its own namespace through its `tls` section. Secrets in other namespaces are not used, and `TLS` is not a pathType."
  },
  {
   "id": "e1-q14",
   "domain": 2,
   "skill": "2.1.1",
   "type": "single",
   "difficulty": "medium",
   "question": "Deployment `checkout` in namespace `checkout` must switch to image `paperkite/checkout:4.2` and you want to watch until it finishes. Its container is named `app`. Which commands?",
   "options": [
    "`kubectl -n checkout set image deploy/checkout app=paperkite/checkout:4.2` then `kubectl -n checkout rollout status deploy/checkout`",
    "`kubectl -n checkout set image deploy/checkout checkout=paperkite/checkout:4.2` then `kubectl -n checkout get pods -w`",
    "`kubectl -n checkout rollout restart deploy/checkout --image=paperkite/checkout:4.2`",
    "`kubectl -n checkout edit pod checkout --image=paperkite/checkout:4.2`"
   ],
   "answer": [
    0
   ],
   "explanation": "`set image` needs the container name (`app`), and `rollout status` waits for the rollout to succeed or fail. The option that uses the Deployment name as the container name fails."
  },
  {
   "id": "e1-q15",
   "domain": 2,
   "skill": "2.3.1",
   "type": "single",
   "difficulty": "easy",
   "question": "Which command lists Helm releases in every namespace?",
   "options": [
    "`helm search repo --all`",
    "`helm status --all-namespaces`",
    "`kubectl get releases -A`",
    "`helm list -A`"
   ],
   "answer": [
    3
   ],
   "explanation": "`helm list -A` (`--all-namespaces`) shows releases everywhere. `helm search repo` lists charts in repositories, not installed releases."
  },
  {
   "id": "e1-q16",
   "domain": 1,
   "skill": "1.1.1",
   "type": "single",
   "difficulty": "medium",
   "question": "PaperKite's image `shop/web:2.3` must be moved to an air-gapped node. You have docker on both machines. Which pair of commands moves it?",
   "options": [
    "`docker export shop/web:2.3 > web.tar` then `docker import web.tar`",
    "`docker push shop/web:2.3 web.tar` then `docker pull web.tar`",
    "`docker save -o web.tar shop/web:2.3` then `docker load -i web.tar`",
    "`docker commit shop/web:2.3 web.tar` then `docker run web.tar`"
   ],
   "answer": [
    2
   ],
   "explanation": "`save`/`load` move an image with its layers, tags and metadata. `export`/`import` work on a container's flat file system and lose image metadata such as CMD and ENV."
  },
  {
   "id": "e1-q17",
   "domain": 4,
   "skill": "4.4.1",
   "type": "single",
   "difficulty": "medium",
   "question": "Pod `web` mounts ConfigMap `web-conf` at `/etc/nginx/conf.d` but only file `default.conf` should appear, leaving the folder's other files in place. What do you use?",
   "options": [
    "`envFrom` with `configMapRef`",
    "A volumeMount with `mountPath: /etc/nginx/conf.d/default.conf` and `subPath: default.conf`",
    "`readOnly: true` on the mount",
    "`immutable: true` on the ConfigMap"
   ],
   "answer": [
    1
   ],
   "explanation": "`subPath` mounts one key as one file without hiding the rest of the folder. Note that subPath mounts do not receive later ConfigMap updates."
  },
  {
   "id": "e1-q18",
   "domain": 5,
   "skill": "5.2.1",
   "type": "single",
   "difficulty": "medium",
   "question": "In namespace `shop`, create an Ingress `shop` with class `nginx` that sends `shop.paperkite.test/cart` and everything under it to Service `cart` port 80. Which command?",
   "options": [
    "`kubectl -n shop create ingress shop --class=nginx --rule=\"shop.paperkite.test/cart*=cart:80\"`",
    "`kubectl -n shop create ingress shop --class=nginx --rule=\"shop.paperkite.test/cart=cart:80\"`",
    "`kubectl -n shop expose svc cart --type=Ingress --host=shop.paperkite.test`",
    "`kubectl -n shop create ingress shop --rule=\"cart:80=shop.paperkite.test/cart\"`"
   ],
   "answer": [
    0
   ],
   "explanation": "The trailing `*` makes the path `Prefix`, so subpaths match. Without it the rule is `Exact` and `/cart/items` would not match; there is no Ingress Service type."
  },
  {
   "id": "e1-q19",
   "domain": 5,
   "skill": "5.1.2",
   "type": "single",
   "difficulty": "medium",
   "question": "Service `media-api` exists and its endpoints list Pod IPs, but `wget http://media-api` from a Pod in namespace `shop` fails with bad address. The Service is in namespace `media`. What is wrong?",
   "options": [
    "The Service needs type NodePort",
    "The Pods are not ready",
    "CoreDNS needs a restart",
    "The short name only resolves in the same namespace; use `media-api.media`"
   ],
   "answer": [
    3
   ],
   "explanation": "A bare Service name resolves within the caller's namespace. From `shop`, use `media-api.media` or the full `.svc.cluster.local` name. Endpoints exist, so readiness is fine."
  },
  {
   "id": "e1-q20",
   "domain": 1,
   "skill": "1.1.1",
   "type": "single",
   "difficulty": "medium",
   "question": "A Pod spec sets `command: [\"python\"]` and `args: [\"worker.py\"]`. The image has `ENTRYPOINT [\"gunicorn\"]` and `CMD [\"app:web\"]`. What runs?",
   "options": [
    "`gunicorn app:web`",
    "`gunicorn worker.py`",
    "`python worker.py`",
    "`python app:web`"
   ],
   "answer": [
    2
   ],
   "explanation": "`command` replaces ENTRYPOINT and `args` replaces CMD, so the container runs `python worker.py`. If only `args` were set, it would run `gunicorn worker.py`."
  },
  {
   "id": "e1-q21",
   "domain": 4,
   "skill": "4.6.1",
   "type": "single",
   "difficulty": "medium",
   "question": "Container `api` must not be able to write anywhere except `/tmp`. What do you set?",
   "options": [
    "`runAsNonRoot: true` only",
    "`readOnlyRootFilesystem: true` in the container securityContext and an `emptyDir` mounted at `/tmp`",
    "`fsGroup: 2000` at Pod level",
    "`allowPrivilegeEscalation: false` only"
   ],
   "answer": [
    1
   ],
   "explanation": "A read-only root file system blocks writes, and an emptyDir at `/tmp` gives one writable path. Non-root users can still write to folders they own, so runAsNonRoot alone is not enough."
  },
  {
   "id": "e1-q22",
   "domain": 3,
   "skill": "3.2.1",
   "type": "single",
   "difficulty": "medium",
   "question": "Deployment `search` in namespace `shop` should stop receiving traffic while its index reloads (about 40 seconds), without being restarted. Which probe do you add?",
   "options": [
    "A readiness probe on an endpoint that fails during the reload",
    "A liveness probe on `/reloading`",
    "A startup probe with `failureThreshold: 4`",
    "A `preStop` hook"
   ],
   "answer": [
    0
   ],
   "explanation": "A failing readiness probe removes the Pod from Service endpoints and adds it back when it passes, with no restart. A liveness probe would restart the container during each reload."
  },
  {
   "id": "e1-q23",
   "domain": 1,
   "skill": "1.2.1",
   "type": "single",
   "difficulty": "easy",
   "question": "In namespace `checkout` you need a manifest for a Deployment `cart` with image `paperkite/cart:1.9` and 3 replicas, to edit before creating. Which command?",
   "options": [
    "`kubectl -n checkout run cart --image=paperkite/cart:1.9 --replicas=3 -o yaml`",
    "`kubectl -n checkout get deployment cart --image=paperkite/cart:1.9 -o yaml > cart.yaml`",
    "`kubectl -n checkout apply deployment cart --dry-run=server`",
    "`kubectl -n checkout create deployment cart --image=paperkite/cart:1.9 --replicas=3 --dry-run=client -o yaml > cart.yaml`"
   ],
   "answer": [
    3
   ],
   "explanation": "`create deployment ... --dry-run=client -o yaml` prints a manifest without creating it. `kubectl run` makes Pods and has no `--replicas`; `get` only reads existing objects."
  },
  {
   "id": "e1-q24",
   "domain": 1,
   "skill": "1.2.2",
   "type": "single",
   "difficulty": "medium",
   "question": "CronJob `report` in namespace `shop` must run at 06:00 every Monday. Which schedule is correct?",
   "options": [
    "`6 0 * * 1`",
    "`0 6 1 * *`",
    "`0 6 * * 1`",
    "`* 6 * * MON`"
   ],
   "answer": [
    2
   ],
   "explanation": "Cron fields are minute, hour, day of month, month, day of week: `0 6 * * 1` is 06:00 on Mondays. `0 6 1 * *` runs on the first day of each month, and `* 6 ...` runs every minute of that hour."
  },
  {
   "id": "e1-q25",
   "domain": 2,
   "skill": "2.1.1",
   "type": "single",
   "difficulty": "medium",
   "question": "A database migration cannot run while two versions of `orders` are live. During updates all old Pods must be gone before new ones start. Which strategy?",
   "options": [
    "`RollingUpdate` with `maxSurge: 0`",
    "`Recreate`",
    "`RollingUpdate` with `maxUnavailable: 100%` and `maxSurge: 1`",
    "A canary Deployment"
   ],
   "answer": [
    1
   ],
   "explanation": "Recreate stops every old Pod before creating new ones, so two versions never run together. RollingUpdate settings can still overlap versions while Pods are replaced."
  },
  {
   "id": "e1-q26",
   "domain": 2,
   "skill": "2.3.1",
   "type": "single",
   "difficulty": "medium",
   "question": "You upgrade release `web` in namespace `shop` to raise replicas, but the earlier `--set image.tag=1.27` value is lost. How should you run the upgrade?",
   "options": [
    "`helm upgrade web bitnami/nginx -n shop --set replicaCount=4 --reuse-values`",
    "`helm install web bitnami/nginx -n shop --set replicaCount=4`",
    "`helm rollback web -n shop --set replicaCount=4`",
    "`helm upgrade web -n shop --replicas=4`"
   ],
   "answer": [
    0
   ],
   "explanation": "`--reuse-values` keeps the previous release's values and adds the new `--set`. `helm install` fails because the release exists, and rollback does not take new values."
  },
  {
   "id": "e1-q27",
   "domain": 1,
   "skill": "1.2.1",
   "type": "single",
   "difficulty": "medium",
   "question": "A message queue in namespace `media` needs stable Pod names (`queue-0`, `queue-1`) and its own volume per Pod. Which resource fits?",
   "options": [
    "Deployment with a shared PVC",
    "DaemonSet",
    "ReplicaSet with `hostPath`",
    "StatefulSet with `volumeClaimTemplates`"
   ],
   "answer": [
    3
   ],
   "explanation": "StatefulSets give ordinal names and create one PVC per Pod from volumeClaimTemplates. A Deployment's Pods get random names and would share one PVC."
  },
  {
   "id": "e1-q28",
   "domain": 1,
   "skill": "1.2.2",
   "type": "multi",
   "difficulty": "hard",
   "question": "A Job `import` in namespace `shop` keeps retrying a broken input for an hour. It should give up after 2 retries and never run longer than 10 minutes. Which fields do you set? (Select TWO.)",
   "options": [
    "`backoffLimit: 2`",
    "`completions: 2`",
    "`activeDeadlineSeconds: 600`",
    "`ttlSecondsAfterFinished: 600`",
    "`parallelism: 2`"
   ],
   "answer": [
    0,
    2
   ],
   "explanation": "`backoffLimit` caps retries and `activeDeadlineSeconds` caps total run time. `ttlSecondsAfterFinished` only cleans up after the Job ends, and completions/parallelism control successes and concurrency."
  },
  {
   "id": "e1-q29",
   "domain": 4,
   "skill": "4.3.1",
   "type": "single",
   "difficulty": "medium",
   "question": "Namespace `media` has a LimitRange with `default: {memory: 512Mi}` and `defaultRequest: {memory: 256Mi}`. A Pod is created without resources. What does it get?",
   "options": [
    "No resources; LimitRanges only report",
    "Request 256Mi and limit 512Mi memory",
    "Request 512Mi and limit 256Mi",
    "The Pod is rejected"
   ],
   "answer": [
    1
   ],
   "explanation": "LimitRanger fills in `defaultRequest` as the request and `default` as the limit for containers that do not set them. It applies at admission, so it does change the Pod."
  },
  {
   "id": "e1-q30",
   "domain": 3,
   "skill": "3.3.1",
   "type": "single",
   "difficulty": "easy",
   "question": "You need the IP address of Pod `cart-7d9f` in namespace `checkout` written to `/opt/out/ip.txt`. Which command?",
   "options": [
    "`kubectl -n checkout get pod cart-7d9f -o jsonpath='{.status.podIP}' > /opt/out/ip.txt`",
    "`kubectl -n checkout describe pod cart-7d9f --ip > /opt/out/ip.txt`",
    "`kubectl -n checkout logs cart-7d9f --ip > /opt/out/ip.txt`",
    "`kubectl -n checkout top pod cart-7d9f -o ip > /opt/out/ip.txt`"
   ],
   "answer": [
    0
   ],
   "explanation": "jsonpath extracts exactly `.status.podIP`. `describe`, `logs` and `top` have no IP output flag."
  },
  {
   "id": "e1-q31",
   "domain": 3,
   "skill": "3.3.1",
   "type": "single",
   "difficulty": "medium",
   "question": "Deployment `web` in namespace `shop` has 4 Pods. You need recent log lines from all of them at once, with the Pod name on each line. Which command?",
   "options": [
    "`kubectl -n shop logs deploy/web --all-pods`",
    "`kubectl -n shop describe deploy web --logs`",
    "`kubectl -n shop logs web --previous`",
    "`kubectl -n shop logs -l app=web --prefix --tail=20`"
   ],
   "answer": [
    3
   ],
   "explanation": "A label selector reads from every matching Pod and `--prefix` adds the Pod/container name. `logs deploy/web` reads from only one Pod, and `--all-pods` is not a flag."
  },
  {
   "id": "e1-q32",
   "domain": 4,
   "skill": "4.5.1",
   "type": "single",
   "difficulty": "medium",
   "question": "Deployment `sync` in namespace `media` must run as ServiceAccount `sync-sa`. Which command changes it?",
   "options": [
    "`kubectl -n media create rolebinding sync --serviceaccount=media:sync-sa`",
    "`kubectl -n media label deploy sync serviceaccount=sync-sa`",
    "`kubectl -n media set serviceaccount deploy/sync sync-sa`",
    "`kubectl -n media annotate pod -l app=sync serviceAccountName=sync-sa`"
   ],
   "answer": [
    2
   ],
   "explanation": "`kubectl set serviceaccount` updates `serviceAccountName` in the Pod template, which rolls out new Pods. A RoleBinding grants rights but does not assign the account to Pods."
  },
  {
   "id": "e1-q33",
   "domain": 5,
   "skill": "5.3.1",
   "type": "single",
   "difficulty": "medium",
   "question": "In namespace `checkout`, Pods labelled `app=ledger` must accept traffic only from Pods in namespace `audit`. Which ingress rule fits?",
   "options": [
    "`from: [{podSelector: {matchLabels: {namespace: audit}}}]`",
    "`from: [{namespaceSelector: {matchLabels: {kubernetes.io/metadata.name: audit}}}]`",
    "`to: [{namespaceSelector: {matchLabels: {name: audit}}}]`",
    "`from: [{ipBlock: {cidr: audit/16}}]`"
   ],
   "answer": [
    1
   ],
   "explanation": "A namespaceSelector on the automatic `kubernetes.io/metadata.name` label selects the audit namespace. A podSelector only looks at Pods in the policy's own namespace, and `to` is for egress."
  },
  {
   "id": "e1-q34",
   "domain": 2,
   "skill": "2.2.1",
   "type": "single",
   "difficulty": "medium",
   "question": "Service `store` selects `app=store`. Deployment `store-v1` (8 Pods, labels `app=store, ver=v1`) is live. You want about 20% of traffic on v2. What do you create?",
   "options": [
    "`store-v2` with 2 replicas and labels `app=store, ver=v2`",
    "`store-v2` with 8 replicas and labels `ver=v2` only",
    "`store-v2` with 2 replicas and labels `app=store-v2`",
    "A second Service with weight 20"
   ],
   "answer": [
    0
   ],
   "explanation": "With 8 v1 Pods and 2 v2 Pods sharing `app=store`, the Service spreads traffic over 10 endpoints, about 20% to v2. Pods without `app=store` would get no traffic, and Services have no weight field."
  },
  {
   "id": "e1-q35",
   "domain": 2,
   "skill": "2.2.1",
   "type": "single",
   "difficulty": "medium",
   "question": "After a blue/green switch, green has a bug. Blue is still running. What is the fastest safe rollback?",
   "options": [
    "Delete the green Deployment and wait for the Service to notice",
    "Run `kubectl rollout undo` on the Service",
    "Scale green to 0 and then recreate blue",
    "Change the Service selector back to the blue label"
   ],
   "answer": [
    3
   ],
   "explanation": "Pointing the Service selector back at blue moves all traffic in one step, which is the point of keeping blue running. Services have no rollout history to undo."
  },
  {
   "id": "e1-q36",
   "domain": 5,
   "skill": "5.1.1",
   "type": "single",
   "difficulty": "medium",
   "question": "Deployment `portal` in namespace `media` listens on 8080. It must be reachable on every node at port 30880. Which Service spec fits?",
   "options": [
    "`type: ClusterIP`, `port: 30880`, `targetPort: 8080`",
    "`type: NodePort`, `port: 8080`, `targetPort: 30880`",
    "`type: NodePort`, `port: 80`, `targetPort: 8080`, `nodePort: 30880`",
    "`type: LoadBalancer`, `nodePort: 8080`"
   ],
   "answer": [
    2
   ],
   "explanation": "NodePort opens `nodePort` on every node and forwards to `targetPort` on the Pods. Putting 30880 in targetPort would send traffic to a port the app does not use."
  },
  {
   "id": "e1-q37",
   "domain": 5,
   "skill": "5.3.1",
   "type": "multi",
   "difficulty": "hard",
   "question": "Namespace `shop` has only one policy: `podSelector: {matchLabels: {app: db}}`, `policyTypes: [Ingress]`, allowing from `app=api`. Which are true? (Select TWO.)",
   "options": [
    "Egress from `app=db` Pods is now blocked.",
    "All Pods in `shop` are now default-deny.",
    "`app=api` Pods can reach `app=db` Pods.",
    "`app=web` Pods can no longer reach each other.",
    "`app=web` Pods cannot reach `app=db` Pods."
   ],
   "answer": [
    2,
    4
   ],
   "explanation": "Only `app=db` Pods are selected, so only their ingress is limited to traffic from `app=api`. Other Pods are unaffected, and egress is not controlled because only Ingress is listed."
  },
  {
   "id": "e1-q38",
   "domain": 4,
   "skill": "4.4.2",
   "type": "single",
   "difficulty": "easy",
   "question": "You must read the value of key `password` in Secret `db` in namespace `shop`. Which command prints the plain text?",
   "options": [
    "`kubectl -n shop get secret db -o jsonpath='{.data.password}' | base64 -d`",
    "`kubectl -n shop describe secret db`",
    "`kubectl -n shop get secret db --decrypt`",
    "`kubectl -n shop logs secret/db`"
   ],
   "answer": [
    0
   ],
   "explanation": "Secret values are base64-encoded under `.data`, so you extract and decode them. `describe` only shows byte counts, and `--decrypt` does not exist."
  },
  {
   "id": "e1-q39",
   "domain": 5,
   "skill": "5.1.2",
   "type": "multi",
   "difficulty": "hard",
   "question": "Service `cart` in namespace `checkout` shows Endpoints `<none>`. Which checks find the cause? (Select TWO.)",
   "options": [
    "Restart the kube-apiserver",
    "Check the node's NodePort range",
    "Run `helm list` in the namespace",
    "Compare `kubectl describe svc cart` Selector with `kubectl get pods --show-labels`",
    "Check whether the Pods are READY"
   ],
   "answer": [
    3,
    4
   ],
   "explanation": "Endpoints contain only Pods that match the selector and are ready, so labels and readiness are the two things to check. API server restarts and NodePort ranges do not affect endpoint membership."
  },
  {
   "id": "e1-q40",
   "domain": 4,
   "skill": "4.4.2",
   "type": "multi",
   "difficulty": "medium",
   "question": "Pods in namespace `checkout` pull from private registry `registry.paperkite.test`. Which steps let them pull? (Select TWO.)",
   "options": [
    "Add the registry to a ConfigMap named `registries`",
    "`kubectl -n checkout create secret docker-registry regcred --docker-server=registry.paperkite.test --docker-username=ci --docker-password=...`",
    "Add `imagePullSecrets: [{name: regcred}]` to the Pod spec or to the ServiceAccount",
    "Create a generic Secret with the password and mount it at `/root/.docker`",
    "Set `imagePullPolicy: Always`"
   ],
   "answer": [
    1,
    2
   ],
   "explanation": "A docker-registry Secret plus imagePullSecrets (on the Pod or its ServiceAccount) gives the kubelet credentials. Mounting a file into the container does not help the kubelet pull, and pull policy only controls when it pulls."
  }
 ]
});
