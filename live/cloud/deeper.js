/* Cloud Computing track — "Go deeper" notes for every lesson (core + advanced). */
window.LL_DEEPER = {
  'service-models': {
    facts: [
      ['IaaS', 'you get VMs, disks, networks; you manage the OS, runtime, app and data (e.g. EC2, Azure VMs, Compute Engine)'],
      ['PaaS', 'the provider runs OS and runtime; you deploy code and own app + data (e.g. Elastic Beanstalk, App Service, App Engine)'],
      ['SaaS', 'a finished application; you manage users, settings and your data (e.g. email, CRM, office suites)'],
      ['Always yours', 'your <b>data</b>, identities and access configuration — in every model']
    ],
    pitfalls: [
      'Assuming “managed” means “secured”: misconfigured access to your data is still your responsibility.',
      'Choosing IaaS by default and then hand-maintaining OS patching that a PaaS would do for you.',
      'Ignoring lock-in: higher-level services are faster to build on but harder to move.'
    ],
    uses: [
      'IaaS for lift-and-shift migrations and software needing OS-level control.',
      'PaaS for web apps and APIs where teams just want to ship code.',
      'SaaS for commodity needs (email, chat, HR) where building in-house adds no value.'
    ],
    interview: [
      { q: 'What is the shared responsibility model?', a: 'The provider secures the layers it runs (“security <b>of</b> the cloud”: facilities, hardware, hypervisor, and more as you move up to PaaS/SaaS); you secure what you put in it (“security <b>in</b> the cloud”: data, identities, configuration).' },
      { q: 'Who patches the guest OS on a VM vs on a PaaS?', a: 'On IaaS you patch the guest OS yourself; on PaaS the provider patches the OS and runtime, and you only update your application and its dependencies.' }
    ]
  },

  'regions-zones': {
    facts: [
      ['Region', 'a geographic area with its own independent set of data centers and services'],
      ['Availability zone', 'one or more isolated data centers in a region, with separate power, cooling and networking'],
      ['Latency', 'low single-digit ms between zones in a region; tens to hundreds of ms between regions'],
      ['Scope', 'a zone failure is survived by <b>multi-AZ</b>; a region failure needs <b>multi-region</b>']
    ],
    pitfalls: [
      'Running every instance in one zone — one data-center issue takes the whole app down.',
      'Spreading app servers across zones but leaving the database single-AZ.',
      'Forgetting data-residency rules: the region choice decides where data legally lives.',
      'Paying unexpected cross-AZ / cross-region data transfer charges.'
    ],
    uses: [
      'Multi-AZ databases with a synchronous standby that fails over automatically.',
      'Auto scaling groups and load balancers spread across 2–3 zones.',
      'Choosing a region close to users for latency, or in-country for compliance.'
    ],
    interview: [
      { q: 'Why replicate synchronously across zones but often asynchronously across regions?', a: 'Zones are close (a few ms apart), so waiting for a sync write is cheap; regions are far apart, so sync writes would add large latency to every request — async replication trades a small RPO for speed.' },
      { q: 'How many zones should a production app use?', a: 'At least two, commonly three, so it survives one zone failing while still having enough capacity in the remaining zones.' }
    ]
  },

  'load-balancing': {
    facts: [
      ['L4 vs L7', 'L4 routes TCP/UDP connections; L7 understands HTTP (paths, hosts, headers, TLS termination)'],
      ['Health checks', 'unhealthy targets are taken out of rotation after N failed probes and re-added when healthy'],
      ['Auto scaling', 'keeps min ≤ desired ≤ max instances, adding/removing on metrics like CPU or requests per target'],
      ['Equivalents', 'AWS ALB/NLB + Auto Scaling groups · Azure Load Balancer/App Gateway + VM Scale Sets · GCP Cloud Load Balancing + MIGs']
    ],
    pitfalls: [
      'A health check that only checks “process is up” — the instance passes while its database connection is broken.',
      'A health check that checks every dependency — one slow dependency marks the whole fleet unhealthy.',
      'Storing sessions on the instance, so scale-in or failover logs users out (use a shared store).',
      'Scaling on CPU when the bottleneck is something else (connections, queue depth).'
    ],
    uses: [
      'Spreading web traffic across instances in several availability zones.',
      'Blue/green and canary deploys by shifting weight between target groups.',
      'Absorbing daily traffic peaks with scheduled or target-tracking scaling.'
    ],
    interview: [
      { q: 'What does connection draining (deregistration delay) do?', a: 'When an instance is removed, the load balancer stops sending it new requests but lets in-flight requests finish for a set time before it is detached.' },
      { q: 'Target tracking vs step scaling?', a: 'Target tracking keeps a metric near a target value (e.g. 50% CPU) and computes the adjustments itself; step scaling adds or removes fixed amounts when alarm thresholds are crossed.' }
    ]
  },

  'storage-types': {
    facts: [
      ['Object', 'whole objects by key over HTTP API; virtually unlimited, very durable (e.g. S3, Blob Storage, Cloud Storage)'],
      ['Block', 'a raw disk attached to one VM, low latency, holds a filesystem (e.g. EBS, Managed Disks, Persistent Disk)'],
      ['File', 'a shared POSIX/SMB filesystem mounted by many machines (e.g. EFS/FSx, Azure Files, Filestore)'],
      ['Durability', 'object stores are designed for 11 nines by storing copies across multiple zones']
    ],
    pitfalls: [
      'Treating object storage like a filesystem: no in-place edits or appends — you rewrite the whole object.',
      'Running a database on object storage instead of block storage.',
      'Leaving a bucket publicly readable by accident.',
      'Assuming a block volume survives a zone failure — it lives in one zone; take snapshots.'
    ],
    uses: [
      'Object: backups, data lakes, static websites, media, logs.',
      'Block: VM boot disks and databases.',
      'File: shared content directories, home folders, lift-and-shift apps expecting NFS/SMB.'
    ],
    interview: [
      { q: 'When would you pick file storage over block storage?', a: 'When several machines must read and write the same files at once; a block volume is normally attached to a single instance.' },
      { q: 'How do storage classes save money on object storage?', a: 'Infrequently accessed or archive classes charge less per GB but more (or with delay) per retrieval; lifecycle rules move objects to them automatically as they age.' }
    ]
  },

  'serverless': {
    facts: [
      ['Model', 'run a function per event; the platform provisions, scales and patches (e.g. Lambda, Azure Functions, Cloud Run functions)'],
      ['Billing', 'per request plus compute time (GB-seconds); nothing when idle'],
      ['Cold start', 'first request on a new instance loads runtime + code: tens of ms to seconds'],
      ['Limits', 'max execution time (15 min on Lambda), memory caps, concurrency quotas']
    ],
    pitfalls: [
      'Keeping state in the function instance — instances are created and destroyed at will.',
      'Huge deployment packages and heavy init code that make cold starts slow.',
      'Unbounded scale-out overwhelming a database with connections (use pooling or a proxy).',
      'Steady high traffic can cost more than always-on containers or VMs.'
    ],
    uses: [
      'Event processing: file uploads, queue messages, database change streams.',
      'Spiky or low-traffic APIs and webhooks.',
      'Scheduled jobs (cron) and glue between managed services.'
    ],
    interview: [
      { q: 'How do you reduce cold starts?', a: 'Keep packages small and init light, pick a fast-starting runtime, and reuse connections across invocations; for latency-critical paths use provisioned (pre-warmed) concurrency.' },
      { q: 'What does “scale to zero” mean for cost and latency?', a: 'With no traffic no instances run, so you pay nothing; the trade-off is that the next request may hit a cold start.' }
    ]
  },

  'vpc-networking': {
    facts: [
      ['VPC', 'your private network in a region, defined by a CIDR block such as <code>10.0.0.0/16</code>'],
      ['Public subnet', 'its route table sends <code>0.0.0.0/0</code> to an <b>internet gateway</b>'],
      ['Private subnet', 'default route to a <b>NAT gateway</b>: outbound-only internet, no inbound'],
      ['Security group', 'stateful allow-list on an instance/ENI; return traffic is allowed automatically'],
      ['Network ACL', 'stateless subnet-level rules with allow and deny, evaluated in order']
    ],
    pitfalls: [
      'Putting databases in a public subnet “temporarily”.',
      'Opening SSH/RDP to <code>0.0.0.0/0</code> instead of using a bastion or session manager.',
      'Overlapping CIDR ranges that later block VPC peering or VPN connections.',
      'One NAT gateway in one zone — a zone outage cuts outbound access for all private subnets.'
    ],
    uses: [
      'Three-tier apps: load balancer in public subnets, app and DB in private subnets.',
      'Connecting on-prem networks via VPN or dedicated links.',
      'Private endpoints so traffic to managed services never crosses the internet.'
    ],
    interview: [
      { q: 'What makes a subnet public?', a: 'Its route table has a route to an internet gateway (and instances have public IPs); there is no “public” flag on the subnet itself.' },
      { q: 'Security group vs network ACL?', a: 'Security groups are stateful, allow-only and attach to instances; NACLs are stateless, support deny rules and apply to a whole subnet, so return traffic must be allowed explicitly.' }
    ]
  },

  'cdn': {
    facts: [
      ['Edge location', 'a cache close to users; requests are routed to the nearest one (anycast / DNS)'],
      ['Miss → hit', 'a miss fetches from the origin and stores a copy; later requests are served from the edge'],
      ['Freshness', '<code>Cache-Control: max-age</code> / <code>s-maxage</code> set the TTL; <code>no-store</code> disables caching'],
      ['Invalidation', 'purges paths at all edges; usually slower and may be billed — prefer versioned file names'],
      ['Equivalents', 'CloudFront · Azure Front Door / CDN · Cloud CDN']
    ],
    pitfalls: [
      'Caching personalised responses (e.g. keyed only by URL while the response depends on a cookie) — users see each other’s data.',
      'Long TTLs on <code>index.html</code>, so users keep loading old asset references after a deploy.',
      'Cache keys including every query string or header, which destroys the hit ratio.',
      'Forgetting the origin must handle the full load if the cache is purged or cold.'
    ],
    uses: [
      'Static assets (JS, CSS, images, video segments) for global sites.',
      'Shielding an origin from traffic spikes and absorbing DDoS at the edge.',
      'Terminating TLS close to users and caching API GET responses with short TTLs.'
    ],
    interview: [
      { q: 'How do you ship a new JS bundle without invalidations?', a: 'Put a content hash in the file name (<code>app.3f9a1c.js</code>) with a long <code>max-age</code> and <code>immutable</code>, and serve <code>index.html</code> with <code>no-cache</code> so it is revalidated and points at the new name.' },
      { q: 'What is the difference between <code>no-cache</code> and <code>no-store</code>?', a: '<code>no-cache</code> lets caches store the response but requires revalidation with the origin before each reuse; <code>no-store</code> forbids storing it at all.' },
      { q: 'What does the <code>Age</code> header tell you?', a: 'How many seconds the response has been sitting in a cache; together with <code>max-age</code> it shows how much freshness is left.' }
    ]
  },

  'iam-least-privilege': {
    facts: [
      ['Evaluation', 'explicit <b>Deny</b> wins › otherwise any <b>Allow</b> › otherwise <b>implicit deny</b>'],
      ['Policy parts', '<code>Effect</code>, <code>Action</code>, <code>Resource</code>, optional <code>Condition</code>'],
      ['Roles', 'identities assumed by people, services or VMs; they hand out <b>temporary</b> credentials via STS'],
      ['Equivalents', 'AWS IAM · Azure RBAC + managed identities · GCP IAM + service accounts']
    ],
    pitfalls: [
      '<code>"Action": "*"</code> on <code>"Resource": "*"</code> “to get it working” and never narrowing it later.',
      'Long-lived access keys in code, CI variables or laptops instead of roles / workload identity.',
      'Forgetting the bucket ARN vs object ARN difference: <code>ListBucket</code> needs <code>arn:aws:s3:::reports</code>, <code>GetObject</code> needs <code>reports/*</code>.',
      'Granting permissions to individual users rather than to groups or roles, so access is never cleaned up.'
    ],
    uses: [
      'VMs, containers and functions reading only the buckets and secrets they need via roles.',
      'Cross-account access by assuming a role in another account.',
      'Guardrails (organization policies / permission boundaries) that deny risky actions everywhere.'
    ],
    interview: [
      { q: 'A user has an Allow for an action and a Deny for the same action. What happens?', a: 'The request is denied: an explicit Deny in any applicable policy overrides every Allow.' },
      { q: 'Why prefer roles over access keys for workloads?', a: 'Roles issue short-lived credentials that rotate automatically and are never stored in code, so a leak expires quickly; static keys stay valid until someone notices and revokes them.' },
      { q: 'How do you find the minimum permissions an app needs?', a: 'Start with nothing, add specific actions on specific resources as needed, and use access logs or access-analysis tools to remove permissions that are never used.' }
    ]
  },

  'disaster-recovery': {
    facts: [
      ['RPO', 'recovery point objective: maximum acceptable <b>data loss</b>, measured in time'],
      ['RTO', 'recovery time objective: maximum acceptable <b>downtime</b>'],
      ['Strategies', 'backup &amp; restore (hours) › pilot light (10s of min) › warm standby (minutes) › multi-site active-active (≈ 0)'],
      ['Failover', 'DNS health-check failover, then promote the replica database and scale the standby up']
    ],
    pitfalls: [
      'Never testing the failover — the runbook, IAM, quotas or AMIs in the DR region turn out to be wrong.',
      'Replicating deletes and corruption too: replicas are not backups; keep point-in-time backups as well.',
      'Long DNS TTLs that keep clients on the dead region well past your RTO.',
      'Backups in the same account and region as production, lost in the same incident.'
    ],
    uses: [
      'Business-critical systems with contractual uptime targets (payments, healthcare).',
      'Ransomware recovery from immutable, isolated backups.',
      'Regulated industries that must prove recovery capability in regular drills.'
    ],
    interview: [
      { q: 'What is the difference between pilot light and warm standby?', a: 'Pilot light keeps data replicated but core servers off (or not provisioned) until disaster; warm standby keeps a scaled-down but fully working copy running, so recovery is faster and costs more.' },
      { q: 'Why is RPO greater than zero with asynchronous replication?', a: 'Writes are acknowledged before they reach the other region, so anything still in the replication lag at the moment of failure is lost.' },
      { q: 'Is high availability the same as disaster recovery?', a: 'No: HA (e.g. multi-AZ) handles component or zone failures automatically within a region; DR plans for losing a whole region or dataset, often with a separate copy elsewhere.' }
    ]
  }
};
