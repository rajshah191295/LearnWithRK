/* Cloud Computing track — "Check yourself" quizzes and "Try it" tasks for the Advanced lessons
 * (cdn, iam-least-privilege, disaster-recovery). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'cdn': {
    quiz: [
      {
        q: 'A user in Tokyo asks for <code>app.js</code>. The Tokyo edge has no copy yet. What happens?',
        o: [
          'The request fails until someone uploads the file to the edge',
          'The user is sent straight to the origin, and the edge stays empty',
          'The edge fetches the file from the origin, keeps a copy for the TTL, and returns it',
          'The edge asks the London edge for its copy'
        ],
        a: 2,
        why: 'That is a cache <b>miss</b>: one slow trip to the origin (about 190 ms in the lesson). The edge then stores the copy for <code>max-age=3600</code>, so the next Tokyo request is a fast hit.'
      },
      {
        q: 'Tokyo already has a cached copy. A user in London asks for the same file. What does the London edge do?',
        o: [
          'Serves the Tokyo copy, because all edges share one cache',
          'Misses once and fetches the file from the origin: every edge has its own cache',
          'Rejects the request because the file is cached elsewhere',
          'Waits for the Tokyo TTL to run out'
        ],
        a: 1,
        why: 'Each edge location keeps its own copies. London and São Paulo each miss once, then serve their own users locally.'
      },
      {
        q: 'You deploy <code>app.js</code> v2 to the origin, but users still get v1. Why?',
        o: [
          'The origin did not save the new file',
          'Browsers never download JavaScript twice',
          'The CDN only updates once a day',
          'Each edge keeps serving its cached v1 until its TTL expires or the path is invalidated'
        ],
        a: 3,
        why: 'Cached copies stay valid for their <code>max-age</code>. To get v2 out now you purge the path with an <b>invalidation</b>, or better, use a new file name.'
      },
      {
        q: 'Why name files like <code>app.3f9a1c.js</code> and cache them for a year, while <code>index.html</code> uses <code>no-cache</code>?',
        o: [
          'Every new build makes a new file name, so old copies never need purging; index.html is checked each time and points to the new names',
          'Long names compress better',
          'Hashes stop people from reading the code',
          'The CDN refuses to cache files without a hash'
        ],
        a: 0,
        why: 'The content hash changes whenever the file changes. Users get the new name from the always-fresh <code>index.html</code>, and the old file can stay cached forever without harm.'
      }
    ],
    tryit: {
      task: 'Write <code>cache_stats(requests, ttl)</code>. <code>requests</code> is a list of <code>(t, edge)</code> pairs (time in seconds, edge name) for one file. Each edge has its own cache: a request is a <b>hit</b> if that edge fetched the file less than <code>ttl</code> seconds ago, otherwise it is a <b>miss</b> and the edge fetches it again. Return <code>(hits, misses)</code>.',
      hint: 'Keep a dict <code>fetched_at[edge]</code>. On each request, check <code>edge in fetched_at and t - fetched_at[edge] &lt; ttl</code>; on a miss, store <code>t</code>.',
      solution: [
        'def cache_stats(requests, ttl):',
        '    fetched_at = {}',
        '    hits = misses = 0',
        '    for t, edge in sorted(requests):',
        '        if edge in fetched_at and t - fetched_at[edge] < ttl:',
        '            hits += 1',
        '        else:',
        '            misses += 1',
        '            fetched_at[edge] = t',
        '    return hits, misses',
        '',
        'reqs = [(0, "tokyo"), (42, "tokyo"), (60, "london"),',
        '        (90, "tokyo"), (3700, "tokyo")]',
        'print(cache_stats(reqs, 3600))  # (2, 3)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'iam-least-privilege': {
    quiz: [
      {
        q: 'In what order is a request checked against the policies?',
        o: [
          'Allow first; a Deny only counts if no Allow matches',
          'Explicit Deny first, then any Allow, otherwise an implicit deny',
          'The statement written last in the file wins',
          'The most specific resource path wins, whatever its effect'
        ],
        a: 1,
        why: 'Any matching explicit Deny ends the check. If none matches, a matching Allow grants it. If nothing matches, the default is deny.'
      },
      {
        q: 'The policy allows <code>s3:GetObject</code> on <code>reports/*</code> and denies it on <code>reports/hr/*</code>. What happens to a read of <code>reports/hr/pay.csv</code>?',
        o: [
          'Allowed, because the Allow statement comes first',
          'Allowed, because both statements are about GetObject',
          'Denied, because an explicit Deny always beats an Allow',
          'It depends on who created the bucket'
        ],
        a: 2,
        why: 'The file matches both statements. An explicit Deny wins over any Allow, so the HR folder stays closed.'
      },
      {
        q: 'The same identity tries <code>s3:DeleteObject</code> on <code>reports/q3.csv</code>. No statement mentions DeleteObject. Result?',
        o: [
          'Denied: nothing allows it, so the implicit deny applies',
          'Allowed, because nothing denies it',
          'Allowed, because the identity can already read the file',
          'An error, because the policy is incomplete'
        ],
        a: 0,
        why: 'Everything starts as denied. Least privilege works because you only add the exact actions that are needed.'
      },
      {
        q: 'Why should a VM <b>assume a role</b> instead of storing an access key?',
        o: [
          'Roles are faster to evaluate',
          'Access keys cannot read storage buckets',
          'A role gives the VM admin rights automatically',
          'The role hands out temporary credentials that rotate on their own, so there is no long-lived secret to leak'
        ],
        a: 3,
        why: 'A long-lived key works until someone revokes it, even after it leaks into code or logs. Role credentials expire within hours and are never stored in the code.'
      }
    ],
    tryit: {
      task: 'Write <code>evaluate(statements, action, resource)</code>. Each statement is a dict with <code>effect</code> (<code>"Allow"</code> or <code>"Deny"</code>), <code>action</code> and <code>resource</code>, where <code>*</code> is a wildcard. Return <code>"DENY (explicit)"</code>, <code>"ALLOW"</code> or <code>"DENY (implicit)"</code>, using the same order as the lesson.',
      hint: 'Use <code>fnmatch.fnmatch(value, pattern)</code> for the wildcards. Check all Deny statements first, then the Allow statements.',
      solution: [
        'from fnmatch import fnmatch',
        '',
        'def matches(st, action, resource):',
        '    return fnmatch(action, st["action"]) and fnmatch(resource, st["resource"])',
        '',
        'def evaluate(statements, action, resource):',
        '    if any(s["effect"] == "Deny" and matches(s, action, resource) for s in statements):',
        '        return "DENY (explicit)"',
        '    if any(s["effect"] == "Allow" and matches(s, action, resource) for s in statements):',
        '        return "ALLOW"',
        '    return "DENY (implicit)"',
        '',
        'POLICY = [',
        '    {"effect": "Allow", "action": "storage:GetObject", "resource": "reports/*"},',
        '    {"effect": "Deny", "action": "storage:GetObject", "resource": "reports/hr/*"},',
        ']',
        'print(evaluate(POLICY, "storage:GetObject", "reports/q3.csv"))      # ALLOW',
        'print(evaluate(POLICY, "storage:DeleteObject", "reports/q3.csv"))   # DENY (implicit)',
        'print(evaluate(POLICY, "storage:GetObject", "reports/hr/pay.csv"))  # DENY (explicit)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'disaster-recovery': {
    quiz: [
      {
        q: 'Backups run at 10:00 and 12:00. The region fails at 13:30, and you restore from backup. How much data is lost?',
        o: ['None', '30 minutes', '1.5 hours: every write since the 12:00 backup', '3.5 hours'],
        a: 2,
        why: 'The data loss (RPO) is the time since the last good copy: 12:00 → 13:30 = 1.5 h.'
      },
      {
        q: 'The outage starts at 13:30 and the app serves users again at 15:30. What does this measure?',
        o: [
          'RTO, the downtime: 2 hours',
          'RPO, the data loss: 2 hours',
          'Replication lag',
          'The DNS TTL'
        ],
        a: 0,
        why: 'RTO is how long you are down, from the failure until users are served again.'
      },
      {
        q: 'Which strategy keeps a <b>small but running</b> copy of the whole system in the DR region?',
        o: ['Backup &amp; restore', 'Pilot light', 'Warm standby', 'Active-active'],
        a: 2,
        why: 'Pilot light keeps only the data copied with servers off. Warm standby runs a scaled-down copy that you scale up on failover. Active-active serves real traffic from both regions.'
      },
      {
        q: 'In the warm-standby setup, the database replicates <b>asynchronously</b> to the west region. What is the RPO after failover?',
        o: [
          'Zero: asynchronous replication never loses writes',
          'About the replication lag: a few seconds of the latest writes',
          'The 60 s DNS TTL',
          'The time since the last nightly backup'
        ],
        a: 1,
        why: 'Asynchronous replication runs a few seconds behind. Writes that had not reached the replica when east failed are lost, so RPO ≈ the lag.'
      }
    ],
    tryit: {
      task: 'Write <code>pick_strategy(rpo_min, rto_min)</code> that returns the <b>cheapest</b> DR strategy whose typical RPO and RTO both meet the targets (in minutes). Use this table, ordered from cheapest to priciest: backup &amp; restore (RPO 240, RTO 480), pilot light (10, 60), warm standby (1, 10), active-active (0, 0).',
      hint: 'Loop over the table in cost order and return the first row where <code>rpo &lt;= rpo_min and rto &lt;= rto_min</code>.',
      solution: [
        'STRATEGIES = [  # name, typical RPO min, typical RTO min (cheapest first)',
        '    ("backup & restore", 240, 480),',
        '    ("pilot light", 10, 60),',
        '    ("warm standby", 1, 10),',
        '    ("active-active", 0, 0),',
        ']',
        '',
        'def pick_strategy(rpo_min, rto_min):',
        '    for name, rpo, rto in STRATEGIES:',
        '        if rpo <= rpo_min and rto <= rto_min:',
        '            return name',
        '    return None',
        '',
        'print(pick_strategy(24 * 60, 24 * 60))  # backup & restore',
        'print(pick_strategy(15, 60))            # pilot light',
        'print(pick_strategy(5, 15))             # warm standby',
        'print(pick_strategy(0, 0))              # active-active'
      ].join('\n'),
      lang: 'python'
    }
  }
});
