/* Cloud Security on AWS track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'shared-resp': {
    quiz: [
      { q: 'Your team runs an app on EC2. Who must patch the guest operating system?', o: ['AWS, because it owns the hardware', 'Your team', 'Nobody: EC2 patches itself', 'AWS Support, when you open a ticket'], a: 1,
        why: 'On EC2 you rent a virtual machine, so the OS and everything installed on it are yours to patch, just like a server in your own data centre.' },
      { q: 'Which layer stays the customer’s job on every service, including Lambda and S3?', o: ['Hypervisor updates', 'Physical security of data centres', 'Guest OS patching', 'Data and who can access it'], a: 3,
        why: 'Data and access settings (IAM, bucket policies, encryption choices) never move to AWS. Managed services only take over the lower layers.' },
      { q: 'In the lesson, how many of the seven layers are yours on RDS (shared counts as half)?', o: ['3.5', '5', '7', '2'], a: 0,
        why: 'Data, IAM and DB setup are yours (3), engine updates are shared (0.5), OS and below are AWS: 3.5 of 7.' },
      { q: 'A bucket with customer data is found public. Under the shared responsibility model, whose setting failed?', o: ['AWS’s, because S3 is a managed service', 'Nobody’s: S3 is private by default so it cannot happen', 'The customer’s: bucket access is configured by the customer', 'The internet provider’s'], a: 2,
        why: 'Access configuration is security in the cloud: the customer’s side. S3 starts private, but customers can still open it with policies or by disabling Block Public Access.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> PaperKite moves a nightly report job from EC2 to Lambda. Using the <code>OWNER</code> idea from the lesson, add a <code>"Lambda-in-VPC"</code> entry and print which layers the team still owns as a list of names.',
      hint: 'Loop over <code>zip(LAYERS, OWNER[service])</code> and keep the names where the letter is <code>"Y"</code> or <code>"S"</code>.',
      solution: 'LAYERS = ["Customer data", "IAM users, roles, policies",\n          "Your code or DB setup", "Guest OS patching",\n          "Runtime / engine updates", "Hosts and hypervisor",\n          "Data centres and hardware"]\nOWNER = {"Lambda-in-VPC": "YYYASAA"}\n\ndef mine(service):\n    return [name for name, who in zip(LAYERS, OWNER[service]) if who in "YS"]\n\nprint(mine("Lambda-in-VPC"))\n# [\'Customer data\', \'IAM users, roles, policies\',\n#  \'Your code or DB setup\', \'Runtime / engine updates\']',
      lang: 'python'
    }
  },
  'iam-eval': {
    quiz: [
      { q: 'A role has no policies attached. It calls s3:GetObject. What happens?', o: ['Allowed, because S3 reads are public by default', 'Denied by implicit deny', 'Denied by an explicit deny', 'Allowed once, then denied'], a: 1,
        why: 'Without any matching Allow, the default answer is deny. That default is called implicit deny.' },
      { q: 'One policy allows s3:* on a bucket; another denies s3:DeleteObject on *. Can the role delete objects in that bucket?', o: ['Yes, because the Allow is more specific to the bucket', 'Yes, if the Allow policy was attached later', 'Only with MFA', 'No: an explicit Deny always wins'], a: 3,
        why: 'Explicit Deny beats every Allow, whatever its scope or attachment order.' },
      { q: 'You move the Deny statement to the top of the policy list. What changes?', o: ['Nothing: IAM collects all matching statements first', 'The Deny now wins; before, the Allow did', 'The Allow now wins, because it is evaluated last', 'The policy becomes invalid'], a: 0,
        why: 'IAM does not evaluate statements in order. It gathers every match, then applies explicit deny, then allow, then the default deny.' },
      { q: 'Which change would let Mika read <code>kite-payroll/jan.csv</code>?', o: ['Removing the Deny on s3:DeleteObject', 'Adding an Allow for s3:GetObject on arn:aws:s3:::kite-payroll/*', 'Adding s3:* to the existing reports statement', 'Nothing can: payroll is always denied'], a: 1,
        why: 'The read was an implicit deny: nothing matched. An Allow for that action and resource fills the gap. The Deny was never involved.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Extend the lesson’s <code>decide()</code> so it also returns <b>which</b> statements matched. Then check: can Mika run <code>s3:PutObject</code> on <code>kite-reports/q4.csv</code>?',
      hint: 'Keep the full tuples in <code>hits</code>, not only the effect, and return them together with the decision.',
      solution: 'from fnmatch import fnmatchcase\nPOLICIES = [\n    ("Allow", "s3:GetObject", "arn:aws:s3:::kite-reports/*"),\n    ("Allow", "s3:*", "arn:aws:s3:::kite-reports/*"),\n    ("Deny", "s3:DeleteObject", "*"),\n]\n\ndef decide(action, resource):\n    hits = [p for p in POLICIES\n            if fnmatchcase(action, p[1]) and fnmatchcase(resource, p[2])]\n    effects = [p[0] for p in hits]\n    if "Deny" in effects:\n        return "DENY (explicit)", hits\n    if "Allow" in effects:\n        return "ALLOW", hits\n    return "DENY (implicit)", hits\n\nprint(decide("s3:PutObject", "arn:aws:s3:::kite-reports/q4.csv"))\n# (\'ALLOW\', [(\'Allow\', \'s3:*\', \'arn:aws:s3:::kite-reports/*\')])',
      lang: 'python'
    }
  },
  'temp-creds': {
    quiz: [
      { q: 'An access key ID starts with <code>ASIA</code>. What does that tell you?', o: ['It is a long-term key of an IAM user', 'It belongs to the root user', 'It is a temporary credential from STS', 'It only works in Asian regions'], a: 2,
        why: 'Temporary credentials from STS use the ASIA prefix; long-term keys of IAM users and root use AKIA.' },
      { q: 'In the lesson, a long-term key leaked on day 30 and was found on day 75. How many hours of exposure is that?', o: ['45', '75', '720', '1,080'], a: 3,
        why: '(75 − 30) days × 24 hours = 1,080 hours of possible attacker access.' },
      { q: 'What is the best way to give an app on EC2 access to S3?', o: ['Attach an instance profile with a role', 'Store an IAM user’s access key in an environment variable', 'Put the root user’s key in a config file with tight file permissions', 'Make the bucket public but hard to guess'], a: 0,
        why: 'An instance profile gives the instance a role; the SDK gets temporary credentials from the metadata service and refreshes them automatically.' },
      { q: 'How should employees get into AWS accounts day to day?', o: ['A shared IAM user per team', 'Through IAM Identity Center with MFA and short sessions', 'With the root user, protected by a strong password', 'With personal access keys rotated yearly'], a: 1,
        why: 'Identity Center gives each person their own identity, MFA and temporary credentials per account, without long-lived keys.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> PaperKite’s CI pipeline still uses an access key that was created <b>400 days</b> ago. Write a small check that flags any key older than <b>90 days</b> from a list of creation days, and print how many hours the oldest one has been usable.',
      hint: 'Compute age = today − created for each key; keep those with age &gt; 90; multiply the largest age by 24.',
      solution: 'TODAY = 400\nKEYS = {"ci-deployer": 0, "report-bot": 350, "backup-job": 280}  # creation day\n\nages = {name: TODAY - day for name, day in KEYS.items()}\nold = sorted(name for name, age in ages.items() if age > 90)\nprint(old)                         # [\'backup-job\', \'ci-deployer\']\nprint(max(ages.values()) * 24)     # 9600 hours\n# Fix: replace the CI key with a role assumed through OIDC.',
      lang: 'python'
    }
  }
});
