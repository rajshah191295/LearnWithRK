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
    var NODES = [['root', 'Root', '組織', 170, 20, 140], ['ou0', 'Security', 'OU', 16, 110, 136], ['ou1', 'Workloads', 'OU', 172, 110, 136],
      ['ou2', 'Sandbox', 'OU', 328, 110, 136], ['a0', 'log-archive', 'アカウント', 22, 214, 124], ['a1', 'prod', 'アカウント', 150, 214, 90],
      ['a2', 'dev', 'アカウント', 246, 214, 90], ['a3', 'sandbox-1', 'アカウント', 346, 214, 100]];
    var html = LL.svg(
      K.wire('asec-sc-w0', 'M 240 68 L 84 108', '', 'none') + K.wire('asec-sc-w1', 'M 240 68 L 240 108', '', 'none') + K.wire('asec-sc-w2', 'M 240 68 L 396 108', '', 'none') +
      K.wire('asec-sc-w3', 'M 84 158 L 84 212', '', 'none') + K.wire('asec-sc-w4', 'M 240 158 L 195 212', '', 'none') + K.wire('asec-sc-w5', 'M 240 158 L 291 212', '', 'none') +
      K.wire('asec-sc-w6', 'M 396 158 L 396 212', '', 'none'));
    NODES.forEach(function (n) { html += K.it('asec-sc-' + n[0], n[3], n[4], n[1] + '<small>' + n[2] + '</small>', { w: n[5], h: 48, cls: 'asec-node blue' }); });
    html += K.it('asec-sc-s0', 320, 22, '<span class="asec-h">Root の SCP</span>StopLogging を拒否、組織からの離脱を拒否', { w: 160, cls: 'asec-box red' });
    html += K.it('asec-sc-s1', 162, 164, 'SCP: <b>日本のリージョンのみ</b>', { w: 156, cls: 'asec-box red asec-center' });
    html += K.it('asec-sc-mg', 16, 20, '管理アカウント<small>SCP は適用されない</small>', { w: 140, h: 48, cls: 'asec-node gray' });
    html += K.it('asec-sc-q', 500, 20, '<span class="asec-h">リクエスト · AdministratorAccess</span><code id="asec-sc-qt"></code>', { w: 284, cls: 'asec-box blue' });
    var CHK = ['ID ポリシーが許可？', 'Root の SCP', 'Workloads の SCP'];
    CHK.forEach(function (c, i) { html += K.it('asec-sc-c' + i, 500, 96 + i * 50, c + ' <b id="asec-sc-c' + i + 'v"></b>', { w: 284, h: 42, cls: 'asec-gate' }); });
    html += K.it('asec-sc-r', 500, 252, '<span id="asec-sc-rt"></span>', { w: 284, cls: 'asec-res' });
    html += K.it('asec-sc-n', 16, 316, '<span id="asec-sc-nt"></span>', { w: 768, cls: 'asec-note' });
    html += K.moral('asec-sc-moral', 'SCP はアカウント全体の上限を決める。アクセスを与えるのは IAM');
    var TREE = NODES.map(function (n) { return 'asec-sc-' + n[0]; }).concat(range(7).map(function (i) { return 'asec-sc-w' + i; }));
    var NODE_OF = { root: 'asec-sc-root', wl: 'asec-sc-ou1', sb: 'asec-sc-ou2', dev: 'asec-sc-a2', 'sandbox-1': 'asec-sc-a3' };
    var QS = [-1, -1, -1, 0, 1, 2, 3, -1, -1];
    var NOTES = [
      ['gray', '<b>AWS Organizations</b> はアカウントを <b>OU</b> にまとめます。アカウントを分けることが、ワークロード間に AWS が用意する最も強い壁です。'],
      ['red', 'Root に付けた <b>サービスコントロールポリシー（SCP）</b> は配下のすべてのアカウントに効きます。誰も CloudTrail を止めたり、アカウントを組織から外したりできません。'],
      ['red', '<b>Workloads</b> に付けた 2 つ目の SCP は、東京と大阪以外のリージョンを拒否します。実際の SCP では IAM などのグローバルサービスを <code>NotAction</code> で除外します。'],
      ['green', 'dev の管理者が東京でサーバーを起動します。IAM は許可し、経路上の SCP も拒否しないので <b>ALLOW</b> です。'],
      ['red', '同じ管理者が <b>us-east-1</b> を試します。AdministratorAccess があっても、Workloads の SCP が拒否します。'],
      ['red', 'CloudTrail の停止は <b>Root</b> で拒否されます。どのアカウントでも、IAM ポリシーの内容に関係ありません。'],
      ['amber', '<b>sandbox-1</b> の経路にはリージョンの SCP がないので、us-east-1 が使えます。SCP をどこに付けるかで、誰を縛るかが決まります。'],
      ['purple', 'SCP は <b>制限</b> するだけで、権限を与えることはありません。<b>管理アカウント</b> には適用されないので、そこにワークロードを置かないでください。'],
      ['green', 'ガードレールはツリーの上の方に、少なく分かりやすく置き、本番に広げる前にサンドボックス OU で試します。']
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
      a.text('asec-sc-qt', q[0] + ' · ' + q[1] + '<br>リージョン: ' + q[2]);
      var st = ['ok', r === 'root' ? 'bad' : 'ok', path.indexOf('wl') < 0 ? 'na' : r === 'wl' ? 'bad' : r === 'root' ? 'skip' : 'ok'];
      var SYM = { ok: '✓', bad: '✗', na: '–', skip: '' };
      var TN = { ok: 'green', bad: 'red', na: 'gray', skip: 'gray' };
      st.forEach(function (v, i) { a.text('asec-sc-c' + i + 'v', SYM[v]); tone(a, 'asec-sc-c' + i, TN[v]); a.rm('asec-sc-c' + i, 'dim'); if (v === 'na' || v === 'skip') a.add('asec-sc-c' + i, 'dim'); });
      a.text('asec-sc-rt', r === 'ok' ? 'ALLOW' : 'DENY · SCP: ' + NAME[r]);
      tone(a, 'asec-sc-r', r === 'ok' ? 'green' : 'red');
    };
    var go = function (s) { return function (a) { render(a, s); }; };
    S.push({
      level: 'adv', id: 'scp-guardrails', title: 'SCP によるマルチアカウントのガードレール', pillar: 'ガバナンス', file: 'guardrails.py',
      tag: 'サービスコントロールポリシーは、アカウント内のどの ID にもできることの <b>上限</b> を決めます。組織ツリーの上位に付ければ、アカウント管理者でも越えられません。',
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
        { line: [7, 8], say: '組織では <b>OU</b> がアカウントをまとめます。各アカウントがそれぞれ独立したセキュリティ境界です。', run: go(0), wait: 3200 },
        { line: [3, 4], say: '<b>Root の SCP</b> はすべてのアカウントを縛ります。誰も CloudTrail を止めたり、組織を離れたりできません。', run: go(1), wait: 3400 },
        { line: [1, 5], say: '<b>Workloads</b> の SCP は東京と大阪のリージョンだけを許可します。', run: go(2), wait: 3200 },
        { line: [9, 10, 11, 13, 14], say: 'dev の管理者が東京で起動します。IAM が許可し、経路上の SCP も反対しないので <b>ALLOW</b>。', run: go(3), wait: 3400 },
        { line: [11, 12, 15], say: '<b>us-east-1</b> では、管理者が AdministratorAccess を持っていても Workloads の SCP が拒否します。', run: go(4), wait: 3400 },
        { line: [3, 12, 16], say: 'CloudTrail の停止は、どのアカウントでも <b>Root</b> で失敗します。このガードレールは誰の IAM ポリシーにも左右されません。', run: go(5), wait: 3600 },
        { line: [8, 17], say: '<b>sandbox-1</b> からなら同じ us-east-1 の呼び出しが通ります。その経路にはリージョンの SCP がないからです。', run: go(6), wait: 3400 },
        { line: [13], say: 'SCP はアクセスを <b>与えません</b>。また <b>管理アカウント</b> には効きません。管理アカウントは空にしておきます。', run: go(7), wait: 3600 },
        { line: [0], say: 'ガードレールはツリーの上位に、ルールは少なく明確に、まずサンドボックスで試す。', run: go(8), wait: 3600 }
      ]
    });
  })();

  /* ======================= 8. S3 data perimeter ======================= */
  (function () {
    var K = ASEC.kit();
    var ORG = 'o-kite1234', VPCE = 'vpce-0a1b2c';
    var REQ = [
      ['VPC 内のアプリのロール', ORG, true, VPCE, false],
      ['パートナーのアカウント', 'o-partner99', true, '', false],
      ['インターネットの匿名ユーザー', '', true, '', true],
      ['平文 HTTP で接続するアプリのロール', ORG, false, VPCE, false],
      ['盗まれたアプリのキーをノート PC から使用', ORG, true, '', false]
    ];
    var gate = function (r) { return r[4] ? 'bpa' : r[1] !== ORG ? 'org' : !r[2] ? 'tls' : r[3] !== VPCE ? 'vpce' : 'ok'; };
    var RES = REQ.map(gate);
    if (RES.join() !== 'ok,org,bpa,tls,vpce' || RES.filter(function (x) { return x === 'ok'; }).length !== 1) throw new Error('s3-perimeter: data');
    var LBL = { ok: 'ALLOW', org: 'DENY · 自社の組織外', bpa: 'DENY · 公開をブロック', tls: 'DENY · HTTPS でない', vpce: 'DENY · 自社のエンドポイント外' };
    var GI = { bpa: 0, org: 1, tls: 2, vpce: 3 };
    var html = '';
    REQ.forEach(function (r, i) {
      html += K.it('asec-sp-q' + i, 16, 24 + i * 56, '<span class="asec-h">' + 'ABCDE'.charAt(i) + '</span>' + r[0], { w: 250, h: 48, cls: 'asec-box' });
      html += K.it('asec-sp-r' + i, 278, 38 + i * 56, LBL[RES[i]], { cls: 'asec-tag ' + (RES[i] === 'ok' ? 'green' : 'red') });
    });
    html += K.it('asec-sp-b', 540, 24, 'S3 バケット<small>kite-finance · 顧客データ</small>', { w: 244, h: 56, cls: 'asec-node amber' });
    var GATES = ['ブロックパブリックアクセス: <b>ON</b>', '<code>aws:PrincipalOrgID</code> = <code>o-kite1234</code> でなければ拒否',
      '<code>aws:SecureTransport</code> = true でなければ拒否', '<code>aws:SourceVpce</code> = <code>vpce-0a1b2c</code> でなければ拒否'];
    GATES.forEach(function (g, i) { html += K.it('asec-sp-g' + i, 540, 94 + i * 54, g, { w: 244, h: 46, cls: 'asec-gate' }); });
    html += K.it('asec-sp-n', 16, 320, '<span id="asec-sp-nt"></span>', { w: 768, cls: 'asec-note' });
    html += K.moral('asec-sp-moral', '信頼できる ID が、信頼できるネットワークから、信頼できるリソースへ。それ以外はすべて拒否');
    var NOTES = [
      ['gray', '5 つの呼び出し元が、顧客データを入れたバケット <b>kite-finance</b> にアクセスしようとしています。通すべきは 1 つだけです。'],
      ['amber', 'アカウントで <b>ブロックパブリックアクセス</b> が有効です。データを公開しようとする ACL やポリシーより優先されます。'],
      ['blue', 'バケットポリシーに条件付きの <b>Deny</b> ステートメントを 3 つ追加します。それぞれが扉を 1 つ閉じます。呼び出し元を IAM が許可していることも必要です。'],
      ['green', 'A: 自社のアプリのロールが、組織内から、HTTPS で、自社の VPC エンドポイント経由で来ました。条件をすべて満たすので <b>ALLOW</b>（IAM も許可していれば）。'],
      ['red', 'B: パートナーのアカウントです。プリンシパルが <b>o-kite1234</b> に属さないため、誰かが Allow に追加していても組織の条件で拒否されます。'],
      ['red', 'C: 匿名のリクエストです。どのポリシーが公開しようとしても、ブロックパブリックアクセスが先に止めます。'],
      ['red', 'D: 自社のアプリですが、平文 HTTP です。<code>aws:SecureTransport</code> が false なので拒否されます。'],
      ['red', 'E: アプリのキーが盗まれ、ノート PC から使われました。ID は正しくてもネットワークが違うので、エンドポイントの条件で拒否されます。'],
      ['green', '5 つのうち許可は 1 つ。これが <b>データペリメーター</b> です。ID、ネットワーク、リソースの条件がすべてそろう必要があります。']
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
      level: 'adv', id: 's3-perimeter', title: 'S3 を守る: データペリメーター', pillar: 'データ保護', file: 'perimeter.py',
      tag: 'ブロックパブリックアクセスはうっかりした公開を防ぎます。<b>組織</b>、<b>TLS</b>、<b>ネットワーク</b> を条件にしたバケットポリシーで、盗まれた認証情報や外部の認証情報を無力にします。',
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
        { line: [12], say: '5 つの呼び出し元が、顧客データでいっぱいのバケット <b>kite-finance</b> のオブジェクトを求めます。', run: go(0), wait: 3000 },
        { line: [3, 4], say: 'アカウント全体で <b>ブロックパブリックアクセス</b> を有効にしています。どのポリシーや ACL でもデータを公開できません。', run: go(1), wait: 3200 },
        { line: [5, 6, 7, 8, 9, 10], say: 'バケットポリシーに 3 つの <b>Deny</b> 条件を加えます。自社の組織、HTTPS のみ、自社の VPC エンドポイントのみ。', run: go(2), wait: 3600 },
        { line: [11, 13, 20], say: 'A: 自社のアプリが、組織内から、HTTPS で、自社のエンドポイント経由で来ました。扉はすべて開き <b>ALLOW</b>。', run: go(3, hit(0)), wait: 3200 },
        { line: [5, 6, 14], say: 'B: パートナーのアカウントは <b>o-kite1234</b> の外なので、組織の条件で締め出されます。', run: go(4, hit(1)), wait: 3200 },
        { line: [3, 4, 15], say: 'C: 匿名のリクエストは <b>ブロックパブリックアクセス</b> で止まります。', run: go(5, hit(2)), wait: 3000 },
        { line: [7, 8, 16], say: 'D: 自社のアプリでも、平文 HTTP です。<b>TLS がなければデータもなし。</b>', run: go(6, hit(3)), wait: 3000 },
        { line: [9, 10, 17], say: 'E: アプリのキーが盗まれ、ノート PC から使われました。ID は正しくても <b>ネットワークが違う</b> ので拒否。', run: go(7, hit(4)), wait: 3600 },
        { line: [0], say: '通るのは 5 つのうち 1 つ。<b>データペリメーター</b> はすべてのリクエストで、誰が、どこから、何に、を確かめます。', run: go(8), wait: 3600 }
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
    var TXT = { dev: 'dev-user<small>「管理者権限なし」</small>', ops: 'ロール ops-admin<small>EC2 運用担当用</small>', pv2: 'dev-user ポリシー v2<small>dev-user が作成</small>',
      bak: 'backup-role<small>Lambda nightly-backup</small>', adm: '完全な管理者<small>アカウント全体</small>', dat: '全 S3 データ<small>すべてのバケット</small>' };
    var html = LL.svg(
      K.wire('asec-pe-w0', 'M 156 140 L 298 52') + K.wire('asec-pe-w1', 'M 156 152 L 298 152') + K.wire('asec-pe-w2', 'M 156 164 L 298 252') +
      K.wire('asec-pe-w3', 'M 470 47 L 608 92') + K.wire('asec-pe-w4', 'M 470 152 L 608 106') + K.wire('asec-pe-w5', 'M 470 257 L 608 257'));
    N.forEach(function (n) { html += K.it('asec-pe-' + n, POS[n][0], POS[n][1], TXT[n], { w: POS[n][2], h: 54, cls: 'asec-node blue' }); });
    var WL = [[150, 76, 'PassRole + RunInstances'], [166, 132, 'CreatePolicyVersion'], [166, 214, 'UpdateFunctionCode'],
      [478, 38, 'AdministratorAccess'], [480, 136, '既定に設定'], [486, 238, 's3:* on *']];
    WL.forEach(function (w, i) { html += K.it('asec-pe-l' + i, w[0], w[1], w[2], { cls: 'asec-wl' }); });
    html += K.it('asec-pe-pb', 16, 192, '<span class="asec-h">アクセス許可の境界</span>iam:* は不可、PassRole はアプリ用ロールのみ', { w: 140, cls: 'asec-box purple' });
    html += K.it('asec-pe-n', 16, 300, '<span id="asec-pe-nt"></span>', { w: 768, cls: 'asec-note' });
    html += K.moral('asec-pe-moral', '「何ができるか」だけでなく「何になれるか」を問う');
    var NOTES = [
      ['gray', '<b>dev-user</b> には管理者ポリシーがありません。ざっと見ると安全そうです。でも、別の誰かに <b>なれる</b> 権限があります。'],
      ['red', '経路 1: <b>PassRole</b> と <b>RunInstances</b> があれば、dev-user は <b>ops-admin</b> ロール付きのサーバーを起動し、その認証情報を使えます。つまり完全な管理者です。'],
      ['red', '経路 2: 自分のポリシーへの <b>CreatePolicyVersion</b> で、dev-user はすべてを許可する新しいバージョンを書き、既定にできます。'],
      ['red', '経路 3: バックアップ用 Lambda への <b>UpdateFunctionCode</b> で、dev-user は任意のコードを <b>backup-role</b> として実行でき、すべてのバケットを読めます。'],
      ['red', 'dev-user からのグラフ探索は 3 つの経路で <b>6 ノード中 6</b> に届きます。完全な管理者と全 S3 データも含みます。'],
      ['purple', '<b>アクセス許可の境界</b> で dev-user に上限を設けます。IAM の変更は不可、PassRole はアプリ用ロールのみ。経路 1 と 2 が切れ、完全な管理者には届きません。'],
      ['green', 'UpdateFunctionCode を <code>dev-*</code> の関数だけに絞ります。経路 3 が切れ、dev-user が届くのは自分だけになります。'],
      ['blue', 'ツールも役立ちます。<b>IAM Access Analyzer</b> がポリシーを検査し、グラフツールがこうした経路を探します。IAM を変えるたびに探索し直します。'],
      ['green', '<b>PassRole</b>、ポリシーを編集するアクション、「別のロールとして動くコードの更新」は、管理者レベルの権限として扱います。']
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
      level: 'adv', id: 'priv-esc', title: '権限昇格の経路', pillar: 'ID 管理', file: 'escalation.py',
      tag: '無害に見える権限でも、ID がより強い ID に <b>なれる</b> ことがあります。グラフとしてモデル化して探索し、境界と狭い範囲指定で経路を断ちます。',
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
        { line: [0], say: '<b>dev-user</b> には管理者ポリシーがなく、ざっと見ると安全です。では、何に <b>なれる</b> のか確かめましょう。', run: go(0), wait: 3200 },
        { line: [3, 6], say: '経路 1: <b>PassRole</b> と <b>RunInstances</b> で、<b>ops-admin</b> として動くサーバーを起動し、そのロールを使います。', run: go(1), wait: 3800 },
        { line: [4, 7], say: '経路 2: <b>CreatePolicyVersion</b> で、自分のポリシーをすべて許可する内容に書き換えられます。', run: go(2), wait: 3400 },
        { line: [5, 8], say: '経路 3: バックアップ関数のコードを変えれば、すべてのバケットを読める <b>backup-role</b> として実行できます。', run: go(3), wait: 3600 },
        { line: [10, 11, 12, 13, 14, 15, 16, 17, 18], say: 'dev-user からの幅優先探索は <b>6 ノードすべて</b> に届きます。3 つの経路で、完全な管理者と全データへ。', run: go(4), wait: 3600 },
        { line: [19, 20, 21], say: '<b>アクセス許可の境界</b> で IAM の変更を禁じ、PassRole を制限します。経路 1 と 2 が切れます。', run: go(5), wait: 3600 },
        { line: [22, 23], say: 'UpdateFunctionCode を dev の関数に絞ると経路 3 も切れます。dev-user が届くのは <b>自分だけ</b> です。', run: go(6), wait: 3400 },
        { line: [10, 18], say: 'IAM を変えるたびにこの探索をやり直します。<b>IAM Access Analyzer</b> やグラフツールが助けになります。', run: go(7), wait: 3400 },
        { line: [0], say: 'ID は、何ができるかだけでなく、何に <b>なれる</b> かで見直します。', run: go(8), wait: 3600 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'scp-guardrails': {
      facts: [['AWS Organizations', '1 つの管理アカウントの下に、OU のツリーでアカウントをまとめる'],
        ['SCP', 'サービスコントロールポリシー: 付けたノード配下のアカウントの最大権限'],
        ['FullAWSAccess', 'すべてを許可する既定の SCP。その上に拒否リスト型の SCP を追加する'],
        ['管理アカウント', 'SCP の影響を受けない。請求と組織管理だけに使う'],
        ['リージョンの拒否', 'aws:RequestedRegion を使い、グローバルサービスは NotAction で除外する']],
      pitfalls: ['SCP がアクセスを与えると思うこと。SCP は制限するだけで、IAM の許可も必要です。',
        'IAM などのグローバルサービスを除外しないリージョン拒否 SCP。サインインや IAM の作業が壊れます。',
        '新しい SCP をいきなり本番 OU に適用すること。まずサンドボックス OU で試します。'],
      uses: ['日本国内でのデータ保管を求める顧客のために、東京と大阪だけを許可する。',
        'セキュリティの基本設定を守る: CloudTrail、GuardDuty、Config の停止を拒否する。'],
      interview: [{ q: 'メンバーアカウントの管理者が us-east-1 を使えません。何を確認しますか？', a: 'Root からそのアカウントまでの経路上の SCP、特にリージョン拒否のステートメントです。SCP はメンバーアカウントのすべてのプリンシパルに、管理者にも適用されます。' },
        { q: 'SCP が影響しないものは？', a: '管理アカウントと、サービスにリンクされたロールです。また SCP は権限を与えないので、IAM ポリシーは引き続き必要です。' }]
    },
    's3-perimeter': {
      facts: [['ブロックパブリックアクセス', '公開 ACL や公開バケットポリシーより優先される、アカウントとバケットの設定'],
        ['aws:PrincipalOrgID', '条件キー: 呼び出し元プリンシパルが属する AWS Organizations の組織'],
        ['aws:SecureTransport', '条件キー: リクエストが TLS を使ったとき true'],
        ['aws:SourceVpce', '条件キー: リクエストが通った VPC エンドポイント'],
        ['データペリメーター', '信頼できる ID、信頼できるリソース、想定したネットワークを、まとめて強制する']],
      pitfalls: ['管理者の例外なしに SourceVpce の Deny を追加し、コンソールから誰もバケットに入れなくなること。',
        'ファイルを 1 つ共有するために「ちょっとだけ」ブロックパブリックアクセスを切ること。',
        'IAM だけに頼ること。リソース側でネットワークを確かめない限り、盗まれた認証情報はどこからでも使えます。'],
      uses: ['個人情報や金融データを入れ、自社のワークロードだけが読めるバケット。',
        '漏れたアプリのキーを、社内ネットワークの外では使えないようにする。'],
      interview: [{ q: '盗まれたアプリの認証情報で、外部からバケットを読まれないようにするには？', a: 'aws:SourceVpce（または aws:SourceIp）が想定の値でないときに拒否するバケットポリシーを加え、自社のネットワーク経路からのリクエストだけを通します。緊急用（break-glass）の管理者には明確な例外を設けます。' },
        { q: 'なぜ aws:PrincipalOrgID を使うのですか？', a: '組織への所属で許可・拒否できるので、アカウント ID を全部並べる必要がなく、ほかの組織のプリンシパルはすべて除外されます。' }]
    },
    'priv-esc': {
      facts: [['iam:PassRole', 'プリンシパルがサービス（EC2、Lambda）にロールを渡せる。強いロールと組み合わさると危険'],
        ['アクセス許可の境界', 'ユーザーやロールの最大権限に上限を設ける管理ポリシー'],
        ['CreatePolicyVersion', '管理ポリシーの新しいバージョンを書く。既定に設定すれば何でも許可できる'],
        ['IAM Access Analyzer', '外部からのアクセスや未使用のアクセスを見つけ、ポリシーを検証する'],
        ['昇格の経路', '意図より強い権限に行き着く、権限のつながり']],
      pitfalls: ['<code>iam:PassRole</code> を <code>*</code> に対して与えること。必ず特定のロール ARN に絞ります。',
        '本番のロールで動く関数のコードを、開発者が編集できるようにすること。',
        'ポリシーを 1 つずつしか見ないこと。リスクは権限の組み合わせにあります。'],
      uses: ['IAM の作業をチームに安全に任せる: ロールは作れるが、境界を付けた場合だけ。',
        '管理者権限や機密データへの経路を探す、四半期ごとのアクセスレビュー。'],
      interview: [{ q: 'iam:PassRole はなぜ危険なのですか？', a: '強いロールへの PassRole と、計算資源を起動する権限（RunInstances、CreateFunction）があれば、そのロールとしてコードを動かし、その権限を使えます。PassRole は特定の、権限の小さいロールに絞ります。' },
        { q: 'アクセス許可の境界は何をしますか？', a: 'ユーザーやロールが持てる最大の権限を決めます。実際の権限は ID ポリシーと境界の重なりなので、広いポリシーでも境界は越えられません。' }]
    }
  });
})();
