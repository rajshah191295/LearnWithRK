/* Cybersecurity track — "Go deeper" notes for every lesson (core + advanced). Defensive framing. */
window.LL_DEEPER = {
  'encryption': {
    facts: [
      ['Symmetric', 'one shared key; <b>AES-128/256</b>, ideally in an AEAD mode such as <b>AES-GCM</b> or ChaCha20-Poly1305'],
      ['Asymmetric', 'public/private key pair; <b>RSA ≥ 2048-bit</b> or elliptic curves (P-256, X25519 / Ed25519)'],
      ['Speed', 'symmetric is orders of magnitude faster, so it encrypts the bulk data'],
      ['Hybrid', 'asymmetric crypto agrees on / wraps a random symmetric key, which then encrypts the data (TLS, PGP, age)']
    ],
    pitfalls: [
      '<b>Rolling your own crypto</b> or algorithms — use vetted libraries (libsodium, <code>cryptography</code>, Tink).',
      'Reusing a nonce/IV with the same key in AES-GCM, which can expose plaintext and allow forgeries.',
      'Using ECB mode or encryption without integrity (no MAC) — patterns leak and ciphertext can be tampered with.',
      'Hard-coding keys in source or config; store them in a KMS / secrets manager and rotate them.'
    ],
    uses: [
      'HTTPS/TLS: key exchange with ECDHE, then AES-GCM or ChaCha20 for the traffic.',
      'Disk and database encryption at rest (BitLocker, LUKS, cloud KMS envelope encryption).',
      'End-to-end messaging (Signal protocol) and file encryption tools.'
    ],
    interview: [
      { q: 'Why not use RSA to encrypt everything?', a: 'RSA is slow and can only encrypt data smaller than its key size. Systems use it (or ECDH) to establish a symmetric key, and the fast symmetric cipher encrypts the actual data.' },
      { q: 'What does an AEAD mode give you?', a: 'Confidentiality <b>and</b> integrity in one step: decryption fails if the ciphertext or associated data was modified. AES-GCM and ChaCha20-Poly1305 are the common choices.' }
    ]
  },

  'password-hashing': {
    facts: [
      ['One-way', 'store a hash, never the password; login re-hashes the attempt and compares'],
      ['Salt', 'unique random value per user, stored with the hash; defeats rainbow tables and identical-hash spotting'],
      ['Slow by design', '<b>Argon2id</b> (preferred), <b>bcrypt</b> (cost ≥ 10), scrypt, or PBKDF2 with a high iteration count'],
      ['OWASP Top 10', 'A02:2021 Cryptographic Failures · A07:2021 Identification and Authentication Failures']
    ],
    pitfalls: [
      'Using fast hashes like MD5 or SHA-256 alone for passwords — GPUs try billions of guesses per second.',
      'A single global salt (or none), so equal passwords share a hash.',
      'Encrypting passwords reversibly instead of hashing them.',
      'Never raising the cost factor as hardware gets faster; re-hash on the next successful login.'
    ],
    uses: [
      'Login systems in every web framework (Django uses PBKDF2 or Argon2, Rails/Devise uses bcrypt).',
      'Password managers deriving a vault key from the master password (PBKDF2 / Argon2).',
      'Breach checks against known-compromised passwords (e.g. k-anonymity range queries).'
    ],
    interview: [
      { q: 'What is the avalanche effect?', a: 'Changing one input bit flips about half the output bits, so similar passwords produce completely unrelated hashes and nothing can be learned from near matches.' },
      { q: 'Why does a salt help if it is stored next to the hash?', a: 'It does not need to be secret: it makes every hash unique, so precomputed tables are useless and each password must be attacked separately.' },
      { q: 'What does the bcrypt cost factor control?', a: 'The number of rounds as a power of two; each +1 doubles the work. Tune it so one hash takes around a few hundred milliseconds on your servers.' }
    ]
  },

  'tls-handshake': {
    facts: [
      ['Versions', 'use <b>TLS 1.3</b> (RFC 8446) or 1.2; SSL and TLS 1.0/1.1 are deprecated'],
      ['Round trips', 'TLS 1.3: 1-RTT full handshake (0-RTT resumption, with replay caveats)'],
      ['Key exchange', '<b>ECDHE</b> (e.g. X25519) gives forward secrecy; static RSA key exchange was removed in 1.3'],
      ['Authentication', 'server certificate chain to a trusted root + signature over the handshake transcript'],
      ['Session keys', 'derived with HKDF from the shared secret; traffic encrypted with AES-GCM or ChaCha20-Poly1305']
    ],
    pitfalls: [
      '<b>Disabling certificate verification</b> (<code>verify=False</code>, <code>InsecureSkipVerify</code>) — it silently allows man-in-the-middle attacks.',
      'Serving an incomplete chain (missing intermediate), which breaks some clients.',
      'Letting certificates expire; automate renewal (ACME / Let’s Encrypt) and monitor expiry.',
      'Leaving old protocol versions or weak cipher suites enabled for “compatibility”.'
    ],
    uses: [
      'HTTPS for every website and API; HSTS to force it.',
      'mTLS between microservices (service meshes) where both sides present certificates.',
      'Secure email transport (SMTP STARTTLS), databases and message brokers over TLS.'
    ],
    interview: [
      { q: 'What is forward secrecy?', a: 'Each session uses fresh ephemeral (EC)DHE keys, so stealing the server’s long-term private key later does not decrypt previously recorded traffic.' },
      { q: 'How does the client know it is talking to the real server?', a: 'The server sends a certificate chain the client validates up to a trusted root, checks the hostname and validity, and the server proves it holds the private key by signing the handshake.' }
    ]
  },

  'authentication': {
    facts: [
      ['Session cookie', 'random ID mapped to server-side state; set <code>HttpOnly</code>, <code>Secure</code>, <code>SameSite=Lax/Strict</code>'],
      ['JWT', '<code>header.payload.signature</code>, base64url-encoded; signed (HS256 / RS256 / ES256), <b>not encrypted</b>'],
      ['MFA / TOTP', '6-digit code = HMAC(shared secret, 30-second time step), RFC 6238'],
      ['OWASP Top 10', 'A07:2021 Identification and Authentication Failures']
    ],
    pitfalls: [
      'Storing JWTs in <code>localStorage</code>: any XSS can read and exfiltrate them; prefer HttpOnly cookies.',
      'Accepting <code>alg: none</code> or not pinning the expected algorithm when verifying JWTs.',
      'Long-lived tokens with no revocation path; keep access tokens short and rotate refresh tokens.',
      'Not regenerating the session ID after login (session fixation).'
    ],
    uses: [
      'Server-rendered web apps with session cookies.',
      'APIs and SPAs using short-lived JWT access tokens.',
      'TOTP authenticator apps, passkeys / WebAuthn and push MFA for sign-in.'
    ],
    interview: [
      { q: 'Sessions vs JWTs?', a: 'Sessions keep state on the server and are easy to revoke; JWTs are self-contained and scale without a lookup but are hard to revoke before expiry. Many systems use short JWTs plus a revocable refresh token.' },
      { q: 'Is the JWT payload secret?', a: 'No. It is only base64url-encoded, so anyone can read it; the signature prevents tampering, not reading. Never put secrets in it.' }
    ]
  },

  'sql-injection': {
    facts: [
      ['OWASP Top 10', '<b>A03:2021 Injection</b>'],
      ['Root cause', 'user input concatenated into the SQL text, so data is parsed as code'],
      ['Fix', '<b>parameterized queries</b> / prepared statements: the query shape is fixed, values are bound separately'],
      ['Defense in depth', 'least-privilege DB accounts, allow-list validation, ORM query builders, WAF rules']
    ],
    pitfalls: [
      'Escaping quotes by hand instead of using parameters.',
      'Parameterizing values but still concatenating table/column names or <code>ORDER BY</code> from input — use an allow-list.',
      'Raw SQL inside an ORM (<code>raw()</code>, f-strings) reintroduces the risk.',
      'Connecting as a DB owner/admin, so a single injection can drop or dump everything.'
    ],
    uses: [
      'Every database driver supports placeholders (<code>?</code>, <code>%s</code>, <code>:name</code>).',
      'ORMs (SQLAlchemy, Django ORM, Hibernate) bind parameters by default.',
      'Static analysis (SAST) and code review rules flag string-built queries.'
    ],
    interview: [
      { q: 'Why do parameterized queries prevent SQL injection?', a: 'The SQL text is sent and parsed before any values; values are bound as data, so input like <code>\' OR 1=1 --</code> is compared as a literal string and never changes the query structure.' },
      { q: 'How does least privilege limit the damage?', a: 'If the app’s DB user can only SELECT/INSERT on its own tables, an injection cannot drop tables, read other schemas or run admin commands.' }
    ]
  },

  'xss': {
    facts: [
      ['OWASP Top 10', '<b>A03:2021 Injection</b> (XSS was merged into Injection)'],
      ['Stored', 'malicious script saved (e.g. a comment) and served to every viewer'],
      ['Reflected', 'script echoed back from the request (e.g. a search parameter) into the page'],
      ['Primary fix', 'context-aware <b>output encoding</b> (<code>&lt;</code> → <code>&amp;lt;</code>) and auto-escaping templates'],
      ['Extra layers', '<b>CSP</b> to restrict script sources; <b>HttpOnly</b> cookies so scripts can’t read the session']
    ],
    pitfalls: [
      'Disabling auto-escaping (<code>|safe</code>, <code>dangerouslySetInnerHTML</code>, <code>innerHTML</code>) on user data.',
      'Encoding for the wrong context — HTML body, attributes, JavaScript and URLs need different encoding.',
      'Relying on input blacklists instead of encoding output; sanitize rich HTML with a vetted library (e.g. DOMPurify).',
      'A CSP with <code>\'unsafe-inline\'</code>, which removes most of its protection.'
    ],
    uses: [
      'Template engines that escape by default (Jinja2, React JSX, Django templates).',
      'Content-Security-Policy headers with nonces or hashes on large sites.',
      'HttpOnly + SameSite session cookies to limit what an XSS can steal.'
    ],
    interview: [
      { q: 'Stored vs reflected XSS?', a: 'Stored XSS persists on the server and hits every user who views the content; reflected XSS is bounced off a single request, usually via a crafted link. Both are fixed by encoding output.' },
      { q: 'Does CSP replace output encoding?', a: 'No. CSP is a second layer that limits what injected script can do; encoding at output is the primary defense.' }
    ]
  },

  'oauth-oidc': {
    facts: [
      ['Standards', 'OAuth 2.0 (RFC 6749) for <b>authorization</b>; OpenID Connect adds <b>authentication</b> via the ID token'],
      ['Recommended flow', '<b>Authorization Code + PKCE</b> (RFC 7636) for web, mobile and SPA clients'],
      ['Tokens', 'access token (for the API, short-lived), ID token (JWT about the user, for the app), optional refresh token'],
      ['Scopes', 'limit what the token can do, e.g. <code>openid profile orders:read</code>'],
      ['Deprecated', 'Implicit flow and Resource Owner Password grant (OAuth 2.1 drops them)']
    ],
    pitfalls: [
      'Skipping the <code>state</code> check (CSRF on the callback) or the <code>nonce</code> check in the ID token.',
      'Loose <code>redirect_uri</code> matching, letting codes be sent to an attacker’s URL — register exact URIs.',
      'Using the ID token to call APIs, or accepting an access token without checking issuer, audience, expiry and scope.',
      'Shipping a client secret inside a mobile app or SPA; public clients rely on PKCE instead.'
    ],
    uses: [
      '“Sign in with Google / Microsoft / GitHub” buttons.',
      'Enterprise SSO through an identity provider (Entra ID, Okta, Keycloak).',
      'Third-party apps getting limited, revocable access to an API on a user’s behalf.'
    ],
    interview: [
      { q: 'OAuth vs OpenID Connect?', a: 'OAuth 2.0 delegates access to an API (authorization). OIDC is a layer on top that adds an ID token and a userinfo endpoint so the app learns <b>who</b> logged in (authentication).' },
      { q: 'What attack does PKCE prevent?', a: 'Authorization code interception: the token endpoint only redeems the code with the original <code>code_verifier</code>, which the attacker never saw because only its hash travelled in the browser.' },
      { q: 'Why not just give the app the user’s password?', a: 'The app could do anything as the user, forever, and every app becomes a place to leak it. Tokens are scoped, short-lived and revocable, and MFA stays at the identity provider.' }
    ]
  },

  'pki-signatures': {
    facts: [
      ['Signature', 'sign(hash(message), private key); verify with the public key — proves integrity and origin'],
      ['Algorithms', 'ECDSA P-256, <b>Ed25519</b>, RSA-PSS ≥ 2048-bit; hash SHA-256 or stronger'],
      ['Certificate', 'X.509: subject/SANs, public key, issuer, validity period, extensions — signed by the issuer'],
      ['Chain', 'leaf → intermediate CA(s) → root CA in the OS / browser trust store'],
      ['Revocation', 'CRLs and OCSP (with stapling); public TLS certs are also logged in Certificate Transparency']
    ],
    pitfalls: [
      'Confusing signing with encryption: a signature does not hide the message.',
      'Trusting a self-signed or unknown cert by turning verification off instead of adding the right CA.',
      'Leaking a private key (in a repo or image) — revoke and reissue immediately; keep keys in an HSM/KMS.',
      'Letting certificates expire because renewal is manual; automate with ACME and alert well before expiry.'
    ],
    uses: [
      'TLS server certificates and mTLS client certificates.',
      'Code signing and software supply chain (signed packages, container images with Sigstore/cosign).',
      'Signed JWTs (RS256/ES256), signed git commits, and document signatures.'
    ],
    interview: [
      { q: 'Why hash before signing?', a: 'Signature algorithms work on a fixed-size input; signing the digest is fast for any message size, and the hash’s collision resistance means the signature covers the whole message.' },
      { q: 'Why have intermediate CAs?', a: 'The root key stays offline and rarely used; intermediates do day-to-day issuance and can be revoked and replaced without changing every trust store.' }
    ]
  },

  'zero-trust': {
    facts: [
      ['Principle', '“never trust, always verify” — no implicit trust from network location (NIST SP 800-207)'],
      ['Signals', 'user identity + MFA, device posture (patched, managed, EDR), request context, resource sensitivity'],
      ['Enforcement', 'policy decision point + enforcement point in front of every resource; short-lived grants'],
      ['Micro-segmentation', 'workloads can only reach what they need, limiting lateral movement'],
      ['Defense in depth', 'independent layers: WAF, authN, authZ, encryption, logging/monitoring, backups']
    ],
    pitfalls: [
      'Treating zero trust as a product to buy rather than an architecture rolled out resource by resource.',
      'Verifying identity once at login but never re-checking device health or session risk.',
      'Flat internal networks and shared service accounts that still allow lateral movement.',
      'Collecting logs nobody monitors — detection needs alerts, owners and response playbooks.'
    ],
    uses: [
      'Identity-aware proxies / ZTNA replacing VPNs (e.g. Google BeyondCorp model).',
      'Conditional access policies in identity providers (require MFA + compliant device).',
      'Service meshes with mTLS and per-service authorization between microservices.'
    ],
    interview: [
      { q: 'What does zero trust change compared with a VPN?', a: 'A VPN puts you “inside” and trusts you broadly; zero trust grants access per application, per request, based on identity, device and policy, so a compromised device cannot roam the network.' },
      { q: 'Why layer defenses if each one works?', a: 'Every control can fail or be bypassed; independent layers mean an attacker must defeat several, and monitoring catches what gets through.' }
    ]
  }
};
