/* DevOps track — "Check yourself" quizzes and "Try it" tasks for the advanced lessons (advanced.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'gitops': {
    quiz: [
      {
        q: 'In the lesson, how does the change <code>replicas: 3 → 5</code> reach the cluster?',
        o: [
          'The CI pipeline runs <code>kubectl apply</code> with admin credentials',
          'A reviewed PR merges to Git; the agent inside the cluster pulls the repo and applies it',
          'An engineer runs <code>kubectl scale</code> after the merge',
          'The cluster sends the new manifest back to Git'
        ],
        a: 1,
        why: 'GitOps is pull-based: the agent in the cluster watches Git and syncs. Nobody outside needs cluster credentials, and nobody ran kubectl.'
      },
      {
        q: 'Someone scales the Deployment to 2 by hand. With <code>selfHeal: true</code>, what happens?',
        o: [
          'Git is updated to say 2 replicas',
          'The cluster stays at 2 until the next PR',
          'The agent sees the drift and puts it back to the 5 replicas that Git says',
          'The Deployment is deleted'
        ],
        a: 2,
        why: 'Git is the single source of truth. selfHeal undoes manual drift, so a hand-made change does not survive. To change it for real, open a PR.'
      },
      {
        q: 'Image <code>web:1.5</code> starts failing. How does the lesson roll it back?',
        o: [
          '<code>git revert</code> the commit; the agent syncs the restored <code>web:1.4</code>',
          'Delete the failing pods by hand',
          'Edit the live Deployment in the cluster',
          'Wait for selfHeal to pick the last good image'
        ],
        a: 0,
        why: 'A rollback is just another commit. It is reviewed, recorded in history, and applied by the same agent as every other change.'
      },
      {
        q: 'What does <code>prune: true</code> do?',
        o: [
          'It deletes old Git branches',
          'It removes unused container images from nodes',
          'It deletes objects from the cluster when their manifests are removed from Git',
          'It limits how many pods can run'
        ],
        a: 2,
        why: 'Without prune, deleting a manifest from Git leaves the object running in the cluster. With it, the cluster matches Git in both directions.'
      }
    ],
    tryit: {
      task: 'Write <code>plan_sync(desired, actual, prune=True)</code>. Both are dicts from an object name to its spec (for example <code>{"web": {"replicas": 5}}</code>). Return a list of actions: <code>("create", name)</code> for objects only in <code>desired</code>, <code>("update", name)</code> when the spec differs, and <code>("delete", name)</code> for objects only in <code>actual</code>, but only when <code>prune</code> is on.',
      hint: 'Loop over <code>desired</code> for create/update, then over <code>actual</code> for names missing from <code>desired</code>. Sort the names so the output is stable.',
      solution: [
        'def plan_sync(desired, actual, prune=True):',
        '    actions = []',
        '    for name in sorted(desired):',
        '        if name not in actual:',
        '            actions.append(("create", name))',
        '        elif desired[name] != actual[name]:',
        '            actions.append(("update", name))',
        '    if prune:',
        '        for name in sorted(actual):',
        '            if name not in desired:',
        '                actions.append(("delete", name))',
        '    return actions',
        '',
        'git = {"web": {"replicas": 5}, "cache": {"replicas": 1}}',
        'live = {"web": {"replicas": 2}, "old-job": {"replicas": 1}}',
        'print(plan_sync(git, live))',
        '# [(\'create\', \'cache\'), (\'update\', \'web\'), (\'delete\', \'old-job\')]'
      ].join('\n'),
      lang: 'python'
    }
  },

  'k8s-autoscaling': {
    quiz: [
      {
        q: 'The HPA target is 60% CPU. 3 pods average 90%. How many replicas does it want?',
        o: ['3', '4', '5', '6'],
        a: 2,
        why: 'desired = ceil(current × metric / target) = ceil(3 × 90 / 60) = ceil(4.5) = 5.'
      },
      {
        q: 'Why was <b>web-5</b> Pending, and what fixed it?',
        o: [
          'Its image was missing; the HPA rebuilt it',
          'No node had room for it; the cluster autoscaler added a node',
          'It failed its health check; the kubelet restarted it',
          'The HPA hit maxReplicas; an engineer raised the limit'
        ],
        a: 1,
        why: 'The HPA adds pods, but pods need space on a node. When the scheduler cannot place a pod, the cluster autoscaler adds a node.'
      },
      {
        q: 'Load drops to 30%, but the HPA waits 300 seconds before scaling down. Why?',
        o: [
          'Scaling down is more expensive than scaling up',
          'To avoid flapping: a short dip should not remove pods that are needed again a minute later',
          'Kubernetes can only scale once every 5 minutes',
          'The metrics API is slow to report low values'
        ],
        a: 1,
        why: 'The stabilization window makes scale-down cautious. Removing pods too fast and adding them back causes churn and cold starts.'
      },
      {
        q: 'CPU <b>utilisation</b> in the HPA is a percentage of what?',
        o: [
          'The node’s total CPU',
          'The pod’s CPU <code>requests</code>',
          'The pod’s CPU <code>limits</code>',
          'The whole cluster’s CPU'
        ],
        a: 1,
        why: 'Utilization is measured against <code>resources.requests.cpu</code>. Without requests the HPA cannot compute a percentage, so pods must set them.'
      }
    ],
    tryit: {
      task: 'Write <code>desired_replicas(current, metric, target, min_r, max_r)</code> using the HPA formula, clamped between <code>min_r</code> and <code>max_r</code>. Then check: 3 pods at 90% with target 60% → 5; 5 pods at 30% → 3; 8 pods at 100% with max 10 → 10 (not 14).',
      hint: '<code>math.ceil(current * metric / target)</code>, then <code>max(min_r, min(max_r, value))</code>.',
      solution: [
        'import math',
        '',
        'def desired_replicas(current, metric, target, min_r=2, max_r=10):',
        '    want = math.ceil(current * metric / target)',
        '    return max(min_r, min(max_r, want))',
        '',
        'print(desired_replicas(3, 90, 60))    # 5',
        'print(desired_replicas(5, 30, 60))    # 3',
        'print(desired_replicas(8, 100, 60))   # 10 (formula says 14)',
        'print(desired_replicas(2, 10, 60))    # 2 (never below min)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'chaos-engineering': {
    quiz: [
      {
        q: 'How does the lesson define <b>steady state</b>?',
        o: [
          'All servers have CPU below 50%',
          'No errors appear in the logs',
          'What users feel: success rate at least 99.9% and p95 latency under 300 ms',
          'The recs service answers every call'
        ],
        a: 2,
        why: 'Steady state is a user-facing measure (the SLO). The experiment asks whether users still get that while a fault is injected.'
      },
      {
        q: 'Why is the fault injected only on <b>web-3</b> (about 5% of users), with an automatic abort?',
        o: [
          'To keep the <b>blast radius</b> small, so a weakness hurts few users and stops quickly',
          'Because web-3 is the oldest server',
          'Because chaos tools can only target one pod',
          'To make the results easier to graph'
        ],
        a: 0,
        why: 'Start small and stop fast. When success fell below 99.5%, the experiment aborted itself and the fault was removed.'
      },
      {
        q: 'What weakness did the experiment find?',
        o: [
          'recs was out of memory',
          'Calls to recs had no timeout, so web workers waited and requests piled up',
          'The database was too slow',
          'The load balancer sent all traffic to web-3'
        ],
        a: 1,
        why: 'With no timeout, every worker blocked on the slow recs call. p95 rose to 1.9 s and success fell to 96.2% from one slow dependency.'
      },
      {
        q: 'Once the <b>circuit breaker</b> is open, what happens to calls to recs?',
        o: [
          'They are retried until recs answers',
          'They fail fast to the fallback (popular items) without calling recs, until the recovery timeout',
          'They are queued and sent later',
          'They are sent to another region'
        ],
        a: 1,
        why: 'After 5 failures the breaker opens and stops calling the sick service. Users get cached popular items quickly instead of waiting, and recs gets time to recover.'
      }
    ],
    tryit: {
      task: 'Write a small <code>Breaker</code> class with <code>failure_threshold</code> and <code>recovery_timeout</code> (seconds). <code>call(fn, fallback, now)</code> runs <code>fn()</code>; after <code>failure_threshold</code> failures in a row the breaker opens and returns <code>fallback()</code> without calling <code>fn</code>, until <code>recovery_timeout</code> has passed. A success resets the count.',
      hint: 'Keep <code>failures</code> and <code>opened_at</code>. If open and <code>now - opened_at &lt; recovery_timeout</code>, return the fallback straight away. Pass <code>now</code> in so you can test without waiting.',
      solution: [
        'class Breaker:',
        '    def __init__(self, failure_threshold=5, recovery_timeout=30):',
        '        self.limit, self.wait = failure_threshold, recovery_timeout',
        '        self.failures, self.opened_at = 0, None',
        '',
        '    def call(self, fn, fallback, now):',
        '        if self.opened_at is not None:',
        '            if now - self.opened_at < self.wait:',
        '                return fallback()          # open: fail fast',
        '            self.opened_at = None           # half-open: try once',
        '        try:',
        '            result = fn()',
        '        except Exception:',
        '            self.failures += 1',
        '            if self.failures >= self.limit:',
        '                self.opened_at = now',
        '            return fallback()',
        '        self.failures = 0',
        '        return result',
        '',
        'def slow_recs():',
        '    raise TimeoutError("recs took > 200 ms")',
        '',
        'b = Breaker()',
        'for t in range(7):',
        '    print(t, b.call(slow_recs, lambda: "popular items", now=t), b.opened_at)',
        '# opens at t=4; t=5 and t=6 return the fallback without calling recs'
      ].join('\n'),
      lang: 'python'
    }
  }
});
