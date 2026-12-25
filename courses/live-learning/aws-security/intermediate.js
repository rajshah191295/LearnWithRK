/* Cloud Security on AWS track: Intermediate lessons (level 'mid'): network controls, KMS envelope encryption,
 * CloudTrail detection. Uses window.ASEC from core.js. Every class and id starts with asec-.
 * Every step paints its full end state through render(a, step).
 * All people, companies and figures are fictional examples. */
(function () {
  'use strict';
  var ASEC = window.ASEC, tone = ASEC.tone, range = ASEC.range;
  var S = [];

  /* ======================= 4. Security groups and network ACLs ======================= */
  (function () {
    var K = ASEC.kit();
    var SG = { alb: [[443, '0.0.0.0/0']], app: [[8080, 'alb']], db: [[5432, 'app']] };
    var sgAllows = function (t, port, src) { return SG[t].some(function (r) { return r[0] === port && (r[1] === src || r[1] === '0.0.0.0/0'); }); };
    var FLOWS = [['internet', 'alb', 443], ['internet', 'app', 8080], ['alb', 'app', 8080], ['app', 'db', 5432], ['alb', 'db', 5432]];
    var OK = FLOWS.map(function (f) { return sgAllows(f[1], f[2], f[0]); });
    var nacl = function (rules, port) {
      var r = rules.slice().sort(function (x, y) { return x[0] - y[0]; }).filter(function (x) { return x[2] <= port && port <= x[3]; })[0];
      return r ? r[1] : 'deny';
    };
    var NACL_IN = [[100, 'allow', 5432, 5432]], NACL_OUT = [], NACL_FIX = [[100, 'allow', 1024, 65535]], EPH = 49152;
    if (OK.join() !== 'true,false,true,true,false' || nacl(NACL_IN, 5432) !== 'allow' || nacl(NACL_OUT, EPH) !== 'deny' || nacl(NACL_FIX, EPH) !== 'allow')
      throw new Error('sg-nacl: data');
    var html = '';
    html += K.it('asec-sn-vpc', 128, 12, '<span class="asec-zl">VPC 10.0.0.0/16</span>', { w: 656, h: 302, cls: 'asec-zone blue' });
    var SUB = [['asec-sn-z0', 144, 'public · 10.0.0.0/24', 'green'], ['asec-sn-z1', 358, 'private app · 10.0.1.0/24', 'amber'], ['asec-sn-z2', 572, 'private db · 10.0.2.0/24', 'purple']];
    SUB.forEach(function (z) { html += K.it(z[0], z[1], 84, '<span class="asec-zl">' + z[2] + '</span>', { w: 200, h: 218, cls: 'asec-zone ' + z[3] }); });
    html += K.it('asec-sn-inet', 6, 120, 'Internet<small>anyone</small>', { w: 102, h: 56, cls: 'asec-node gray' });
    var NODE = [['alb', 164, 'Load balancer'], ['app', 378, 'App servers'], ['db', 592, 'RDS database']];
    NODE.forEach(function (n) { html += K.it('asec-sn-' + n[0], n[1], 120, n[2] + '<small>sg-' + n[0] + '</small>', { w: 160, h: 56, cls: 'asec-node blue' }); });
    var RULE = ['in: <b>443</b> from 0.0.0.0/0', 'in: <b>8080</b> from sg-alb', 'in: <b>5432</b> from sg-app'];
    NODE.forEach(function (n, i) { html += K.it('asec-sn-r' + i, n[1], 188, RULE[i], { w: 160, cls: 'asec-box asec-center' }); });
    html += K.it('asec-sn-acl', 582, 234, '<span class="asec-h">NACL · db subnet</span><span id="asec-sn-aclt"></span>', { w: 180, cls: 'asec-box purple' });
    html += LL.svg(
      K.wire('asec-sn-w0', 'M 108 148 L 162 148') +
      K.wire('asec-sn-w1', 'M 62 120 C 62 30, 458 30, 458 118') +
      K.wire('asec-sn-w2', 'M 324 148 L 376 148') +
      K.wire('asec-sn-w3', 'M 538 148 L 590 148') +
      K.wire('asec-sn-w4', 'M 244 120 C 244 62, 672 62, 672 118'));
    var CH = [[106, 98, '443'], [250, 44, '8080'], [318, 98, '8080'], [532, 98, '5432'], [430, 60, '5432']];
    CH.forEach(function (c, i) { html += K.it('asec-sn-c' + i, c[0], c[1], c[2] + (OK[i] ? ' ✓' : ' ✗'), { cls: 'asec-tag ' + (OK[i] ? 'green' : 'red') }); });
    html += K.it('asec-sn-rep', 520, 182, '<span id="asec-sn-rept"></span>', { cls: 'asec-tag' });
    html += K.it('asec-sn-n', 16, 324, '<span id="asec-sn-nt"></span>', { w: 768, cls: 'asec-note' });
    html += K.moral('asec-sn-moral', 'Security groups: stateful allow lists per resource · NACLs: stateless, ordered, per subnet');
    var NOTES = [
      ['gray', 'A three-tier app in one VPC: a public subnet for the load balancer, private subnets for the app and the database.'],
      ['blue', 'Each tier has a <b>security group</b>: a list of what may come <b>in</b>. Anything not listed is dropped. There is no Deny rule.'],
      ['green', 'HTTPS from anyone reaches the load balancer: <b>443</b> from <code>0.0.0.0/0</code> matches.'],
      ['red', 'Nobody on the internet can reach the app servers directly: no rule lets them in, and the subnet has no public route.'],
      ['green', 'The app rule names <b>sg-alb</b>, not an IP range. Whatever sits in that group may connect, even when IPs change.'],
      ['amber', 'Only the app tier reaches the database. The load balancer is refused: it is not in <b>sg-app</b>. Each hop is checked separately.'],
      ['green', 'Security groups are <b>stateful</b>: the reply from the database flows back without any outbound rule for it.'],
      ['red', 'A <b>network ACL</b> is stateless. Its inbound rule 100 lets the query in, but nothing lets the reply <b>out</b> to port 49152, so the default <b>*</b> rule drops it.'],
      ['green', 'Add outbound rule 100 for the <b>ephemeral ports</b> 1024–65535 and the reply gets through. NACLs need rules in both directions.'],
      ['purple', 'Use security groups for almost everything. Use NACLs as a coarse subnet fence, for example to block a hostile IP range.']
    ];
    var render = function (a, s) {
      var on = ['asec-sn-vpc', 'asec-sn-z0', 'asec-sn-z1', 'asec-sn-z2', 'asec-sn-inet', 'asec-sn-alb', 'asec-sn-app', 'asec-sn-db', 'asec-sn-n'];
      if (s >= 1) on.push('asec-sn-r0', 'asec-sn-r1', 'asec-sn-r2');
      var shown = s >= 5 ? [0, 1, 2, 3, 4] : s >= 4 ? [0, 1, 2] : s >= 3 ? [0, 1] : s >= 2 ? [0] : [];
      shown.forEach(function (i) { on.push('asec-sn-w' + i, 'asec-sn-c' + i); });
      if (s >= 6) on.push('asec-sn-rep');
      if (s >= 7) on.push('asec-sn-acl');
      if (s >= 9) on.push('asec-sn-moral');
      K.paint(a, on);
      range(5).forEach(function (i) {
        a.rm('asec-sn-w' + i, 'asec-ok asec-hot dashed');
        a.add('asec-sn-w' + i, OK[i] ? 'asec-ok' : 'asec-hot dashed');
      });
      var blocked = s >= 7 && s < 8;
      a.text('asec-sn-rept', blocked ? 'reply ✗' : 'reply ✓');
      tone(a, 'asec-sn-rep', blocked ? 'red' : 'green');
      a.text('asec-sn-aclt', 'in 100: allow 5432<br>' + (s >= 8 ? 'out 100: allow 1024–65535' : 'out: only the * deny'));
      tone(a, 'asec-sn-db', blocked ? 'red' : 'blue');
      tone(a, 'asec-sn-n', NOTES[s][0]);
      a.text('asec-sn-nt', NOTES[s][1]);
    };
    var go = function (s, f) { return function (a) { render(a, s); if (f) f(a); }; };
    S.push({
      level: 'mid', id: 'sg-nacl', title: 'Security Groups and Network ACLs', pillar: 'Network', file: 'network.py',
      tag: 'A <b>security group</b> is a stateful allow list on each resource; a <b>network ACL</b> is a stateless, numbered filter on a whole subnet. Layer them so every hop is checked.',
      code: [
        '# Security groups (stateful) and a network ACL (stateless)',
        'SG = {                       # inbound rules: (port, source)',
        '    "sg-alb": [(443, "0.0.0.0/0")],',
        '    "sg-app": [(8080, "sg-alb")],',
        '    "sg-db":  [(5432, "sg-app")],',
        '}',
        'def sg_allows(target, port, source):',
        '    return any(p == port and s in (source, "0.0.0.0/0")',
        '               for p, s in SG[target])',
        'print(sg_allows("sg-alb", 443, "internet"))   # True',
        'print(sg_allows("sg-app", 8080, "internet"))  # False',
        'print(sg_allows("sg-app", 8080, "sg-alb"))    # True',
        'print(sg_allows("sg-db", 5432, "sg-app"))     # True',
        'print(sg_allows("sg-db", 5432, "sg-alb"))     # False',
        '# Replies pass a security group by themselves (stateful).',
        'def nacl(rules, port):       # lowest rule number first',
        '    for num, action, lo, hi in sorted(rules):',
        '        if lo <= port <= hi:',
        '            return action',
        '    return "deny"            # the "*" rule',
        'NACL_IN = [(100, "allow", 5432, 5432)]',
        'NACL_OUT = []',
        'print(nacl(NACL_IN, 5432), nacl(NACL_OUT, 49152))  # allow deny',
        'NACL_OUT.append((100, "allow", 1024, 65535))  # ephemeral ports',
        'print(nacl(NACL_OUT, 49152))                       # allow'
      ].join('\n'),
      html: html,
      steps: [
        { line: [0], say: 'A classic three-tier app inside a <b>VPC</b>: load balancer in a public subnet, app and database in private ones.', run: go(0), wait: 3200 },
        { line: [1, 2, 3, 4, 5], say: 'Each tier gets a <b>security group</b>: inbound allow rules only. If no rule matches, the traffic is dropped.', run: go(1), wait: 3400 },
        { line: [6, 7, 8, 9], say: 'A visitor’s HTTPS request on port <b>443</b> matches the load balancer’s rule and gets in.', run: go(2, function (a) { a.send('asec-sn-inet', 'asec-sn-alb', '443', 'ok'); }), wait: 3000 },
        { line: [10], say: 'The same visitor trying the app servers directly is dropped: no rule allows the internet there.', run: go(3, function (a) { a.send('asec-sn-inet', 'asec-sn-c1', '8080', 'bad'); }), wait: 3200 },
        { line: [3, 11], say: 'The app accepts port 8080 only from <b>sg-alb</b>. Referencing a group instead of IPs keeps working as servers come and go.', run: go(4, function (a) { a.send('asec-sn-alb', 'asec-sn-app', '8080', 'ok'); }), wait: 3600 },
        { line: [4, 12, 13], say: 'The database accepts only <b>sg-app</b>. Even the load balancer, one hop away, is refused.', run: go(5, function (a) { a.send('asec-sn-app', 'asec-sn-db', '5432', 'ok'); }), wait: 3400 },
        { line: [14], say: 'Security groups are <b>stateful</b>: they remember the connection, so the reply goes back without an extra rule.', run: go(6, function (a) { a.send('asec-sn-db', 'asec-sn-app', 'Reply', 'ok'); }), wait: 3200 },
        { line: [15, 16, 17, 18, 19, 20, 21, 22], say: 'A <b>network ACL</b> is stateless and checks rules by number. The query gets in, but the reply to port 49152 has no outbound rule and is dropped.', run: go(7, function (a) { a.flash('asec-sn-acl'); }), wait: 4000 },
        { line: [23, 24], say: 'Allow the <b>ephemeral ports</b> outbound and the reply passes. With NACLs you always think in both directions.', run: go(8, function (a) { a.send('asec-sn-db', 'asec-sn-app', 'Reply', 'ok'); }), wait: 3600 },
        { line: [1, 15], say: 'Security groups do the fine-grained work; NACLs are an optional coarse fence for a whole subnet.', run: go(9), wait: 3600 }
      ]
    });
  })();

  /* ======================= 5. KMS envelope encryption ======================= */
  (function () {
    var K = ASEC.kit();
    var LIMIT_KB = 4, FILE_GB = 10;
    if (FILE_GB * 1024 * 1024 / LIMIT_KB !== 2621440) throw new Error('kms-envelope: data');
    var html = '';
    html += K.it('asec-ke-app', 24, 30, 'report-app<small>role/report-app</small>', { w: 210, h: 54, cls: 'asec-node blue' });
    html += K.it('asec-ke-doc', 24, 100, '<span id="asec-ke-doct"></span>', { w: 210, cls: 'asec-box' });
    html += K.it('asec-ke-dk', 24, 162, 'data key · <b>plaintext</b>', { w: 210, cls: 'asec-box green asec-center' });
    html += K.it('asec-ke-edk', 24, 204, 'data key · <b>encrypted</b>', { w: 210, cls: 'asec-box purple asec-center' });
    html += K.it('asec-ke-kms', 560, 30, 'AWS KMS<small>key alias/reports · never leaves KMS</small>', { w: 220, h: 64, cls: 'asec-node amber' });
    html += K.it('asec-ke-pol', 560, 108, '<span class="asec-h">key policy · kms:Decrypt</span>role/report-app <b>✓</b> · role/intern <b>✗</b>', { w: 220, cls: 'asec-box amber' });
    html += K.it('asec-ke-trail', 560, 190, '<span class="asec-h">CloudTrail</span><code>Decrypt · report-app · OK</code><br><code>Decrypt · intern · AccessDenied</code>', { w: 220, cls: 'asec-box gray' });
    html += K.it('asec-ke-s3', 290, 120, '<span class="asec-h">S3 object · reports/q3</span><span id="asec-ke-s3t"></span>', { w: 220, h: 92, cls: 'asec-box blue' });
    html += K.it('asec-ke-thief', 290, 236, '<span class="asec-h">attacker</span>copies the whole object… but holds only locked pieces', { w: 220, cls: 'asec-box red' });
    html += K.it('asec-ke-intern', 290, 236, '<span class="asec-h">role/intern</span>calls kms:Decrypt → <b>AccessDenied</b>', { w: 220, cls: 'asec-box red' });
    html += K.it('asec-ke-n', 24, 300, '<span id="asec-ke-nt"></span>', { w: 756, cls: 'asec-note' });
    html += K.moral('asec-ke-moral', 'Encrypt data with a data key; protect that key with KMS, where policy and logs live');
    var DOC = ['<b>q3-report.csv</b> · 10 GB · readable', '<b>ciphertext</b> · 10 GB · unreadable'];
    var NOTES = [
      ['gray', 'The app must store a <b>10 GB</b> report encrypted. KMS <code>Encrypt</code> accepts at most <b>4 KB</b>, and sending 10 GB to KMS would be slow anyway.'],
      ['green', '<code>GenerateDataKey</code> returns the same new key twice: once in <b>plaintext</b> for the app to use now, once <b>encrypted</b> under the KMS key.'],
      ['blue', 'The app encrypts the file locally with the plaintext data key (AES-256 in real SDKs). Fast, and any size.'],
      ['purple', 'Then it <b>forgets</b> the plaintext key and stores the <b>encrypted</b> data key next to the ciphertext. Nothing secret is left on disk.'],
      ['red', 'An attacker who copies the object gets ciphertext and a locked key. To unlock the key they would need KMS to agree.'],
      ['green', 'To read, the app sends the encrypted key to <code>Decrypt</code>. The key policy allows <b>role/report-app</b>, so the plaintext key comes back for this one use.'],
      ['red', 'The intern’s role is not in the key policy. Even with S3 read access, the data stays unreadable: <b>AccessDenied</b>.'],
      ['amber', 'Every <code>Decrypt</code> is an API call, so <b>CloudTrail</b> logs who opened which data and when. Turning on key rotation keeps old data readable.'],
      ['green', 'This is <b>envelope encryption</b>: what S3, EBS and RDS do for you when you choose a KMS key.']
    ];
    var render = function (a, s) {
      var on = ['asec-ke-app', 'asec-ke-doc', 'asec-ke-kms', 'asec-ke-n'];
      if (s >= 1 && s <= 2) on.push('asec-ke-dk', 'asec-ke-edk');
      if (s >= 3) on.push('asec-ke-s3');
      if (s === 4) on.push('asec-ke-thief');
      if (s >= 5) on.push('asec-ke-pol');
      if (s === 5) on.push('asec-ke-dk');
      if (s === 6) on.push('asec-ke-intern');
      if (s >= 7) on.push('asec-ke-trail');
      if (s >= 8) on.push('asec-ke-moral');
      K.paint(a, on);
      var enc = s >= 2 && s !== 5;
      a.text('asec-ke-doct', DOC[enc ? 1 : 0]);
      tone(a, 'asec-ke-doc', enc ? 'purple' : s === 5 ? 'green' : '');
      a.text('asec-ke-s3t', '<code>ciphertext</code> (10 GB)<br><code>encrypted data key</code> (small)');
      a.rm(['asec-ke-pol'], 'glow'); tone(a, 'asec-ke-pol', s === 6 ? 'red' : s === 5 ? 'green' : 'amber');
      tone(a, 'asec-ke-n', NOTES[s][0]);
      a.text('asec-ke-nt', NOTES[s][1]);
    };
    var go = function (s, f) { return function (a) { render(a, s); if (f) f(a); }; };
    S.push({
      level: 'mid', id: 'kms-envelope', title: 'Encryption with KMS', pillar: 'Data protection', file: 'envelope.py',
      tag: 'KMS keys never leave KMS. Data is encrypted with a <b>data key</b>, and only that small key is encrypted by KMS: <b>envelope encryption</b>, with access control and logs on every unlock.',
      code: [
        '# TOY model of KMS envelope encryption (XOR is NOT real crypto)',
        'import secrets',
        'def xor(data, key):',
        '    return bytes(b ^ key[i % len(key)] for i, b in enumerate(data))',
        'KMS_KEY = secrets.token_bytes(32)        # lives only inside KMS',
        'ALLOWED = {"role/report-app"}            # the key policy',
        'def generate_data_key():                 # kms:GenerateDataKey',
        '    dk = secrets.token_bytes(32)',
        '    return dk, xor(dk, KMS_KEY)          # plaintext, encrypted',
        'def kms_decrypt(blob, caller):           # kms:Decrypt',
        '    if caller not in ALLOWED:',
        '        raise PermissionError("AccessDenied")',
        '    return xor(blob, KMS_KEY)',
        'dk, edk = generate_data_key()',
        'obj = {"edk": edk, "data": xor(b"salary,6200000", dk)}',
        'del dk                                   # keep only the encrypted key',
        'key = kms_decrypt(obj["edk"], "role/report-app")',
        'print(xor(obj["data"], key))             # b\'salary,6200000\'',
        'kms_decrypt(obj["edk"], "role/intern")   # PermissionError'
      ].join('\n'),
      html: html,
      steps: [
        { line: [0], say: 'The app must encrypt a <b>10 GB</b> report. KMS encrypts at most <b>4 KB</b> directly, so it cannot just send the file to KMS.', run: go(0), wait: 3400 },
        { line: [6, 7, 8, 13], say: 'It asks KMS for a <b>data key</b>. KMS returns it twice: <b>plaintext</b> to use now, and <b>encrypted</b> under the KMS key.', run: go(1, function (a) { a.send('asec-ke-app', 'asec-ke-kms', 'GenerateDataKey'); a.later(700, function () { a.send('asec-ke-kms', 'asec-ke-edk', 'key ×2', 'ok'); }); }), wait: 3600 },
        { line: [14], say: 'The app encrypts the file <b>locally</b> with the plaintext data key. Any size, at full speed.', run: go(2, function (a) { a.flash('asec-ke-doc'); }), wait: 3000 },
        { line: [15], say: 'It throws the plaintext key away and stores the ciphertext <b>with the encrypted key</b> beside it.', run: go(3, function (a) { a.send('asec-ke-doc', 'asec-ke-s3', 'Put', 'ok'); }), wait: 3200 },
        { line: [9, 10, 11], say: 'An attacker copies the object. Both pieces are locked, and only <b>KMS</b> can unlock the data key.', run: go(4, function (a) { a.send('asec-ke-s3', 'asec-ke-thief', 'Copy', 'bad'); }), wait: 3400 },
        { line: [16, 17], say: 'To read, the app sends the encrypted key to <code>Decrypt</code>. The <b>key policy</b> allows its role, so it gets the data key back.', run: go(5, function (a) { a.send('asec-ke-app', 'asec-ke-kms', 'Decrypt'); a.later(700, function () { a.send('asec-ke-kms', 'asec-ke-dk', 'Data key', 'ok'); }); }), wait: 3600 },
        { line: [10, 11, 18], say: 'The intern can read the S3 object but is not in the key policy. KMS refuses, so the data stays <b>unreadable</b>.', run: go(6, function (a) { a.send('asec-ke-intern', 'asec-ke-kms', 'Decrypt', 'bad'); }), wait: 3400 },
        { line: [9], say: 'Every unlock is an API call, so <b>CloudTrail</b> records who decrypted what, and when.', run: go(7, function (a) { a.flash('asec-ke-trail'); }), wait: 3200 },
        { line: [0], say: 'That is <b>envelope encryption</b>, the pattern behind S3, EBS and RDS encryption with KMS keys.', run: go(8), wait: 3600 }
      ]
    });
  })();

  /* ======================= 6. CloudTrail detection ======================= */
  (function () {
    var K = ASEC.kit();
    var EV = [
      ['09:02', 'alice', 'ConsoleLogin', '203.0.113.10', 'ap-northeast-1', ''],
      ['09:05', 'deploy-role', 'RunInstances', '203.0.113.10', 'ap-northeast-1', ''],
      ['09:11', 'bob', 'ConsoleLogin', '198.51.100.7', 'ap-northeast-1', 'fail'],
      ['09:11', 'bob', 'ConsoleLogin', '198.51.100.7', 'ap-northeast-1', 'fail'],
      ['09:12', 'bob', 'ConsoleLogin', '198.51.100.7', 'ap-northeast-1', 'fail'],
      ['09:20', 'alice', 'PutBucketPolicy', '203.0.113.10', 'ap-northeast-1', ''],
      ['09:31', 'root', 'DescribeInstances', '192.0.2.44', 'ap-northeast-1', ''],
      ['09:40', 'ci-role', 'StopLogging', '192.0.2.44', 'ap-northeast-1', ''],
      ['09:41', 'ci-role', 'RunInstances', '192.0.2.44', 'sa-east-1', ''],
      ['09:44', 'ci-role', 'AuthorizeSecurityGroupIngress', '192.0.2.44', 'sa-east-1', '']
    ];
    var HOME = ['ap-northeast-1', 'ap-northeast-3'];
    var idx = function (f) { return range(EV.length).filter(function (i) { return f(EV[i]); }); };
    var ROOT = idx(function (e) { return e[1] === 'root'; });
    var fails = {};
    EV.forEach(function (e) { if (e[2] === 'ConsoleLogin' && e[5] === 'fail') fails[e[3]] = (fails[e[3]] || 0) + 1; });
    var BRUTE = Object.keys(fails).filter(function (ip) { return fails[ip] >= 3; });
    var BRUTE_ROWS = idx(function (e) { return BRUTE.indexOf(e[3]) >= 0 && e[5] === 'fail'; });
    var TAMPER = idx(function (e) { return e[2] === 'StopLogging' || e[2] === 'DeleteTrail'; });
    var AWAY = idx(function (e) { return HOME.indexOf(e[4]) < 0; });
    var CHAIN = idx(function (e) { return e[1] === 'ci-role'; });
    if (ROOT.join() !== '6' || BRUTE.join() !== '198.51.100.7' || BRUTE_ROWS.join() !== '2,3,4' || TAMPER.join() !== '7' ||
      AWAY.join() !== '8,9' || CHAIN.join() !== '7,8,9') throw new Error('cloudtrail-detect: data');
    var W = [38, 74, 140, 92, 104];
    var cell = function (w, h, cls) { return '<span class="asec-c' + (cls ? ' ' + cls : '') + '" style="width:' + w + 'px">' + h + '</span>'; };
    var html = '';
    html += K.it('asec-ct-hd', 12, 12, cell(W[0], 'Time') + cell(W[1], 'Who') + cell(W[2], 'eventName') + cell(W[3], 'Source IP') + cell(W[4], 'Region'), { w: 500, h: 22, cls: 'asec-row asec-head' });
    EV.forEach(function (e, i) {
      var ev = e[2].length > 18 ? e[2].slice(0, 17) + '…' : e[2];
      html += K.it('asec-ct-e' + i, 12, 38 + i * 27, cell(W[0], e[0], 'm') + cell(W[1], e[1], 'm') +
        cell(W[2], ev + (e[5] ? ' <span class="asec-tag red">' + 'Failed' + '</span>' : ''), 'm') + cell(W[3], e[3], 'm') + cell(W[4], e[4], 'm'),
        { w: 500, h: 23, cls: 'asec-row' });
    });
    var RULES = [['Root user activity', '1 event', 'red', 'rule 1'], ['3+ failed logins from one IP', '1 IP', 'amber', 'rule 2'],
      ['Logging stopped or deleted', '1 event', 'red', 'rule 3'], ['Call outside Japan regions', '2 events', 'red', 'rule 4']];
    if (ROOT.length !== 1 || BRUTE.length !== 1 || TAMPER.length !== 1 || AWAY.length !== 2) throw new Error('cloudtrail-detect: counts');
    RULES.forEach(function (r, i) {
      html += K.it('asec-ct-r' + i, 526, 38 + i * 62, '<span class="asec-h">' + r[3] + '</span>' + r[0] + ' <span class="asec-tag ' + r[2] + '" id="asec-ct-r' + i + 'n">' + r[1] + '</span>', { w: 258, h: 54, cls: 'asec-box' });
    });
    var PIPE = ['CloudTrail', 'EventBridge rule', 'SNS / chat alert', 'GuardDuty', 'Security Hub'];
    PIPE.forEach(function (p, i) { html += K.it('asec-ct-p' + i, 526 + (i % 2) * 132, 290 + Math.floor(i / 2) * 34, p, { w: 124, cls: 'asec-box blue asec-center' }); });
    html += K.it('asec-ct-n', 12, 316, '<span id="asec-ct-nt"></span>', { w: 500, cls: 'asec-note' });
    html += K.moral('asec-ct-moral', 'Log every API call, write rules for what must never happen, and alert in minutes');
    var NOTES = [
      ['gray', '<b>CloudTrail</b> records each API call in the account: console clicks, CLI, SDK and AWS services acting for you.'],
      ['blue', 'Each event says <b>who</b> (userIdentity), <b>what</b> (eventName), <b>from where</b> (sourceIPAddress), <b>which region</b> and any <b>errorCode</b>.'],
      ['red', 'Rule 1: the <b>root user</b> should almost never act. Any root event deserves a look.'],
      ['amber', 'Rule 2: <b>three failed logins</b> from one IP in two minutes looks like password guessing.'],
      ['red', 'Rule 3: <b>StopLogging</b> is what an intruder does to hide. It must page someone at once.'],
      ['red', 'Rule 4: this company works only in Tokyo and Osaka, so calls from <b>sa-east-1</b> are suspicious.'],
      ['red', 'Together, rows 8–10 tell one story: the same <b>ci-role</b>, the same IP, four minutes. Stop logging, launch far away, open a port.'],
      ['blue', 'In practice: <b>EventBridge</b> rules match events and send alerts; <b>GuardDuty</b> adds managed threat detection; <b>Security Hub</b> collects findings.'],
      ['green', 'Protect the logs themselves: an organization trail, delivered to a separate log-archive account, with file validation on.']
    ];
    var render = function (a, s) {
      var on = ['asec-ct-hd', 'asec-ct-n'];
      EV.forEach(function (e, i) { on.push('asec-ct-e' + i); });
      range(4).forEach(function (i) { if (s >= 2 + i) on.push('asec-ct-r' + i); });
      if (s >= 7) PIPE.forEach(function (p, i) { on.push('asec-ct-p' + i); });
      if (s >= 8) on.push('asec-ct-moral');
      K.paint(a, on);
      var rows = range(EV.length).map(function (i) { return 'asec-ct-e' + i; });
      a.rm(rows, 'glow dim'); tone(a, rows, '');
      var mark = function (list, t) { list.forEach(function (i) { tone(a, 'asec-ct-e' + i, t); }); };
      if (s === 1) a.add('asec-ct-e0', 'glow');
      if (s >= 2) mark(ROOT, 'red');
      if (s >= 3) mark(BRUTE_ROWS, 'amber');
      if (s >= 4) mark(TAMPER, 'red');
      if (s >= 5) mark(AWAY, 'red');
      if (s === 6) rows.forEach(function (id, i) { a.add(id, CHAIN.indexOf(i) >= 0 ? 'glow' : 'dim'); });
      tone(a, 'asec-ct-n', NOTES[s][0]);
      a.text('asec-ct-nt', NOTES[s][1]);
    };
    var go = function (s, f) { return function (a) { render(a, s); if (f) f(a); }; };
    S.push({
      level: 'mid', id: 'cloudtrail-detect', title: 'Logging and Detection with CloudTrail', pillar: 'Detection', file: 'detect.py',
      tag: '<b>CloudTrail</b> records who called which API, from where. A few simple rules over those events catch most early signs of an attack.',
      code: [
        '# Detection rules over CloudTrail events (fictional log)',
        'EVENTS = [  # time, who, eventName, sourceIP, region, error',
        '  ("09:02", "alice", "ConsoleLogin", "203.0.113.10", "ap-northeast-1", None),',
        '  ("09:05", "deploy-role", "RunInstances", "203.0.113.10", "ap-northeast-1", None),',
        '  ("09:11", "bob", "ConsoleLogin", "198.51.100.7", "ap-northeast-1", "Failed"),',
        '  ("09:11", "bob", "ConsoleLogin", "198.51.100.7", "ap-northeast-1", "Failed"),',
        '  ("09:12", "bob", "ConsoleLogin", "198.51.100.7", "ap-northeast-1", "Failed"),',
        '  ("09:20", "alice", "PutBucketPolicy", "203.0.113.10", "ap-northeast-1", None),',
        '  ("09:31", "root", "DescribeInstances", "192.0.2.44", "ap-northeast-1", None),',
        '  ("09:40", "ci-role", "StopLogging", "192.0.2.44", "ap-northeast-1", None),',
        '  ("09:41", "ci-role", "RunInstances", "192.0.2.44", "sa-east-1", None),',
        '  ("09:44", "ci-role", "AuthorizeSecurityGroupIngress", "192.0.2.44", "sa-east-1", None),',
        ']',
        'HOME = {"ap-northeast-1", "ap-northeast-3"}',
        'root = [e for e in EVENTS if e[1] == "root"]',
        'fails = {}',
        'for e in EVENTS:',
        '    if e[2] == "ConsoleLogin" and e[5] == "Failed":',
        '        fails[e[3]] = fails.get(e[3], 0) + 1',
        'brute = [ip for ip, n in fails.items() if n >= 3]',
        'tamper = [e for e in EVENTS if e[2] in ("StopLogging", "DeleteTrail")]',
        'away = [e for e in EVENTS if e[4] not in HOME]',
        'print(len(root), brute, len(tamper), len(away))  # 1 [\'198.51.100.7\'] 1 2'
      ].join('\n'),
      html: html,
      steps: [
        { line: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], say: 'One morning of <b>CloudTrail</b> events. Every API call in the account lands here, from people, scripts and AWS services.', run: go(0), wait: 3200 },
        { line: [2], say: 'Each event answers: <b>who</b>, <b>what</b>, <b>from which IP</b>, <b>in which region</b>, and whether it <b>failed</b>.', run: go(1), wait: 3400 },
        { line: [14], say: 'Rule 1 flags any <b>root user</b> activity. Day-to-day work should never need root.', run: go(2, function (a) { a.flash('asec-ct-r0'); }), wait: 3200 },
        { line: [15, 16, 17, 18, 19], say: 'Rule 2 counts failed console logins per IP. <b>Three</b> in a row from one address looks like guessing.', run: go(3, function (a) { a.flash('asec-ct-r1'); }), wait: 3400 },
        { line: [20], say: 'Rule 3 catches <b>StopLogging</b>: attackers switch off the camera first. This one must alert at once.', run: go(4, function (a) { a.flash('asec-ct-r2'); }), wait: 3400 },
        { line: [13, 21, 22], say: 'Rule 4 flags calls outside the company’s Japan regions: two events in <b>sa-east-1</b>.', run: go(5, function (a) { a.flash('asec-ct-r3'); }), wait: 3400 },
        { line: [9, 10, 11], say: 'Read together, the last three rows are one story: the same <b>ci-role</b>, one IP, four minutes. This is an incident.', run: go(6), wait: 3800 },
        { line: [22], say: 'In production, <b>EventBridge</b> rules send these alerts within minutes; <b>GuardDuty</b> and <b>Security Hub</b> add managed detection.', run: go(7), wait: 3600 },
        { line: [0], say: 'And keep the trail safe in a separate log account, so an intruder cannot erase it.', run: go(8), wait: 3600 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'sg-nacl': {
      facts: [['Security group', 'Stateful, allow rules only, attached to network interfaces (instances, load balancers, databases)'],
        ['Network ACL', 'Stateless, numbered allow and deny rules, attached to a subnet; lowest number wins'],
        ['Ephemeral ports', 'Client-side ports for replies; NACLs must allow them (commonly 1024–65535)'],
        ['SG reference', 'A rule can name another security group as its source instead of an IP range']],
      pitfalls: ['Opening SSH (22) or RDP (3389) to <code>0.0.0.0/0</code>. Use Session Manager or a narrow source.',
        'Adding NACL inbound rules but forgetting the outbound rule for replies.',
        'Trying to block one IP with a security group. Security groups cannot deny; use a NACL or AWS WAF.'],
      uses: ['Three-tier apps where each tier only accepts traffic from the tier in front of it.',
        'Blocking a hostile IP range at the subnet edge during an incident with a NACL deny rule.'],
      interview: [{ q: 'Security group or NACL: which is stateful?', a: 'The security group. It tracks connections, so replies are allowed automatically. NACLs are stateless and need rules in both directions.' },
        { q: 'Why reference a security group instead of a CIDR?', a: 'The rule follows membership, not addresses. Auto-scaled instances get new IPs, but they stay in the same group, so the rule keeps working and stays tight.' }]
    },
    'kms-envelope': {
      facts: [['KMS key', 'Key held inside KMS; used through API calls, never exported in plaintext'],
        ['Data key', 'Key that encrypts the actual data; returned by GenerateDataKey'],
        ['Envelope encryption', 'Encrypt data with a data key, then encrypt the data key with a KMS key'],
        ['Key policy', 'Resource policy on a KMS key; every KMS key has one and it controls who may use it'],
        ['Direct Encrypt limit', 'KMS Encrypt accepts up to 4 KB of plaintext']],
      pitfalls: ['Writing the plaintext data key to disk or logs next to the data.',
        'Granting <code>kms:*</code> on <code>*</code> to application roles; grant only Encrypt / Decrypt / GenerateDataKey on the key they need.',
        'Scheduling a key for deletion without checking what it still protects: data under a deleted key is lost.'],
      uses: ['S3, EBS and RDS encryption with a customer managed key, so key access becomes a second gate.',
        'Separating duties: the storage team manages buckets, the security team manages key policies.'],
      interview: [{ q: 'Why not encrypt everything directly with KMS?', a: 'KMS Encrypt takes at most 4 KB, and every call is a network request. Envelope encryption encrypts locally with a data key and only sends the small key to KMS.' },
        { q: 'What does a customer managed key give you over default encryption?', a: 'Your own key policy, the ability to disable the key, rotation settings you control, and CloudTrail records of each use of the key.' }]
    },
    'cloudtrail-detect': {
      facts: [['Management events', 'Control-plane calls such as RunInstances or PutBucketPolicy; recorded by default'],
        ['Data events', 'High-volume calls such as S3 GetObject or Lambda Invoke; must be turned on per trail'],
        ['Organization trail', 'One trail that records every account in an AWS Organization'],
        ['GuardDuty', 'Managed threat detection that reads CloudTrail, VPC Flow Logs and DNS logs'],
        ['Log file validation', 'Digest files that let you prove log files were not changed']],
      pitfalls: ['Keeping the trail’s bucket in the same account that it watches, where an intruder can delete it.',
        'Alerting on everything: the team stops reading. Start with a few “must never happen” rules.',
        'Assuming S3 object reads are logged by default. They are data events and must be enabled.'],
      uses: ['Alerting on root logins, StopLogging, IAM policy changes and security group openings.',
        'Answering “who changed this?” during an incident or an audit.'],
      interview: [{ q: 'Name three CloudTrail events you would alert on.', a: 'Root user activity, StopLogging or DeleteTrail, and changes that open access, such as AuthorizeSecurityGroupIngress to 0.0.0.0/0 or a public bucket policy.' },
        { q: 'How do you stop an attacker from erasing CloudTrail logs?', a: 'Use an organization trail delivered to a separate log-archive account, block deletes with bucket policy or S3 Object Lock, enable log file validation, and use an SCP that denies StopLogging and DeleteTrail.' }]
    }
  });
})();
