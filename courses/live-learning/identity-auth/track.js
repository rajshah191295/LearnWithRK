/* Identity & Auth track: cheat sheet + mini project (rendered by renderResource in player.js).
 * People, companies and figures are fictional examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Core ideas',
      rows: [
        ['Authentication (authn)', 'Who are you? Turns a credential into a known identity'],
        ['Authorization (authz)', 'May you do this? Checked on the server, on every request, deny by default'],
        ['401 vs 403', '401 = not authenticated; 403 = authenticated but not allowed'],
        ['Factors', 'Something you know, have or are; MFA combines two different kinds'],
        ['Least privilege', 'Grant only what the task needs, and remove it when the task ends']
      ]
    },
    {
      h: 'Passwords, sessions, MFA',
      rows: [
        ['Password storage', 'Salted, slow KDF: Argon2id, scrypt, bcrypt or PBKDF2; never plain or a fast hash'],
        ['Session id', 'Random (e.g. 32 bytes from secrets), server-side state, new id at login'],
        ['Cookie flags', 'HttpOnly (no JS access) · Secure (HTTPS only) · SameSite=Lax/Strict (CSRF defence)'],
        ['Timeouts', 'Idle timeout plus absolute maximum; logout deletes the server session'],
        ['TOTP', 'HMAC-SHA1(secret, time // 30) → 6 digits; accept ±1 step, block reuse, rate-limit']
      ]
    },
    {
      h: 'Tokens',
      rows: [
        ['JWT', 'base64url(header).base64url(payload).signature: signed, readable by anyone'],
        ['Verify', 'Pin alg · check signature · exp · iss · aud (and nonce for ID tokens)'],
        ['HS256 vs RS256/ES256', 'Shared secret vs private key signs + public key (JWKS) verifies'],
        ['Access token', 'Short-lived (minutes), sent to APIs as Authorization: Bearer'],
        ['Refresh token', 'Longer-lived, only to the auth server; rotate on use, revoke the family on reuse']
      ]
    },
    {
      h: 'OAuth 2.0 and OpenID Connect',
      rows: [
        ['Code flow', '/authorize (scope, state) → login + consent → code → back-channel /token → tokens'],
        ['state', 'Random value tying the callback to this browser; mismatch = stop (CSRF)'],
        ['PKCE', 'verifier (random) → challenge = BASE64URL(SHA-256(verifier)), method S256; for every client'],
        ['OIDC', 'scope openid → ID token about the login; account key = iss + sub'],
        ['Scopes', 'Limit what an app may do for the user; effective = user rights ∩ app scopes']
      ]
    },
    {
      h: 'SSO and access control',
      rows: [
        ['IdP', 'One identity provider; apps trust its signed SAML assertion or OIDC ID token'],
        ['SAML 2.0 vs OIDC', 'XML assertions (common in enterprise) vs JSON/JWT (modern web and mobile)'],
        ['SCIM 2.0', 'Standard user provisioning API: create, update, deactivate (active=false)'],
        ['RBAC / ABAC', 'Roles for broad permissions; attribute rules (dept, owner, amount, time) for hard cases'],
        ['Passkeys', 'Per-site key pair, fresh challenge, origin checked by the browser: phishing-resistant']
      ]
    },
    {
      h: 'Real-world habits',
      rows: [
        ['Never log secrets', 'Redact Authorization headers and token-shaped strings in the shared logger'],
        ['Incident order', 'Scope → contain by lifetime → check use → fix cause → purge copies → detect → review'],
        ['Web SPA', 'Prefer a BFF with an HttpOnly cookie over tokens in localStorage'],
        ['Native apps', 'System browser + code flow + PKCE; tokens in Keychain / Keystore'],
        ['Japan', 'Expect a security check sheet (セキュリティチェックシート); for personal-data leaks check APPI duties with legal']
      ]
    }
  ],
  project: {
    title: 'Build a Mini Login Server',
    intro: 'Build a small, standard-library-only login service for the fictional PaperKite API: safe password storage, sessions, TOTP, signed access tokens with refresh rotation, and role checks. You will see every idea from the track work together in about 150 lines.',
    steps: [
      '<b>Users.</b> Store users with PBKDF2-SHA256 (random 16-byte salt, iteration count saved in the record). Add <code>register()</code> and <code>check_password()</code>.',
      '<b>TOTP.</b> Give each user a random secret; implement <code>totp(secret, now)</code> and require it at login. Test with the RFC 4226 key: counter 1 → 287082.',
      '<b>Sessions.</b> On a successful login, create a random session id, store it server-side with an idle timeout of 30 minutes, and implement <code>logout()</code>.',
      '<b>Access tokens.</b> Issue an HS256 JWT (iss, sub, aud, iat, exp = 15 minutes). Write <code>verify()</code> that pins the algorithm and checks signature, exp, iss and aud.',
      '<b>Refresh rotation.</b> Issue a refresh token with each access token, rotate it on every use, and revoke the whole family when a used token comes back.',
      '<b>Authorization.</b> Add roles (viewer, clerk, manager) and one attribute rule (no self-approval). Return 401 / 403 / 200 from a single <code>handle()</code> function.',
      '<b>Logging.</b> Add a log function that redacts tokens and passwords, and a test that fails if a secret ever appears in the log.'
    ],
    starter: [
      '# PaperKite mini login server: standard library only.',
      '# People and data are fictional examples.',
      'import base64, hashlib, hmac, json, os, secrets, struct, time',
      '',
      'USERS = {}      # name -> {"pw": (iters, salt, hash), "totp": secret, "role": ...}',
      'SESSIONS = {}   # sid -> {"user": name, "seen": t}',
      'REFRESH = {}    # rt -> {"family": f, "used": bool}',
      'KEY = secrets.token_bytes(32)   # HS256 signing key (keep it secret)',
      '',
      'def register(name, password, role="viewer"):',
      '    ...   # step 1',
      '',
      'def totp(secret, now):',
      '    ...   # step 2',
      '',
      'def login(name, password, code, now):',
      '    ...   # steps 1-3: check password and TOTP, create a session',
      '',
      'def issue_tokens(name, now):',
      '    ...   # steps 4-5: JWT access token + refresh token',
      '',
      'def handle(token, action, resource, now):',
      '    ...   # step 6: 401 / 403 / 200',
      '',
      'if __name__ == "__main__":',
      '    register("aki", "sakura2026", role="manager")',
      '    print("ready")'
    ].join('\n'),
    done: [
      'Two users with the same password have different stored hashes.',
      'The RFC 4226 test key gives 287082 for counter 1.',
      'A session older than 30 idle minutes is refused, and logout makes the old id useless.',
      'A JWT with a changed payload, a past exp or a wrong aud is rejected.',
      'Reusing a rotated refresh token revokes its whole family.',
      'A viewer gets 403 on a write; an unknown token gets 401.',
      'No password or token appears in the log output.'
    ],
    stretch: [
      'Switch the access token to RS256 or ES256 using a library, and publish the public key as a JWKS document.',
      'Add a PKCE-protected /authorize and /token pair so a command-line client can sign in through the browser.',
      'Add rate limiting: lock an account for 5 minutes after 5 failed codes.'
    ]
  }
};
