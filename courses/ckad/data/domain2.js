/* CKAD course data. Everything is our own writing: explanations, practice tasks and questions
   (CONTRIBUTING.md). People, companies and figures are fictional examples. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d2"] = {
 "id": "d2",
 "number": 2,
 "title": "Application Deployment",
 "weight": 20,
 "summary": "This domain covers getting new versions of an application into the cluster safely: rolling updates and rollbacks of Deployments, blue/green and canary releases built from labels and Services, installing and upgrading existing Helm charts, and adapting manifests per environment with Kustomize. On the real exam you do this hands-on with kubectl and helm in a live cluster, so learn the exact commands and how to check that a rollout worked.",
 "objectives": [
  "Update a Deployment image and watch the rollout.",
  "Tune maxSurge and maxUnavailable, and choose RollingUpdate or Recreate.",
  "Inspect revision history and roll back to a chosen revision.",
  "Build blue/green releases by switching a Service selector.",
  "Build canary releases by replica ratio behind one Service.",
  "Install, upgrade, list, roll back and uninstall Helm releases with custom values.",
  "Write Kustomize overlays that change namespace, names, images and replicas.",
  "Preview and apply Kustomize output with kubectl."
 ],
 "tasks": [
  {
   "id": "2.1",
   "title": "Understand Deployments and how to perform rolling updates",
   "lessons": [
    {
     "id": "2.1.1",
     "skill": "Perform, watch, pause and roll back Deployment rolling updates.",
     "title": "Deployments, Rolling Updates and Rollbacks",
     "minutes": 15,
     "content": [
      {
       "type": "p",
       "text": "When you change a Deployment's Pod template (image, env, resources), Kubernetes creates a new **ReplicaSet** and moves Pods over to it. Each template change is a new **revision**, so you can roll back."
      },
      {
       "type": "table",
       "headers": [
        "Setting",
        "Effect"
       ],
       "rows": [
        [
         "`strategy.type: RollingUpdate` (default)",
         "Replace Pods gradually; old and new versions run together for a while"
        ],
        [
         "`maxSurge` (default 25%)",
         "How many extra Pods above `replicas` may exist during the update"
        ],
        [
         "`maxUnavailable` (default 25%)",
         "How many Pods below `replicas` may be unavailable during the update"
        ],
        [
         "`strategy.type: Recreate`",
         "Delete all old Pods first, then create new ones: downtime, but never two versions at once"
        ],
        [
         "`minReadySeconds`",
         "How long a new Pod must be ready before it counts as available"
        ]
       ]
      },
      {
       "type": "h",
       "text": "The rollout commands"
      },
      {
       "type": "ul",
       "items": [
        "`kubectl set image deploy/web web=nginx:1.27` (container name = new image).",
        "`kubectl rollout status deploy/web` waits until the rollout finishes or fails.",
        "`kubectl rollout history deploy/web` and `--revision=3` show revisions; set the CHANGE-CAUSE with `kubectl annotate deploy/web kubernetes.io/change-cause=\"image 1.27\"`.",
        "`kubectl rollout undo deploy/web` goes back one revision; `--to-revision=2` picks one.",
        "`kubectl rollout pause` / `resume` batch several changes into one rollout; `kubectl rollout restart` recreates Pods without a spec change.",
        "`kubectl scale deploy/web --replicas=5` changes the count without a new revision."
       ]
      },
      {
       "type": "scenario",
       "situation": "In namespace `shop` the Deployment `cart` must move to image `paperkite/cart:2.4` with no Pod below the desired count during the update. After the update the team reports errors; go back to the previous version.",
       "question": "Which commands and settings do you use?",
       "answer": "Set `spec.strategy.rollingUpdate.maxUnavailable: 0` (and `maxSurge: 1`) with `kubectl -n shop edit deploy cart` or `kubectl patch`. Then `kubectl -n shop set image deploy/cart cart=paperkite/cart:2.4` and `kubectl -n shop rollout status deploy/cart`. To go back: `kubectl -n shop rollout undo deploy/cart`, and check with `kubectl -n shop rollout history deploy/cart` and `kubectl -n shop get deploy cart -o wide`."
      },
      {
       "type": "callout",
       "kind": "exam-tip",
       "title": "Find the container name",
       "text": "`kubectl set image` needs the container name, not the Deployment name. Get it with `kubectl get deploy cart -o jsonpath='{.spec.template.spec.containers[*].name}'`."
      },
      {
       "type": "callout",
       "kind": "warning",
       "title": "Scaling is not a revision",
       "text": "Changing `replicas` does not create a new revision, so `rollout undo` does not undo a scale."
      }
     ],
     "keyTerms": [
      {
       "term": "Revision",
       "def": "A numbered version of a Deployment's Pod template kept for rollback."
      },
      {
       "term": "maxSurge",
       "def": "Maximum Pods above the desired count during a rolling update."
      },
      {
       "term": "maxUnavailable",
       "def": "Maximum Pods below the desired count during a rolling update."
      },
      {
       "term": "Recreate strategy",
       "def": "Deployment strategy that stops all old Pods before starting new ones."
      },
      {
       "term": "rollout undo",
       "def": "kubectl command that returns a Deployment to an earlier revision."
      }
     ],
     "examTips": [
      "`maxUnavailable: 0` + `maxSurge: 1` = zero-downtime, one extra Pod at a time.",
      "`rollout undo --to-revision=N` rolls back to a specific revision.",
      "Only Pod template changes create revisions."
     ],
     "sources": [
      {
       "title": "Kubernetes: Deployments",
       "url": "https://kubernetes.io/docs/concepts/workloads/controllers/deployment/"
      },
      {
       "title": "Kubernetes: Performing a rolling update",
       "url": "https://kubernetes.io/docs/tutorials/kubernetes-basics/update/update-intro/"
      }
     ]
    }
   ]
  },
  {
   "id": "2.2",
   "title": "Use Kubernetes primitives to implement common deployment strategies (blue/green, canary)",
   "lessons": [
    {
     "id": "2.2.1",
     "skill": "Implement blue/green and canary releases with labels, selectors and Services.",
     "title": "Blue/Green and Canary Deployments",
     "minutes": 14,
     "content": [
      {
       "type": "p",
       "text": "Kubernetes has no special blue/green or canary object. You build both from **Deployments**, **labels** and a **Service** whose selector decides which Pods get traffic."
      },
      {
       "type": "h",
       "text": "Blue/green"
      },
      {
       "type": "ol",
       "items": [
        "Run Deployment `web-blue` (Pods labelled `app=web, version=blue`); the Service selects `app=web, version=blue`.",
        "Create `web-green` with the new image and labels `app=web, version=green`; test it through a separate Service or port-forward.",
        "Switch all traffic at once: `kubectl patch svc web -p '{\"spec\":{\"selector\":{\"app\":\"web\",\"version\":\"green\"}}}'`.",
        "Keep blue for a fast switch back, then scale it to 0 or delete it."
       ]
      },
      {
       "type": "h",
       "text": "Canary"
      },
      {
       "type": "p",
       "text": "Run the stable Deployment and a small canary Deployment with the **same label the Service selects** (for example `app=web`) but a different `track` label. Traffic splits roughly by Pod count: 9 stable Pods and 1 canary Pod send about 10% of requests to the canary. Raise the canary's replicas step by step, or roll back by scaling it to 0."
      },
      {
       "type": "table",
       "headers": [
        "Strategy",
        "Traffic shift",
        "Cost",
        "Rollback"
       ],
       "rows": [
        [
         "Rolling update",
         "Gradual, automatic",
         "Low",
         "`rollout undo`"
        ],
        [
         "Blue/green",
         "All at once via Service selector",
         "Double capacity while both run",
         "Switch the selector back"
        ],
        [
         "Canary",
         "By replica ratio",
         "Small extra",
         "Scale canary to 0"
        ]
       ]
      },
      {
       "type": "scenario",
       "situation": "In namespace `media` the Service `player` selects `app=player`. Deployment `player-v1` has 4 replicas. Release `paperkite/player:2.0` as a canary that gets about 20% of traffic.",
       "question": "What do you create?",
       "answer": "Create Deployment `player-v2` with image `paperkite/player:2.0`, 1 replica, and Pod labels `app=player, track=canary` (its own selector must use `track=canary` too, so it does not adopt v1 Pods). The Service still selects only `app=player`, so traffic is shared 4:1, about 20%. Check with `kubectl -n media get endpointslices -l kubernetes.io/service-name=player` and `kubectl -n media get pods -l app=player --show-labels`."
      },
      {
       "type": "callout",
       "kind": "warning",
       "title": "Selectors must not overlap",
       "text": "Two Deployments must not have selectors that match each other's Pods. Give each Deployment a unique label (version or track) in its own selector, and keep the shared label only for the Service."
      }
     ],
     "keyTerms": [
      {
       "term": "Blue/green deployment",
       "def": "Two full environments; traffic moves from one to the other at once."
      },
      {
       "term": "Canary deployment",
       "def": "A small share of traffic goes to the new version before a full rollout."
      },
      {
       "term": "Selector",
       "def": "A label query that a Service or controller uses to choose Pods."
      },
      {
       "term": "Label",
       "def": "A key/value pair on an object used for grouping and selection."
      }
     ],
     "examTips": [
      "The Service selector decides traffic: switch it for blue/green.",
      "Canary share ≈ canary Pods / all selected Pods.",
      "Check where traffic goes with `kubectl get endpointslices` or `kubectl describe svc`."
     ],
     "sources": [
      {
       "title": "Kubernetes: Labels and Selectors",
       "url": "https://kubernetes.io/docs/concepts/overview/working-with-objects/labels/"
      },
      {
       "title": "Kubernetes: Managing workloads (canary deployments)",
       "url": "https://kubernetes.io/docs/concepts/workloads/management/"
      }
     ]
    }
   ]
  },
  {
   "id": "2.3",
   "title": "Use the Helm package manager to deploy existing packages",
   "lessons": [
    {
     "id": "2.3.1",
     "skill": "Install, configure, upgrade and roll back existing Helm charts.",
     "title": "Deploying Packages with Helm",
     "minutes": 14,
     "content": [
      {
       "type": "p",
       "text": "**Helm** is the Kubernetes package manager. A **chart** is a package of templated manifests; installing it creates a **release**. The CKAD exam asks you to use existing charts, not to write them."
      },
      {
       "type": "table",
       "headers": [
        "Task",
        "Command"
       ],
       "rows": [
        [
         "Add and refresh a repository",
         "`helm repo add bitnami https://charts.bitnami.com/bitnami` then `helm repo update`"
        ],
        [
         "Find a chart",
         "`helm search repo nginx`"
        ],
        [
         "See default values",
         "`helm show values bitnami/nginx`"
        ],
        [
         "Install into a namespace",
         "`helm install web bitnami/nginx -n shop --create-namespace --set replicaCount=2`"
        ],
        [
         "Install with a values file",
         "`helm install web bitnami/nginx -f values-prod.yaml`"
        ],
        [
         "List releases",
         "`helm list -n shop` (add `-A` for all namespaces)"
        ],
        [
         "Upgrade",
         "`helm upgrade web bitnami/nginx -n shop --set image.tag=1.27.1`"
        ],
        [
         "History and rollback",
         "`helm history web -n shop`, `helm rollback web 1 -n shop`"
        ],
        [
         "Remove",
         "`helm uninstall web -n shop`"
        ],
        [
         "Render without installing",
         "`helm template web bitnami/nginx --set replicaCount=2`"
        ]
       ]
      },
      {
       "type": "callout",
       "kind": "exam-tip",
       "title": "Namespace every command",
       "text": "Releases are stored in their namespace. `helm list` without `-n` only shows the current namespace, so a release can look missing when it is not."
      },
      {
       "type": "scenario",
       "situation": "Install chart `paperkite/queue` version `1.8.0` as release `jobs` in namespace `batch-tools`, with `replicaCount=3`. Then roll back an upgrade that broke it.",
       "question": "Which commands do you run?",
       "answer": "`helm repo update`, then `helm install jobs paperkite/queue --version 1.8.0 -n batch-tools --create-namespace --set replicaCount=3`. Check with `helm status jobs -n batch-tools` and `kubectl -n batch-tools get pods`. After the bad upgrade: `helm history jobs -n batch-tools` to find the last good revision, then `helm rollback jobs <revision> -n batch-tools`."
      },
      {
       "type": "callout",
       "kind": "definition",
       "title": "Upgrade keeps values only with flags",
       "text": "`helm upgrade` uses chart defaults plus what you pass now. Add `--reuse-values` to keep earlier `--set` values, or pass the same values file again."
      }
     ],
     "keyTerms": [
      {
       "term": "Chart",
       "def": "A Helm package of templated Kubernetes manifests plus default values."
      },
      {
       "term": "Release",
       "def": "One installed instance of a chart in a namespace."
      },
      {
       "term": "Values",
       "def": "Settings that fill a chart's templates; overridden with --set or -f."
      },
      {
       "term": "Repository",
       "def": "A server that hosts packaged charts and an index."
      }
     ],
     "examTips": [
      "Use `helm show values` to find the right key before `--set`.",
      "`helm rollback RELEASE REVISION` uses Helm revision numbers from `helm history`.",
      "Remember `-n` on every Helm command."
     ],
     "sources": [
      {
       "title": "Helm: Using Helm",
       "url": "https://helm.sh/docs/intro/using_helm/"
      },
      {
       "title": "Helm: Commands reference",
       "url": "https://helm.sh/docs/helm/helm/"
      }
     ]
    }
   ]
  },
  {
   "id": "2.4",
   "title": "Use Kustomize",
   "lessons": [
    {
     "id": "2.4.1",
     "skill": "Customize and deploy manifests with Kustomize bases, overlays and patches.",
     "title": "Kustomize",
     "minutes": 14,
     "content": [
      {
       "type": "p",
       "text": "**Kustomize** changes plain YAML without templates. A folder with a `kustomization.yaml` lists resources and the changes to apply. It is built into kubectl: `kubectl apply -k DIR` applies it and `kubectl kustomize DIR` prints the result."
      },
      {
       "type": "table",
       "headers": [
        "Field",
        "What it does"
       ],
       "rows": [
        [
         "`resources`",
         "Files or folders (bases) to include"
        ],
        [
         "`namespace`",
         "Set the namespace on every object"
        ],
        [
         "`namePrefix` / `nameSuffix`",
         "Add text to every object name"
        ],
        [
         "`labels` (or older `commonLabels`)",
         "Add labels to every object (and selectors when `includeSelectors: true`)"
        ],
        [
         "`images`",
         "Change image names or tags without editing Deployments"
        ],
        [
         "`replicas`",
         "Change replica counts by object name"
        ],
        [
         "`configMapGenerator` / `secretGenerator`",
         "Create ConfigMaps/Secrets with a content hash in the name so Pods roll on change"
        ],
        [
         "`patches`",
         "Strategic merge or JSON 6902 patches for specific objects"
        ]
       ]
      },
      {
       "type": "h",
       "text": "Base and overlays"
      },
      {
       "type": "ul",
       "items": [
        "`base/` holds the shared Deployment and Service and a kustomization listing them.",
        "`overlays/prod/kustomization.yaml` has `resources: [../../base]` plus prod changes such as `replicas` and `images`.",
        "Apply one environment with `kubectl apply -k overlays/prod`."
       ]
      },
      {
       "type": "scenario",
       "situation": "In `/opt/shop/overlays/staging` create a kustomization that uses `../../base`, puts everything in namespace `shop-staging`, adds prefix `stg-` and sets image `paperkite/web` to tag `2.1-rc1`. Apply it.",
       "question": "What does the file contain?",
       "answer": "`resources: [../../base]`, `namespace: shop-staging`, `namePrefix: stg-`, `images: [{name: paperkite/web, newTag: 2.1-rc1}]`. Preview with `kubectl kustomize /opt/shop/overlays/staging`, then `kubectl apply -k /opt/shop/overlays/staging` and check `kubectl -n shop-staging get deploy -o wide`."
      },
      {
       "type": "callout",
       "kind": "exam-tip",
       "title": "-k not -f",
       "text": "`kubectl apply -f` on a folder applies every YAML file as is and ignores the kustomization. Use `-k` to run Kustomize."
      }
     ],
     "keyTerms": [
      {
       "term": "kustomization.yaml",
       "def": "The file that lists resources and transformations for Kustomize."
      },
      {
       "term": "Base",
       "def": "A reusable set of manifests that overlays build on."
      },
      {
       "term": "Overlay",
       "def": "A kustomization that includes a base and adds environment-specific changes."
      },
      {
       "term": "configMapGenerator",
       "def": "Creates a ConfigMap with a hash suffix so changes roll Pods."
      },
      {
       "term": "Patch",
       "def": "A partial manifest that changes specific fields of a resource."
      }
     ],
     "examTips": [
      "`kubectl apply -k DIR` = Kustomize; `kubectl kustomize DIR` = preview.",
      "Use `images:` to change a tag without touching the Deployment.",
      "Overlays point to bases through `resources`."
     ],
     "sources": [
      {
       "title": "Kubernetes: Declarative management with Kustomize",
       "url": "https://kubernetes.io/docs/tasks/manage-kubernetes-objects/kustomization/"
      },
      {
       "title": "Kustomize reference (kubectl docs)",
       "url": "https://kubectl.docs.kubernetes.io/references/kustomize/"
      }
     ]
    }
   ]
  }
 ],
 "quiz": [
  {
   "id": "d2-q1",
   "skill": "2.1.1",
   "type": "single",
   "difficulty": "easy",
   "question": "Deployment `api` has a container named `server`. Which command updates its image to `paperkite/api:5.1`?",
   "options": [
    "`kubectl set image deploy/api api=paperkite/api:5.1`",
    "`kubectl rollout image deploy/api paperkite/api:5.1`",
    "`kubectl set image deploy/api server=paperkite/api:5.1`",
    "`kubectl update deploy/api --image=paperkite/api:5.1`"
   ],
   "answer": [
    2
   ],
   "explanation": "`kubectl set image` takes CONTAINER=IMAGE pairs, so the container name `server` is needed. Using the Deployment name `api` fails because no container has that name; the other commands do not exist."
  },
  {
   "id": "d2-q2",
   "skill": "2.1.1",
   "type": "single",
   "difficulty": "medium",
   "question": "A Deployment has 4 replicas. During an update no Pod may be unavailable, and only one extra Pod may be created at a time. Which settings meet this?",
   "options": [
    "`maxSurge: 1`, `maxUnavailable: 0`",
    "`maxSurge: 0`, `maxUnavailable: 1`",
    "`strategy.type: Recreate`",
    "`maxSurge: 25%`, `maxUnavailable: 25%`"
   ],
   "answer": [
    0
   ],
   "explanation": "`maxUnavailable: 0` keeps all 4 Pods available and `maxSurge: 1` adds one new Pod at a time. `maxSurge: 0, maxUnavailable: 1` removes a Pod first, and Recreate stops every Pod before starting new ones."
  },
  {
   "id": "d2-q3",
   "skill": "2.1.1",
   "type": "single",
   "difficulty": "medium",
   "question": "After two image updates, `kubectl rollout history deploy/web` shows revisions 1, 2 and 3. You must return to revision 1. Which command?",
   "options": [
    "`kubectl rollout undo deploy/web`",
    "`kubectl rollout undo deploy/web --to-revision=1`",
    "`kubectl rollout restart deploy/web --revision=1`",
    "`kubectl rollout history deploy/web --revision=1 --apply`"
   ],
   "answer": [
    1
   ],
   "explanation": "`--to-revision=1` rolls back to that specific revision. Plain `rollout undo` would go to revision 2, the one before the current; `restart` only recreates Pods with the current template."
  },
  {
   "id": "d2-q4",
   "skill": "2.1.1",
   "type": "multi",
   "difficulty": "hard",
   "question": "Which actions create a new Deployment revision? (Select TWO.)",
   "options": [
    "`kubectl set env deploy/web LOG_LEVEL=debug`",
    "`kubectl annotate deploy/web owner=team-a`",
    "`kubectl rollout pause deploy/web`",
    "`kubectl scale deploy/web --replicas=6`",
    "`kubectl set image deploy/web web=nginx:1.27`"
   ],
   "answer": [
    0,
    4
   ],
   "explanation": "Image and environment changes edit the Pod template, so they create a new ReplicaSet and revision. Scaling, annotating the Deployment object and pausing do not change the Pod template."
  },
  {
   "id": "d2-q5",
   "skill": "2.2.1",
   "type": "single",
   "difficulty": "medium",
   "question": "Service `shop` selects `app=shop, color=blue`. Deployment `shop-green` is tested and ready with labels `app=shop, color=green`. How do you move all traffic to green at once?",
   "options": [
    "Scale `shop-blue` to 0 and wait",
    "Run `kubectl rollout restart deploy/shop-green`",
    "Patch the Service selector to `color=green`",
    "Add the label `color=blue` to the green Pods"
   ],
   "answer": [
    2
   ],
   "explanation": "Changing the Service selector moves traffic to green in one step and lets you switch back quickly. Scaling blue to 0 first causes downtime, and relabelling Pods by hand is lost when Pods are recreated."
  },
  {
   "id": "d2-q6",
   "skill": "2.2.1",
   "type": "single",
   "difficulty": "medium",
   "question": "Service `api` selects `app=api`. Stable Deployment has 9 replicas. You add a canary Deployment with 1 replica whose Pods have `app=api, track=canary`. About how much traffic reaches the canary?",
   "options": [
    "10%",
    "50%",
    "1%",
    "None, because the canary has an extra label"
   ],
   "answer": [
    0
   ],
   "explanation": "The Service selects every Pod with `app=api`, so 1 of 10 endpoints is the canary, about 10%. Extra labels do not stop a Pod from matching a selector that does not mention them."
  },
  {
   "id": "d2-q7",
   "skill": "2.3.1",
   "type": "single",
   "difficulty": "easy",
   "question": "Which command installs chart `bitnami/redis` as release `cache` in namespace `data`, creating the namespace if needed?",
   "options": [
    "`helm install bitnami/redis cache --namespace data`",
    "`helm install cache bitnami/redis -n data --create-namespace`",
    "`helm create cache bitnami/redis -n data`",
    "`helm upgrade bitnami/redis -n data`"
   ],
   "answer": [
    1
   ],
   "explanation": "`helm install RELEASE CHART` puts the release name first, and `--create-namespace` creates the namespace. `helm create` scaffolds a new chart, and the first option has the arguments swapped."
  },
  {
   "id": "d2-q8",
   "skill": "2.3.1",
   "type": "single",
   "difficulty": "medium",
   "question": "Release `web` in namespace `shop` was upgraded and is now broken. `helm history web -n shop` shows revision 3 deployed and revision 2 superseded. What restores the last working release?",
   "options": [
    "`helm rollback web 2 -n shop`",
    "`kubectl rollout undo deploy/web -n shop`",
    "`helm uninstall web -n shop --keep-history`",
    "`helm upgrade web --revision 2 -n shop`"
   ],
   "answer": [
    0
   ],
   "explanation": "`helm rollback RELEASE REVISION` restores revision 2 as a new revision 4 and keeps Helm's record consistent. Undoing the Deployment with kubectl leaves the Helm release out of sync and only covers one object."
  },
  {
   "id": "d2-q9",
   "skill": "2.4.1",
   "type": "single",
   "difficulty": "medium",
   "question": "The folder `overlays/prod` contains a `kustomization.yaml`. Which command applies it?",
   "options": [
    "`kubectl apply -f overlays/prod`",
    "`kubectl kustomize apply overlays/prod`",
    "`kubectl apply -k overlays/prod`",
    "`kubectl create -R overlays/prod`"
   ],
   "answer": [
    2
   ],
   "explanation": "`kubectl apply -k` runs Kustomize and applies the result. `-f` on the folder would apply raw files and ignore the kustomization; `kubectl kustomize` only prints the output."
  },
  {
   "id": "d2-q10",
   "skill": "2.4.1",
   "type": "multi",
   "difficulty": "hard",
   "question": "In an overlay you must change the tag of image `paperkite/web` to `3.0` and put every object in namespace `web-prod`, without editing the base. Which kustomization fields do you use? (Select TWO.)",
   "options": [
    "`helm.sh/chart: web-prod`",
    "`images: [{name: paperkite/web, newTag: \"3.0\"}]`",
    "`namespace: web-prod`",
    "`namePrefix: web-prod-`",
    "`commonAnnotations: {image: paperkite/web:3.0}`"
   ],
   "answer": [
    1,
    2
   ],
   "explanation": "`images` rewrites image tags in all matching containers and `namespace` sets the namespace on every object. `namePrefix` only renames objects, and an annotation does not change which image runs."
  },
  {
   "id": "d2-q11",
   "skill": "2.3.1",
   "type": "single",
   "difficulty": "medium",
   "question": "You need to know which value key sets the replica count of chart `paperkite/queue` before installing. Which command shows it?",
   "options": [
    "`helm get values paperkite/queue`",
    "`helm show values paperkite/queue`",
    "`helm list --values paperkite/queue`",
    "`helm status paperkite/queue`"
   ],
   "answer": [
    1
   ],
   "explanation": "`helm show values CHART` prints a chart's default values.yaml. `helm get values` is for an installed release, not a chart in a repository."
  }
 ]
};
