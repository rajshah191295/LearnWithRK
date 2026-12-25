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
    var SUB = [['asec-sn-z0', 144, 'パブリック · 10.0.0.0/24', 'green'], ['asec-sn-z1', 358, 'プライベート app · 10.0.1.0/24', 'amber'], ['asec-sn-z2', 572, 'プライベート db · 10.0.2.0/24', 'purple']];
    SUB.forEach(function (z) { html += K.it(z[0], z[1], 84, '<span class="asec-zl">' + z[2] + '</span>', { w: 200, h: 218, cls: 'asec-zone ' + z[3] }); });
    html += K.it('asec-sn-inet', 6, 120, 'インターネット<small>誰でも</small>', { w: 102, h: 56, cls: 'asec-node gray' });
    var NODE = [['alb', 164, 'ロードバランサー'], ['app', 378, 'アプリサーバー'], ['db', 592, 'RDS データベース']];
    NODE.forEach(function (n) { html += K.it('asec-sn-' + n[0], n[1], 120, n[2] + '<small>sg-' + n[0] + '</small>', { w: 160, h: 56, cls: 'asec-node blue' }); });
    var RULE = ['受信: <b>443</b> ← 0.0.0.0/0', '受信: <b>8080</b> ← sg-alb', '受信: <b>5432</b> ← sg-app'];
    NODE.forEach(function (n, i) { html += K.it('asec-sn-r' + i, n[1], 188, RULE[i], { w: 160, cls: 'asec-box asec-center' }); });
    html += K.it('asec-sn-acl', 582, 234, '<span class="asec-h">NACL · db サブネット</span><span id="asec-sn-aclt"></span>', { w: 180, cls: 'asec-box purple' });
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
    html += K.moral('asec-sn-moral', 'セキュリティグループ: リソースごとのステートフルな許可リスト · NACL: サブネットごとのステートレスな番号順ルール');
    var NOTES = [
      ['gray', '1 つの VPC の 3 層アプリ。ロードバランサー用のパブリックサブネットと、アプリとデータベース用のプライベートサブネットです。'],
      ['blue', '各層に <b>セキュリティグループ</b> があります。<b>入って</b> よいものの一覧で、載っていないものは破棄されます。Deny ルールはありません。'],
      ['green', '誰からの HTTPS もロードバランサーに届きます。<code>0.0.0.0/0</code> からの <b>443</b> が一致します。'],
      ['red', 'インターネットからアプリサーバーへ直接は誰も届きません。許可するルールがなく、サブネットにパブリックなルートもありません。'],
      ['green', 'アプリのルールは IP 範囲ではなく <b>sg-alb</b> を指定しています。IP が変わっても、そのグループにいるものなら接続できます。'],
      ['amber', 'データベースに届くのはアプリ層だけです。ロードバランサーは <b>sg-app</b> に属さないので拒否されます。ホップごとに別々に確認されます。'],
      ['green', 'セキュリティグループは <b>ステートフル</b> です。データベースからの応答は、そのための送信ルールなしで戻ります。'],
      ['red', '<b>ネットワーク ACL</b> はステートレスです。受信ルール 100 でクエリは入りますが、ポート 49152 への応答を <b>外へ</b> 出すルールがないので、既定の <b>*</b> ルールが破棄します。'],
      ['green', '<b>エフェメラルポート</b> 1024–65535 の送信ルール 100 を加えると、応答が通ります。NACL には両方向のルールが必要です。'],
      ['purple', 'ほとんどはセキュリティグループで守ります。NACL はサブネットの粗い柵として、たとえば悪意ある IP 範囲を止めるのに使います。']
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
      a.text('asec-sn-rept', blocked ? '応答 ✗' : '応答 ✓');
      tone(a, 'asec-sn-rep', blocked ? 'red' : 'green');
      a.text('asec-sn-aclt', '受信 100: 5432 を許可<br>' + (s >= 8 ? '送信 100: 1024–65535 を許可' : '送信: * の拒否のみ'));
      tone(a, 'asec-sn-db', blocked ? 'red' : 'blue');
      tone(a, 'asec-sn-n', NOTES[s][0]);
      a.text('asec-sn-nt', NOTES[s][1]);
    };
    var go = function (s, f) { return function (a) { render(a, s); if (f) f(a); }; };
    S.push({
      level: 'mid', id: 'sg-nacl', title: 'セキュリティグループとネットワーク ACL', pillar: 'ネットワーク', file: 'network.py',
      tag: '<b>セキュリティグループ</b> は各リソースのステートフルな許可リスト、<b>ネットワーク ACL</b> はサブネット全体にかかるステートレスで番号順のフィルターです。重ねて使い、ホップごとに確認します。',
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
        { line: [0], say: '<b>VPC</b> 内の典型的な 3 層アプリ。ロードバランサーはパブリックサブネット、アプリとデータベースはプライベートサブネットです。', run: go(0), wait: 3200 },
        { line: [1, 2, 3, 4, 5], say: '各層に <b>セキュリティグループ</b> を付けます。受信の許可ルールだけで、一致しなければ通信は破棄されます。', run: go(1), wait: 3400 },
        { line: [6, 7, 8, 9], say: '訪問者のポート <b>443</b> への HTTPS はロードバランサーのルールに一致し、入れます。', run: go(2, function (a) { a.send('asec-sn-inet', 'asec-sn-alb', '443', 'ok'); }), wait: 3000 },
        { line: [10], say: '同じ訪問者がアプリサーバーに直接来ると破棄されます。そこではインターネットを許可するルールがありません。', run: go(3, function (a) { a.send('asec-sn-inet', 'asec-sn-c1', '8080', 'bad'); }), wait: 3200 },
        { line: [3, 11], say: 'アプリはポート 8080 を <b>sg-alb</b> からだけ受け付けます。IP ではなくグループを参照すれば、サーバーが入れ替わっても機能し続けます。', run: go(4, function (a) { a.send('asec-sn-alb', 'asec-sn-app', '8080', 'ok'); }), wait: 3600 },
        { line: [4, 12, 13], say: 'データベースは <b>sg-app</b> だけを受け付けます。1 ホップ先のロードバランサーでも拒否されます。', run: go(5, function (a) { a.send('asec-sn-app', 'asec-sn-db', '5432', 'ok'); }), wait: 3400 },
        { line: [14], say: 'セキュリティグループは <b>ステートフル</b> で接続を覚えているので、応答は追加のルールなしで戻ります。', run: go(6, function (a) { a.send('asec-sn-db', 'asec-sn-app', '応答', 'ok'); }), wait: 3200 },
        { line: [15, 16, 17, 18, 19, 20, 21, 22], say: '<b>ネットワーク ACL</b> はステートレスで、ルールを番号順に確認します。クエリは入りますが、ポート 49152 への応答には送信ルールがなく破棄されます。', run: go(7, function (a) { a.flash('asec-sn-acl'); }), wait: 4000 },
        { line: [23, 24], say: '<b>エフェメラルポート</b> の送信を許可すると応答が通ります。NACL では常に両方向を考えます。', run: go(8, function (a) { a.send('asec-sn-db', 'asec-sn-app', '応答', 'ok'); }), wait: 3600 },
        { line: [1, 15], say: '細かな制御はセキュリティグループで。NACL はサブネット全体にかける、任意の粗い柵です。', run: go(9), wait: 3600 }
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
    html += K.it('asec-ke-dk', 24, 162, 'データキー · <b>平文</b>', { w: 210, cls: 'asec-box green asec-center' });
    html += K.it('asec-ke-edk', 24, 204, 'データキー · <b>暗号化済み</b>', { w: 210, cls: 'asec-box purple asec-center' });
    html += K.it('asec-ke-kms', 560, 30, 'AWS KMS<small>キー alias/reports · KMS から出ない</small>', { w: 220, h: 64, cls: 'asec-node amber' });
    html += K.it('asec-ke-pol', 560, 108, '<span class="asec-h">キーポリシー · kms:Decrypt</span>role/report-app <b>✓</b> · role/intern <b>✗</b>', { w: 220, cls: 'asec-box amber' });
    html += K.it('asec-ke-trail', 560, 190, '<span class="asec-h">CloudTrail</span><code>Decrypt · report-app · OK</code><br><code>Decrypt · intern · AccessDenied</code>', { w: 220, cls: 'asec-box gray' });
    html += K.it('asec-ke-s3', 290, 120, '<span class="asec-h">S3 オブジェクト · reports/q3</span><span id="asec-ke-s3t"></span>', { w: 220, h: 92, cls: 'asec-box blue' });
    html += K.it('asec-ke-thief', 290, 236, '<span class="asec-h">攻撃者</span>オブジェクトを丸ごとコピー…でも手元にあるのは鍵のかかった部品だけ', { w: 220, cls: 'asec-box red' });
    html += K.it('asec-ke-intern', 290, 236, '<span class="asec-h">role/intern</span>kms:Decrypt を呼ぶ → <b>AccessDenied</b>', { w: 220, cls: 'asec-box red' });
    html += K.it('asec-ke-n', 24, 300, '<span id="asec-ke-nt"></span>', { w: 756, cls: 'asec-note' });
    html += K.moral('asec-ke-moral', 'データはデータキーで暗号化し、そのキーをポリシーとログのある KMS で守る');
    var DOC = ['<b>q3-report.csv</b> · 10 GB · 読める', '<b>暗号文</b> · 10 GB · 読めない'];
    var NOTES = [
      ['gray', 'アプリは <b>10 GB</b> のレポートを暗号化して保存しなければなりません。KMS の <code>Encrypt</code> が受け付けるのは最大 <b>4 KB</b> で、10 GB を KMS に送るのはどのみち遅すぎます。'],
      ['green', '<code>GenerateDataKey</code> は同じ新しいキーを 2 回返します。アプリがすぐ使う <b>平文</b> と、KMS キーで <b>暗号化</b> したものです。'],
      ['blue', 'アプリは平文のデータキーでファイルを手元で暗号化します（実際の SDK では AES-256）。速く、サイズの制限もありません。'],
      ['purple', 'そして平文のキーを <b>捨て</b>、<b>暗号化済み</b> のデータキーを暗号文の隣に保存します。ディスクに秘密は残りません。'],
      ['red', 'オブジェクトをコピーした攻撃者が得るのは、暗号文と鍵のかかったキーです。キーを開けるには KMS の同意が必要です。'],
      ['green', '読むときは、アプリが暗号化済みのキーを <code>Decrypt</code> に送ります。キーポリシーが <b>role/report-app</b> を許可するので、この 1 回のために平文のキーが戻ります。'],
      ['red', 'インターンのロールはキーポリシーにありません。S3 の読み取り権限があっても、データは読めないままです。<b>AccessDenied</b>。'],
      ['amber', '<code>Decrypt</code> はすべて API 呼び出しなので、<b>CloudTrail</b> が誰がいつどのデータを開いたかを記録します。キーのローテーションを有効にしても古いデータは読めます。'],
      ['green', 'これが <b>エンベロープ暗号化</b> です。KMS キーを選ぶと、S3、EBS、RDS が代わりにやってくれることです。']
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
      a.text('asec-ke-s3t', '<code>ciphertext</code>（10 GB）<br><code>encrypted data key</code>（小さい）');
      a.rm(['asec-ke-pol'], 'glow'); tone(a, 'asec-ke-pol', s === 6 ? 'red' : s === 5 ? 'green' : 'amber');
      tone(a, 'asec-ke-n', NOTES[s][0]);
      a.text('asec-ke-nt', NOTES[s][1]);
    };
    var go = function (s, f) { return function (a) { render(a, s); if (f) f(a); }; };
    S.push({
      level: 'mid', id: 'kms-envelope', title: 'KMS による暗号化', pillar: 'データ保護', file: 'envelope.py',
      tag: 'KMS キーは KMS の外に出ません。データは <b>データキー</b> で暗号化し、その小さなキーだけを KMS で暗号化します。これが <b>エンベロープ暗号化</b> で、開けるたびにアクセス制御とログが効きます。',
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
        { line: [0], say: 'アプリは <b>10 GB</b> のレポートを暗号化する必要があります。KMS が直接暗号化できるのは最大 <b>4 KB</b> なので、ファイルをそのまま KMS に送れません。', run: go(0), wait: 3400 },
        { line: [6, 7, 8, 13], say: 'アプリは KMS に <b>データキー</b> を頼みます。KMS はそれを 2 回返します。すぐ使う <b>平文</b> と、KMS キーで <b>暗号化</b> したものです。', run: go(1, function (a) { a.send('asec-ke-app', 'asec-ke-kms', 'GenerateDataKey'); a.later(700, function () { a.send('asec-ke-kms', 'asec-ke-edk', 'キー ×2', 'ok'); }); }), wait: 3600 },
        { line: [14], say: 'アプリは平文のデータキーでファイルを <b>手元で</b> 暗号化します。どんなサイズでも全速力です。', run: go(2, function (a) { a.flash('asec-ke-doc'); }), wait: 3000 },
        { line: [15], say: '平文のキーは捨て、暗号文を <b>暗号化済みのキーと一緒に</b> 保存します。', run: go(3, function (a) { a.send('asec-ke-doc', 'asec-ke-s3', '保存', 'ok'); }), wait: 3200 },
        { line: [9, 10, 11], say: '攻撃者がオブジェクトをコピーします。どちらの部品にも鍵がかかっていて、データキーを開けられるのは <b>KMS</b> だけです。', run: go(4, function (a) { a.send('asec-ke-s3', 'asec-ke-thief', 'コピー', 'bad'); }), wait: 3400 },
        { line: [16, 17], say: '読むときは、暗号化済みのキーを <code>Decrypt</code> に送ります。<b>キーポリシー</b> がアプリのロールを許可するので、データキーが戻ります。', run: go(5, function (a) { a.send('asec-ke-app', 'asec-ke-kms', 'Decrypt'); a.later(700, function () { a.send('asec-ke-kms', 'asec-ke-dk', 'データキー', 'ok'); }); }), wait: 3600 },
        { line: [10, 11, 18], say: 'インターンは S3 オブジェクトを読めますが、キーポリシーにありません。KMS が断るので、データは <b>読めない</b> ままです。', run: go(6, function (a) { a.send('asec-ke-intern', 'asec-ke-kms', 'Decrypt', 'bad'); }), wait: 3400 },
        { line: [9], say: '開けるたびに API 呼び出しになるので、<b>CloudTrail</b> が誰がいつ何を復号したかを記録します。', run: go(7, function (a) { a.flash('asec-ke-trail'); }), wait: 3200 },
        { line: [0], say: 'これが <b>エンベロープ暗号化</b>。KMS キーを使う S3、EBS、RDS の暗号化の裏にある仕組みです。', run: go(8), wait: 3600 }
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
    html += K.it('asec-ct-hd', 12, 12, cell(W[0], '時刻') + cell(W[1], '誰が') + cell(W[2], 'eventName') + cell(W[3], '送信元 IP') + cell(W[4], 'リージョン'), { w: 500, h: 22, cls: 'asec-row asec-head' });
    EV.forEach(function (e, i) {
      var ev = e[2].length > 18 ? e[2].slice(0, 17) + '…' : e[2];
      html += K.it('asec-ct-e' + i, 12, 38 + i * 27, cell(W[0], e[0], 'm') + cell(W[1], e[1], 'm') +
        cell(W[2], ev + (e[5] ? ' <span class="asec-tag red">' + '失敗' + '</span>' : ''), 'm') + cell(W[3], e[3], 'm') + cell(W[4], e[4], 'm'),
        { w: 500, h: 23, cls: 'asec-row' });
    });
    var RULES = [['ルートユーザーの活動', '1 件', 'red', 'ルール 1'], ['1 つの IP からログイン失敗 3 回以上', '1 IP', 'amber', 'ルール 2'],
      ['ログ記録の停止・削除', '1 件', 'red', 'ルール 3'], ['日本のリージョン外での呼び出し', '2 件', 'red', 'ルール 4']];
    if (ROOT.length !== 1 || BRUTE.length !== 1 || TAMPER.length !== 1 || AWAY.length !== 2) throw new Error('cloudtrail-detect: counts');
    RULES.forEach(function (r, i) {
      html += K.it('asec-ct-r' + i, 526, 38 + i * 62, '<span class="asec-h">' + r[3] + '</span>' + r[0] + ' <span class="asec-tag ' + r[2] + '" id="asec-ct-r' + i + 'n">' + r[1] + '</span>', { w: 258, h: 54, cls: 'asec-box' });
    });
    var PIPE = ['CloudTrail', 'EventBridge ルール', 'SNS / チャット通知', 'GuardDuty', 'Security Hub'];
    PIPE.forEach(function (p, i) { html += K.it('asec-ct-p' + i, 526 + (i % 2) * 132, 290 + Math.floor(i / 2) * 34, p, { w: 124, cls: 'asec-box blue asec-center' }); });
    html += K.it('asec-ct-n', 12, 316, '<span id="asec-ct-nt"></span>', { w: 500, cls: 'asec-note' });
    html += K.moral('asec-ct-moral', 'すべての API 呼び出しを記録し、決して起きてはならないことにルールを書き、数分で通知する');
    var NOTES = [
      ['gray', '<b>CloudTrail</b> はアカウント内の API 呼び出しを 1 つずつ記録します。コンソールのクリック、CLI、SDK、あなたの代わりに動く AWS サービスもです。'],
      ['blue', '各イベントには <b>誰が</b>（userIdentity）、<b>何を</b>（eventName）、<b>どこから</b>（sourceIPAddress）、<b>どのリージョンで</b>、そして <b>errorCode</b> があれば記録されます。'],
      ['red', 'ルール 1: <b>ルートユーザー</b> が動くことはほとんどないはずです。ルートのイベントは必ず確認します。'],
      ['amber', 'ルール 2: 1 つの IP から 2 分間に <b>3 回のログイン失敗</b> は、パスワードの推測に見えます。'],
      ['red', 'ルール 3: <b>StopLogging</b> は侵入者が身を隠すためにすることです。すぐに誰かを呼び出す必要があります。'],
      ['red', 'ルール 4: この会社は東京と大阪でしか仕事をしないので、<b>sa-east-1</b> からの呼び出しは怪しいです。'],
      ['red', '8〜10 行目は 1 つの話です。同じ <b>ci-role</b>、同じ IP、4 分間。ログを止め、遠くで起動し、ポートを開けています。'],
      ['blue', '実務では、<b>EventBridge</b> のルールがイベントに一致して通知を送り、<b>GuardDuty</b> がマネージドな脅威検出を加え、<b>Security Hub</b> が検出結果を集めます。'],
      ['green', 'ログ自体も守ります。組織の証跡を別のログアーカイブ用アカウントに届け、ファイルの検証を有効にします。']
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
      level: 'mid', id: 'cloudtrail-detect', title: 'CloudTrail によるログ記録と検知', pillar: '検知', file: 'detect.py',
      tag: '<b>CloudTrail</b> は、誰がどの API をどこから呼んだかを記録します。そのイベントに簡単なルールをいくつかかけるだけで、攻撃の初期の兆候の多くを捉えられます。',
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
        { line: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], say: 'ある朝の <b>CloudTrail</b> イベントです。人、スクリプト、AWS サービスによる、アカウント内のすべての API 呼び出しがここに届きます。', run: go(0), wait: 3200 },
        { line: [2], say: '各イベントは <b>誰が</b>、<b>何を</b>、<b>どの IP から</b>、<b>どのリージョンで</b>、そして <b>失敗したか</b> に答えます。', run: go(1), wait: 3400 },
        { line: [14], say: 'ルール 1 は <b>ルートユーザー</b> の活動をすべて挙げます。日々の仕事でルートが必要になることはありません。', run: go(2, function (a) { a.flash('asec-ct-r0'); }), wait: 3200 },
        { line: [15, 16, 17, 18, 19], say: 'ルール 2 は IP ごとにコンソールのログイン失敗を数えます。1 つのアドレスから続けて <b>3 回</b> は推測に見えます。', run: go(3, function (a) { a.flash('asec-ct-r1'); }), wait: 3400 },
        { line: [20], say: 'ルール 3 は <b>StopLogging</b> を捉えます。攻撃者はまずカメラを切ります。これはすぐに通知すべきです。', run: go(4, function (a) { a.flash('asec-ct-r2'); }), wait: 3400 },
        { line: [13, 21, 22], say: 'ルール 4 は会社の日本リージョン以外での呼び出しを挙げます。<b>sa-east-1</b> で 2 件です。', run: go(5, function (a) { a.flash('asec-ct-r3'); }), wait: 3400 },
        { line: [9, 10, 11], say: 'まとめて読むと、最後の 3 行は 1 つの話です。同じ <b>ci-role</b>、1 つの IP、4 分間。これはインシデントです。', run: go(6), wait: 3800 },
        { line: [22], say: '本番では <b>EventBridge</b> のルールが数分以内に通知し、<b>GuardDuty</b> と <b>Security Hub</b> がマネージドな検知を加えます。', run: go(7), wait: 3600 },
        { line: [0], say: 'そして証跡は別のログ用アカウントで守り、侵入者が消せないようにします。', run: go(8), wait: 3600 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'sg-nacl': {
      facts: [['セキュリティグループ', 'ステートフルで許可ルールのみ。ネットワークインターフェイス（インスタンス、ロードバランサー、データベース）に付ける'],
        ['ネットワーク ACL', 'ステートレスで、番号付きの許可・拒否ルール。サブネットに付け、番号の小さいものが優先'],
        ['エフェメラルポート', '応答に使うクライアント側のポート。NACL で許可が必要（一般に 1024–65535）'],
        ['SG の参照', 'ルールの送信元に、IP 範囲の代わりに別のセキュリティグループを指定できる']],
      pitfalls: ['SSH（22）や RDP（3389）を <code>0.0.0.0/0</code> に開けること。Session Manager か狭い送信元を使います。',
        'NACL の受信ルールを加えて、応答用の送信ルールを忘れること。',
        'セキュリティグループで 1 つの IP を止めようとすること。セキュリティグループは拒否できません。NACL か AWS WAF を使います。'],
      uses: ['各層が手前の層からの通信だけを受け付ける 3 層アプリ。',
        'インシデント中に、NACL の拒否ルールで悪意ある IP 範囲をサブネットの境界で止める。'],
      interview: [{ q: 'セキュリティグループと NACL、ステートフルなのはどちら？', a: 'セキュリティグループです。接続を追跡するので、応答は自動で許可されます。NACL はステートレスで、両方向のルールが必要です。' },
        { q: 'なぜ CIDR ではなくセキュリティグループを参照するのですか？', a: 'ルールがアドレスではなく所属に従うからです。オートスケールしたインスタンスは新しい IP を得ても同じグループにいるので、ルールは機能し続け、狭いままです。' }]
    },
    'kms-envelope': {
      facts: [['KMS キー', 'KMS の中に保持されるキー。API 呼び出しで使い、平文で取り出されることはない'],
        ['データキー', '実際のデータを暗号化するキー。GenerateDataKey が返す'],
        ['エンベロープ暗号化', 'データをデータキーで暗号化し、そのデータキーを KMS キーで暗号化する'],
        ['キーポリシー', 'KMS キーのリソースポリシー。どの KMS キーにもあり、誰が使えるかを決める'],
        ['直接の Encrypt の上限', 'KMS Encrypt が受け付ける平文は最大 4 KB']],
      pitfalls: ['平文のデータキーを、データの隣のディスクやログに書くこと。',
        'アプリのロールに <code>*</code> に対する <code>kms:*</code> を与えること。必要なキーに Encrypt / Decrypt / GenerateDataKey だけを与えます。',
        '何を守っているか確かめずにキーの削除を予約すること。削除されたキーで暗号化したデータは失われます。'],
      uses: ['カスタマーマネージドキーによる S3、EBS、RDS の暗号化。キーへのアクセスが 2 つ目の関門になる。',
        '職務の分離: ストレージチームがバケットを、セキュリティチームがキーポリシーを管理する。'],
      interview: [{ q: 'なぜすべてを KMS で直接暗号化しないのですか？', a: 'KMS Encrypt は最大 4 KB までで、呼び出しのたびにネットワークのリクエストになります。エンベロープ暗号化はデータキーで手元で暗号化し、小さなキーだけを KMS に送ります。' },
        { q: '既定の暗号化と比べて、カスタマーマネージドキーで何が得られますか？', a: '自分のキーポリシー、キーを無効化できること、自分で決めるローテーション設定、そしてキーを使うたびの CloudTrail の記録です。' }]
    },
    'cloudtrail-detect': {
      facts: [['管理イベント', 'RunInstances や PutBucketPolicy のようなコントロールプレーンの呼び出し。既定で記録される'],
        ['データイベント', 'S3 GetObject や Lambda Invoke のような大量の呼び出し。証跡ごとに有効にする必要がある'],
        ['組織の証跡', 'AWS Organizations の全アカウントを記録する 1 つの証跡'],
        ['GuardDuty', 'CloudTrail、VPC フローログ、DNS ログを読むマネージドな脅威検出'],
        ['ログファイルの検証', 'ログファイルが変更されていないことを証明できるダイジェストファイル']],
      pitfalls: ['証跡のバケットを、監視対象と同じアカウントに置くこと。侵入者に消されます。',
        '何でも通知すること。チームが読まなくなります。「決して起きてはならない」ルールをいくつかから始めます。',
        'S3 オブジェクトの読み取りが既定で記録されると思うこと。データイベントなので有効にする必要があります。'],
      uses: ['ルートのログイン、StopLogging、IAM ポリシーの変更、セキュリティグループの開放を通知する。',
        'インシデントや監査で「誰がこれを変えた？」に答える。'],
      interview: [{ q: '通知すべき CloudTrail イベントを 3 つ挙げてください。', a: 'ルートユーザーの活動、StopLogging や DeleteTrail、そしてアクセスを開く変更です。たとえば 0.0.0.0/0 への AuthorizeSecurityGroupIngress や公開バケットポリシーです。' },
        { q: '攻撃者に CloudTrail のログを消されないようにするには？', a: '組織の証跡を別のログアーカイブ用アカウントに届け、バケットポリシーや S3 オブジェクトロックで削除を防ぎ、ログファイルの検証を有効にし、StopLogging と DeleteTrail を拒否する SCP を使います。' }]
    }
  });
})();
