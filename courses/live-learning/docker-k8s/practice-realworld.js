/* Docker & Kubernetes track: "Check yourself" quiz and "Try it" task for the Real world lessons.
 * Numbers match the lessons in realworld.js. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'crashloop-incident': {
    quiz: [
      { q: 'A pod shows CrashLoopBackOff with 5 restarts. What does the status itself tell you?', o: ['The image could not be pulled', 'The container keeps exiting and Kubernetes is waiting before the next restart', 'The node is out of memory', 'The readiness probe is failing'], a: 1,
        why: 'CrashLoopBackOff is the waiting between restarts of a container that keeps exiting. It says nothing about why; describe and logs --previous do.' },
      { q: 'The current container has just started and its logs are empty. Which command shows the crash message?', o: ['kubectl get events --watch', 'kubectl logs api-7d9f-x2k4p -f', 'kubectl logs api-7d9f-x2k4p --previous', 'kubectl top pod api-7d9f-x2k4p'], a: 2,
        why: '--previous reads the logs of the last terminated container, which is the one that crashed.' },
      { q: 'describe shows Last State: Terminated, Reason: Error, Exit Code: 1. What is most likely?', o: ['The app exited by itself with an error, for example a missing setting', 'The kernel killed it for using too much memory', 'The liveness probe killed it', 'The node was drained'], a: 0,
        why: 'Exit code 1 with Reason Error is the app quitting. An out-of-memory kill shows Reason OOMKilled and exit code 137.' },
      { q: 'Checkout is failing in production right after the v42 deploy. What is the best first action?', o: ['Debug the v42 code live until the cause is found', 'Delete the pods so they restart faster', 'Scale the Deployment to 10 replicas', 'Roll back with kubectl rollout undo, then investigate'], a: 3,
        why: 'Mitigate first: undo returns to the last working ReplicaSet in minutes (17 in the lesson). Find the root cause after users are safe.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> At 03:00 the <code>web</code> pods of KumoCart are in CrashLoopBackOff after a deploy. Write the commands you would run, in order, to (1) see the state, (2) find the reason, (3) stop the impact and (4) confirm it worked. Add one line for the postmortem action.',
      hint: 'Follow get → describe → logs --previous, then rollout undo and rollout status. The postmortem action should change the system (a check), not blame a person.',
      solution: [
        '$ kubectl get pods -l app=web',
        '$ kubectl describe pod <web-pod>      # exit code, reason, events',
        '$ kubectl logs <web-pod> --previous   # the crash message',
        '$ kubectl rollout history deploy/web',
        '$ kubectl rollout undo deploy/web',
        '$ kubectl rollout status deploy/web   # wait for Ready pods',
        '# postmortem action: CI validates required env vars before deploy'
      ].join('\n'),
      lang: 'shell'
    }
  },
  'requests-limits-oom': {
    quiz: [
      { q: 'A node has 2000m CPU allocatable. Each api pod requests 250m CPU and 256Mi memory; the node has 4096Mi. How many api pods fit?', o: ['16', '8', '4', '20'], a: 1,
        why: 'CPU allows 2000 ÷ 250 = 8 and memory allows 4096 ÷ 256 = 16. The smaller number wins: 8.' },
      { q: 'A container wants 700m CPU but its limit is 500m. What happens?', o: ['It is OOMKilled', 'It is evicted from the node', 'It is throttled to 500m and runs slower', 'The scheduler moves it to a bigger node'], a: 2,
        why: 'CPU is compressible: over the limit the container is throttled, not killed. Memory works differently.' },
      { q: 'A pod restarts with Reason OOMKilled and exit code 137. What does 137 mean?', o: ['128 + 9: the process got SIGKILL', 'The app returned error 137', 'The image is 137 MiB too large', 'The pod hit 137 restarts'], a: 0,
        why: 'Exit codes above 128 mean "killed by signal N − 128". 137 − 128 = 9, SIGKILL, which the kernel OOM killer sends.' },
      { q: 'Usage is 430Mi at p95 and peaks at 610Mi. Which setting fits best?', o: ['requests 256Mi, limits 512Mi', 'requests 128Mi, no limit', 'requests 610Mi, limits 610Mi', 'requests 512Mi, limits 768Mi'], a: 3,
        why: 'Request near normal use, limit above the real peak with headroom: 610 × 1.25 ≈ 762 → 768Mi. A limit at the peak itself kills on every slightly bigger peak.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> The KumoCart <code>worker</code> container uses 300m CPU and 700Mi memory at p95, and 900Mi at its peak. It is OOMKilled every night. Write the <code>resources</code> block you would set, and a one-line comment explaining each number.',
      hint: 'Requests near normal (p95) use. Memory limit above the peak with about 25% headroom. Keep a CPU request; a CPU limit is optional.',
      solution: [
        'resources:',
        '  requests:',
        '    cpu: 300m        # p95 CPU',
        '    memory: 768Mi    # p95 700Mi, rounded up',
        '  limits:',
        '    memory: 1152Mi   # peak 900Mi × 1.25 = 1125 → 1152',
        '# no CPU limit: over-use is shared, not throttled hard'
      ].join('\n'),
      lang: 'yaml'
    }
  },
  'autoscaling': {
    quiz: [
      { q: '3 replicas run at 150% of their CPU request; the target is 60%. How many replicas does the HPA want?', o: ['5', '6', '8', '9'], a: 2,
        why: 'ceil(3 × 150 ÷ 60) = ceil(7.5) = 8.' },
      { q: 'At 12:30, 16 replicas run at 58% against a 60% target. What does the HPA do?', o: ['Nothing: 58/60 is within the 10% tolerance', 'Scales down to 15', 'Scales up to 17', 'Scales to minReplicas'], a: 0,
        why: 'The ratio 0.97 is within 10% of 1.0, so the HPA keeps 16. This stops constant small changes.' },
      { q: 'The HPA asks for 13 pods but the nodes only fit 12. What adds capacity?', o: ['The HPA raises maxReplicas', 'The kubelet shrinks the pods', 'The scheduler overrides requests', 'The cluster autoscaler adds a node because a pod is Pending'], a: 3,
        why: 'The HPA only changes the replica count. The cluster autoscaler reacts to Pending pods by adding nodes, which takes minutes.' },
      { q: 'The sale ends at 13:00 and CPU falls to 20%, yet replicas stay at 16 until 13:05. Why?', o: ['The HPA is broken', 'The scale-down stabilization window (300 s) keeps the highest recent recommendation', 'Pods cannot be deleted while busy', 'maxReplicas is 16'], a: 1,
        why: 'Scale-down uses the highest recommendation of the last 300 s, so a short dip does not remove pods that are needed again soon.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> KumoCart runs a TV ad at 20:00. Last time the <code>api</code> HPA (min 2, max 10, target 60%) lagged for 4 minutes. Write the HPA you would use for the evening, and one line on what you would do before 20:00.',
      hint: 'Reacting takes minutes, so raise the floor before the spike. Check that maxReplicas is high enough for the expected load and that pods have CPU requests.',
      solution: [
        'apiVersion: autoscaling/v2',
        'kind: HorizontalPodAutoscaler',
        'metadata:',
        '  name: api',
        'spec:',
        '  scaleTargetRef:',
        '    apiVersion: apps/v1',
        '    kind: Deployment',
        '    name: api',
        '  minReplicas: 8          # pre-scaled at 19:30',
        '  maxReplicas: 24',
        '  metrics:',
        '  - type: Resource',
        '    resource:',
        '      name: cpu',
        '      target:',
        '        type: Utilization',
        '        averageUtilization: 60',
        '# 19:30: raise minReplicas, check spare node capacity',
        '# 21:30: set minReplicas back to 2'
      ].join('\n'),
      lang: 'yaml'
    }
  },
  'image-scanning': {
    quiz: [
      { q: 'The scan of the full python:3.12 image finds 206 issues, 17 of them fixable CRITICAL or HIGH. What does the gate do?', o: ['Passes, because most findings are LOW', 'Fails the build, because fixable CRITICAL/HIGH findings exist', 'Fails only if there are more than 100 findings', 'Pushes the image and opens a ticket'], a: 1,
        why: 'The gate counts CRITICAL and HIGH findings that have a fix. 17 > 0, so exit code 1 fails the job.' },
      { q: 'Moving to python:3.12-slim cut findings from 206 to 42. Why does that work?', o: ['The slim image hides findings from the scanner', 'Slim images are scanned with a different database', 'Fewer OS packages are installed, and most findings were in packages the app never used', 'Slim images use a newer Python language version'], a: 2,
        why: 'Findings come from installed packages. A smaller base has fewer of them: 80% fewer here, with no code change.' },
      { q: 'A HIGH finding is in an OS library with no fixed version yet. What is a good policy?', o: ['Record it with a review date and let the gate ignore unfixed findings', 'Block every deploy until a fix exists', 'Delete the library from the running container by hand', 'Lower its severity to LOW'], a: 0,
        why: 'Blocking forever on something nobody can fix teaches teams to bypass the scanner. Track it and review it on a date.' },
      { q: 'Why deploy api@sha256:4f1c… instead of api:v43?', o: ['Digests download faster', 'Tags are not allowed in Kubernetes', 'Digests make the image smaller', 'A digest names the exact bytes that were scanned; a tag can be pushed again with other contents'], a: 3,
        why: 'A digest is a hash of the image, so production runs exactly what passed the scan. A tag is just a movable label.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write the CI steps for the KumoCart <code>web</code> image: build it, fail on fixable CRITICAL or HIGH findings, save an SBOM, and push. Then write the Dockerfile lines that make it run as a non-root user on a pinned base.',
      hint: 'Use the scanner’s severity filter, ignore-unfixed and an exit code. For the Dockerfile, pin FROM with @sha256 and add a USER line with a numeric id.',
      solution: [
        'IMG=registry.kumocart.example/web:v18',
        '$ docker build -t $IMG .',
        '$ trivy image --severity CRITICAL,HIGH \\',
        '    --ignore-unfixed --exit-code 1 $IMG',
        '$ trivy image --format cyclonedx -o sbom.json $IMG',
        '$ docker push $IMG',
        '# Dockerfile',
        '# FROM node:22-slim@sha256:<digest>',
        '# USER 10001'
      ].join('\n'),
      lang: 'shell'
    }
  }
});
