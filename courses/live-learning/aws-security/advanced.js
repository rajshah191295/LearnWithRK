/* Cloud Security on AWS track: Advanced lessons (level 'adv'): SCP guardrails, S3 data perimeter,
 * privilege escalation paths. Uses window.ASEC from core.js. Every class and id starts with asec-.
 * Every step paints its full end state through render(a, step).
 * All people, companies and figures are fictional examples. */
(function () {
  'use strict';
  var ASEC = window.ASEC, tone = ASEC.tone, range = ASEC.range;
  var S = [];

  /* ======================= 7. SCP guardrails ======================= */
  (function () {
    var K = ASEC.kit();
    var HOME = ['ap-northeast-1', 'ap-northeast-3'];
    var SCP = {
      root: function (act) { return act === 'cloudtrail:StopLogging' || act === 'organizations:LeaveOrganization'; },
      wl: function (act, reg) { return HOME.indexOf(reg) < 0; }
    };
    var PATH = { prod: ['root', 'wl'], dev: ['root', 'wl'], 'sandbox-1': ['root', 'sb'] };
    var NAME = { root: 'Root', wl: 'Workloads', sb: 'Sandbox' };
    var decide = function (acct, act, reg) {
      var p = PATH[acct];
      for (var i = 0; i < p.length; i++) if (SCP[p[i]] && SCP[p[i]](act, reg)) return p[i];
      return 'ok';
    };
    var Q = [['dev', 'ec2:RunInstances', 'ap-northeast-1'], ['dev', 'ec2:RunInstances', 'us-east-1'],
      ['dev', 'cloudtrail:StopLogging', 'ap-northeast-1'], ['sandbox-1', 'ec2:RunInstances', 'us-east-1']];
    var R = Q.map(function (q) { return decide(q[0], q[1], q[2]); });
    if (R.join() !== 'ok,wl,root,ok') throw new Error('scp-guardrails: data');
    var NODES = [['root', 'Root', 'Organization', 170, 20, 140], ['ou0', 'Security', 'OU', 16, 110, 136], ['ou1', 'Workloads', 'OU', 172, 110, 136],
      ['ou2', 'Sandbox', 'OU', 328, 110, 136], ['a0', 'log-archive', 'Account', 22, 214, 124], ['a1', 'prod', 'Account', 150, 214, 90],
      ['a2', 'dev', 'Account', 246, 214, 90], ['a3', 'sandbox-1', 'Account', 346, 214, 100]];
    var html = LL.svg(
      K.wire('asec-sc-w0', 'M 240 68 L 84 108', '', 'none') + K.wire('asec-sc-w1', 'M 240 68 L 240 108', '', 'none') + K.wire('asec-sc-w2', 'M 240 68 L 396 108', '', 'none') +
      K.wire('asec-sc-w3', 'M 84 158 L 84 212', '', 'none') + K.wire('asec-sc-w4', 'M 240 158 L 195 212', '', 'none') + K.wire('asec-sc-w5', 'M 240 158 L 291 212', '', 'none') +
      K.wire('asec-sc-w6', 'M 396 158 L 396 212', '', 'none'));
    NODES.forEach(function (n) { html += K.it('asec-sc-' + n[0], n[3], n[4], n[1] + '<small>' + n[2] + '</small>', { w: n[5], h: 48, cls: 'asec-node blue' }); });
    html += K.it('asec-sc-s0', 320, 22, '<span class="asec-h">SCP at Root</span>deny StopLogging, deny leaving the org', { w: 160, cls: 'asec-box red' });
    html += K.it('asec-sc-s1', 162, 164, 'SCP: <b>Japan regions only</b>', { w: 156, cls: 'asec-box red asec-center' });
    html += K.it('asec-sc-mg', 16, 20, 'management<small>SCPs never apply</small>', { w: 140, h: 48, cls: 'asec-node gray' });
    html += K.it('asec-sc-q', 500, 20, '<span class="asec-h">request · AdministratorAccess</span><code id="asec-sc-qt"></code>', { w: 284, cls: 'asec-box blue' });
    var CHK = ['identity policy allows?', 'SCP at Root', 'SCP at Workloads'];
    CHK.forEach(function (c, i) { html += K.it('asec-sc-c' + i, 500, 96 + i * 50, c + ' <b id="asec-sc-c' + i + 'v"></b>', { w: 284, h: 42, cls: 'asec-gate' }); });
    html += K.it('asec-sc-r', 500, 252, '<span id="asec-sc-rt"></span>', { w: 284, cls: 'asec-res' });
    html += K.it('asec-sc-n', 16, 316, '<span id="asec-sc-nt"></span>', { w: 768, cls: 'asec-note' });
    html += K.moral('asec-sc-moral', 'SCPs set the outer limit for whole accounts; IAM still has to grant the access');
    var TREE = NODES.map(function (n) { return 'asec-sc-' + n[0]; }).concat(range(7).map(function (i) { return 'asec-sc-w' + i; }));
    var NODE_OF = { root: 'asec-sc-root', wl: 'asec-sc-ou1', sb: 'asec-sc-ou2', dev: 'asec-sc-a2', 'sandbox-1': 'asec-sc-a3' };
    var QS = [-1, -1, -1, 0, 1, 2, 3, -1, -1];
    var NOTES = [
      ['gray', 'An <b>AWS Organization</b> groups accounts into <b>OUs</b>. Separate accounts are the strongest wall AWS offers between workloads.'],
      ['red', 'A <b>service control policy</b> at Root applies to every account below it: no one may stop CloudTrail or take an account out of the org.'],
      ['red', 'A second SCP on <b>Workloads</b> denies any region outside Tokyo and Osaka. Real ones exempt global services such as IAM with <code>NotAction</code>.'],
      ['green', 'A dev admin launches a server in Tokyo. IAM allows it and no SCP on the path denies it: <b>ALLOW</b>.'],
      ['red', 'The same admin tries <b>us-east-1</b>. AdministratorAccess does not help: the Workloads SCP denies it.'],
      ['red', 'Stopping CloudTrail is denied at <b>Root</b>, for every account, whatever their IAM policies say.'],
      ['amber', 'In <b>sandbox-1</b> the region SCP is not on the path, so us-east-1 works. Where you attach an SCP decides who it binds.'],
      ['purple', 'SCPs only <b>limit</b>; they never grant. They do not apply to the <b>management account</b>, so keep workloads out of it.'],
      ['green', 'Put guardrails high in the tree, keep them few and clear, and test them in a sandbox OU before rolling out.']
    ];
    var render = function (a, s) {
      var on = TREE.concat(['asec-sc-n']);
      if (s >= 1) on.push('asec-sc-s0');
      if (s >= 2) on.push('asec-sc-s1');
      var qi = QS[s];
      if (qi >= 0) on.push('asec-sc-q', 'asec-sc-c0', 'asec-sc-c1', 'asec-sc-c2', 'asec-sc-r');
      if (s >= 7) on.push('asec-sc-mg');
      if (s >= 8) on.push('asec-sc-moral');
      K.paint(a, on);
      var nodes = NODES.map(function (n) { return 'asec-sc-' + n[0]; });
      a.rm(nodes, 'glow'); tone(a, nodes, 'blue');
      tone(a, 'asec-sc-n', NOTES[s][0]);
      a.text('asec-sc-nt', NOTES[s][1]);
      if (qi < 0) return;
      var q = Q[qi], r = R[qi], path = PATH[q[0]];
      path.concat([q[0]]).forEach(function (p) { if (NODE_OF[p]) { a.add(NODE_OF[p], 'glow'); tone(a, NODE_OF[p], 'purple'); } });
      if (r !== 'ok') tone(a, NODE_OF[r], 'red');
      a.text('asec-sc-qt', q[0] + ' · ' + q[1] + '<br>Region: ' + q[2]);
      var st = ['ok', r === 'root' ? 'bad' : 'ok', path.indexOf('wl') < 0 ? 'na' : r === 'wl' ? 'bad' : r === 'root' ? 'skip' : 'ok'];
      var SYM = { ok: '✓', bad: '✗', na: '–', skip: '' };
      var TN = { ok: 'green', bad: 'red', na: 'gray', skip: 'gray' };
      st.forEach(function (v, i) { a.text('asec-sc-c' + i + 'v', SYM[v]); tone(a, 'asec-sc-c' + i, TN[v]); a.rm('asec-sc-c' + i, 'dim'); if (v === 'na' || v === 'skip') a.add('asec-sc-c' + i, 'dim'); });
      a.text('asec-sc-rt', r === 'ok' ? 'ALLOW' : 'DENY by SCP at ' + NAME[r]);
      tone(a, 'asec-sc-r', r === 'ok' ? 'green' : 'red');
    };
    var go = function (s) { return function (a) { render(a, s); }; };
    S.push({
      level: 'adv', id: 'scp-guardrails', title: 'Multi-Account Guardrails with SCPs', pillar: 'Governance', file: 'guardrails.py',
      tag: 'Service control policies set the <b>maximum</b> any identity in an account can do. Attached high in the org tree, they hold even against account admins.',
      code: [
        '# Service control policies: guardrails across accounts (simplified)',
        'HOME = {"ap-northeast-1", "ap-northeast-3"}',
        'SCP = {   # node -> deny checks',
        '    "Root": [lambda act, reg: act in ("cloudtrail:StopLogging",',
        '                                      "organizations:LeaveOrganization")],',
        '    "Workloads": [lambda act, reg: reg not in HOME],',
        '}',
        'PATH = {"prod": ["Root", "Workloads"], "dev": ["Root", "Workloads"],',
        '        "sandbox-1": ["Root", "Sandbox"]}',
        'def decide(account, action, region, identity_allows=True):',
        '    for node in PATH[account]:',
        '        if any(deny(action, region) for deny in SCP.get(node, [])):',
        '            return "DENY by SCP at " + node',
        '    return "ALLOW" if identity_allows else "DENY (no IAM allow)"',
        'print(decide("dev", "ec2:RunInstances", "ap-northeast-1"))       # ALLOW',
        'print(decide("dev", "ec2:RunInstances", "us-east-1"))            # Workloads',
        'print(decide("dev", "cloudtrail:StopLogging", "ap-northeast-1")) # Root',
        'print(decide("sandbox-1", "ec2:RunInstances", "us-east-1"))      # ALLOW'
      ].join('\n'),
      html: html,
      steps: [
        { line: [7, 8], say: 'An organization: <b>OUs</b> group the accounts. Each account is its own security boundary.', run: go(0), wait: 3200 },
        { line: [3, 4], say: 'An <b>SCP at Root</b> binds every account: nobody may stop CloudTrail or leave the organization.', run: go(1), wait: 3400 },
        { line: [1, 5], say: 'An SCP on <b>Workloads</b> allows only the Tokyo and Osaka regions.', run: go(2), wait: 3200 },
        { line: [9, 10, 11, 13, 14], say: 'A dev admin launches in Tokyo. IAM allows it, and no SCP on the path objects: <b>ALLOW</b>.', run: go(3), wait: 3400 },
        { line: [11, 12, 15], say: 'In <b>us-east-1</b> the Workloads SCP denies it, even though the admin has AdministratorAccess.', run: go(4), wait: 3400 },
        { line: [3, 12, 16], say: 'Stopping CloudTrail fails at <b>Root</b>, in every account. The guardrail does not depend on anyone’s IAM policy.', run: go(5), wait: 3600 },
        { line: [8, 17], say: 'From <b>sandbox-1</b> the same us-east-1 call works: the region SCP is not on its path.', run: go(6), wait: 3400 },
        { line: [13], say: 'SCPs never <b>grant</b> access, and they do not touch the <b>management account</b>. Keep that account empty.', run: go(7), wait: 3600 },
        { line: [0], say: 'Guardrails high in the tree, a few clear rules, tested in a sandbox first.', run: go(8), wait: 3600 }
      ]
    });
  })();

  /* ======================= 8. S3 data perimeter ======================= */
  (function () {
    var K = ASEC.kit();
    var ORG = 'o-kite1234', VPCE = 'vpce-0a1b2c';
    var REQ = [
      ['App role in our VPC', ORG, true, VPCE, false],
      ['Partner account', 'o-partner99', true, '', false],
      ['Anonymous internet user', '', true, '', true],
      ['App role over plain HTTP', ORG, false, VPCE, false],
      ['Stolen app keys, used from a laptop', ORG, true, '', false]
    ];
    var gate = function (r) { return r[4] ? 'bpa' : r[1] !== ORG ? 'org' : !r[2] ? 'tls' : r[3] !== VPCE ? 'vpce' : 'ok'; };
    var RES = REQ.map(gate);
    if (RES.join() !== 'ok,org,bpa,tls,vpce' || RES.filter(function (x) { return x === 'ok'; }).length !== 1) throw new Error('s3-perimeter: data');
    var LBL = { ok: 'ALLOW', org: 'DENY · not our org', bpa: 'DENY · public blocked', tls: 'DENY · not HTTPS', vpce: 'DENY · not our endpoint' };
    var GI = { bpa: 0, org: 1, tls: 2, vpce: 3 };
    var html = '';
    REQ.forEach(function (r, i) {
      html += K.it('asec-sp-q' + i, 16, 24 + i * 56, '<span class="asec-h">' + 'ABCDE'.charAt(i) + '</span>' + r[0], { w: 250, h: 48, cls: 'asec-box' });
      html += K.it('asec-sp-r' + i, 278, 38 + i * 56, LBL[RES[i]], { cls: 'asec-tag ' + (RES[i] === 'ok' ? 'green' : 'red') });
    });
    html += K.it('asec-sp-b', 540, 24, 'S3 bucket<small>kite-finance · customer data</small>', { w: 244, h: 56, cls: 'asec-node amber' });
    var GATES = ['Block Public Access: <b>ON</b>', 'Deny unless <code>aws:PrincipalOrgID</code> = <code>o-kite1234</code>',
      'Deny unless <code>aws:SecureTransport</code> = true', 'Deny unless <code>aws:SourceVpce</code> = <code>vpce-0a1b2c</code>'];
    GATES.forEach(function (g, i) { html += K.it('asec-sp-g' + i, 540, 94 + i * 54, g, { w: 244, h: 46, cls: 'asec-gate' }); });
    html += K.it('asec-sp-n', 16, 320, '<span id="asec-sp-nt"></span>', { w: 768, cls: 'asec-note' });
    html += K.moral('asec-sp-moral', 'Trusted identities, on trusted networks, reaching trusted resources: everything else is denied');
    var NOTES = [
      ['gray', 'Five callers want <b>kite-finance</b>, a bucket with customer data. Only one of them should get in.'],
      ['amber', '<b>Block Public Access</b> is on for the account. It overrides any ACL or policy that would make data public.'],
      ['blue', 'The bucket policy adds three <b>Deny</b> statements with conditions. Each one closes a door; IAM must still allow the caller.'],
      ['green', 'A: our app role, inside our organization, over HTTPS, through our VPC endpoint. Every condition holds: <b>ALLOW</b> (if IAM allows too).'],
      ['red', 'B: a partner account. Its principal is not in <b>o-kite1234</b>, so the org condition denies it, even if someone added it to an Allow.'],
      ['red', 'C: an anonymous request. Block Public Access stops it before any policy could make it public.'],
      ['red', 'D: our own app, but over plain HTTP. <code>aws:SecureTransport</code> is false, so it is denied.'],
      ['red', 'E: the app’s keys were stolen and used from a laptop. Right identity, wrong network: the endpoint condition denies it.'],
      ['green', 'One of five allowed. This is a <b>data perimeter</b>: identity, network and resource conditions all have to match.']
    ];
    var render = function (a, s) {
      var on = ['asec-sp-b', 'asec-sp-n'];
      REQ.forEach(function (r, i) { on.push('asec-sp-q' + i); if (s >= 3 + i) on.push('asec-sp-r' + i); });
      if (s >= 1) on.push('asec-sp-g0');
      if (s >= 2) on.push('asec-sp-g1', 'asec-sp-g2', 'asec-sp-g3');
      if (s >= 8) on.push('asec-sp-moral');
      K.paint(a, on);
      var qs = range(5).map(function (i) { return 'asec-sp-q' + i; }), gs = range(4).map(function (i) { return 'asec-sp-g' + i; });
      a.rm(qs.concat(gs), 'glow dim'); tone(a, qs, ''); tone(a, gs, '');
      var cur = s >= 3 && s <= 7 ? s - 3 : -1;
      if (cur >= 0) {
        a.add('asec-sp-q' + cur, 'glow'); tone(a, 'asec-sp-q' + cur, RES[cur] === 'ok' ? 'green' : 'red');
        if (RES[cur] === 'ok') tone(a, gs, 'green');
        else gs.forEach(function (g, i) { if (i < GI[RES[cur]]) tone(a, g, 'green'); else if (i === GI[RES[cur]]) { tone(a, g, 'red'); a.add(g, 'glow'); } else a.add(g, 'dim'); });
      }
      tone(a, 'asec-sp-n', NOTES[s][0]);
      a.text('asec-sp-nt', NOTES[s][1]);
    };
    var go = function (s, f) { return function (a) { render(a, s); if (f) f(a); }; };
    var hit = function (i) { return function (a) { a.send('asec-sp-q' + i, RES[i] === 'ok' ? 'asec-sp-b' : 'asec-sp-g' + GI[RES[i]], 'GetObject', RES[i] === 'ok' ? 'ok' : 'bad'); }; };
    S.push({
      level: 'adv', id: 's3-perimeter', title: 'Locking Down S3: a Data Perimeter', pillar: 'Data protection', file: 'perimeter.py',
      tag: 'Block Public Access stops accidental exposure; bucket policy conditions on <b>organization</b>, <b>TLS</b> and <b>network</b> make stolen or foreign credentials useless.',
      code: [
        '# Data perimeter on one S3 bucket (simplified; IAM must also allow)',
        'ORG, VPCE = "o-kite1234", "vpce-0a1b2c"',
        'def bucket_gate(req):',
        '    if req.get("anonymous"):',
        '        return "DENY: Block Public Access"',
        '    if req.get("org") != ORG:',
        '        return "DENY: not our organization"',
        '    if not req.get("tls"):',
        '        return "DENY: not HTTPS"',
        '    if req.get("vpce") != VPCE:',
        '        return "DENY: not via our VPC endpoint"',
        '    return "ALLOW"',
        'REQS = {',
        '    "A app in VPC":   {"org": ORG, "tls": True, "vpce": VPCE},',
        '    "B partner":      {"org": "o-partner99", "tls": True},',
        '    "C anonymous":    {"anonymous": True},',
        '    "D plain HTTP":   {"org": ORG, "tls": False, "vpce": VPCE},',
        '    "E stolen keys":  {"org": ORG, "tls": True},',
        '}',
        'for name, req in REQS.items():',
        '    print(name, "->", bucket_gate(req))'
      ].join('\n'),
      html: html,
      steps: [
        { line: [12], say: 'Five callers ask for objects in <b>kite-finance</b>, a bucket full of customer data.', run: go(0), wait: 3000 },
        { line: [3, 4], say: '<b>Block Public Access</b> is switched on for the whole account: no policy or ACL can make data public.', run: go(1), wait: 3200 },
        { line: [5, 6, 7, 8, 9, 10], say: 'The bucket policy adds three <b>Deny</b> conditions: our organization, HTTPS only, and our VPC endpoint only.', run: go(2), wait: 3600 },
        { line: [11, 13, 20], say: 'A: our app, inside the org, over HTTPS, through our endpoint. All doors open: <b>ALLOW</b>.', run: go(3, hit(0)), wait: 3200 },
        { line: [5, 6, 14], say: 'B: a partner account. It is outside <b>o-kite1234</b>, so the org condition shuts it out.', run: go(4, hit(1)), wait: 3200 },
        { line: [3, 4, 15], say: 'C: an anonymous request is stopped by <b>Block Public Access</b>.', run: go(5, hit(2)), wait: 3000 },
        { line: [7, 8, 16], say: 'D: our own app, but over plain HTTP. <b>No TLS, no data.</b>', run: go(6, hit(3)), wait: 3000 },
        { line: [9, 10, 17], say: 'E: the app’s keys were stolen and used from a laptop. Right identity, <b>wrong network</b>: denied.', run: go(7, hit(4)), wait: 3600 },
        { line: [0], say: 'One of five gets in. A <b>data perimeter</b> checks who, from where, and to what, on every request.', run: go(8), wait: 3600 }
      ]
    });
  })();

  /* ======================= 9. Privilege escalation paths ======================= */
  (function () {
    var K = ASEC.kit();
    var N = ['dev', 'ops', 'pv2', 'bak', 'adm', 'dat'];
    var E = [['dev', 'ops', 'iam:PassRole + ec2:RunInstances'], ['dev', 'pv2', 'iam:CreatePolicyVersion'], ['dev', 'bak', 'lambda:UpdateFunctionCode'],
      ['ops', 'adm', 'AdministratorAccess'], ['pv2', 'adm', 'set as default version'], ['bak', 'dat', 's3:* on *']];
    var reach = function (start, edges) {
      var seen = [start], todo = [start];
      while (todo.length) {
        var n = todo.shift();
        edges.forEach(function (e) { if (e[0] === n && seen.indexOf(e[1]) < 0) { seen.push(e[1]); todo.push(e[1]); } });
      }
      return seen;
    };
    var BOUND = ['iam:PassRole + ec2:RunInstances', 'iam:CreatePolicyVersion'];
    var SAFER = E.filter(function (e) { return BOUND.indexOf(e[2]) < 0; });
    var SCOPED = SAFER.filter(function (e) { return e[2] !== 'lambda:UpdateFunctionCode'; });
    var R0 = reach('dev', E), R1 = reach('dev', SAFER), R2 = reach('dev', SCOPED);
    if (R0.length !== 6 || R1.indexOf('adm') >= 0 || R1.indexOf('dat') < 0 || R2.join() !== 'dev') throw new Error('priv-esc: data');
    var POS = { dev: [16, 125, 140], ops: [300, 20, 170], pv2: [300, 125, 170], bak: [300, 230, 170], adm: [610, 72, 170], dat: [610, 230, 170] };
    var TXT = { dev: 'dev-user<small>“no admin rights”</small>', ops: 'role ops-admin<small>for EC2 operators</small>', pv2: 'dev-user policy v2<small>written by dev-user</small>',
      bak: 'backup-role<small>Lambda nightly-backup</small>', adm: 'FULL ADMIN<small>whole account</small>', dat: 'ALL S3 DATA<small>every bucket</small>' };
    var html = LL.svg(
      K.wire('asec-pe-w0', 'M 156 140 L 298 52') + K.wire('asec-pe-w1', 'M 156 152 L 298 152') + K.wire('asec-pe-w2', 'M 156 164 L 298 252') +
      K.wire('asec-pe-w3', 'M 470 47 L 608 92') + K.wire('asec-pe-w4', 'M 470 152 L 608 106') + K.wire('asec-pe-w5', 'M 470 257 L 608 257'));
    N.forEach(function (n) { html += K.it('asec-pe-' + n, POS[n][0], POS[n][1], TXT[n], { w: POS[n][2], h: 54, cls: 'asec-node blue' }); });
    var WL = [[150, 76, 'PassRole + RunInstances'], [166, 132, 'CreatePolicyVersion'], [166, 214, 'UpdateFunctionCode'],
      [478, 38, 'AdministratorAccess'], [480, 136, 'Set as default'], [486, 238, 's3:* on *']];
    WL.forEach(function (w, i) { html += K.it('asec-pe-l' + i, w[0], w[1], w[2], { cls: 'asec-wl' }); });
    html += K.it('asec-pe-pb', 16, 192, '<span class="asec-h">permission boundary</span>no iam:*, PassRole only for app roles', { w: 140, cls: 'asec-box purple' });
    html += K.it('asec-pe-n', 16, 300, '<span id="asec-pe-nt"></span>', { w: 768, cls: 'asec-note' });
    html += K.moral('asec-pe-moral', 'Ask “what can this identity become?”, not only “what can it do?”');
    var NOTES = [
      ['gray', '<b>dev-user</b> has no admin policy. A quick review says it is safe. But some permissions let you <b>become</b> someone else.'],
      ['red', 'Path 1: <b>PassRole</b> plus <b>RunInstances</b> lets dev-user start a server with the <b>ops-admin</b> role and use its credentials: full admin.'],
      ['red', 'Path 2: <b>CreatePolicyVersion</b> on its own policy lets dev-user write a new version that allows everything, and make it the default.'],
      ['red', 'Path 3: <b>UpdateFunctionCode</b> on the backup Lambda lets dev-user run any code as <b>backup-role</b>, which can read every bucket.'],
      ['red', 'A graph search from dev-user reaches <b>6 of 6</b> nodes, including FULL ADMIN and ALL S3 DATA, through three paths.'],
      ['purple', 'A <b>permission boundary</b> caps dev-user: no IAM changes, PassRole only for app roles. Paths 1 and 2 are cut; full admin is out of reach.'],
      ['green', 'Scope UpdateFunctionCode to <code>dev-*</code> functions only. Path 3 is cut. dev-user now reaches only itself.'],
      ['blue', 'Tools help: <b>IAM Access Analyzer</b> checks policies, and graph tools search for these paths. Re-run the search after every IAM change.'],
      ['green', 'Treat <b>PassRole</b>, policy-editing actions and “update code that runs as another role” as admin-level permissions.']
    ];
    var render = function (a, s) {
      var on = ['asec-pe-dev', 'asec-pe-n'];
      if (s >= 1) on.push('asec-pe-ops', 'asec-pe-adm', 'asec-pe-w0', 'asec-pe-w3', 'asec-pe-l0', 'asec-pe-l3');
      if (s >= 2) on.push('asec-pe-pv2', 'asec-pe-w1', 'asec-pe-w4', 'asec-pe-l1', 'asec-pe-l4');
      if (s >= 3) on.push('asec-pe-bak', 'asec-pe-dat', 'asec-pe-w2', 'asec-pe-w5', 'asec-pe-l2', 'asec-pe-l5');
      if (s >= 5) on.push('asec-pe-pb');
      if (s >= 8) on.push('asec-pe-moral');
      K.paint(a, on);
      var edges = s >= 6 ? SCOPED : s >= 5 ? SAFER : E;
      var live = s >= 4 ? reach('dev', edges) : [];
      E.forEach(function (e, i) {
        var id = 'asec-pe-w' + i, cut = edges.indexOf(e) < 0;
        a.rm(id, 'asec-cut asec-hot asec-ok');
        if (cut) a.add(id, 'asec-cut');
        else if (s >= 1 && s <= 4) a.add(id, 'asec-hot');
        a.rm('asec-pe-l' + i, 'dim'); if (cut) a.add('asec-pe-l' + i, 'dim');
      });
      N.forEach(function (n) {
        var id = 'asec-pe-' + n;
        a.rm(id, 'glow dim');
        if (n === 'dev') { tone(a, id, 'blue'); return; }
        if (s >= 4 && live.indexOf(n) < 0) { tone(a, id, 'green'); a.add(id, 'dim'); }
        else tone(a, id, (n === 'adm' || n === 'dat') ? 'red' : 'amber');
        if (s === 4 && (n === 'adm' || n === 'dat')) a.add(id, 'glow');
      });
      if (s >= 6) { tone(a, ['asec-pe-adm', 'asec-pe-dat'], 'green'); a.rm(['asec-pe-adm', 'asec-pe-dat'], 'dim'); }
      tone(a, 'asec-pe-n', NOTES[s][0]);
      a.text('asec-pe-nt', NOTES[s][1]);
    };
    var go = function (s) { return function (a) { render(a, s); }; };
    S.push({
      level: 'adv', id: 'priv-esc', title: 'Privilege Escalation Paths', pillar: 'Identity', file: 'escalation.py',
      tag: 'Some harmless-looking permissions let an identity <b>become</b> a more powerful one. Model them as a graph, search it, and cut the paths with boundaries and tight scopes.',
      code: [
        '# Who can become admin? Privilege escalation as a graph (simplified)',
        'from collections import deque',
        'EDGES = [  # from, to, permission that makes the jump possible',
        '    ("dev-user", "ops-admin", "iam:PassRole + ec2:RunInstances"),',
        '    ("dev-user", "policy-v2", "iam:CreatePolicyVersion"),',
        '    ("dev-user", "backup-role", "lambda:UpdateFunctionCode"),',
        '    ("ops-admin", "ADMIN", "AdministratorAccess"),',
        '    ("policy-v2", "ADMIN", "set as default version"),',
        '    ("backup-role", "ALL-S3-DATA", "s3:* on *"),',
        ']',
        'def reach(start, edges):',
        '    seen, todo = {start}, deque([start])',
        '    while todo:',
        '        n = todo.popleft()',
        '        for a, b, _ in edges:',
        '            if a == n and b not in seen:',
        '                seen.add(b); todo.append(b)',
        '    return seen',
        'print(len(reach("dev-user", EDGES)))        # 6: ADMIN and ALL-S3-DATA too',
        'BOUNDARY = {"iam:PassRole + ec2:RunInstances", "iam:CreatePolicyVersion"}',
        'safer = [e for e in EDGES if e[2] not in BOUNDARY]',
        'print("ADMIN" in reach("dev-user", safer))  # False',
        'scoped = [e for e in safer if e[2] != "lambda:UpdateFunctionCode"]',
        'print(reach("dev-user", scoped))            # {\'dev-user\'}'
      ].join('\n'),
      html: html,
      steps: [
        { line: [0], say: '<b>dev-user</b> has no admin policy, so a quick review calls it safe. Let us check what it can <b>become</b>.', run: go(0), wait: 3200 },
        { line: [3, 6], say: 'Path 1: with <b>PassRole</b> and <b>RunInstances</b>, it starts a server that runs as <b>ops-admin</b>, then uses that role.', run: go(1), wait: 3800 },
        { line: [4, 7], say: 'Path 2: <b>CreatePolicyVersion</b> lets it rewrite its own policy to allow everything.', run: go(2), wait: 3400 },
        { line: [5, 8], say: 'Path 3: changing the backup function’s code means running as <b>backup-role</b>, which reads every bucket.', run: go(3), wait: 3600 },
        { line: [10, 11, 12, 13, 14, 15, 16, 17, 18], say: 'A breadth-first search from dev-user reaches <b>all 6</b> nodes: full admin and all data, through three paths.', run: go(4), wait: 3600 },
        { line: [19, 20, 21], say: 'A <b>permission boundary</b> removes IAM changes and limits PassRole. Paths 1 and 2 are cut.', run: go(5), wait: 3600 },
        { line: [22, 23], say: 'Scoping UpdateFunctionCode to dev functions cuts path 3. Now dev-user reaches <b>only itself</b>.', run: go(6), wait: 3400 },
        { line: [10, 18], say: 'Re-run this kind of search after every IAM change; <b>IAM Access Analyzer</b> and graph tools help.', run: go(7), wait: 3400 },
        { line: [0], say: 'Review identities by what they can <b>become</b>, not only by what they can do.', run: go(8), wait: 3600 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'scp-guardrails': {
      facts: [['AWS Organizations', 'Groups accounts under one management account, in a tree of OUs'],
        ['SCP', 'Service control policy: the maximum permissions for accounts under the node it is attached to'],
        ['FullAWSAccess', 'Default SCP that allows everything; deny-list SCPs are added on top of it'],
        ['Management account', 'Not affected by SCPs; keep it for billing and organization admin only'],
        ['Region deny', 'Uses aws:RequestedRegion with NotAction exemptions for global services']],
      pitfalls: ['Expecting an SCP to grant access. It only limits; IAM must still allow.',
        'A region-deny SCP without exemptions for global services such as IAM, which breaks sign-in and IAM work.',
        'Rolling a new SCP straight onto production OUs. Test it in a sandbox OU first.'],
      uses: ['Keeping data in Japan for clients who require it, by allowing only Tokyo and Osaka.',
        'Protecting the security baseline: deny turning off CloudTrail, GuardDuty or Config.'],
      interview: [{ q: 'An admin in a member account cannot use us-east-1. What would you check?', a: 'The SCPs on the path from Root to that account, especially region-deny statements. SCPs apply to every principal in member accounts, including admins.' },
        { q: 'What do SCPs not affect?', a: 'The management account, and service-linked roles. They also never grant permissions, so IAM policies are still needed.' }]
    },
    's3-perimeter': {
      facts: [['Block Public Access', 'Account and bucket settings that override public ACLs and public bucket policies'],
        ['aws:PrincipalOrgID', 'Condition key: the AWS Organization of the calling principal'],
        ['aws:SecureTransport', 'Condition key: true when the request used TLS'],
        ['aws:SourceVpce', 'Condition key: the VPC endpoint the request came through'],
        ['Data perimeter', 'Trusted identities, trusted resources, expected networks, enforced together']],
      pitfalls: ['Adding a SourceVpce Deny without an exception for admins, then locking everyone out of the bucket from the console.',
        'Turning off Block Public Access “just for a minute” to share one file.',
        'Relying only on IAM: stolen credentials still work from anywhere unless the resource checks the network.'],
      uses: ['Buckets with personal or financial data that only the company’s own workloads may read.',
        'Making leaked application keys useless outside the company network.'],
      interview: [{ q: 'How do you stop stolen app credentials from reading your bucket from outside?', a: 'Add a bucket policy Deny when aws:SourceVpce (or aws:SourceIp) is not the expected value, so requests count only from your own network path, with a clear exception for break-glass admins.' },
        { q: 'Why use aws:PrincipalOrgID?', a: 'It allows or denies by organization membership, so you do not have to list every account ID, and principals from any other organization are excluded.' }]
    },
    'priv-esc': {
      facts: [['iam:PassRole', 'Lets a principal hand a role to a service (EC2, Lambda); dangerous with powerful roles'],
        ['Permission boundary', 'A managed policy that caps the maximum permissions of a user or role'],
        ['CreatePolicyVersion', 'Writes a new version of a managed policy; with set-as-default it can grant anything'],
        ['IAM Access Analyzer', 'Finds external access and unused access, and validates policies'],
        ['Escalation path', 'A chain of permissions that ends in more power than was intended']],
      pitfalls: ['Granting <code>iam:PassRole</code> on <code>*</code>. Always restrict it to the specific role ARNs.',
        'Letting developers edit code of functions that run with production roles.',
        'Reviewing each policy alone; the risk is in the combination of permissions.'],
      uses: ['Delegating IAM work to teams safely: they may create roles, but only with the boundary attached.',
        'Quarterly access reviews that search for paths to admin and to sensitive data.'],
      interview: [{ q: 'Why is iam:PassRole dangerous?', a: 'With PassRole on a powerful role plus the right to launch compute (RunInstances, CreateFunction), a user can run code as that role and use its permissions. Restrict PassRole to specific, low-privilege roles.' },
        { q: 'What does a permission boundary do?', a: 'It sets the maximum permissions a user or role can have. Effective permissions are the intersection of identity policies and the boundary, so even a broad policy cannot exceed it.' }]
    }
  });
})();
