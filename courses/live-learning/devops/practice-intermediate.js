/* DevOps track — "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons (intermediate.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'helm-config': {
    quiz: [
      {
        q: 'A chart’s <code>values.yaml</code> says <code>replicas: 2</code>, <code>values-prod.yaml</code> says <code>replicas: 6</code>, and you run <code>helm upgrade … -f values-prod.yaml --set replicas=4</code>. How many replicas are rendered?',
        o: ['2', '6', '4', 'Helm stops with a conflict error'],
        a: 2,
        why: 'Layers merge in order: chart defaults, then each <code>-f</code> file, then <code>--set</code>. The last layer that sets a key wins, so <code>--set replicas=4</code> beats both files.'
      },
      {
        q: 'In the lesson, <code>values-prod.yaml</code> does not mention <code>tag</code>. Without the <code>--set</code> flag, which image would production get?',
        o: [
          'No image — the template fails because the key is missing',
          '<code>web:1.4.0</code>, the default from the chart’s values.yaml',
          '<code>web:latest</code>',
          'Whatever image is already running'
        ],
        a: 1,
        why: 'An override file only replaces the keys it names. Every other key keeps the value from the earlier layer — here the chart default 1.4.0.'
      },
      {
        q: 'Revision 4 (tag 1.4.1) crashes and you run <code>helm rollback web 3</code>. What does <code>helm history web</code> show afterwards?',
        o: [
          'Revision 4 is deleted and revision 3 is current again',
          'Nothing changes in history; only the pods restart',
          'A new revision 5 that re-applies revision 3’s manifest and values',
          'Revisions 1–4 are cleared and history starts again at 1'
        ],
        a: 2,
        why: 'A rollback is itself a release. Helm records it as the next revision, so the history shows exactly what happened and you can even roll back the rollback.'
      },
      {
        q: 'Why should the production database password <b>not</b> go into <code>values-prod.yaml</code>?',
        o: [
          'Helm cannot read strings that contain special characters',
          'Values files are usually committed to git, so the password would be in the repository history for everyone with access',
          'Passwords make the chart render more slowly',
          'Only <code>--set</code> may contain strings'
        ],
        a: 1,
        why: 'Values files are configuration kept in git. Secrets belong in a secret store (or an encrypted secret that only the cluster can read) and are referenced, not copied, by the chart.'
      }
    ],
    tryit: {
      task: 'Write <code>merge(*layers)</code> in Python that copies Helm’s rule for flat keys: later layers win, missing keys keep earlier values, and the inputs are not modified. Then add a <b>staging</b> layer (<code>replicas: 3</code>, <code>memory: 384Mi</code>) and print the result for <code>defaults, staging, {"tag": "1.4.1"}</code>. You should get <code>{\'replicas\': 3, \'tag\': \'1.4.1\', \'memory\': \'384Mi\'}</code>.',
      hint: 'Start with an empty dict and call <code>out.update(layer)</code> for each layer, in order. <code>update</code> overwrites keys that already exist and adds new ones.',
      solution: [
        'def merge(*layers):',
        '    out = {}',
        '    for layer in layers:          # later layers win',
        '        out.update(layer)',
        '    return out',
        '',
        'defaults = {"replicas": 2, "tag": "1.4.0", "memory": "256Mi"}',
        'prod     = {"replicas": 6, "memory": "512Mi"}',
        'staging  = {"replicas": 3, "memory": "384Mi"}',
        '',
        'print(merge(defaults))                        # dev',
        'print(merge(defaults, prod, {"tag": "1.4.1"})) # prod',
        'print(merge(defaults, staging, {"tag": "1.4.1"}))',
        '# {\'replicas\': 3, \'tag\': \'1.4.1\', \'memory\': \'384Mi\'}',
        'assert defaults["replicas"] == 2               # inputs untouched'
      ].join('\n'),
      lang: 'python'
    }
  },

  'secrets-management': {
    quiz: [
      {
        q: 'How does the <b>orders-api</b> pod prove who it is to the secret store?',
        o: [
          'It sends the database password it already has',
          'With its platform identity (a service account), which the store checks against its policy',
          'By its IP address only',
          'It does not need to — the store answers anyone inside the cluster'
        ],
        a: 1,
        why: 'Workload identity removes the “password to get a password” problem: the platform vouches for the pod, and the policy decides what that identity may read.'
      },
      {
        q: '<b>report-job</b> asks for <code>db/orders</code> and is refused. Why?',
        o: [
          'Its lease has expired',
          'The store is overloaded',
          'Its login failed because it has no service account',
          'Its policy grants no paths, so <code>db_creds</code> raises <code>PermissionError</code> — least privilege — and the attempt is logged'
        ],
        a: 3,
        why: 'In the code, report-job exists in the policy with an empty list. Login works, but <code>"db/orders" not in self.policy[who]</code> is true, so the request is denied and appears in the audit log.'
      },
      {
        q: 'A 60-minute lease leaks <b>20 minutes</b> after it was issued. If nobody revokes it, how long can an attacker still use it?',
        o: ['0 minutes', '20 minutes', '40 minutes', '60 minutes'],
        a: 2,
        why: 'The lease ends 60 minutes after issue, so 60 − 20 = 40 minutes remain. Revoking it closes that window at once; a static password could have stayed valid for months.'
      },
      {
        q: 'You find a real password committed to git. What should you do <b>first</b>?',
        o: [
          'Revoke or rotate the password, because it must be treated as leaked',
          'Delete the line in a new commit',
          'Rewrite git history to remove it',
          'Make the repository private'
        ],
        a: 0,
        why: 'Clones, forks, CI logs and backups may already hold the value. Cleaning the repo is still needed, but only rotating or revoking the credential stops it from working.'
      }
    ],
    tryit: {
      task: 'Extend the lesson’s <code>SecretStore</code> with lease <b>renewal</b>. Store the issue time and expiry for each user. Add <code>is_valid(user, now)</code> and <code>renew(user, now, ttl=3600)</code>: renewing works only while the lease is still valid, and never past a hard limit of <b>4 hours</b> after issue. Pass <code>now</code> in seconds so you can test without waiting.',
      hint: 'Keep <code>self.leases[user] = {"issued": now, "expires": now + ttl}</code>. In <code>renew</code>, compute <code>min(now + ttl, issued + MAX_TTL)</code>. Return <code>False</code> when the user is unknown or already expired.',
      solution: [
        'import secrets',
        '',
        'MAX_TTL = 4 * 3600',
        '',
        'class SecretStore:',
        '    def __init__(self, policy):',
        '        self.policy, self.leases = policy, {}',
        '',
        '    def db_creds(self, who, now, ttl=3600):',
        '        if "db/orders" not in self.policy.get(who, []):',
        '            raise PermissionError(who)',
        '        user = "v-" + secrets.token_hex(3)',
        '        self.leases[user] = {"issued": now, "expires": now + ttl}',
        '        return user',
        '',
        '    def is_valid(self, user, now):',
        '        lease = self.leases.get(user)',
        '        return lease is not None and now < lease["expires"]',
        '',
        '    def renew(self, user, now, ttl=3600):',
        '        if not self.is_valid(user, now):',
        '            return False',
        '        lease = self.leases[user]',
        '        lease["expires"] = min(now + ttl, lease["issued"] + MAX_TTL)',
        '        return True',
        '',
        '    def revoke(self, user):',
        '        self.leases.pop(user, None)',
        '',
        'store = SecretStore({"sa:orders-api": ["db/orders"]})',
        'u = store.db_creds("sa:orders-api", now=0)',
        'print(store.renew(u, now=3000))       # True, now expires at 6600',
        'print(store.is_valid(u, now=7000))    # False: expired',
        'print(store.renew(u, now=7000))       # False: too late to renew',
        'v = store.db_creds("sa:orders-api", now=0)',
        'for t in range(3000, 20000, 3000):',
        '    store.renew(v, now=t)',
        'print(store.leases[v]["expires"])      # 14400: capped at 4 h'
      ].join('\n'),
      lang: 'python'
    }
  },

  'logs-traces': {
    quiz: [
      {
        q: 'In <code>traceparent: 00-4bf92f35…-00f067aa0ba902b7-01</code>, what is <code>00f067aa0ba902b7</code>?',
        o: [
          'The trace id, shared by every service',
          'The id of the caller’s span — it becomes the parent of the span the receiver creates',
          'A checksum of the request body',
          'The sampling rate'
        ],
        a: 1,
        why: 'The header is version–trace id–span id–flags. The receiving service keeps the trace id and uses the incoming span id as its new span’s parent.'
      },
      {
        q: '<b>orders</b> receives that header and calls <code>new_ctx(parse(tp))</code>. What does its new context contain?',
        o: [
          'A new trace id and no parent',
          'The same span id as the gateway',
          'The same trace id, a new span id, and parent = 00f0…',
          'Only the sampling flag'
        ],
        a: 2,
        why: 'Every hop adds one span to the same trace. The tree is built from the parent links: payments → orders → gateway.'
      },
      {
        q: 'Why does the sampling decision travel inside the header (the <code>-01</code> flag) instead of every service deciding on its own?',
        o: [
          'So that all services keep or drop the <b>same</b> traces — no half-recorded traces',
          'Because services are not allowed to use random numbers',
          'It makes the header shorter',
          'So the user can turn tracing off in the browser'
        ],
        a: 0,
        why: 'If each service sampled 10% independently, most kept traces would be missing some spans. One decision, passed along, keeps each trace whole.'
      },
      {
        q: 'Of 1,000 requests, 12 fail. With <b>head</b> sampling at 10% you keep about 1 failed trace. What does <b>tail</b> sampling change?',
        o: [
          'It keeps 10% of failures too, but faster',
          'It removes the need for trace ids',
          'It keeps every trace, so storage grows tenfold',
          'It decides after the request ends, so it can keep all 12 failures plus 10% of the rest (111 traces)'
        ],
        a: 3,
        why: 'Tail sampling buffers spans until the trace is complete, then applies rules such as “keep every error or slow trace”. 12 + round(988 × 0.1) = 111.'
      }
    ],
    tryit: {
      task: 'Write <code>parse_traceparent(h)</code> that <b>validates</b> the header before trusting it: exactly 4 parts, version <code>00</code>, a 32-hex trace id that is not all zeros, a 16-hex span id that is not all zeros, and 2-hex flags. Return a dict with <code>trace</code>, <code>parent</code> (the incoming span id) and <code>sampled</code>, or <code>None</code> if invalid — then the service should start a new trace.',
      hint: 'Split on <code>"-"</code>. A regex such as <code>re.fullmatch(r"[0-9a-f]{32}", trace)</code> checks length and characters at once. Bit 0 of the flags means “sampled”: <code>int(flags, 16) &amp; 1</code>.',
      solution: [
        'import re',
        '',
        'def parse_traceparent(h):',
        '    parts = h.strip().split("-")',
        '    if len(parts) != 4:',
        '        return None',
        '    ver, trace, span, flags = parts',
        '    ok = (ver == "00"',
        '          and re.fullmatch(r"[0-9a-f]{32}", trace)',
        '          and re.fullmatch(r"[0-9a-f]{16}", span)',
        '          and re.fullmatch(r"[0-9a-f]{2}", flags)',
        '          and trace != "0" * 32 and span != "0" * 16)',
        '    if not ok:',
        '        return None',
        '    return {"trace": trace, "parent": span,',
        '            "sampled": bool(int(flags, 16) & 1)}',
        '',
        'good = "00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01"',
        'print(parse_traceparent(good))',
        'print(parse_traceparent("00-xyz-00f067aa0ba902b7-01"))   # None',
        'print(parse_traceparent("00-" + "0" * 32 + "-00f067aa0ba902b7-01"))  # None'
      ].join('\n'),
      lang: 'python'
    }
  },

  'feature-flags': {
    quiz: [
      {
        q: 'Why does <code>bucket()</code> hash <code>flag:user</code> instead of picking a random number on each request?',
        o: [
          'Hashing is faster than random numbers',
          'Random numbers cannot produce values from 0 to 99',
          'The same user always lands in the same bucket, so they do not flicker between old and new',
          'It hides the user id from the logs'
        ],
        a: 2,
        why: 'A stable bucket means a user’s experience is consistent across requests and devices, and raising the percent only ever adds users.'
      },
      {
        q: 'The percent goes from 20 to 50. What happens to <b>u101</b> (bucket 15), who already had the new checkout?',
        o: [
          'It keeps the new checkout, because 15 &lt; 50 as well',
          'It may be moved back to the old checkout at random',
          'It is moved to the old path so others get a turn',
          'It needs to log in again'
        ],
        a: 0,
        why: 'Everyone below 20 is also below 50. Users are only added, never swapped — that is why errors seen at 20% are a fair preview of 50%.'
      },
      {
        q: 'Errors on the new path jump, and you set <code>"enabled": False</code>. What happens?',
        o: [
          'Nothing until the next deploy',
          '<code>is_on</code> returns False before any rule is checked, so every user is back on the old path within seconds',
          'Only the qa group is switched off',
          'The new code is deleted from the servers'
        ],
        a: 1,
        why: 'The enabled check is the first line of <code>is_on</code> — a kill switch. The code stays deployed; only the decision changes.'
      },
      {
        q: 'With <code>percent: 20</code>, does qa tester <b>u105</b> (bucket 91) get the new checkout?',
        o: [
          'No, because 91 is not below 20',
          'Only on every fifth request',
          'No, testers always get the old path in production',
          'Yes — the <code>allow</code> rule is checked before the percentage'
        ],
        a: 3,
        why: 'Targeting rules run first: the qa group is in <code>allow</code>, so <code>is_on</code> returns True before the bucket is ever compared.'
      }
    ],
    tryit: {
      task: 'Extend the lesson’s <code>is_on</code> with a <code>"deny"</code> list of user ids that <b>never</b> get the feature (checked right after the kill switch, before <code>allow</code>). Then write <code>share(flag, users)</code> that returns the fraction of users who get it, and check that with 1,000 users and <code>percent: 20</code> the share is close to 0.20.',
      hint: 'Order the checks: enabled → deny → allow → bucket. For the test, build users like <code>{"id": f"u{i}", "group": "web"}</code> for <code>i in range(1000)</code>.',
      solution: [
        'FLAGS = {"new-checkout": {',
        '    "enabled": True,',
        '    "deny": ["u7"],',
        '    "allow": ["qa"],',
        '    "percent": 20,',
        '}}',
        '',
        'def bucket(flag, uid):',
        '    h = 2166136261',
        '    for ch in f"{flag}:{uid}":',
        '        h = ((h ^ ord(ch)) * 16777619) % 2**32',
        '    return h % 100',
        '',
        'def is_on(flag, user):',
        '    f = FLAGS.get(flag)',
        '    if not f or not f["enabled"]:',
        '        return False',
        '    if user["id"] in f.get("deny", []):',
        '        return False',
        '    if user["group"] in f["allow"]:',
        '        return True',
        '    return bucket(flag, user["id"]) < f["percent"]',
        '',
        'def share(flag, users):',
        '    return sum(is_on(flag, u) for u in users) / len(users)',
        '',
        'users = [{"id": f"u{i}", "group": "web"} for i in range(1000)]',
        'print(share("new-checkout", users))            # about 0.2',
        'print(is_on("new-checkout", {"id": "u7", "group": "qa"}))  # False'
      ].join('\n'),
      lang: 'python'
    }
  }
});
