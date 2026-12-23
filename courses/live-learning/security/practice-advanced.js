/* Cybersecurity track — "Check yourself" quizzes and "Try it" tasks for the advanced lessons
 * (oauth-oidc, pki-signatures, zero-trust). Defensive framing only. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'oauth-oidc': {
    quiz: [
      {
        q: 'In the first redirect to the auth server, what does the app send for PKCE?',
        o: [
          'The code_verifier itself',
          'The code_challenge: the SHA-256 hash of the verifier',
          'The user’s password, so the server can check it',
          'The access token from the last login'
        ],
        a: 1,
        why: 'Only the hash travels in the browser redirect. The verifier stays inside the app until the back-channel token request.'
      },
      {
        q: 'An attacker intercepts the authorization code. Why does their token request fail with <b>invalid_grant</b>?',
        o: [
          'The code is encrypted with the user’s password',
          'Codes only work from the IP address that asked for them',
          'The API refuses bearer tokens it has not seen before',
          'The token endpoint also needs the code_verifier, which never left the app'
        ],
        a: 3,
        why: 'The server checks SHA-256(verifier) = challenge. Without the verifier, a stolen code cannot be exchanged for tokens.'
      },
      {
        q: 'What is the difference between the <b>access token</b> and the <b>ID token</b>?',
        o: [
          'The access token is sent to the API with its scopes; the ID token tells the app who logged in',
          'They are the same token in two formats',
          'The ID token is sent to the API; the access token is only read by the app',
          'The access token contains the password hash'
        ],
        a: 0,
        why: 'OAuth gives the access token for calling APIs (like orders:read). OpenID Connect adds the ID token, which the app validates to learn the user’s identity.'
      },
      {
        q: 'What does the random <code>state</code> value in the redirect protect against?',
        o: [
          'It lists the scopes the app wants',
          'It sets how long the access token lives',
          'A forged callback: the app checks the returned state matches the login it started',
          'It encrypts the authorization code'
        ],
        a: 2,
        why: 'If the state on /callback does not match the value the app stored, the response did not come from its own login, so it is rejected.'
      }
    ],
    tryit: {
      task: 'Write the two halves of PKCE. <code>make_pkce()</code> returns a random verifier and its S256 challenge (base64url, no <code>=</code> padding). <code>server_check(verifier, challenge)</code> returns True only if the verifier hashes to the challenge. Show that a wrong verifier fails.',
      hint: 'Use <code>secrets.token_urlsafe(32)</code>, <code>hashlib.sha256(...).digest()</code> and <code>base64.urlsafe_b64encode(...).rstrip(b"=")</code>. Compare with <code>hmac.compare_digest</code>.',
      solution: [
        'import base64, hashlib, hmac, secrets',
        '',
        'def s256(verifier):',
        '    d = hashlib.sha256(',
        '        verifier.encode()).digest()',
        '    return base64.urlsafe_b64encode(',
        '        d).rstrip(b"=").decode()',
        '',
        'def make_pkce():',
        '    v = secrets.token_urlsafe(32)',
        '    return v, s256(v)',
        '',
        'def server_check(verifier, challenge):',
        '    return hmac.compare_digest(',
        '        s256(verifier), challenge)',
        '',
        'v, c = make_pkce()',
        'print(server_check(v, c))        # True',
        'print(server_check("guess", c))  # False'
      ].join('\n'),
      lang: 'python'
    }
  },

  'pki-signatures': {
    quiz: [
      {
        q: 'Which key creates a digital signature?',
        o: [
          'The signer’s public key',
          'The verifier’s private key',
          'The signer’s private key',
          'The root CA’s key, for every message'
        ],
        a: 2,
        why: 'The private key signs and never leaves the signer. Anyone with the matching public key can verify.'
      },
      {
        q: 'The received message is changed from “Pay Bob $100” to “Pay Bob $900”. What happens on verify?',
        o: [
          'The digest changes completely, so verify raises InvalidSignature',
          'It still verifies, because the same key was used',
          'Only the last byte of the digest changes, so it still passes',
          'The verifier gets the original message back'
        ],
        a: 0,
        why: 'Any change gives a completely different SHA-256 digest, and the signature was made over the old digest, so verification fails.'
      },
      {
        q: 'How does a browser know a public key really belongs to www.example.com?',
        o: [
          'It asks the server to confirm the key',
          'The key is part of the DNS name',
          'The signature on the web page proves the name',
          'A certificate binds the name to the key, signed through a CA chain that ends at a root in its trust store'
        ],
        a: 3,
        why: 'The leaf certificate is signed by an intermediate, which is signed by a root the operating system or browser already trusts.'
      },
      {
        q: 'Besides checking the chain signatures, what else must the client check?',
        o: [
          'The server’s CPU and memory',
          'The name matches, the dates are valid and the certificate is not revoked',
          'The server’s private key',
          'That the page is under 1 MB'
        ],
        a: 1,
        why: 'A correctly signed certificate for another name, or one that expired or was revoked, must still be rejected.'
      }
    ],
    tryit: {
      task: 'Write <code>is_authentic(pub, msg, sig)</code> that returns True when the ECDSA P-256 signature is valid and False when it is not (it must not crash). Sign “Pay Bob $100”, then check the real message and a changed one.',
      hint: '<code>pub.verify(sig, msg, ec.ECDSA(hashes.SHA256()))</code> returns nothing when valid and raises <code>InvalidSignature</code> when not. Wrap it in try / except.',
      solution: [
        'from cryptography.exceptions import (',
        '    InvalidSignature)',
        'from cryptography.hazmat.primitives \\',
        '    import hashes',
        'from cryptography.hazmat.primitives \\',
        '    .asymmetric import ec',
        '',
        'ALG = ec.ECDSA(hashes.SHA256())',
        '',
        'def is_authentic(pub, msg, sig):',
        '    try:',
        '        pub.verify(sig, msg, ALG)',
        '        return True',
        '    except InvalidSignature:',
        '        return False',
        '',
        'priv = ec.generate_private_key(',
        '    ec.SECP256R1())',
        'sig = priv.sign(b"Pay Bob $100", ALG)',
        'pub = priv.public_key()',
        'print(is_authentic(pub,',
        '    b"Pay Bob $100", sig))  # True',
        'print(is_authentic(pub,',
        '    b"Pay Bob $900", sig))  # False'
      ].join('\n'),
      lang: 'python'
    }
  },

  'zero-trust': {
    quiz: [
      {
        q: 'In the castle-and-moat network, why could the attacker reach every server from one phished laptop?',
        o: [
          'The servers had no passwords at all',
          'The firewall was switched off',
          'MFA was turned off for everyone',
          'Anything inside the corporate network was trusted, so the laptop could move laterally'
        ],
        a: 3,
        why: '<code>old_check</code> only asks whether the source IP is inside CORP_NET. Once the attacker is inside, every request looks trusted.'
      },
      {
        q: 'Alice has a valid token and MFA, but her laptop has malware. She asks for the HR database. What does the policy do?',
        o: [
          'Allow it, because her identity is correct',
          'Deny it: the device check fails, and HR is outside her access anyway',
          'Allow it for 5 minutes only',
          'Deny it only if she is outside the office'
        ],
        a: 1,
        why: 'Zero trust checks identity, device health and least privilege on every request. Passing one check is not enough.'
      },
      {
        q: 'Why does <code>authorize()</code> return <code>allow(ttl=300)</code> instead of a permanent pass?',
        o: [
          'To make caching faster',
          'To write fewer log lines',
          'Access is checked again soon, so a stolen session or a device that becomes unhealthy stops working quickly',
          'Because tokens cannot last longer than 5 minutes'
        ],
        a: 2,
        why: 'Short-lived decisions mean trust is re-earned often. Conditions change, and the next check sees the change.'
      },
      {
        q: 'What does <b>defense in depth</b> mean?',
        o: [
          'Independent layers, each stopping a different attack, so one failure is not a breach',
          'One very strong firewall at the edge',
          'Encrypting the same data twice',
          'Placing servers deep inside the network'
        ],
        a: 0,
        why: 'WAF, MFA, authorization, encryption and logging each catch something the others miss.'
      }
    ],
    tryit: {
      task: 'Write <code>authorize(req, rule)</code>. <code>req</code> has <code>groups</code>, <code>mfa</code> and <code>device</code>; <code>rule</code> has <code>group</code>, <code>mfa</code> and <code>device</code>. Return <code>"allow"</code> or <code>"deny: reason"</code>, checking MFA, then the device, then the group. Test a good request, one from a bad device, and one from the wrong group.',
      hint: 'Check each condition in order and return a deny as soon as one fails. Only the end of the function returns allow.',
      solution: [
        'RULE = {"group": "finance", "mfa": True,',
        '        "device": "compliant"}',
        '',
        'def authorize(req, rule):',
        '    if rule["mfa"] and not req["mfa"]:',
        '        return "deny: MFA required"',
        '    if req["device"] != rule["device"]:',
        '        return "deny: device unhealthy"',
        '    if rule["group"] not in req["groups"]:',
        '        return "deny: least privilege"',
        '    return "allow"',
        '',
        'ok = {"groups": ["finance"], "mfa": True,',
        '      "device": "compliant"}',
        'bad = dict(ok, device="malware")',
        'hr = dict(ok, groups=["sales"])',
        'for r in (ok, bad, hr):',
        '    print(authorize(r, RULE))',
        '# allow / deny: device unhealthy',
        '# / deny: least privilege'
      ].join('\n'),
      lang: 'python'
    }
  }
});
