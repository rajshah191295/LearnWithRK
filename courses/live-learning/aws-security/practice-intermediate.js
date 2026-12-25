/* Cloud Security on AWS track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'sg-nacl': {
    quiz: [
      { q: 'The database security group allows 5432 from <code>sg-app</code>. The load balancer tries port 5432. What happens?', o: ['It connects, because both are in the same VPC', 'It connects, because security groups are stateful', 'It is dropped: the load balancer is not in sg-app', 'It connects only through the NAT gateway'], a: 2,
        why: 'Being in the same VPC grants nothing. The rule names sg-app as the only allowed source, so any other source is dropped.' },
      { q: 'Why do security groups not need an outbound rule for replies?', o: ['They are stateful: they track the connection and allow the reply', 'Outbound traffic is never filtered in a VPC', 'The NACL handles replies for them', 'Replies use port 443, which is always open'], a: 0,
        why: 'Stateful filtering remembers the connection, so return traffic is allowed automatically.' },
      { q: 'A NACL allows inbound 5432 but has no outbound rules except the default. The query arrives; what happens to the reply to port 49152?', o: ['It passes, because NACLs are stateful', 'It passes, because the security group already allowed it', 'It is sent back by the router on port 5432', 'It is dropped by the * rule'], a: 3,
        why: 'NACLs are stateless. Without an outbound rule covering the ephemeral port, the default * rule denies the reply.' },
      { q: 'During an incident you must block one hostile IP range from a subnet. Which tool fits?', o: ['A security group Deny rule', 'A network ACL deny rule with a low rule number', 'Removing the internet gateway from the whole VPC', 'An IAM policy with a Deny on ec2:*'], a: 1,
        why: 'Security groups cannot deny. A NACL deny rule, numbered lower than the allows, blocks the range for the whole subnet. (AWS WAF is another option at the load balancer.)' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A new cache tier (Redis, port 6379) sits between app and database. Add <code>sg-cache</code> to the lesson’s <code>SG</code> so only the app tier can reach it, then test three flows: app → cache, ALB → cache, internet → cache.',
      hint: 'One rule: (6379, "sg-app"). Reuse <code>sg_allows()</code> unchanged.',
      solution: 'SG = {\n    "sg-alb": [(443, "0.0.0.0/0")],\n    "sg-app": [(8080, "sg-alb")],\n    "sg-cache": [(6379, "sg-app")],\n    "sg-db": [(5432, "sg-app")],\n}\n\ndef sg_allows(target, port, source):\n    return any(p == port and s in (source, "0.0.0.0/0") for p, s in SG[target])\n\nprint(sg_allows("sg-cache", 6379, "sg-app"))    # True\nprint(sg_allows("sg-cache", 6379, "sg-alb"))    # False\nprint(sg_allows("sg-cache", 6379, "internet"))  # False',
      lang: 'python'
    }
  },
  'kms-envelope': {
    quiz: [
      { q: 'Why does the app not send the 10 GB report straight to KMS Encrypt?', o: ['KMS Encrypt accepts at most 4 KB of data', 'KMS only encrypts data in S3', 'KMS Encrypt is only for the root user', 'KMS would store a copy of the report'], a: 0,
        why: 'Direct KMS encryption is limited to 4 KB. Envelope encryption encrypts the data locally with a data key and sends only that small key to KMS.' },
      { q: 'After encrypting the file, what does the app store next to the ciphertext?', o: ['The plaintext data key', 'The KMS key material', 'The encrypted data key', 'Nothing: KMS keeps the data key'], a: 2,
        why: 'The encrypted data key travels with the data. Only KMS can decrypt it, after checking the key policy.' },
      { q: 'The intern’s role can read the S3 object but is not allowed kms:Decrypt on the key. Can the intern read the report?', o: ['Yes, S3 decrypts it automatically for anyone who can read it', 'Yes, but only in the console', 'Only if the bucket has versioning', 'No: without kms:Decrypt the data key stays locked'], a: 3,
        why: 'With a customer managed key, reading the data needs both S3 access and permission to use the key. That second gate is a key benefit.' },
      { q: 'What does CloudTrail give you for a customer managed KMS key?', o: ['A record of each use of the key, such as Decrypt calls, with caller and time', 'A copy of the plaintext data for audits', 'Automatic deletion of unused keys', 'Faster encryption'], a: 0,
        why: 'KMS calls are API calls, so CloudTrail logs who used which key and when. That makes data access visible.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> The security team wants a <b>break-glass</b> role that may decrypt reports, and every decrypt attempt should be logged. Extend the toy <code>kms_decrypt()</code> with an <code>AUDIT</code> list that records <code>(caller, "OK")</code> or <code>(caller, "AccessDenied")</code>.',
      hint: 'Append to the list before you raise or return. Add the new role to <code>ALLOWED</code>.',
      solution: 'import secrets\n\ndef xor(data, key):\n    return bytes(b ^ key[i % len(key)] for i, b in enumerate(data))\n\nKMS_KEY = secrets.token_bytes(32)\nALLOWED = {"role/report-app", "role/break-glass"}\nAUDIT = []\n\ndef kms_decrypt(blob, caller):\n    if caller not in ALLOWED:\n        AUDIT.append((caller, "AccessDenied"))\n        raise PermissionError("AccessDenied")\n    AUDIT.append((caller, "OK"))\n    return xor(blob, KMS_KEY)\n\nedk = xor(b"data-key-123", KMS_KEY)\nkms_decrypt(edk, "role/break-glass")\ntry:\n    kms_decrypt(edk, "role/intern")\nexcept PermissionError:\n    pass\nprint(AUDIT)  # [(\'role/break-glass\', \'OK\'), (\'role/intern\', \'AccessDenied\')]',
      lang: 'python'
    }
  },
  'cloudtrail-detect': {
    quiz: [
      { q: 'Which CloudTrail event should page someone immediately, even at night?', o: ['ConsoleLogin by alice from the office IP', 'StopLogging on the organization trail', 'RunInstances by deploy-role in Tokyo', 'DescribeInstances by a monitoring role'], a: 1,
        why: 'Stopping the trail is a classic way for an intruder to hide. It should never happen in normal work.' },
      { q: 'In the lesson’s log, how many failed console logins came from 198.51.100.7?', o: ['1', '2', '3', '4'], a: 2,
        why: 'Rows 3–5 are three failed ConsoleLogin events from the same IP within two minutes, which meets the 3+ rule.' },
      { q: 'S3 GetObject calls on a sensitive bucket are missing from CloudTrail. What is the most likely reason?', o: ['S3 data events are not enabled on the trail', 'CloudTrail never records S3', 'GetObject is only logged in us-east-1', 'The bucket is encrypted with KMS'], a: 0,
        why: 'Object-level calls are data events. They are not recorded by default; you enable them per trail, often only for sensitive buckets.' },
      { q: 'Where should the organization trail deliver its logs?', o: ['A bucket in each workload account, so teams can read their own', 'The management account’s default bucket, with public read for auditors', 'An EC2 instance’s local disk', 'A separate log-archive account with deletes blocked'], a: 3,
        why: 'Logs kept away from the accounts they watch, with deletes blocked (bucket policy, Object Lock), survive even if a workload account is compromised.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Add a fifth rule to the lesson’s detector: flag <b>security group changes that open a port to 0.0.0.0/0</b>. Events now carry a sixth field, <code>cidr</code>. Print the time and actor of each match.',
      hint: 'Match <code>eventName == "AuthorizeSecurityGroupIngress"</code> and <code>cidr == "0.0.0.0/0"</code>.',
      solution: 'EVENTS = [  # time, who, eventName, region, error, cidr\n    ("09:30", "alice", "AuthorizeSecurityGroupIngress", "ap-northeast-1", None, "10.0.0.0/16"),\n    ("09:44", "ci-role", "AuthorizeSecurityGroupIngress", "sa-east-1", None, "0.0.0.0/0"),\n    ("09:50", "bob", "RunInstances", "ap-northeast-1", None, None),\n]\n\nopen_world = [(e[0], e[1]) for e in EVENTS\n              if e[2] == "AuthorizeSecurityGroupIngress" and e[5] == "0.0.0.0/0"]\nprint(open_world)  # [(\'09:44\', \'ci-role\')]',
      lang: 'python'
    }
  }
});
