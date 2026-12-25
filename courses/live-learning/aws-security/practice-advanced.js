/* Cloud Security on AWS track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'scp-guardrails': {
    quiz: [
      { q: 'An admin in the <b>dev</b> account (AdministratorAccess) launches a server in us-east-1. What happens in the lesson’s org?', o: ['Allowed, because AdministratorAccess allows everything', 'Denied by the Workloads SCP that allows only Japan regions', 'Denied by the Root SCP', 'Allowed, but only for 1 hour'], a: 1,
        why: 'SCPs cap every principal in member accounts, admins included. The Workloads SCP denies regions outside Tokyo and Osaka.' },
      { q: 'The same call from <b>sandbox-1</b> succeeds. Why?', o: ['Sandbox accounts ignore all SCPs', 'The Root SCP allows us-east-1 explicitly', 'SCPs only apply to production accounts', 'The region SCP is attached to Workloads, which is not on sandbox-1’s path'], a: 3,
        why: 'An SCP binds only the accounts below the node it is attached to. sandbox-1 sits under Sandbox, not Workloads.' },
      { q: 'A team attaches an SCP that allows s3:* to their OU, but their roles have no IAM policies. Can they use S3?', o: ['No: SCPs never grant access; IAM must still allow it', 'Yes, the SCP grants S3 access', 'Yes, but only read access', 'Only from the management account'], a: 0,
        why: 'SCPs only set the maximum. The effective permission is what both the SCPs and the identity’s IAM policies allow.' },
      { q: 'Why keep workloads out of the management account?', o: ['It has lower service quotas', 'It cannot use Tokyo', 'SCPs do not apply to it, so guardrails cannot protect it', 'It is billed at a higher rate'], a: 2,
        why: 'The management account is outside SCP control. Keep it for billing and organization administration only.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Add a guardrail that denies <code>guardduty:DeleteDetector</code> everywhere, and a <b>Prod</b> rule that denies <code>s3:PutBucketPublicAccessBlock</code> only in prod. Prod sits under a new OU path Root → Workloads → Prod. Test it.',
      hint: 'Add checks to <code>SCP["Root"]</code> and a new <code>SCP["Prod"]</code>; extend <code>PATH["prod"]</code> with "Prod".',
      solution: 'HOME = {"ap-northeast-1", "ap-northeast-3"}\nSCP = {\n    "Root": [lambda act, reg: act in ("cloudtrail:StopLogging",\n                                      "organizations:LeaveOrganization",\n                                      "guardduty:DeleteDetector")],\n    "Workloads": [lambda act, reg: reg not in HOME],\n    "Prod": [lambda act, reg: act == "s3:PutBucketPublicAccessBlock"],\n}\nPATH = {"prod": ["Root", "Workloads", "Prod"], "dev": ["Root", "Workloads"]}\n\ndef decide(account, action, region):\n    for node in PATH[account]:\n        if any(deny(action, region) for deny in SCP.get(node, [])):\n            return "DENY by SCP at " + node\n    return "ALLOW"\n\nprint(decide("dev", "guardduty:DeleteDetector", "ap-northeast-1"))       # Root\nprint(decide("prod", "s3:PutBucketPublicAccessBlock", "ap-northeast-1")) # Prod\nprint(decide("dev", "s3:PutBucketPublicAccessBlock", "ap-northeast-1"))  # ALLOW',
      lang: 'python'
    }
  },
  's3-perimeter': {
    quiz: [
      { q: 'What does S3 Block Public Access do when someone adds a public bucket policy?', o: ['It deletes the policy and emails the owner', 'It overrides the policy, so the data stays non-public', 'It allows the policy for 24 hours', 'Nothing; it only affects ACLs'], a: 1,
        why: 'With Block Public Access on, public grants in ACLs and bucket policies are blocked or ignored, depending on the settings.' },
      { q: 'Which condition key stops principals from other AWS Organizations?', o: ['aws:SourceVpce', 'aws:SecureTransport', 'aws:RequestedRegion', 'aws:PrincipalOrgID'], a: 3,
        why: 'aws:PrincipalOrgID is the organization of the calling principal. A Deny when it is not your org ID shuts out every outside account.' },
      { q: 'In the lesson, request E used the app’s real keys from a laptop. Which gate denied it?', o: ['The VPC endpoint condition (aws:SourceVpce)', 'Block Public Access', 'The organization condition', 'The TLS condition'], a: 0,
        why: 'The identity was ours and the request used HTTPS, but it did not come through our VPC endpoint, so the network condition denied it.' },
      { q: 'What is the main risk of adding a Deny unless aws:SourceVpce matches, with no exceptions?', o: ['It makes the bucket public', 'It disables encryption', 'Admins can be locked out of the bucket from the console and other networks', 'It doubles the S3 bill'], a: 2,
        why: 'Console and laptop requests do not come through the VPC endpoint. Plan a narrow, audited exception for break-glass admins.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Add a break-glass exception to the lesson’s <code>bucket_gate()</code>: the role <code>role/break-glass</code> skips the VPC endpoint check (but not the org or TLS checks). Test it from a laptop.',
      hint: 'Check the role name just before the endpoint test; keep the other checks in front of it.',
      solution: 'ORG, VPCE = "o-kite1234", "vpce-0a1b2c"\n\ndef bucket_gate(req):\n    if req.get("anonymous"):\n        return "DENY: Block Public Access"\n    if req.get("org") != ORG:\n        return "DENY: not our organization"\n    if not req.get("tls"):\n        return "DENY: not HTTPS"\n    if req.get("role") != "role/break-glass" and req.get("vpce") != VPCE:\n        return "DENY: not via our VPC endpoint"\n    return "ALLOW"\n\nprint(bucket_gate({"org": ORG, "tls": True, "role": "role/break-glass"}))  # ALLOW\nprint(bucket_gate({"org": ORG, "tls": True, "role": "role/report-app"}))   # DENY: endpoint',
      lang: 'python'
    }
  },
  'priv-esc': {
    quiz: [
      { q: 'dev-user has <code>iam:PassRole</code> on <code>*</code> and <code>ec2:RunInstances</code>. Why is that dangerous?', o: ['It lets dev-user read every CloudTrail log', 'It lets dev-user delete the account', 'It only matters for the root user', 'dev-user can start a server with a powerful role and use that role’s credentials'], a: 3,
        why: 'PassRole plus a way to launch compute means running code as any passable role. Restrict PassRole to specific, low-privilege role ARNs.' },
      { q: 'In the lesson’s graph, how many nodes does dev-user reach before any fix?', o: ['2', '4', '6', '3'], a: 2,
        why: 'Breadth-first search reaches all 6: dev-user, ops-admin, policy v2, backup-role, full admin and all S3 data.' },
      { q: 'What does a permission boundary do?', o: ['It sets the maximum permissions an identity can have', 'It grants extra permissions to admins', 'It logs every API call', 'It blocks network traffic to a subnet'], a: 0,
        why: 'Effective permissions are the intersection of identity policies and the boundary, so a broad policy cannot exceed it.' },
      { q: 'After the boundary, dev-user still reaches ALL S3 DATA. Which fix cuts that path?', o: ['Turn on S3 versioning', 'Scope lambda:UpdateFunctionCode to dev-* functions only', 'Add MFA to dev-user', 'Move the bucket to Osaka'], a: 1,
        why: 'The path goes through changing the backup function’s code. Limiting which functions dev-user may update removes the edge.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A new permission appears: dev-user may <code>iam:AttachRolePolicy</code> on <code>ci-role</code>, and dev-user can already assume <code>ci-role</code>. Add the edges and check whether ADMIN is reachable again, even with the lesson’s boundary filter.',
      hint: 'Two edges: dev-user → ci-role (sts:AssumeRole) and ci-role → ADMIN (attach AdministratorAccess). The boundary only removed two permissions.',
      solution: 'from collections import deque\nEDGES = [\n    ("dev-user", "ops-admin", "iam:PassRole + ec2:RunInstances"),\n    ("dev-user", "policy-v2", "iam:CreatePolicyVersion"),\n    ("ops-admin", "ADMIN", "AdministratorAccess"),\n    ("policy-v2", "ADMIN", "set as default version"),\n    ("dev-user", "ci-role", "sts:AssumeRole"),\n    ("ci-role", "ADMIN", "iam:AttachRolePolicy on ci-role"),\n]\n\ndef reach(start, edges):\n    seen, todo = {start}, deque([start])\n    while todo:\n        n = todo.popleft()\n        for a, b, _ in edges:\n            if a == n and b not in seen:\n                seen.add(b)\n                todo.append(b)\n    return seen\n\nBOUNDARY = {"iam:PassRole + ec2:RunInstances", "iam:CreatePolicyVersion"}\nsafer = [e for e in EDGES if e[2] not in BOUNDARY]\nprint("ADMIN" in reach("dev-user", safer))  # True: a new path appeared\n# Fix: the boundary should deny iam:Attach*/Put* policy actions too.',
      lang: 'python'
    }
  }
});
