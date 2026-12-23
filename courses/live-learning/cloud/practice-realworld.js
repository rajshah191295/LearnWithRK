/* Cloud Computing track — "Check yourself" quizzes and "Try it" tasks for the Real-world lessons
 * (cl-migration-case, cl-outage-postmortem, cl-multi-account, cl-cost-optimisation). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'cl-migration-case': {
    quiz: [
      {
        q: 'During discovery, Harbor Tickets finds <code>reports-v1</code> has had no users for 90 days. Which of the 6 Rs fits?',
        o: ['Rehost', 'Retire', 'Retain', 'Replatform'],
        a: 1,
        why: 'An app nobody uses should not be moved at all. Retiring it cuts cost and scope; discovery often finds 10–20% of such apps.'
      },
      {
        q: 'Why do web, api and db move in the <b>same</b> wave?',
        o: [
          'They were all written in the same language',
          'Moving them together gets a bigger discount',
          'api sends db 20 queries per page: split across a 30 ms WAN that adds 600 ms per page, in one region only 20 ms',
          'A cloud database cannot be reached from on-prem at all'
        ],
        a: 2,
        why: 'Chatty parts must stay close. Each query pays the round trip, so 20 × 30 ms = 600 ms of extra delay on every page if they are split.'
      },
      {
        q: 'Why lower the DNS TTL from 3600 s to 60 s a day <b>before</b> the cutover?',
        o: [
          'So that after the switch, clients drop the old address within a minute instead of up to an hour',
          'Because cloud DNS only accepts TTLs of 60 s',
          'To make the data copy faster',
          'To stop users from visiting during the cutover'
        ],
        a: 0,
        why: 'Resolvers cache an answer for its TTL. Lowering it early means the old 3600 s answers have expired by cutover night, so the switch spreads in about a minute.'
      },
      {
        q: 'The first full copy of 400 GB over 1 Gbps takes about 53 minutes. Roughly how long would <b>2 TB</b> take on the same link?',
        o: ['About 27 minutes', 'About 4.4 hours', 'About 16 hours', 'About 2 days'],
        a: 1,
        why: '2,000 GB × 8 = 16,000 Gb; at 1 Gb per second that is 16,000 s ≈ 4.4 hours. That is why you copy early and then replicate only the changes.'
      }
    ],
    tryit: {
      task: 'Write <code>move_groups(apps)</code>. <code>apps</code> is a list of <code>(name, calls)</code> pairs, where <code>calls</code> is the name of an app it talks to, or <code>None</code>. Apps that call each other, directly or through others, must move together. Return a list of groups (sets of names).',
      hint: 'Start with one group per app. For each pair <code>(a, b)</code> with a call, merge the group of a with the group of b. A dict from name to group works; so does union-find.',
      solution: [
        'def move_groups(apps):',
        '    group = {name: {name} for name, _ in apps}',
        '    for name, calls in apps:',
        '        if calls and group[name] is not group[calls]:',
        '            merged = group[name] | group[calls]',
        '            for n in merged:',
        '                group[n] = merged',
        '    out = []',
        '    for g in group.values():',
        '        if g not in out:',
        '            out.append(g)',
        '    return out',
        '',
        'APPS = [("web", "api"), ("api", "db"), ("db", None),',
        '        ("mail", None), ("payroll", None)]',
        'print(move_groups(APPS))',
        '# [{\'web\', \'api\', \'db\'}, {\'mail\'}, {\'payroll\'}]  (set order may vary)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'cl-outage-postmortem': {
    quiz: [
      {
        q: 'Impact started at 14:04 and the alert fired at 14:09. What is the time to detect (TTD)?',
        o: ['4 minutes', '5 minutes', '9 minutes', '29 minutes'],
        a: 1,
        why: 'TTD runs from the start of user impact to the moment someone is alerted: 14:09 − 14:04 = 5 minutes.'
      },
      {
        q: 'A 99.9% SLO over 30 days allows 43.2 minutes of failure. How much does a <b>99.95%</b> SLO allow?',
        o: ['4.3 minutes', '21.6 minutes', '43.2 minutes', '86.4 minutes'],
        a: 1,
        why: '30 × 24 × 60 × 0.0005 = 21.6 minutes. Halving the allowed failure rate halves the budget.'
      },
      {
        q: 'Which root-cause statement fits a <b>blameless</b> postmortem?',
        o: [
          'The engineer typed the wrong path',
          'The on-call person was too slow',
          'A load-balancer change could reach production with no staging test and no canary',
          'Nobody was careful enough'
        ],
        a: 2,
        why: 'Blameless reviews look for the gap in the system that let a normal slip reach every user. Fixing that gap protects against the next person’s slip too.'
      },
      {
        q: 'Which action item would most shorten time to detect for this outage?',
        o: [
          'Ask engineers to be more careful',
          'Alert as soon as healthy targets behind the load balancer drop below 2',
          'Raise the error-rate threshold to 20%',
          'Hold a longer postmortem meeting'
        ],
        a: 1,
        why: 'The healthy-target count dropped to 0 at 14:04, minutes before the error-rate alert. Alerting on that direct cause catches it almost at once.'
      }
    ],
    tryit: {
      task: 'Write <code>review(T, rpm, slo, days=30)</code>. <code>T</code> maps event names to minutes after the start, and holds at least <code>impact</code>, <code>alert</code> and <code>healthy</code>. Return a dict with <code>ttd</code>, <code>impact_min</code>, <code>failed</code> (requests), <code>budget_min</code> and <code>burned_pct</code> (rounded).',
      hint: 'budget = days × 24 × 60 × (1 − slo). burned = impact / budget × 100.',
      solution: [
        'def review(T, rpm, slo, days=30):',
        '    impact = T["healthy"] - T["impact"]',
        '    budget = days * 24 * 60 * (1 - slo)',
        '    return {',
        '        "ttd": T["alert"] - T["impact"],',
        '        "impact_min": impact,',
        '        "failed": impact * rpm,',
        '        "budget_min": round(budget, 1),',
        '        "burned_pct": round(impact / budget * 100),',
        '    }',
        '',
        'T = {"change": 0, "impact": 4, "alert": 9, "ack": 12,',
        '     "rollback": 31, "healthy": 33}',
        'print(review(T, 1500, 0.999))',
        '# {\'ttd\': 5, \'impact_min\': 29, \'failed\': 43500,',
        '#  \'budget_min\': 43.2, \'burned_pct\': 67}'
      ].join('\n'),
      lang: 'python'
    }
  },

  'cl-multi-account': {
    quiz: [
      {
        q: 'What is the main reason to put prod and dev in <b>separate accounts</b>?',
        o: [
          'Separate accounts make every service cheaper',
          'An account is a hard boundary: a mistake or leaked key in dev cannot reach prod',
          'Only one region is allowed per account',
          'It removes the need for any permissions inside each account'
        ],
        a: 1,
        why: 'Resources, permissions, quotas and the bill are all scoped to an account, so the blast radius of anything that goes wrong stays inside it.'
      },
      {
        q: 'An admin in <code>app-dev</code> tries to stop audit logging. Their role allows every action. What happens?',
        o: [
          'Allowed, because admins can do anything in their account',
          'Allowed, but a warning is logged',
          'Denied: the organization guardrail sits above every role in every account',
          'Denied only if it happens in prod'
        ],
        a: 2,
        why: 'A guardrail at the root is an outer limit. No Allow inside an account can get past it, so audit logging cannot be switched off anywhere.'
      },
      {
        q: 'Where should Lumen Health keep its audit logs?',
        o: [
          'In each workload account, next to the resources they describe',
          'On the laptop of the security lead',
          'In a separate log-archive account that workload admins cannot change or delete',
          'In the sandbox accounts, because they are cheap'
        ],
        a: 2,
        why: 'If logs live where an attacker has admin rights, the attacker can delete them. A separate, write-once archive keeps the record safe.'
      },
      {
        q: 'Developers have <b>admin</b> in app-dev and <b>read-only</b> in app-prod. A developer’s sign-in is stolen. What can the attacker do in prod?',
        o: [
          'Read prod resources, but not change or delete them',
          'Delete any prod table',
          'Nothing at all, because prod has no roles',
          'Switch off the guardrails'
        ],
        a: 0,
        why: 'Access follows the role per account. A stolen developer identity gets read-only in prod: bad, but far smaller than full admin. Guardrails still apply on top.'
      }
    ],
    tryit: {
      task: 'Write <code>check(account, role, action, region)</code> for Lumen Health. Return <code>"DENY (guardrail)"</code> if the action is <code>"stop-audit-logging"</code>, if the region is not <code>eu-1</code> or <code>eu-2</code>, or if the action is <code>"make-public"</code> in <code>app-prod</code>. Otherwise allow only if the role permits it: <code>admin</code> allows everything, <code>read-only</code> allows only actions starting with <code>"read"</code>. Return <code>"ALLOW"</code> or <code>"DENY (role)"</code>.',
      hint: 'Check guardrails first, in any order: they win over every role. Then look at the role.',
      solution: [
        'REGIONS = {"eu-1", "eu-2"}',
        '',
        'def check(account, role, action, region):',
        '    if action == "stop-audit-logging":',
        '        return "DENY (guardrail)"',
        '    if region not in REGIONS:',
        '        return "DENY (guardrail)"',
        '    if action == "make-public" and account == "app-prod":',
        '        return "DENY (guardrail)"',
        '    if role == "admin":',
        '        return "ALLOW"',
        '    if role == "read-only" and action.startswith("read"):',
        '        return "ALLOW"',
        '    return "DENY (role)"',
        '',
        'print(check("app-dev", "admin", "stop-audit-logging", "eu-1"))  # DENY (guardrail)',
        'print(check("app-staging", "admin", "start-vm", "us-3"))        # DENY (guardrail)',
        'print(check("app-prod", "read-only", "drop-table", "eu-1"))     # DENY (role)',
        'print(check("app-dev", "admin", "drop-table", "eu-1"))          # ALLOW'
      ].join('\n'),
      lang: 'python'
    }
  },

  'cl-cost-optimisation': {
    quiz: [
      {
        q: 'Only 52% of Kumo Mart’s spend has a team tag. Why is that the first thing to fix?',
        o: [
          'Untagged resources cost more per hour',
          'Without an owner, nobody can say whether a resource is still needed, so nobody switches it off',
          'The provider refuses to bill untagged resources',
          'Tags make resources run faster'
        ],
        a: 1,
        why: 'Waste survives in lines nobody owns. A tag policy plus owners found from creation logs turns “$19,100 unknown” into questions a team can answer.'
      },
      {
        q: 'How did Kumo Mart find the $6,700 of waste?',
        o: [
          'By deleting the three most expensive resources',
          'By cutting every team’s budget by the same share',
          'By joining the bill with usage: three resources had zero requests in 30 days',
          'By moving everything to a cheaper region'
        ],
        a: 2,
        why: 'Cost data alone does not show waste. Put each line next to its traffic or CPU, and idle resources stand out. Owners then get notice before deletion.'
      },
      {
        q: 'Next month the bill rises from $40,000 to $46,000 while orders rise from 200,000 to 260,000. What happened to cost per order?',
        o: [
          'It fell from $0.20 to about $0.177: healthy growth',
          'It rose by 15%, so there is new waste',
          'It stayed at $0.20',
          'It cannot be known without the bill by service'
        ],
        a: 0,
        why: '$46,000 ÷ 260,000 ≈ $0.177. The total went up, but each order became cheaper to serve.'
      },
      {
        q: 'An always-on cluster costs $6,000 a month; a pay-per-scan service costs $5 per TB. Above what monthly scan volume is the cluster cheaper?',
        o: ['300 TB', '1,000 TB', '6,000 TB', '1,200 TB'],
        a: 3,
        why: 'Break-even = $6,000 ÷ $5 per TB = 1,200 TB. Kumo Mart scans 1,000 TB, or 300 TB after partitioning, so pay-per-scan wins, with a scan limit per query.'
      }
    ],
    tryit: {
      task: 'Write <code>audit(resources, orders)</code>. Each resource is <code>(name, owner, cost, requests_30d)</code>, where <code>owner</code> may be <code>None</code>. Return a dict with <code>owned_pct</code> (share of cost with an owner, rounded), <code>idle</code> (names with 0 requests), <code>idle_cost</code>, and <code>per_order</code> (bill after removing idle resources ÷ orders, rounded to 3 places).',
      hint: 'Sum the costs with list comprehensions; filter on <code>owner</code> and on <code>requests_30d == 0</code>.',
      solution: [
        'def audit(resources, orders):',
        '    bill = sum(c for _, _, c, _ in resources)',
        '    owned = sum(c for _, o, c, _ in resources if o)',
        '    idle = [(n, c) for n, _, c, r in resources if r == 0]',
        '    idle_cost = sum(c for _, c in idle)',
        '    return {',
        '        "owned_pct": round(owned / bill * 100),',
        '        "idle": [n for n, _ in idle],',
        '        "idle_cost": idle_cost,',
        '        "per_order": round((bill - idle_cost) / orders, 3),',
        '    }',
        '',
        'RES = [("shop-web", "shop", 9800, 4.1e6), ("shop-db", "shop", 7200, 4.1e6),',
        '       ("search", "search", 6400, 2.2e6), ("analytics", "data", 6000, 9e3),',
        '       ("old-staging", "shop", 3100, 0), ("load-test", "search", 2400, 0),',
        '       ("cdn-egress", "shop", 3900, 3.8e6), ("disks-x7", None, 1200, 0)]',
        'print(audit(RES, 200_000))',
        '# {\'owned_pct\': 97, \'idle\': [\'old-staging\', \'load-test\', \'disks-x7\'],',
        '#  \'idle_cost\': 6700, \'per_order\': 0.167}'
      ].join('\n'),
      lang: 'python'
    }
  }
});
