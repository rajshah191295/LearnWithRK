/* CKAD course data. Everything is our own writing: explanations, practice tasks and questions
   (CONTRIBUTING.md). People, companies and figures are fictional examples. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d5"] = {
 "id": "d5",
 "number": 5,
 "title": "Services and Networking",
 "weight": 20,
 "summary": "This domain checks that you can make applications reachable and keep traffic under control: choosing and wiring Service types, fixing Services that have no endpoints or the wrong ports, routing HTTP traffic with Ingress rules, and limiting Pod-to-Pod traffic with NetworkPolicies. On the real exam you build and test these hands-on, usually proving the result with a temporary Pod, `curl` or `wget`.",
 "objectives": [
  "Choose ClusterIP, NodePort, LoadBalancer, headless or ExternalName Services.",
  "Map port, targetPort and nodePort correctly and create Services with kubectl expose.",
  "Use Service DNS names across namespaces.",
  "Troubleshoot empty endpoints, wrong ports, readiness and DNS issues.",
  "Write Ingress rules with host, path, pathType, class and TLS.",
  "Write default-deny and allow NetworkPolicies with pod and namespace selectors.",
  "Tell AND from OR in NetworkPolicy from rules and allow DNS egress."
 ],
 "tasks": [
  {
   "id": "5.1",
   "title": "Provide and troubleshoot access to applications via Services",
   "lessons": [
    {
     "id": "5.1.1",
     "skill": "Expose applications with the right Service type and map ports correctly.",
     "title": "Services: ClusterIP, NodePort, LoadBalancer and Headless",
     "minutes": 15,
     "content": [
      {
       "type": "p",
       "text": "Pods come and go and change IPs. A **Service** gives a stable virtual IP and DNS name in front of the Pods its **selector** matches. Kubernetes keeps the list of matching, ready Pod IPs in **EndpointSlices**."
      },
      {
       "type": "table",
       "headers": [
        "Type",
        "Reachable from",
        "Notes"
       ],
       "rows": [
        [
         "ClusterIP (default)",
         "Inside the cluster",
         "Virtual IP + DNS name"
        ],
        [
         "NodePort",
         "Every node's IP on a port (default range 30000–32767)",
         "Also gets a ClusterIP"
        ],
        [
         "LoadBalancer",
         "An external load balancer from the cloud provider",
         "Builds on NodePort"
        ],
        [
         "Headless (`clusterIP: None`)",
         "DNS returns Pod IPs directly",
         "Used by StatefulSets"
        ],
        [
         "ExternalName",
         "DNS CNAME to an outside name",
         "No proxying"
        ]
       ]
      },
      {
       "type": "h",
       "text": "Three ports"
      },
      {
       "type": "ul",
       "items": [
        "`port`: the port clients use on the Service.",
        "`targetPort`: the port the container listens on (number or named container port).",
        "`nodePort`: the port on each node (NodePort/LoadBalancer only)."
       ]
      },
      {
       "type": "ul",
       "items": [
        "`kubectl expose deploy web --port=80 --target-port=8080` creates a ClusterIP Service with the Deployment's selector.",
        "`kubectl expose deploy web --type=NodePort --port=80 --target-port=8080` then set `nodePort: 30080` with `kubectl edit` if a fixed port is required.",
        "`kubectl create service clusterip web --tcp=80:8080` makes a Service whose selector is `app=web`.",
        "DNS: `web` in the same namespace, `web.shop` or `web.shop.svc.cluster.local` from others."
       ]
      },
      {
       "type": "scenario",
       "situation": "In namespace `shop`, Deployment `catalog` listens on 8080. Expose it inside the cluster on port 80 as Service `catalog`, then also on every node at port 30180 as Service `catalog-ext`.",
       "question": "Which commands do you run?",
       "answer": "`kubectl -n shop expose deploy catalog --port=80 --target-port=8080`. Then `kubectl -n shop expose deploy catalog --name=catalog-ext --type=NodePort --port=80 --target-port=8080 --dry-run=client -o yaml > ext.yaml`, add `nodePort: 30180` under the port, apply. Test: `kubectl -n shop get svc,endpointslices` and `kubectl run t --rm -it --image=busybox:1.36 --restart=Never -- wget -qO- http://catalog.shop`."
      },
      {
       "type": "callout",
       "kind": "exam-tip",
       "title": "expose copies the selector",
       "text": "`kubectl expose deploy` reuses the Deployment's selector, so you avoid typos. `kubectl create service` assumes `app=<name>`, which may not match your Pods."
      }
     ],
     "keyTerms": [
      {
       "term": "Service",
       "def": "A stable virtual IP and DNS name that load-balances to selected Pods."
      },
      {
       "term": "targetPort",
       "def": "The container port a Service forwards traffic to."
      },
      {
       "term": "NodePort",
       "def": "Service type that opens the same port on every node."
      },
      {
       "term": "EndpointSlice",
       "def": "Object listing the ready Pod IPs and ports behind a Service."
      },
      {
       "term": "Headless Service",
       "def": "A Service with clusterIP: None whose DNS returns Pod IPs."
      }
     ],
     "examTips": [
      "Default NodePort range is 30000–32767.",
      "Use `kubectl expose` to copy the right selector.",
      "Full DNS name: `SERVICE.NAMESPACE.svc.cluster.local`."
     ],
     "sources": [
      {
       "title": "Kubernetes: Service",
       "url": "https://kubernetes.io/docs/concepts/services-networking/service/"
      },
      {
       "title": "Kubernetes: DNS for Services and Pods",
       "url": "https://kubernetes.io/docs/concepts/services-networking/dns-pod-service/"
      }
     ]
    },
    {
     "id": "5.1.2",
     "skill": "Troubleshoot Services that do not reach their Pods.",
     "title": "Troubleshooting Service Access",
     "minutes": 14,
     "content": [
      {
       "type": "p",
       "text": "When a Service does not answer, work from the Service towards the Pods: **selector → endpoints → ports → readiness → DNS → network policy**."
      },
      {
       "type": "ol",
       "items": [
        "`kubectl describe svc api`: check Selector, Port, TargetPort and Endpoints.",
        "`kubectl get pods -l app=api --show-labels`: do any Pods match the selector exactly?",
        "`kubectl get endpointslices -l kubernetes.io/service-name=api`: empty means no ready Pods match.",
        "Check the container port: `kubectl get pod POD -o jsonpath='{.spec.containers[*].ports}'` and the app's listen port.",
        "Check readiness: Pods that are not ready are left out of endpoints.",
        "Test DNS and HTTP from a throwaway Pod: `kubectl run t --rm -it --image=busybox:1.36 --restart=Never -- nslookup api.shop`.",
        "Check NetworkPolicies in the namespace: `kubectl get netpol -n shop`."
       ]
      },
      {
       "type": "table",
       "headers": [
        "Symptom",
        "Likely cause"
       ],
       "rows": [
        [
         "Endpoints `<none>`",
         "Selector does not match Pod labels, or no Pod is ready"
        ],
        [
         "Connection refused",
         "`targetPort` does not match the port the app listens on"
        ],
        [
         "Name not resolved",
         "Wrong namespace in the name, or typo"
        ],
        [
         "Timeout only from some namespaces",
         "A NetworkPolicy blocks the traffic"
        ]
       ]
      },
      {
       "type": "scenario",
       "situation": "In namespace `checkout`, Service `pay` returns nothing. `kubectl describe svc pay` shows Selector `app=payment`, TargetPort 8080, Endpoints `<none>`. Pods have labels `app=pay` and listen on 8080.",
       "question": "What is wrong and how do you fix it?",
       "answer": "The selector does not match the Pod labels, so there are no endpoints. Fix the Service: `kubectl -n checkout patch svc pay -p '{\"spec\":{\"selector\":{\"app\":\"pay\"}}}'` (or `kubectl edit svc pay`). Verify that `kubectl -n checkout get endpointslices -l kubernetes.io/service-name=pay` lists Pod IPs, then test with a busybox Pod and `wget -qO- http://pay.checkout`."
      },
      {
       "type": "callout",
       "kind": "exam-tip",
       "title": "port-forward to separate problems",
       "text": "`kubectl port-forward svc/pay 9000:80` bypasses DNS and network policy from your terminal; `kubectl port-forward pod/POD 9000:8080` also bypasses the Service. If the Pod answers but the Service does not, the problem is in the Service."
      }
     ],
     "keyTerms": [
      {
       "term": "Selector mismatch",
       "def": "A Service selector that matches no Pod labels, leaving it with no endpoints."
      },
      {
       "term": "Endpoints",
       "def": "The Pod IP:port pairs a Service sends traffic to."
      },
      {
       "term": "Temporary debug Pod",
       "def": "A short-lived Pod created with kubectl run --rm -it for tests."
      },
      {
       "term": "port-forward",
       "def": "Forwards a local port to a Pod or Service through the API server."
      }
     ],
     "examTips": [
      "Empty endpoints = check labels and readiness first.",
      "Connection refused = check targetPort against the listening port.",
      "Use `--rm -it --restart=Never` for test Pods so they clean up."
     ],
     "sources": [
      {
       "title": "Kubernetes: Debug Services",
       "url": "https://kubernetes.io/docs/tasks/debug/debug-application/debug-service/"
      },
      {
       "title": "Kubernetes: Use Port Forwarding to Access Applications in a Cluster",
       "url": "https://kubernetes.io/docs/tasks/access-application-cluster/port-forward-access-application-cluster/"
      }
     ]
    }
   ]
  },
  {
   "id": "5.2",
   "title": "Use Ingress rules to expose applications",
   "lessons": [
    {
     "id": "5.2.1",
     "skill": "Write Ingress rules that route HTTP(S) traffic by host and path to Services.",
     "title": "Ingress",
     "minutes": 15,
     "content": [
      {
       "type": "p",
       "text": "An **Ingress** routes outside HTTP and HTTPS traffic to Services by **host name** and **path**. It does nothing alone: an **Ingress controller** (such as ingress-nginx) must run, and `ingressClassName` picks which controller handles it."
      },
      {
       "type": "table",
       "headers": [
        "Field",
        "Meaning"
       ],
       "rows": [
        [
         "`apiVersion: networking.k8s.io/v1`",
         "The current Ingress API"
        ],
        [
         "`spec.ingressClassName: nginx`",
         "Which controller serves it"
        ],
        [
         "`rules[].host`",
         "Host name to match; leave out to match any host"
        ],
        [
         "`paths[].path` + `pathType`",
         "`Prefix` (by path segments), `Exact`, or `ImplementationSpecific`"
        ],
        [
         "`backend.service.name` / `.port.number`",
         "Target Service and port (Service port, not container port)"
        ],
        [
         "`tls[].hosts` + `secretName`",
         "HTTPS with a `kubernetes.io/tls` Secret in the same namespace"
        ],
        [
         "`defaultBackend`",
         "Where unmatched requests go"
        ]
       ]
      },
      {
       "type": "h",
       "text": "Create one quickly"
      },
      {
       "type": "ul",
       "items": [
        "`kubectl create ingress shop --class=nginx --rule=\"shop.paperkite.test/api*=api:80\" --rule=\"shop.paperkite.test/*=web:80\" -n shop`",
        "A trailing `*` in the path means `pathType: Prefix`; without it the path is `Exact`.",
        "Add TLS: `--rule=\"shop.paperkite.test/*=web:80,tls=shop-tls\"`."
       ]
      },
      {
       "type": "scenario",
       "situation": "In namespace `media`, route `media.paperkite.test/video` (and everything below it) to Service `video` port 8080, and every other path on that host to Service `portal` port 80, using class `nginx`.",
       "question": "What do you create?",
       "answer": "`kubectl -n media create ingress media --class=nginx --rule=\"media.paperkite.test/video*=video:8080\" --rule=\"media.paperkite.test/*=portal:80\"`. Check with `kubectl -n media describe ingress media` (backends should list endpoints) and, if the controller is reachable, `curl -H 'Host: media.paperkite.test' http://<controller-ip>/video`."
      },
      {
       "type": "callout",
       "kind": "warning",
       "title": "Backend port is the Service port",
       "text": "The Ingress backend points to a Service and its `port`, not to the container's `targetPort`. A wrong port shows as an error or `<error: endpoints not found>` in `kubectl describe ingress`."
      }
     ],
     "keyTerms": [
      {
       "term": "Ingress",
       "def": "API object with HTTP(S) routing rules from outside the cluster to Services."
      },
      {
       "term": "Ingress controller",
       "def": "The proxy that reads Ingress objects and does the routing."
      },
      {
       "term": "IngressClass",
       "def": "Names an Ingress controller; referenced by ingressClassName."
      },
      {
       "term": "pathType",
       "def": "How a path matches: Prefix, Exact or ImplementationSpecific."
      },
      {
       "term": "TLS secret",
       "def": "A kubernetes.io/tls Secret holding the certificate and key for an Ingress host."
      }
     ],
     "examTips": [
      "`Prefix` matches by whole path segments: `/api` matches `/api/v1` but not `/apiv1`.",
      "The TLS Secret must be in the Ingress's namespace.",
      "No controller = the Ingress has no address and nothing happens."
     ],
     "sources": [
      {
       "title": "Kubernetes: Ingress",
       "url": "https://kubernetes.io/docs/concepts/services-networking/ingress/"
      },
      {
       "title": "Kubernetes: Ingress Controllers",
       "url": "https://kubernetes.io/docs/concepts/services-networking/ingress-controllers/"
      }
     ]
    }
   ]
  },
  {
   "id": "5.3",
   "title": "Demonstrate basic understanding of NetworkPolicies",
   "lessons": [
    {
     "id": "5.3.1",
     "skill": "Read and write NetworkPolicies that allow only the traffic an application needs.",
     "title": "NetworkPolicies",
     "minutes": 16,
     "content": [
      {
       "type": "p",
       "text": "By default every Pod can talk to every other Pod. A **NetworkPolicy** limits traffic for the Pods its `podSelector` selects. Policies are **additive allow-lists**: once a Pod is selected for a direction (Ingress or Egress), only traffic allowed by some policy gets through. A CNI plugin that enforces policies (for example Calico or Cilium) is required."
      },
      {
       "type": "h",
       "text": "Common building blocks"
      },
      {
       "type": "ul",
       "items": [
        "Default deny all ingress in a namespace: `podSelector: {}` with `policyTypes: [Ingress]` and no rules.",
        "Allow from Pods: `from: [{podSelector: {matchLabels: {app: web}}}]` (same namespace).",
        "Allow from a namespace: `from: [{namespaceSelector: {matchLabels: {kubernetes.io/metadata.name: monitoring}}}]`.",
        "Ports: `ports: [{protocol: TCP, port: 5432}]`.",
        "When you restrict egress, also allow DNS: UDP and TCP port 53 to the DNS Pods (or all namespaces)."
       ]
      },
      {
       "type": "table",
       "headers": [
        "`from` written as",
        "Meaning"
       ],
       "rows": [
        [
         "One item with both `namespaceSelector` and `podSelector`",
         "Pods with that label **in** namespaces with that label (AND)"
        ],
        [
         "Two items, one with each selector",
         "Pods with that label in this namespace **or** any Pod in those namespaces (OR)"
        ]
       ]
      },
      {
       "type": "scenario",
       "situation": "In namespace `checkout`, Pods labelled `app=db` must accept traffic only from Pods labelled `app=pay` in the same namespace, on TCP 5432.",
       "question": "Which NetworkPolicy do you apply?",
       "answer": "`apiVersion: networking.k8s.io/v1`, `kind: NetworkPolicy`, `metadata: {name: db-allow-pay, namespace: checkout}`, `spec: {podSelector: {matchLabels: {app: db}}, policyTypes: [Ingress], ingress: [{from: [{podSelector: {matchLabels: {app: pay}}}], ports: [{protocol: TCP, port: 5432}]}]}`. Test from a pay Pod (`kubectl -n checkout exec deploy/pay -- nc -zv db 5432`) and from a Pod without the label (should time out)."
      },
      {
       "type": "callout",
       "kind": "warning",
       "title": "One dash changes everything",
       "text": "`- namespaceSelector: …` followed by `  podSelector: …` (same item) is AND; putting a dash before `podSelector` makes a second item and turns it into OR, which usually allows far more traffic."
      }
     ],
     "keyTerms": [
      {
       "term": "NetworkPolicy",
       "def": "Namespaced object that allows selected ingress and egress traffic for selected Pods."
      },
      {
       "term": "Default deny",
       "def": "A policy that selects all Pods and allows no traffic in a direction."
      },
      {
       "term": "podSelector",
       "def": "Chooses Pods by label: the targets of the policy, or allowed peers in a rule."
      },
      {
       "term": "namespaceSelector",
       "def": "Chooses namespaces by label as allowed peers."
      },
      {
       "term": "policyTypes",
       "def": "Which directions the policy controls: Ingress, Egress or both."
      }
     ],
     "examTips": [
      "Policies only add allowed traffic; there are no deny rules.",
      "Restricting egress? Allow port 53 for DNS.",
      "Namespaces carry the label `kubernetes.io/metadata.name` automatically."
     ],
     "sources": [
      {
       "title": "Kubernetes: Network Policies",
       "url": "https://kubernetes.io/docs/concepts/services-networking/network-policies/"
      },
      {
       "title": "Kubernetes: Declare Network Policy",
       "url": "https://kubernetes.io/docs/tasks/administer-cluster/declare-network-policy/"
      }
     ]
    }
   ]
  }
 ],
 "quiz": [
  {
   "id": "d5-q1",
   "skill": "5.1.1",
   "type": "single",
   "difficulty": "easy",
   "question": "Deployment `api` listens on container port 3000. Clients inside the cluster should use port 80. Which command creates the Service?",
   "options": [
    "`kubectl expose deploy api --port=3000 --target-port=80`",
    "`kubectl expose deploy api --port=80 --target-port=3000`",
    "`kubectl expose deploy api --type=NodePort --port=3000`",
    "`kubectl create service api --port=80`"
   ],
   "answer": [
    1
   ],
   "explanation": "`--port` is what clients use and `--target-port` is the container port. The first option has them reversed, so traffic would go to port 80 in the container where nothing listens."
  },
  {
   "id": "d5-q2",
   "skill": "5.1.1",
   "type": "multi",
   "difficulty": "medium",
   "question": "A Pod in namespace `media` must call Service `search` in namespace `shop`. Which names resolve? (Select TWO.)",
   "options": [
    "`shop.search.svc`",
    "`search.media.svc.cluster.local`",
    "`search.shop`",
    "`search.shop.svc.cluster.local`",
    "`search`"
   ],
   "answer": [
    2,
    3
   ],
   "explanation": "From another namespace you need at least `SERVICE.NAMESPACE`; the full form is `search.shop.svc.cluster.local`. A bare `search` resolves only within the caller's own namespace (`media`)."
  },
  {
   "id": "d5-q3",
   "skill": "5.1.1",
   "type": "single",
   "difficulty": "medium",
   "question": "A StatefulSet needs DNS records that return each Pod's own IP instead of one virtual IP. Which Service do you create?",
   "options": [
    "A NodePort Service",
    "A LoadBalancer Service",
    "A headless Service with `clusterIP: None`",
    "An ExternalName Service"
   ],
   "answer": [
    2
   ],
   "explanation": "A headless Service has no virtual IP, so DNS returns the Pod IPs and gives StatefulSet Pods stable names. NodePort and LoadBalancer still use a ClusterIP."
  },
  {
   "id": "d5-q4",
   "skill": "5.1.2",
   "type": "single",
   "difficulty": "medium",
   "question": "`kubectl describe svc web` shows Endpoints `<none>`. Pods labelled `app=web` are Running but READY `0/1`. What is the cause?",
   "options": [
    "The Service type must be NodePort",
    "Pods that are not ready are left out of the endpoints",
    "The Service needs `targetPort: http`",
    "CoreDNS is down"
   ],
   "answer": [
    1
   ],
   "explanation": "Only ready Pods are added to a Service's endpoints, so a failing readiness probe leaves it empty even with matching labels. DNS problems would not change the endpoints list."
  },
  {
   "id": "d5-q5",
   "skill": "5.1.2",
   "type": "single",
   "difficulty": "hard",
   "question": "Service `pay` has `port: 80, targetPort: 8080`. Requests fail with connection refused. Endpoints list two Pod IPs on 8080. `kubectl logs` shows the app listening on 9090. What is the best fix?",
   "options": [
    "Change the Service `targetPort` to 9090",
    "Change the Service `port` to 9090",
    "Add a NetworkPolicy allowing port 80",
    "Restart CoreDNS"
   ],
   "answer": [
    0
   ],
   "explanation": "Traffic is forwarded to 8080 where nothing listens. The targetPort must match the app's port, 9090. Changing `port` only changes what clients dial, and a NetworkPolicy block would cause timeouts, not refusals."
  },
  {
   "id": "d5-q6",
   "skill": "5.1.2",
   "type": "single",
   "difficulty": "easy",
   "question": "Which command runs a throwaway Pod that fetches `http://api.shop` once and then deletes itself?",
   "options": [
    "`kubectl run t --rm -it --image=busybox:1.36 --restart=Never -- wget -qO- http://api.shop`",
    "`kubectl exec t --image=busybox -- wget http://api.shop`",
    "`kubectl create pod t --rm --image=busybox -- wget http://api.shop`",
    "`kubectl debug svc/api -- wget http://api.shop`"
   ],
   "answer": [
    0
   ],
   "explanation": "`kubectl run --rm -it --restart=Never` starts a Pod, attaches, and deletes it when the command ends. `kubectl exec` needs an existing Pod, and `kubectl create pod` does not exist."
  },
  {
   "id": "d5-q7",
   "skill": "5.2.1",
   "type": "multi",
   "difficulty": "medium",
   "question": "An Ingress rule uses `path: /api` with `pathType: Prefix`. Which request paths match? (Select TWO.)",
   "options": [
    "`/v1/api`",
    "`/API`",
    "`/api`",
    "`/api/v1/orders`",
    "`/apiv1`"
   ],
   "answer": [
    2,
    3
   ],
   "explanation": "Prefix matching works by whole path segments and is case-sensitive, so `/api` and `/api/v1/orders` match. `/apiv1` is a different segment, and `/v1/api` does not start with `/api`."
  },
  {
   "id": "d5-q8",
   "skill": "5.2.1",
   "type": "single",
   "difficulty": "medium",
   "question": "An Ingress for `shop.paperkite.test` is created, but `kubectl get ingress` shows no ADDRESS and requests never arrive. The cluster has an ingress-nginx controller with class `nginx`. The Ingress has no `ingressClassName` and there is no default class. What do you fix?",
   "options": [
    "Add `spec.ingressClassName: nginx`",
    "Change `pathType` to `Exact`",
    "Create a NodePort Service for the Ingress",
    "Use apiVersion `extensions/v1beta1`"
   ],
   "answer": [
    0
   ],
   "explanation": "Without a class (and no default IngressClass) no controller picks up the Ingress. The old extensions API is removed, and path type does not decide which controller handles it."
  },
  {
   "id": "d5-q9",
   "skill": "5.2.1",
   "type": "single",
   "difficulty": "easy",
   "question": "Which Ingress backend sends traffic to Service `web` on its port 80?",
   "options": [
    "`backend: {serviceName: web, servicePort: 80}`",
    "`backend: {service: {name: web, port: {number: 80}}}`",
    "`backend: {pod: {name: web, port: 80}}`",
    "`backend: {service: web:80}`"
   ],
   "answer": [
    1
   ],
   "explanation": "In `networking.k8s.io/v1` the backend is `service.name` plus `service.port.number` (or `.name`). `serviceName`/`servicePort` is the removed beta format."
  },
  {
   "id": "d5-q10",
   "skill": "5.3.1",
   "type": "single",
   "difficulty": "medium",
   "question": "Namespace `reports` has a default-deny egress policy. Pods can no longer resolve any Service name. What should you add?",
   "options": [
    "An ingress rule for port 80",
    "An egress rule allowing UDP and TCP port 53 to the DNS Pods",
    "A `hostNetwork: true` setting",
    "A ClusterRole for DNS"
   ],
   "answer": [
    1
   ],
   "explanation": "Denying all egress also blocks DNS queries to CoreDNS. Allowing port 53 (UDP and TCP) restores name resolution; ingress rules do not affect outbound traffic."
  },
  {
   "id": "d5-q11",
   "skill": "5.3.1",
   "type": "single",
   "difficulty": "hard",
   "question": "A NetworkPolicy on `app=db` has one `from` item that contains both `namespaceSelector: {matchLabels: {team: pay}}` and `podSelector: {matchLabels: {app: api}}`. Which traffic is allowed?",
   "options": [
    "Any Pod in namespaces labelled `team=pay`, plus `app=api` Pods in the policy's namespace",
    "Only Pods labelled `app=api` that are in namespaces labelled `team=pay`",
    "All traffic, because two selectors cancel out",
    "Only Pods labelled `app=api` in the policy's own namespace"
   ],
   "answer": [
    1
   ],
   "explanation": "Both selectors in the same `from` item are combined with AND. Writing them as two separate items would give the OR behaviour described in the first option."
  },
  {
   "id": "d5-q12",
   "skill": "5.3.1",
   "type": "single",
   "difficulty": "medium",
   "question": "Which policy denies all incoming traffic to every Pod in namespace `edge`?",
   "options": [
    "`spec: {podSelector: {}, policyTypes: [Ingress]}`",
    "`spec: {podSelector: {}, ingress: [{}]}`",
    "`spec: {podSelector: {matchLabels: {deny: all}}}`",
    "`spec: {policyTypes: [Egress]}`"
   ],
   "answer": [
    0
   ],
   "explanation": "An empty podSelector selects all Pods, and listing Ingress with no rules allows nothing in. `ingress: [{}]` is the opposite: one empty rule that allows all traffic."
  }
 ]
};
