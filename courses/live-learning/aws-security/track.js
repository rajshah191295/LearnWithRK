/* Cloud Security on AWS track: cheat sheet + mini project (rendered by renderResource in player.js).
 * People, companies and figures are fictional examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Identity and access (IAM)',
      rows: [
        ['Evaluation order', 'Explicit Deny anywhere → otherwise any Allow → otherwise implicit deny'],
        ['Policy types', 'Identity, resource, SCP, permission boundary, session policy; across accounts both sides must allow'],
        ['Roles, not keys', 'Instance profiles, Lambda execution roles, ECS task roles; people via IAM Identity Center + MFA'],
        ['AKIA… / ASIA…', 'Long-term access key / temporary STS credential'],
        ['Root user', 'MFA on, no access keys, used only for the few tasks that need it'],
        ['Danger permissions', 'iam:PassRole on *, policy editing (CreatePolicyVersion, Attach*/Put*), updating code that runs as another role']
      ]
    },
    {
      h: 'Network controls',
      rows: [
        ['Security group', 'Stateful allow list on a resource; can reference other security groups'],
        ['Network ACL', 'Stateless, numbered allow/deny rules on a subnet; allow ephemeral ports (1024–65535) for replies'],
        ['Private subnets', 'Keep app servers and databases without public IPs; expose only the load balancer'],
        ['VPC endpoints', 'Reach S3 and other services without the internet; use aws:SourceVpce in policies'],
        ['Admin access', 'Prefer Session Manager over SSH open to 0.0.0.0/0']
      ]
    },
    {
      h: 'Data protection',
      rows: [
        ['Envelope encryption', 'Data key encrypts data; KMS key encrypts the data key; KMS key never leaves KMS'],
        ['Customer managed key', 'Own key policy, rotation, disable switch, CloudTrail record of each use'],
        ['Block Public Access', 'Turn on at account level; overrides public ACLs and bucket policies'],
        ['Data perimeter keys', 'aws:PrincipalOrgID, aws:SourceVpce, aws:SecureTransport'],
        ['KMS Encrypt limit', 'Up to 4 KB of plaintext per direct call']
      ]
    },
    {
      h: 'Logging, detection and response',
      rows: [
        ['CloudTrail', 'Every API call: who, what, from where, which region, error; management events on by default'],
        ['Data events', 'S3 object and Lambda invoke calls; turn on per trail where needed'],
        ['Alert on', 'Root activity, StopLogging/DeleteTrail, failed login bursts, public access changes, unusual regions'],
        ['GuardDuty · Security Hub', 'Managed threat detection · one place for findings and best-practice checks'],
        ['Leaked key runbook', 'Deactivate → deny-all + revoke sessions → CloudTrail by key ID → remove persistence → review']
      ]
    },
    {
      h: 'Governance and Japan',
      rows: [
        ['AWS Organizations + SCPs', 'Separate accounts per workload; SCPs cap what any identity in an account can do'],
        ['Regions in Japan', 'Tokyo ap-northeast-1, Osaka ap-northeast-3'],
        ['FISC / APPI / ISMAP', 'Financial guidelines / privacy law (PPC) / government cloud programme: check the official sources'],
        ['AWS Artifact', 'AWS’s own audit reports; they cover AWS’s side of shared responsibility only'],
        ['Triage', 'Score = severity × exposure; fill the sprint from the top; defer openly in a risk register']
      ]
    }
  ],
  project: {
    title: 'Build an Account Security Self-Check',
    intro: 'Write a small Python tool that reads a snapshot of an AWS account’s settings (a fictional JSON-like dict), finds the classic misconfigurations from this track, scores them by severity × exposure, and prints a one-page report with a sprint plan. It uses only the standard library, so it runs anywhere.',
    steps: [
      '<b>Load the snapshot.</b> Start from the <code>ACCOUNT</code> dict in the starter: users and their keys, security groups, buckets, trail settings and regions in use.',
      '<b>Write one check per rule.</b> Root without MFA, access keys older than 90 days, SSH or RDP open to 0.0.0.0/0, buckets without Block Public Access, CloudTrail not logging, resources outside Tokyo and Osaka.',
      '<b>Return findings as tuples.</b> Each check returns <code>(id, title, severity, exposed, effort_days)</code>, so the next step can rank them.',
      '<b>Score and rank.</b> Use severity weights (critical 9, high 7, medium 4, low 1) × 2 when exposed; sort by score, then effort.',
      '<b>Plan the sprint.</b> Fill a budget of engineer-days from the top; list the rest as deferred with an owner field left blank.',
      '<b>Print the report.</b> Show fixed-this-sprint, deferred, and the share of total risk score removed.'
    ],
    starter: [
      '# Account security self-check (fictional snapshot, standard library only)',
      'ACCOUNT = {',
      '    "root_mfa": False,',
      '    "keys": [("ci-deployer", 400), ("report-bot", 30)],   # (user, age in days)',
      '    "security_groups": {"sg-bastion": [(22, "0.0.0.0/0")],',
      '                        "sg-app": [(8080, "sg-alb")]},',
      '    "buckets": {"logs-old": {"block_public": False},',
      '                "kite-finance": {"block_public": True}},',
      '    "trail_logging": True,',
      '    "regions_in_use": ["ap-northeast-1", "sa-east-1"],',
      '}',
      'HOME = {"ap-northeast-1", "ap-northeast-3"}',
      'WEIGHT = {"CRITICAL": 9, "HIGH": 7, "MEDIUM": 4, "LOW": 1}',
      '',
      'def check_root(acct):',
      '    if not acct["root_mfa"]:',
      '        return [("ROOT-MFA", "Root user has no MFA", "CRITICAL", True, 1)]',
      '    return []',
      '',
      '# TODO: check_keys, check_open_ports, check_buckets, check_trail, check_regions',
      'CHECKS = [check_root]',
      '',
      'findings = [f for check in CHECKS for f in check(ACCOUNT)]',
      'for f in findings:',
      '    print(f)'
    ].join('\n'),
    done: [
      'Six checks run and each returns a list of finding tuples',
      'The starter snapshot produces exactly 5 findings (root MFA, old CI key, open SSH, public logs-old bucket, sa-east-1 in use)',
      'Findings are sorted by severity × exposure, then effort',
      'A budget of engineer-days splits them into “this sprint” and “deferred”',
      'The report prints the percentage of total risk score removed'
    ],
    stretch: [
      'Read the snapshot from a JSON file and accept the budget as a command-line argument.',
      'Add a privilege-escalation check: flag any user with iam:PassRole on * plus a compute launch permission.',
      'Write a short Japanese summary line for each finding for a Japanese client report.'
    ]
  }
};
