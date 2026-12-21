/* Cloud Computing track — advanced lessons (CDN, IAM least privilege, disaster recovery).
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step sets its end state directly (a.later runs immediately while fast-forwarding),
 * so deep links land on the same picture as live playback. CSS lives in advanced.css (xcl-*). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var moral = function (y, text) { return I('moral', 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (pre, n) { return range(n).map(function (k) { return pre + k; }).join(' '); };
  var path = function (id, d, cls) { return '<path id="' + id + '" class="' + cls + '" d="' + d + '"/>'; };
  var box = function (id, x, y, w, h, title, sub, cls) {
    return I(id, x, y, '<b id="' + id + '-b">' + title + '</b><small id="' + id + '-s">' + sub + '</small>', { w: w, h: h, cls: 'xcl-box ' + (cls || 'gray') });
  };
  var kv = function (id, k, v) { return '<div class="xcl-kv" id="' + id + '"><i>' + k + '</i><b id="' + id + '-v">' + v + '</b></div>'; };

  var S = [];

  /* ======================= A1. CDN & Edge Caching ======================= */
  var POPS = ['東京', 'ロンドン', 'サンパウロ'];
  var EY = [56, 170, 284];                       /* edge card tops */
  var TTL = 3600;
  /* illustrative latencies (ms): user → nearest edge is short, edge → origin crosses oceans */
  var LAT = [['東京 · ミス', 190, 'red'], ['東京 · ヒット', 12, 'green'], ['ロンドン · ミス', 95, 'amber']];
  var LMAX = 200;
  var edge = function (k) {
    var e = 'cdn-e' + k;
    return I(e, 186, EY[k], '<div class="hd">エッジ · ' + POPS[k] + '<span class="xcl-st gray" id="' + e + '-st">空</span></div>' +
      kv(e + '-c', 'cached', '—') + kv(e + '-t', 'TTL', '—'), { w: 220, cls: 'card blue hidden' });
  };
  var st = function (a, k, text, t) { a.text('cdn-e' + k + '-st', text); tone(a, 'cdn-e' + k + '-st', t); };
  var cache = function (a, k, obj, ttl, t) {
    a.set('cdn-e' + k + '-c-v', obj); a.set('cdn-e' + k + '-t-v', ttl);
    tone(a, 'cdn-e' + k + '-c', t); tone(a, 'cdn-e' + k + '-t', t);
  };
  var EO = [[107, 100], [221, 120], [335, 140]];  /* edge → origin wire y (start, end) */

  S.push({
    id: 'cdn', title: 'CDN とエッジキャッシュ', pillar: '配信', file: 'cdn.sh', lang: 'shell',
    tag: 'コンテンツのコピーがユーザーの近くの<b>エッジロケーション</b>で待機します。オリジンへの遅い往復は 1 回だけで、その後は高速なローカルヒットになります。',
    code: [
      '# origin tells caches how long to keep it',
      '$ aws s3 cp app.js s3://site/app.js \\',
      '    --cache-control max-age=3600',
      '# 1st request in Tokyo: edge MISS',
      '$ curl -sI https://cdn.example.com/app.js',
      'cache-control: max-age=3600',
      'x-cache: Miss from cloudfront',
      '# 2nd request: HIT, served by the edge',
      '$ curl -sI https://cdn.example.com/app.js',
      'x-cache: Hit from cloudfront',
      'age: 42',
      '# new deploy? purge old copies at edges',
      '$ aws cloudfront create-invalidation \\',
      '    --distribution-id E2EXAMPLE123 \\',
      '    --paths "/app.js"',
      '# better: hashed names, cached a year',
      '# app.3f9a1c.js',
      '#   Cache-Control: max-age=31536000,',
      '#                  immutable',
      '# index.html',
      '#   Cache-Control: no-cache'
    ].join('\n'),
    html: svg(
      range(3).map(function (k) { return wire('cdn-wu' + k, 'M 150 ' + (EY[k] + 51) + ' L 184 ' + (EY[k] + 51)); }).join('') +
      range(3).map(function (k) {
        return wire('cdn-wo' + k, 'M 406 ' + EO[k][0] + ' C 476 ' + EO[k][0] + ', 476 ' + EO[k][1] + ', 544 ' + EO[k][1], { marker: 'none', cls: 'xcl-long' });
      }).join('')) +
      range(3).map(function (k) { return box('cdn-u' + k, 20, EY[k] + 21, 130, 60, 'user', POPS[k], 'gray hidden'); }).join('') +
      range(3).map(edge).join('') +
      I('cdn-o', 546, 56, '<div class="hd">オリジン · us-east</div>' + kv('cdn-o-o', 'object', 'app.js v1') +
        '<div class="xcl-eq">Cache-Control: max-age=' + TTL + '</div>', { w: 234, cls: 'card purple hidden' }) +
      I('cdn-lat', 546, 196, '<div class="hd">latency <small class="xcl-hs">illustrative</small></div>' +
        LAT.map(function (r, k) {
          return '<div class="xcl-lat hidden" id="cdn-l' + k + '"><i>' + r[0] + '</i><span class="xcl-track"><i class="' + r[2] + '" style="width:' +
            (r[1] / LMAX * 100).toFixed(1) + '%"></i></span><b>' + r[1] + ' ms</b></div>';
        }).join(''), { w: 234, cls: 'card gray hidden' }) +
      I('cdn-ver', 546, 196, '<div class="hd">ファイル種別ごとのキャッシュ</div>' +
        '<div class="xcl-vr green"><b>app.3f9a1c.js</b><small>max-age=31536000, immutable</small></div>' +
        '<div class="xcl-vr amber"><b>index.html</b><small>no-cache · 再検証</small></div>' +
        '<div class="xcl-note">新しいビルド → 新しい名前 → パージ不要</div>', { w: 234, cls: 'card green hidden' }) +
      moral(398, 'ユーザーに近いエッジから配信し、Cache-Control で鮮度を制御する'),
    steps: [
      { line: [0, 1, 2], say: 'オリジンは <code>app.js</code> を <code>Cache-Control: max-age=' + TTL + '</code> 付きで保存しています。キャッシュは 1 時間保持できます。', run: function (a) {
        a.show(ids('cdn-u', 3) + ' ' + ids('cdn-e', 3) + ' cdn-o'); a.draw(ids('cdn-wu', 3));
        a.add('cdn-o', 'glow');
      }, wait: 2500 },
      { line: [3, 4], say: '東京のユーザーは<b>最寄りのエッジ</b>にルーティングされます。キャッシュが空なので<b>ミス</b>です。', run: function (a) {
        a.rm('cdn-o', 'glow');
        a.send('cdn-u0', 'cdn-e0', 'GET app.js', 'xcl-pk');
        a.later(700, function () { st(a, 0, 'MISS', 'red'); a.add('cdn-e0', 'glow'); });
      }, wait: 2300 },
      { line: [5, 6], say: 'エッジは遠くのオリジンから取得し、<b>' + TTL + ' 秒</b>間コピーを保持して返します: 約' + LAT[0][1] + ' ms。', run: function (a) {
        a.rm('cdn-e0', 'glow'); a.draw('cdn-wo0');
        a.send('cdn-e0', 'cdn-o', 'GET', 'xcl-pk');
        a.later(800, function () {
          a.send('cdn-o', 'cdn-e0', 'app.js v1', 'ok');
          a.later(750, function () {
            cache(a, 0, 'app.js v1', TTL + ' s', 'green');
            a.send('cdn-e0', 'cdn-u0', 'app.js', 'ok');
            a.show('cdn-lat cdn-l0');
          });
        });
      }, wait: 3000 },
      { line: [7, 8, 9, 10], say: '次の東京からのリクエストは<b>ヒット</b>です。エッジから約' + LAT[1][1] + ' ms で配信され、オリジンへの往復はありません（<code>age: 42</code>）。', run: function (a) {
        a.send('cdn-u0', 'cdn-e0', 'GET app.js', 'xcl-pk');
        a.later(700, function () {
          st(a, 0, 'HIT', 'green'); a.add('cdn-e0', 'glow');
          a.send('cdn-e0', 'cdn-u0', 'app.js', 'ok');
          a.set('cdn-e0-t-v', (TTL - 42) + ' s');
          a.show('cdn-l1');
        });
      }, wait: 2800 },
      { line: [3, 4, 6], say: '各エッジは<b>独自の</b>キャッシュを持ちます。ロンドンとサンパウロもそれぞれ 1 回ミスし、その後はユーザーにローカルで配信します。', run: function (a) {
        a.rm('cdn-e0', 'glow'); a.draw('cdn-wo1 cdn-wo2');
        [1, 2].forEach(function (k) {
          a.send('cdn-u' + k, 'cdn-e' + k, 'GET', 'xcl-pk');
          a.later(700, function () {
            st(a, k, 'MISS', 'red');
            a.send('cdn-e' + k, 'cdn-o', 'GET', 'xcl-pk');
            a.later(800, function () { a.send('cdn-o', 'cdn-e' + k, 'v1', 'ok'); a.later(700, function () { cache(a, k, 'app.js v1', TTL + ' s', 'green'); }); });
          });
        });
        a.show('cdn-l2');
      }, wait: 3200 },
      { line: [11], say: 'オリジンに <b>v2</b> をデプロイしても、各エッジは TTL が切れるまで <b>v1</b> を配信し続けます。', run: function (a) {
        a.set('cdn-o-o-v', 'app.js v2'); a.add('cdn-o', 'glow');
        range(3).forEach(function (k) { st(a, k, 'STALE', 'amber'); tone(a, 'cdn-e' + k + '-c', 'amber'); });
        a.send('cdn-u2', 'cdn-e2', 'GET', 'xcl-pk');
        a.later(700, function () { a.send('cdn-e2', 'cdn-u2', 'v1（旧）', 'bad'); });
      }, wait: 2800 },
      { line: [12, 13, 14], say: '<b>無効化（invalidation）</b>により全エッジの <code>/app.js</code> がパージされます。次のリクエストはミスとなり、<b>v2</b> を取得します。', run: function (a) {
        a.rm('cdn-o', 'glow');
        range(3).forEach(function (k) {
          a.send('cdn-o', 'cdn-e' + k, 'purge', 'bad');
          a.later(750, function () { st(a, k, 'empty', 'gray'); cache(a, k, '—', '—', ''); });
        });
        a.later(1100, function () {
          a.send('cdn-u0', 'cdn-e0', 'GET', 'xcl-pk');
          a.later(700, function () {
            st(a, 0, 'MISS', 'red'); a.send('cdn-o', 'cdn-e0', 'app.js v2', 'ok');
            a.later(750, function () { cache(a, 0, 'app.js v2', TTL + ' s', 'green'); });
          });
        });
      }, wait: 3600 },
      { line: [15, 16, 17, 18, 19, 20], say: 'より良い方法: ファイル名にコンテンツハッシュを入れて 1 年間キャッシュします。再検証するのは <code>index.html</code> だけです。', run: function (a) {
        a.hide('cdn-lat'); a.show('cdn-ver'); a.add('cdn-ver', 'glow');
      }, wait: 3000 },
      { say: 'エッジはレイテンシとオリジンの負荷を減らします。<code>Cache-Control</code> と無効化がコピーの鮮度を決めます。', run: function (a) {
        a.rm('cdn-ver', 'glow'); a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= A2. IAM & Least Privilege ======================= */
  var GX = [248, 400, 552];                     /* evaluation gate x (w 132) */
  var GATES = [['1 · 明示的な Deny は？', '—'], ['2 · Allow はある？', '—'], ['3 · それ以外', 'implicit deny']];
  var evalIds = 'iam-req ' + ids('iam-g', 3) + ' iam-res';
  var gate = function (a, k, sub, t) { a.text('iam-g' + k + '-s', sub); tone(a, 'iam-g' + k, t); a.rm('iam-g' + k, 'glow dim'); };
  var request = function (a, act, res) {
    a.show(evalIds); a.draw(ids('iam-a', 3));
    a.set('iam-req-a', act); a.text('iam-req-r', res);
    range(3).forEach(function (k) { gate(a, k, GATES[k][1], 'gray'); });
    a.text('iam-res', '…'); tone(a, 'iam-res', 'gray');
    a.send('iam-req', 'iam-g0', act.replace('s3:', ''), 'xcl-pk');
  };
  var verdict = function (a, text, t) { a.set('iam-res', text); tone(a, 'iam-res', t); };
  var polRow = function (k, eff, act, res, cls) {
    return '<div class="xcl-pol ' + cls + '" id="iam-s' + k + '"><span id="iam-s' + k + '-e">' + eff + '</span><span id="iam-s' + k + '-a">' + act +
      '</span><span id="iam-s' + k + '-r">' + res + '</span></div>';
  };
  var scoped = function (a) {
    a.text('iam-pol-h', 'ポリシー: ReadReports'); tone(a, 'iam-pol', 'green');
    a.text('iam-s0-a', 's3:GetObject'); a.text('iam-s0-r', 'reports/*'); a.show('iam-s1');
    a.rm('iam-b1 iam-b2 iam-o0 iam-o1', 'xcl-risk');
  };

  S.push({
    id: 'iam-least-privilege', title: 'IAM と最小権限', pillar: 'セキュリティ', file: 'iam.sh', lang: 'shell',
    tag: '各 ID には必要なアクションとリソース<b>だけ</b>を付与します。マシンにはキーではなく<b>一時的な</b>認証情報を与えます。',
    code: [
      '# least privilege: read ONE bucket only',
      '$ cat > read.json <<\'EOF\'',
      '{',
      '  "Version": "2012-10-17",',
      '  "Statement": [{',
      '    "Effect": "Allow",',
      '    "Action": "s3:GetObject",',
      '    "Resource": "arn:aws:s3:::reports/*"',
      '  }, {',
      '    "Effect": "Deny",',
      '    "Action": "s3:GetObject",',
      '    "Resource":',
      '      "arn:aws:s3:::reports/hr/*"',
      '  }]',
      '}',
      'EOF',
      '# never: "Action": "*", "Resource": "*"',
      '$ aws iam create-policy \\',
      '    --policy-name ReadReports \\',
      '    --policy-document file://read.json',
      '# a role for the VM, not access keys',
      '$ aws iam create-role --role-name app \\',
      '    --assume-role-policy-document \\',
      '    file://trust-ec2.json',
      '$ aws iam attach-role-policy \\',
      '    --role-name app \\',
      '    --policy-arn "$READ_REPORTS_ARN"',
      '# VM gets it via an instance profile',
      '$ aws sts get-caller-identity',
      '# → assumed-role/app/i-0abc (temporary)',
      '$ aws s3 cp s3://reports/q3.csv .  # ok',
      '$ aws s3 rm s3://reports/q3.csv  # denied',
      '$ aws s3 cp s3://reports/hr/pay.csv .'
    ].join('\n'),
    html: svg(
      wire('iam-w0', 'M 200 104 L 220 104', { marker: 'none' }) +
      wire('iam-w1', 'M 552 104 L 574 104') +
      wire('iam-a0', 'M 224 290 L 246 290') +
      wire('iam-a1', 'M 380 290 L 398 290') +
      wire('iam-a2', 'M 532 290 L 550 290')) +
      I('iam-vm', 20, 56, '<div class="hd">VM · i-0abc</div>' + kv('iam-vm-r', 'role', 'app') + kv('iam-vm-c', 'creds', '—'), { w: 180, cls: 'card gray hidden' }) +
      I('iam-pol', 222, 56, '<div class="hd" id="iam-pol-h">ポリシー: ReadReports</div>' +
        '<div class="xcl-pol xcl-th"><span>Effect</span><span>Action</span><span>Resource</span></div>' +
        polRow(0, 'Allow', 's3:GetObject', 'reports/*', 'green hidden') +
        polRow(1, 'Deny', 's3:GetObject', 'reports/hr/*', 'red hidden'), { w: 330, cls: 'card green hidden' }) +
      I('iam-bk', 576, 56, '<div class="hd">バケット: reports</div>' +
        '<div class="xcl-obj" id="iam-o0">q3.csv</div><div class="xcl-obj" id="iam-o1">hr/pay.csv</div>' +
        '<div class="xcl-other"><i>other buckets</i><span class="xcl-tag" id="iam-b1">billing</span><span class="xcl-tag" id="iam-b2">backups</span></div>',
        { w: 204, cls: 'card blue hidden' }) +
      I('iam-ev', 20, 216, '', { w: 760, h: 164, cls: 'xcl-panel hidden' }) +
      I('iam-evt', 36, 224, 'リクエストの評価 · 明示的な Deny › Allow › 暗黙的な拒否', { cls: 'label hidden' }) +
      I('iam-req', 36, 258, '<small>リクエスト</small><b id="iam-req-a">s3:GetObject</b><span id="iam-req-r">reports/q3.csv</span>', { w: 186, h: 64, cls: 'xcl-req hidden' }) +
      range(3).map(function (k) { return box('iam-g' + k, GX[k], 258, 132, 64, GATES[k][0], GATES[k][1], 'gray hidden'); }).join('') +
      I('iam-res', 36, 336, '…', { w: 648, cls: 'xcl-res gray hidden' }) +
      I('iam-key', 36, 248, '<div class="hd">long-lived access key</div>' + kv('iam-key-i', 'id', 'AKIA…7EXAMPLE') + kv('iam-key-x', 'expires', 'never') +
        '<div class="xcl-note">コード、CI ログ、ノート PC から漏えい</div>', { w: 340, cls: 'card red hidden' }) +
      I('iam-sts', 412, 248, '<div class="hd">ロールの認証情報（STS）</div>' + kv('iam-sts-i', 'id', 'ASIA… 一時的') + kv('iam-sts-x', 'expires', '数時間で失効 · ローテーション') +
        '<div class="xcl-note">コードにもディスクにも何も保存しない</div>', { w: 352, cls: 'card green hidden' }) +
      moral(398, '最小権限: 正確なアクション、正確なリソース、一時的な認証情報'),
    steps: [
      { line: [0, 1, 2, 3, 4, 5, 6, 7], say: 'ポリシーは 1 つのバケットに対して 1 つのアクションだけを付与します: <code>reports/*</code> に対する <code>s3:GetObject</code>。', run: function (a) {
        a.show('iam-vm iam-pol iam-bk iam-s0'); a.draw('iam-w0 iam-w1'); a.add('iam-s0', 'glow');
      }, wait: 2600 },
      { line: [8, 9, 10, 11, 12, 17, 18, 19], say: '2 つ目のステートメントは、そのバケット内の <code>hr/</code> フォルダーを明示的に<b>拒否</b>します。', run: function (a) {
        a.rm('iam-s0', 'glow'); a.show('iam-s1'); a.add('iam-s1', 'glow');
      }, wait: 2400 },
      { line: [30], say: '<code>GetObject q3.csv</code>: 一致する Deny はなく、Allow が一致します → <b>許可</b>。', run: function (a) {
        a.rm('iam-s1', 'glow'); a.show('iam-ev iam-evt');
        request(a, 's3:GetObject', 'reports/q3.csv');
        a.later(500, function () { gate(a, 0, '一致なし', 'gray'); });
        a.later(900, function () { gate(a, 1, 'Allow が一致', 'green'); a.add('iam-g1', 'glow'); a.add('iam-s0', 'glow'); });
        a.later(1300, function () { a.add('iam-g2', 'dim'); verdict(a, 'ALLOW · ステートメント 1 が許可', 'green'); a.add('iam-o0', 'xcl-ok'); });
      }, wait: 3000 },
      { line: [31], say: '<code>DeleteObject</code>: 許可するものがないため、デフォルトの<b>暗黙的な拒否</b>になります。', run: function (a) {
        a.rm('iam-s0', 'glow'); a.rm('iam-o0', 'xcl-ok');
        request(a, 's3:DeleteObject', 'reports/q3.csv');
        a.later(500, function () { gate(a, 0, '一致なし', 'gray'); });
        a.later(900, function () { gate(a, 1, '一致なし', 'gray'); });
        a.later(1300, function () { gate(a, 2, 'implicit deny', 'red'); a.add('iam-g2', 'glow'); verdict(a, 'DENY · 暗黙的: 許可するものがない', 'red'); });
      }, wait: 3000 },
      { line: [32, 9, 10, 11, 12], say: '<code>GetObject hr/pay.csv</code> は Allow <b>と</b> Deny の両方に一致します。<b>明示的な拒否が常に優先</b>されます。', run: function (a) {
        request(a, 's3:GetObject', 'reports/hr/pay.csv');
        a.later(500, function () { gate(a, 0, 'Deny が一致', 'red'); a.add('iam-g0', 'glow'); a.add('iam-s1', 'glow'); });
        a.later(900, function () { gate(a, 1, 'Allow は上書き', 'amber'); a.add('iam-g1 iam-g2', 'dim'); });
        a.later(1300, function () { verdict(a, 'DENY · 明示的な Deny はどの Allow よりも優先', 'red'); a.add('iam-o1', 'xcl-no'); });
      }, wait: 3200 },
      { line: [16], say: '<code>"Resource": "*"</code> に対する <code>"Action": "*"</code> のポリシーは「とりあえず動きます」が、漏えいした認証情報で<b>すべて</b>を削除できてしまいます。', run: function (a) {
        a.rm('iam-s1', 'glow'); a.rm('iam-o1', 'xcl-no');
        a.text('iam-pol-h', 'ポリシー: AdminLike'); tone(a, 'iam-pol', 'red');
        a.text('iam-s0-a', '*'); a.text('iam-s0-r', '*'); a.hide('iam-s1');
        request(a, 's3:DeleteObject', 'backups/db.dump');
        a.later(500, function () { gate(a, 0, '一致なし', 'gray'); });
        a.later(900, function () { gate(a, 1, 'Allow * が一致', 'red'); a.add('iam-g1', 'glow'); a.add('iam-g2', 'dim'); });
        a.later(1300, function () { verdict(a, 'ALLOW · 影響範囲 = すべてのバケット、すべてのアクション', 'red'); a.add('iam-b1 iam-b2 iam-o0 iam-o1', 'xcl-risk'); });
      }, wait: 3200 },
      { line: [20], say: '長期間有効な<b>アクセスキー</b>は失効しません。コードやログで一度漏えいすると、誰かが取り消すまで使えてしまいます。', run: function (a) {
        scoped(a);
        a.hide(evalIds); a.rm(ids('iam-a', 3), 'drawn');
        a.text('iam-evt', 'VM の認証情報');
        a.show('iam-key'); a.add('iam-key', 'glow'); a.set('iam-vm-c-v', 'AKIA… キー');
        tone(a, 'iam-vm-c', 'red');
      }, wait: 2800 },
      { line: [21, 22, 23, 24, 25, 26, 27, 28, 29], say: '代わりに VM は<b>ロールを引き受け</b>、自動的にローテーションされる一時的な認証情報を受け取ります。', run: function (a) {
        a.rm('iam-key', 'glow'); a.add('iam-key', 'xcl-bad');
        a.show('iam-sts');
        a.send('iam-vm', 'iam-sts', 'AssumeRole', 'xcl-pk');
        a.later(800, function () {
          a.send('iam-sts', 'iam-vm', 'temp creds', 'ok');
          a.later(700, function () { a.set('iam-vm-c-v', '一時的 · 数時間'); tone(a, 'iam-vm-c', 'green'); a.add('iam-sts', 'glow'); });
        });
      }, wait: 3000 },
      { say: '<b>何もない</b>状態（暗黙的な拒否）から始め、必要なものだけを許可し、短期間有効な認証情報はロールに発行させます。', run: function (a) {
        a.rm('iam-sts', 'glow'); a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= A3. Disaster Recovery ======================= */
  var bx = function (h) { return Math.round(80 + h * 110); };   /* hour offset from 10:00 → x */
  var clock = function (h) { var m = Math.round(h * 60); return (10 + Math.floor(m / 60)) + ':' + String(m % 60).padStart(2, '0'); };
  var BK = [0, 2], OUT = 3.5, BACK = 5.5;          /* backups 10:00 + 12:00, outage 13:30, recovered 15:30 */
  var RPO_H = OUT - BK[BK.length - 1], RTO_H = BACK - OUT;   /* 1.5 h, 2 h */
  var AY = 180;                                     /* timeline axis y */
  var STRAT = [
    ['バックアップと復元', 'backups only', 'hours', '数時間以上', 18, '$'],
    ['パイロットライト', 'データはコピー、サーバーは停止', 'minutes', '数十分', 40, '$$'],
    ['ウォームスタンバイ', 'small full copy running', 'seconds', 'minutes', 66, '$$$'],
    ['アクティブ/アクティブ', 'full copy serving', '≈ 0', '≈ 0', 100, '$$$$']
  ];
  var LAG = '≈ 5 s';                                /* async replication lag (illustrative) */
  var tlIds = 'dr-tl dr-tlt ' + ids('dr-t', 7) + ' ' + ids('dr-bp', BK.length) + ' ' + ids('dr-bl', BK.length) +
    ' dr-xp dr-xl dr-rp dr-rl dr-rpo dr-rpon dr-rto dr-rton';
  var tlSvg = 'dr-ax dr-g0 dr-g1 dr-g2';

  S.push({
    id: 'disaster-recovery', title: '災害対策（DR）', pillar: 'レジリエンス', file: 'failover.tf', lang: 'hcl',
    tag: '失ってもよいデータ量（<b>RPO</b>）と時間（<b>RTO</b>）を決め、それを満たすスタンバイに費用をかけます。',
    code: [
      '# RPO: max data loss   (time since copy)',
      '# RTO: max downtime    (time to recover)',
      '# cheapest/slowest → priciest/fastest:',
      '# backup & restore · pilot light ·',
      '# warm standby · multi-site active-active',
      '# here: warm standby in west + DNS',
      'locals {',
      '  hc_id = aws_route53_health_check.hc.id',
      '}',
      'resource "aws_route53_health_check" "hc" {',
      '  fqdn              = "east.example.com"',
      '  type              = "HTTPS"',
      '  resource_path     = "/health"',
      '  request_interval  = 30',
      '  failure_threshold = 3',
      '}',
      'resource "aws_route53_record" "primary" {',
      '  zone_id         = var.zone_id',
      '  name            = "app.example.com"',
      '  type            = "CNAME"',
      '  ttl             = 60',
      '  records         = ["east.example.com"]',
      '  set_identifier  = "east"',
      '  health_check_id = local.hc_id',
      '  failover_routing_policy {',
      '    type = "PRIMARY"',
      '  }',
      '}',
      'resource "aws_route53_record" "standby" {',
      '  zone_id        = var.zone_id',
      '  name           = "app.example.com"',
      '  type           = "CNAME"',
      '  ttl            = 60',
      '  records        = ["west.example.com"]',
      '  set_identifier = "west"',
      '  failover_routing_policy {',
      '    type = "SECONDARY"',
      '  }',
      '}',
      '# DB: async replica in west (RPO ≈ lag)',
      '# failover: promote it, scale west up'
    ].join('\n'),
    html: svg(
      path('dr-ax', 'M 60 ' + AY + ' L 760 ' + AY, 'xcl-axis xcl-off') +
      path('dr-g0', 'M ' + bx(BK[1]) + ' ' + (AY + 6) + ' L ' + bx(BK[1]) + ' 256', 'xcl-guide xcl-off') +
      path('dr-g1', 'M ' + bx(OUT) + ' ' + (AY + 6) + ' L ' + bx(OUT) + ' 304', 'xcl-guide xcl-off') +
      path('dr-g2', 'M ' + bx(BACK) + ' ' + (AY + 6) + ' L ' + bx(BACK) + ' 304', 'xcl-guide xcl-off') +
      path('dr-rep', 'M 670 148 L 670 254', 'xcl-flow xcl-off') +
      wire('dr-wu', 'M 140 202 L 162 202') +
      wire('dr-we', 'M 332 186 C 352 186, 352 116, 374 116') +
      wire('dr-ww', 'M 332 222 C 352 222, 352 286, 374 286')) +
      /* --- timeline --- */
      I('dr-tl', 20, 56, '', { w: 760, h: 270, cls: 'xcl-panel hidden' }) +
      I('dr-tlt', 36, 66, 'リージョン障害 1 回分のタイムライン', { cls: 'label hidden' }) +
      range(7).map(function (h) { return I('dr-t' + h, bx(h) - 24, AY + 10, clock(h), { w: 48, cls: 'xcl-tick hidden' }); }).join('') +
      BK.map(function (h, k) {
        return I('dr-bp' + k, bx(h) - 7, AY - 7, '', { w: 14, h: 14, cls: 'xcl-pt blue hidden' }) +
          I('dr-bl' + k, bx(h) - 40, AY - 40, 'backup', { w: 80, cls: 'xcl-val blue hidden' });
      }).join('') +
      I('dr-xp', bx(OUT) - 7, AY - 7, '', { w: 14, h: 14, cls: 'xcl-pt red hidden' }) +
      I('dr-xl', bx(OUT) - 45, AY - 40, 'outage', { w: 90, cls: 'xcl-val red hidden' }) +
      I('dr-rp', bx(BACK) - 7, AY - 7, '', { w: 14, h: 14, cls: 'xcl-pt green hidden' }) +
      I('dr-rl', bx(BACK) - 50, AY - 40, 'serving again', { w: 100, cls: 'xcl-val green hidden' }) +
      I('dr-rpo', bx(BK[1]), 236, 'RPO = ' + RPO_H + ' h', { w: bx(OUT) - bx(BK[1]), h: 34, cls: 'xcl-band red hidden' }) +
      I('dr-rpon', 36, 244, '最後のバックアップ以降の書き込みは失われる', { w: bx(BK[1]) - 48, cls: 'xcl-bn hidden' }) +
      I('dr-rto', bx(OUT), 284, 'RTO = ' + RTO_H + ' h', { w: bx(BACK) - bx(OUT), h: 34, cls: 'xcl-band amber hidden' }) +
      I('dr-rton', 36, 292, 'users get errors until recovery', { w: bx(OUT) - 48, cls: 'xcl-bn hidden' }) +
      /* --- strategies --- */
      I('dr-tbl', 20, 56, '<div class="hd">DR 戦略 <small class="xcl-hs">一般的な目標値</small></div>' +
        '<div class="xcl-tr xcl-th"><span>戦略</span><span>DR リージョンで稼働</span><span>RPO</span><span>RTO</span><span>コスト</span></div>' +
        STRAT.map(function (r, k) {
          return '<div class="xcl-tr hidden" id="dr-r' + k + '"><span><b>' + r[0] + '</b></span><span>' + r[1] + '</span><span>' + r[2] + '</span><span>' + r[3] +
            '</span><span class="xcl-cost"><span class="xcl-track"><i class="amber" style="width:' + r[4] + '%"></i></span><b>' + r[5] + '</b></span></div>';
        }).join('') +
        '<div class="xcl-note hidden" id="dr-tf">DR リージョンで多く稼働させる → コストは上がり、RPO と RTO は小さくなる</div>',
        { w: 760, cls: 'card gray hidden' }) +
      /* --- architecture --- */
      box('dr-u', 20, 170, 120, 64, 'users', 'app.example.com', 'gray hidden') +
      I('dr-dns', 164, 146, '<div class="hd">DNS フェイルオーバー</div>' + kv('dr-dns-a', 'answer', 'east') + kv('dr-dns-t', 'TTL', '60 s'), { w: 168, cls: 'card blue hidden' }) +
      I('dr-hc', 164, 270, '<div class="hd">health check</div>' + kv('dr-hc-p', 'GET /health', '30 s') + kv('dr-hc-f', 'fails', '0 / 3'), { w: 168, cls: 'card gray hidden' }) +
      I('dr-res', 20, 262, '<div class="hd">result</div>' + kv('dr-res-p', 'RPO', LAG) + kv('dr-res-t', 'RTO', 'minutes'), { w: 128, cls: 'card green hidden' }) +
      I('dr-east', 356, 52, '<span class="region-l">east リージョン · プライマリ</span>', { w: 424, h: 158, cls: 'region xcl-reg hidden' }) +
      I('dr-west', 356, 222, '<span class="region-l">west リージョン · ウォームスタンバイ</span>', { w: 424, h: 158, cls: 'region xcl-reg hidden' }) +
      box('dr-ea', 376, 86, 180, 60, 'アプリ · 4 VM', 'serving', 'green hidden') +
      box('dr-ed', 580, 86, 180, 60, 'DB プライマリ', '読み取り + 書き込み', 'blue hidden') +
      box('dr-wa', 376, 256, 180, 60, 'アプリ · 1 VM', 'scaled down', 'gray hidden') +
      box('dr-wd', 580, 256, 180, 60, 'DB レプリカ', '読み取り専用 · 遅延 ' + LAG.replace('≈ ', ''), 'purple hidden') +
      I('dr-es', 376, 162, 'トラフィックの 100% を処理中', { cls: 'label hidden' }) +
      I('dr-ws', 376, 332, '待機 · トラフィックの 0%', { cls: 'label hidden' }) +
      moral(398, 'まず RPO と RTO を決め、それを満たす最も安い戦略に費用をかける'),
    steps: [
      { line: [0], say: '<b>RPO</b>: 失ってもよいデータ量。最後の正常なコピー以降の書き込みで、ここでは ' + clock(BK[1]) + ' → ' + clock(OUT) + ' = <b>' + RPO_H + ' h</b>.', run: function (a) {
        a.show('dr-tl dr-tlt ' + ids('dr-t', 7) + ' ' + ids('dr-bp', BK.length) + ' ' + ids('dr-bl', BK.length) + ' dr-xp dr-xl');
        a.rm('dr-ax', 'xcl-off');
        a.later(700, function () { a.rm('dr-g0 dr-g1', 'xcl-off'); a.show('dr-rpo dr-rpon'); a.flash('dr-xp', 'shake'); });
      }, wait: 3000 },
      { line: [1], say: '<b>RTO</b>: 停止していてもよい時間。障害発生 ' + clock(OUT) + '、サービス再開 ' + clock(BACK) + ' = <b>' + RTO_H + ' h</b>.', run: function (a) {
        a.show('dr-rp dr-rl'); a.rm('dr-g2', 'xcl-off');
        a.later(400, function () { a.show('dr-rto dr-rton'); });
      }, wait: 2900 },
      { line: [2, 3, 4], say: '4 つの戦略は費用と復旧のトレードオフです。DR リージョンで既に稼働しているものが多いほど、RPO と RTO は小さくなります。', run: function (a) {
        a.hide(tlIds); a.add(tlSvg, 'xcl-off');
        a.show('dr-tbl');
        STRAT.forEach(function (r, k) { a.later(250 + k * 350, function () { a.show('dr-r' + k); }); });
        a.later(1700, function () { a.show('dr-tf'); });
      }, wait: 3400 },
      { line: [5], say: '<b>ウォームスタンバイ</b>: 縮小したコピーを別のリージョンで稼働させ、データを継続的にレプリケートします。', run: function (a) {
        a.add('dr-r2', 'xcl-pick');
      }, wait: 2400 },
      { line: [5, 16, 21, 28, 39], say: '通常時: DNS は <b>east</b> を返し、データベースは数秒遅れで west へ<b>非同期</b>にレプリケートされます。', run: function (a) {
        a.hide('dr-tbl');
        a.show('dr-u dr-dns dr-hc dr-east dr-west dr-ea dr-ed dr-wa dr-wd dr-es dr-ws');
        a.draw('dr-wu dr-we'); a.rm('dr-rep', 'xcl-off');
        a.send('dr-u', 'dr-dns', 'アプリは？', 'xcl-pk');
        a.later(700, function () { a.send('dr-dns', 'dr-ea', 'east', 'ok'); });
      }, wait: 3000 },
      { line: [9, 10, 11, 12, 13, 14, 15], say: 'east リージョンで障害が発生し、ヘルスチェックの <code>/health</code> プローブが 30 秒間隔で <b>3 回</b>失敗します。', run: function (a) {
        a.add('dr-east', 'xcl-down'); a.flash('dr-east', 'shake');
        tone(a, 'dr-ea dr-ed', 'red'); a.text('dr-ea-s', 'unreachable'); a.text('dr-ed-s', 'unreachable');
        a.text('dr-es', 'region outage'); a.add('dr-rep', 'xcl-off');
        tone(a, 'dr-hc', 'amber');
        range(3).forEach(function (k) {
          a.later(300 + k * 550, function () {
            a.send('dr-hc', 'dr-ea', 'GET', 'bad');
            a.set('dr-hc-f-v', (k + 1) + ' / 3');
          });
        });
        a.later(300 + 3 * 550, function () { tone(a, 'dr-hc', 'red'); tone(a, 'dr-hc-f', 'red'); });
      }, wait: 3200 },
      { line: [22, 23, 24, 25, 34, 35, 36], say: 'DNS は異常な PRIMARY を返すのをやめ、SECONDARY の <b>west</b> を返します。クライアントは 60 秒の TTL 内に切り替わります。', run: function (a) {
        a.add('dr-we', 'xcl-dead'); a.draw('dr-ww'); a.add('dr-ww', 'xcl-hot');
        a.set('dr-dns-a-v', 'west'); tone(a, 'dr-dns-a', 'green'); a.add('dr-dns', 'glow');
        a.send('dr-u', 'dr-dns', 'アプリは？', 'xcl-pk');
        a.later(700, function () { a.send('dr-dns', 'dr-wa', 'west', 'ok'); });
      }, wait: 3000 },
      { line: [39, 40], say: 'レプリカを昇格させ、west をスケールアップします: RPO ≈ レプリケーション遅延（数秒）、RTO ≈ 数分。', run: function (a) {
        a.rm('dr-dns', 'glow');
        a.text('dr-wd-b', 'DB プライマリ'); a.text('dr-wd-s', '昇格済み · 書き込み'); tone(a, 'dr-wd', 'green');
        a.text('dr-wa-b', 'アプリ · 4 VM'); a.text('dr-wa-s', 'serving'); tone(a, 'dr-wa', 'green');
        a.flash('dr-wa dr-wd', 'pulse');
        a.text('dr-ws', 'トラフィックの 100% を処理中'); a.add('dr-west', 'xcl-up');
        a.later(600, function () { a.show('dr-res'); a.add('dr-res', 'glow'); });
      }, wait: 3200 },
      { say: 'スタンバイは定期的に<b>フェイルオーバーをテスト</b>してこそ意味があります。目標が戦略を決めるのであり、その逆ではありません。', run: function (a) {
        a.rm('dr-res', 'glow'); a.show('moral');
      }, wait: 3400 }
    ]
  });

  window.LL_ADVANCED = S;
})();
