/* Cloud Computing track — cheat sheet + mini project for all four levels (rendered by renderResource in player.js). */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Foundations',
      rows: [
        ['IaaS vs PaaS vs SaaS', 'The provider runs more of the stack each step: VMs → a platform for your code → finished software. Your data and access settings are always yours'],
        ['Regions &amp; Availability Zones', 'A region is a place on the map; its zones are separate data centres a few ms apart. Run at least 2 copies in different zones'],
        ['Load Balancing &amp; Auto Scaling', 'The load balancer sends requests only to targets that pass health checks; the scaling group adds or removes instances to hold a target'],
        ['Object vs Block vs File Storage', 'Object: files over HTTP, huge scale. Block: one VM’s disk. File: a folder many VMs share'],
        ['Serverless Functions', 'An event runs your function; it scales per request, bills per run and may have a cold start'],
        ['VPC Networking', 'Your private network: public subnets route to the internet, private ones go out through NAT; security groups decide what gets in']
      ]
    },
    {
      h: 'Intermediate',
      rows: [
        ['Scaling Policies: Warm-up &amp; Cooldown', 'Scaling acts on minutes of data: it waits for enough datapoints, gives new instances a warm-up, then pauses in a cooldown'],
        ['Managed Databases: Replicas &amp; Backups', 'A standby survives a zone failure, read replicas spread reads, and only backups (point-in-time restore) undo a mistake'],
        ['Queues &amp; Pub/Sub', 'A queue holds work until a worker is free and gives it back if the worker dies (make handlers idempotent; use a dead-letter queue); a topic copies one event to every subscriber'],
        ['Cloud Cost Basics', 'Bill = price × quantity × time. Rightsize, switch off, commit to the steady base, move cold data to cheaper tiers, watch data going out']
      ]
    },
    {
      h: 'Advanced',
      rows: [
        ['CDN &amp; Edge Caching', 'Edges near users cache content: one miss fetches from the origin, then fast hits until the TTL ends. Hashed file names: <code>max-age=31536000, immutable</code>; <code>index.html</code>: <code>no-cache</code>'],
        ['IAM &amp; Least Privilege', 'Explicit Deny → any Allow → otherwise implicit deny. Exact actions on exact resources; machines assume roles with temporary credentials'],
        ['Disaster Recovery', 'RPO = data you can lose, RTO = time until users are served again. Backup &amp; restore → pilot light → warm standby → active-active: more cost, smaller RPO/RTO']
      ]
    },
    {
      h: 'Real world',
      rows: [
        ['Migrating to the Cloud', 'Sort apps by the 6 Rs (retire, retain, repurchase, rehost, replatform, refactor); move chatty parts in one wave; copy data early, lower DNS TTL a day ahead, keep a way back'],
        ['Outage &amp; Postmortem', 'Timeline → TTD and impact → error budget used → “why” until you reach the system → action items with an owning team and a due date. No blame'],
        ['Many Accounts, One Organization', 'Separate accounts for prod, non-prod, security and sandboxes; guardrails at the root that no account admin can override; one sign-in, a role per account'],
        ['Finding Waste in a Cloud Bill', 'Give every dollar an owner (tags), join cost with usage to find idle resources, track cost per order, decide always-on vs pay-per-use with a break-even']
      ]
    },
    {
      h: 'Numbers to remember',
      rows: [
        ['99.9% a month', '≈ 43.2 minutes of allowed failure in 30 days; 99.95% ≈ 21.6; 99.99% ≈ 4.3'],
        ['1 Gbps', '≈ 125 MB/s ≈ 450 GB an hour, before overhead'],
        ['Latency', 'Inside a zone &lt; 1 ms; between zones ~1–2 ms; between regions tens to hundreds of ms'],
        ['Chatty calls', 'Extra delay ≈ calls per request × round-trip time: 20 × 30 ms = 600 ms'],
        ['A week', '168 hours; office hours (12 × 5) are only 60 of them'],
        ['Break-even', 'Fixed monthly cost ÷ price per unit of use']
      ]
    }
  ],
  project: {
    title: 'Plan, cost and stress-test a small cloud app',
    intro: 'Put the whole track into practice with a design you could defend in a review. You plan a small online shop (web, API, database, image storage, background jobs) for any cloud, then use a tiny Python calculator to check its availability, recovery targets and monthly cost. No cloud account, SDK or keys needed.',
    steps: [
      '<b>Pick the service model.</b> For each part (web, API, database, images, jobs, email) choose IaaS, PaaS, SaaS or serverless, and write one sentence on why.',
      '<b>Draw the network.</b> One region, two availability zones, a VPC with public subnets for the load balancer and private subnets for the app and database. Note what each security group lets in.',
      '<b>Plan scaling.</b> Choose a target metric and value for the app tier, a minimum of 2 instances (one per zone), a maximum, a warm-up and a cooldown.',
      '<b>Plan data.</b> A managed database with a standby in the second zone and point-in-time backups; images in object storage behind a CDN with hashed file names.',
      '<b>Add a queue.</b> Order e-mails and image resizing go through a queue with a dead-letter queue. Write down why the worker must be idempotent.',
      '<b>Write least-privilege access.</b> One role per component with only the actions it needs, and no long-lived keys. Sketch the accounts (prod, non-prod, security) and 2 guardrails.',
      '<b>Set RPO and RTO.</b> Decide what the business can lose, pick the cheapest DR strategy that meets it, and write the failover as 5 steps.',
      '<b>Run the calculator.</b> Fill the starter code with your components and prices. Check availability, minutes of downtime per month and monthly cost.',
      '<b>Review the bill.</b> Tag every component with an owner, compute cost per order for an expected number of orders, and name one always-on part you could make pay-per-use (with its break-even).'
    ],
    starter: [
      '# Pure Python: no cloud SDK, no keys. Replace the numbers with your own.',
      'COMPONENTS = {  # name: (monthly $ per copy, availability of one copy, copies, owner)',
      '    "load balancer": (25, 0.9999, 1, "platform"),',
      '    "app VM": (70, 0.995, 2, "shop"),        # one per zone',
      '    "database": (180, 0.9995, 1, "shop"),    # TODO: add a standby?',
      '    "object storage": (30, 0.9999, 1, None),  # TODO: owner',
      '}',
      'ORDERS_PER_MONTH = 20_000',
      '',
      'def availability(a, copies):',
      '    # parallel copies: down only if every copy is down',
      '    return 1 - (1 - a) ** copies',
      '',
      'def system_availability(components):',
      '    # in series: every part must be up',
      '    total = 1.0',
      '    for price, a, n, owner in components.values():',
      '        total *= availability(a, n)',
      '    return total',
      '',
      'def monthly_cost(components):',
      '    return sum(price * n for price, a, n, owner in components.values())',
      '',
      'def downtime_minutes(avail, days=30):',
      '    return days * 24 * 60 * (1 - avail)',
      '',
      'def pick_dr(rpo_min, rto_min):',
      '    # TODO: return the cheapest strategy that meets both targets',
      '    return None',
      '',
      'a = system_availability(COMPONENTS)',
      'cost = monthly_cost(COMPONENTS)',
      'print(f"availability {a:.4%}, ~{downtime_minutes(a):.0f} min down a month")',
      'print(f"monthly cost ${cost:,.0f}, ${cost / ORDERS_PER_MONTH:.3f} per order")',
      'print("no owner:", [n for n, c in COMPONENTS.items() if not c[3]])'
    ].join('\n'),
    lang: 'python',
    stretch: [
      '<b>Second region:</b> add a warm standby in another region. How much do availability and cost change, and is it worth it for this shop?',
      '<b>Game day:</b> write a postmortem for an imagined outage (a bad config change at 14:00). Compute time to detect, impact and error budget used, and list 3 action items with owning teams.',
      '<b>Migration plan:</b> imagine the shop runs on-prem today. Sort each part by the 6 Rs, group chatty parts into waves and estimate the first data copy time.',
      '<b>Growth test:</b> double the orders and add a third app VM. Does cost per order go up or down?'
    ]
  }
};
