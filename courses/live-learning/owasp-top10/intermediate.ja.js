/* OWASP Top 10 Hands-on track: Intermediate lessons (level 'mid').
 * Password storage (A02) · login attacks (A07) · security misconfiguration (A05) · outdated components (A06).
 * Uses the helpers in core.js (window.OWT). Every class and id starts with owt- (CSS: core.css, intermediate.css).
 * People, companies, packages, advisories and figures are fictional examples; speeds are example figures. */
(function () {
  'use strict';
  var I = LL.item, OWT = window.OWT;
  var tone = OWT.tone, box = OWT.box, note = OWT.note, row = OWT.row, moral = OWT.moral;
  var S = [];

  /* ======================= 5. Password storage ======================= */
  var PW_U = ['mika', 'ren', 'aiko'];
  var PW_PLAIN = ['sakura2024', 'sakura2024', 'K9#vtQ2!pm'];
  /* md5 hex digests of the passwords above (checked with Python hashlib) */
  var PW_MD5 = ['7f8d7452…3efe', '7f8d7452…3efe', 'f330bff3…c786'];
  var PW_SALT = ['ソルト 3a91… · ハッシュ e04b…', 'ソルト c7d2… · ハッシュ 51fa…', 'ソルト 08be… · ハッシュ 9c3d…'];
  var PW_LIST = 1e9, PW_FAST = 1e10, PW_SLOW = 1e4;            /* example word list and guesses per second */
  var PW_TF = PW_LIST / PW_FAST, PW_TS = PW_LIST / PW_SLOW / 3600;
  if (PW_TF !== 0.1 || PW_TS.toFixed(1) !== '27.8' || PW_MD5[0] !== PW_MD5[1] || PW_PLAIN[0] !== PW_PLAIN[1]) throw new Error('password-storage: data');
  var pwRows = PW_U.map(function (u, i) { return 'owt-pw-r' + i; });

  var pw = {
    level: 'mid', id: 'password-storage', title: 'パスワードを安全に保存する', pillar: 'A02 暗号', file: 'passwords.py',
    tag: 'ユーザーのテーブルはいつか漏れると考えましょう。<b>ソルト付きの低速な</b>パスワードハッシュなら、その漏えいを「すぐ読める」から「非常に高くつく」に変えられます。',
    code: [
      'import hashlib, hmac, os',
      'pw = b"sakura2024"',
      'print(hashlib.md5(pw).hexdigest())   # 7f8d7452...: same for everyone',
      '# fast hashes: an attacker tries billions per second',
      '',
      'salt = os.urandom(16)                 # new random salt per user',
      'def slow_hash(pw, salt):',
      '    return hashlib.scrypt(pw, salt=salt, n=2**14, r=8, p=1)',
      'stored = (salt, slow_hash(pw, salt))  # keep salt + hash',
      '',
      'def verify(pw, stored):',
      '    salt, h = stored',
      '    return hmac.compare_digest(slow_hash(pw, salt), h)',
      'print(verify(b"sakura2024", stored))  # True',
      '',
      'GUESSES = 10**9                       # example word list',
      'print(GUESSES / 10**10, "s fast")     # 0.1 s',
      'print(GUESSES / 10**4 / 3600, "h slow")  # 27.8 h'
    ].join('\n'),
    html:
      I('owt-pw-tl', 20, 4, 'テーブル <b>users</b> · データベースに保存される内容', { cls: 'label hidden' }) +
      PW_U.map(function (u, i) {
        return row('owt-pw-r' + i, 20, 26 + i * 38, 460, '<span class="owt-tag">' + u + '</span><span class="owt-l owt-mono" id="owt-pw-s' + i + '">–</span>', 'gray', 32);
      }).join('') +
      box('owt-pw-atk', 500, 26, 280, 'テーブルのコピーを持つ攻撃者', '<span class="owt-q" id="owt-pw-at">–</span>', 'red') +
      note('owt-pw-same', 20, 150, 460, '<b>mika</b> と <b>ren</b> のハッシュは同じなので、パスワードも同じです。1 つ解ければ両方手に入ります。', 'amber') +
      note('owt-pw-salt', 20, 150, 460, '<b>ソルト</b>はハッシュの隣に保存するランダムなバイト列です。同じパスワードでもユーザーごとに違うハッシュになるので、事前計算した表は役に立ちません。', 'green') +
      I('owt-pw-bars', 20, 210, '<span class="owt-k">10 億回の推測にかかる時間 · 例の速度</span>' +
        '<div class="owt-hb red"><span>高速ハッシュ</span><span class="owt-hbt"><i id="owt-pw-b0"></i></span><b>0.1 秒</b></div>' +
        '<div class="owt-hb green" style="margin-top:8px"><span>低速ハッシュ</span><span class="owt-hbt"><i id="owt-pw-b1"></i></span><b>27.8 時間</b></div>', { w: 460, cls: 'owt-box gray hidden' }) +
      box('owt-pw-ver', 500, 150, 280, 'ログインの確認',
        '<span class="owt-line">入力されたパスワード + 保存したソルト</span><span class="owt-line">→ もう一度 scrypt</span><span class="owt-line">→ 保存したハッシュと <b>compare_digest</b></span>', 'blue') +
      I('owt-pw-alg', 500, 270, '<span class="owt-k">ライブラリを使い、どれかを選ぶ</span><div class="owt-chips"><span class="chip green">Argon2id</span><span class="chip green">scrypt</span><span class="chip green">bcrypt</span><span class="chip green">PBKDF2</span></div>', { w: 280, cls: 'owt-box green hidden' }) +
      I('owt-pw-a02', 20, 300, '<span class="owt-k">A02 はパスワードより広い</span><div class="owt-chips"><span class="chip blue">すべて HTTPS + HSTS</span><span class="chip blue">機密データは保存時も暗号化</span><span class="chip blue">鍵はシークレットストアに</span><span class="chip blue">自作の暗号は使わない</span></div>', { w: 460, cls: 'owt-box blue hidden' }) +
      moral('owt-pw-moral', 'パスワード自体ではなく、ライブラリによるソルト付き低速ハッシュを保存する'),
    steps: []
  };
  pw.steps = OWT.steps(pw, {
    spec: [[0, 9, ['owt-pw-tl'].concat(pwRows)], [0, 4, 'owt-pw-atk'], [1, 3, 'owt-pw-same'], [3, 9, 'owt-pw-salt'], [4, 9, 'owt-pw-bars'],
      [5, 9, 'owt-pw-ver'], [6, 9, 'owt-pw-alg'], [7, 9, 'owt-pw-a02'], [8, 9, 'owt-pw-moral']],
    lines: function (match) {
      return [match('pw = b"sakura2024"'), match('hashlib.md5'), match('fast hashes'), match('salt = os.urandom', 'stored = (salt'),
        match('def slow_hash', 'hashlib.scrypt', 'GUESSES = ', 's fast', 'h slow'), match('def verify', 'compare_digest', 'print(verify'),
        match('hashlib.scrypt'), match('import hashlib'), match('stored = (salt')];
    },
    says: [
      'Sakura Ticket はかつてパスワードを<b>入力どおり</b>に保存していました。テーブルが漏れればすべて一度に読め、人々は同じパスワードを他のサイトでも使っています。',
      '次の試み：<b>MD5 ハッシュ</b>を保存。しかし mika と ren はどちらも sakura2024 を選んだので、ハッシュが<b>まったく同じ</b>です。',
      '攻撃者は、よくあるパスワードとそのハッシュの巨大な一覧を持っています。sakura2024 は単純な<b>照合</b>で見つかり、解読すら要りません。',
      '対策 1：ユーザーごとにランダムな<b>ソルト</b>を付け、ハッシュと一緒に保存。同じパスワードでもハッシュが違うので、事前計算の一覧が使えなくなります。',
      '対策 2：<b>低速な</b>ハッシュ。高速ハッシュなら GPU マシンで 10 億回の推測が 0.1 秒（例の速度）。調整した低速ハッシュなら約 <b>27.8 時間</b>かかります。',
      'ログイン時は、入力されたパスワードを<b>保存したソルト</b>で再びハッシュし、hmac.compare_digest で比べます。どこで一致・不一致になっても同じ時間がかかる比較です。',
      '自分で発明しないこと。定評あるライブラリのパスワードハッシュアルゴリズムを、現在推奨のコスト設定で使います：<b>Argon2id</b>、scrypt、bcrypt、PBKDF2。',
      'A02 暗号化の失敗はもっと広い範囲です：データは <b>HTTPS</b> だけで送り、機密データは保存時も暗号化し、鍵はコードの外に置きます。',
      '漏えいを前提に計画しましょう。ソルト付きの低速ハッシュなら、盗まれたテーブルも数秒ではなく何か月もの作業を攻撃者に強います。'
    ],
    state: function (a, k) {
      PW_U.forEach(function (u, i) {
        a.text('owt-pw-s' + i, k === 0 ? PW_PLAIN[i] : k < 3 ? 'md5 ' + PW_MD5[i] : PW_SALT[i]);
        tone(a, 'owt-pw-r' + i, k === 0 ? 'red' : k < 3 ? (i < 2 && k >= 1 ? 'amber' : 'gray') : 'green');
      });
      a.text('owt-pw-at', k === 0 ? '3 件のパスワードをそのまま読める' : k === 1 ? '同じハッシュが 2 つ：<br>パスワード 1 つでアカウント 2 つ' :
        '7f8d7452…3efe<br>→ <b>sakura2024</b>（一覧で照合）');
      a.css('owt-pw-b0', 'width', k >= 4 ? '2%' : '0');
      a.css('owt-pw-b1', 'width', k >= 4 ? '100%' : '0');
      if (k === 2) a.flash('owt-pw-at');
      if (k === 5) a.flash('owt-pw-ver');
    }
  });
  S.push(pw);

  /* ======================= 6. Login attacks ======================= */
  var AU_LEAK = 1000, AU_HITS = 7, AU_MAX = 5;
  var AU_RATE = AU_HITS / AU_LEAK;
  /* one account brute-forced: attempt k fails; the 6th is refused by the lockout */
  var AU_BRUTE = ['fail', 'fail', 'fail', 'fail', 'fail', 'locked'];
  if ((AU_RATE * 100).toFixed(1) !== '0.7' || AU_BRUTE.filter(function (x) { return x === 'fail'; }).length !== AU_MAX) throw new Error('auth-failures: data');

  var au = {
    level: 'mid', id: 'auth-failures', title: 'ログイン攻撃と防御', pillar: 'A07 認証', file: 'login.py',
    tag: '他のサイトから漏れたパスワードが、あなたのサイトで試されます。ロックアウトは 1 アカウントへの推測を止め、<b>MFA</b>、レート制限、漏えいパスワードの確認が残りを止めます。',
    code: [
      'MAX_FAILS, WINDOW = 5, 15 * 60          # 5 fails per 15 min',
      'fails = {}                               # user -> [times]',
      '',
      'def login(user, pw, now):',
      '    recent = [t for t in fails.get(user, []) if now - t < WINDOW]',
      '    if len(recent) >= MAX_FAILS:',
      '        return "locked, try later"',
      '    if not check_password(user, pw):',
      '        fails[user] = recent + [now]',
      '        return "wrong ID or password"     # same text either way',
      '    if not check_second_factor(user):',
      '        return "MFA required"',
      '    fails[user] = []',
      '    return new_session(user)             # fresh session id',
      '',
      '# stuffing: 1,000 leaked pairs, 1 try each -> 7 hits, 0 locks',
      '# brute force: 5 fails on one account -> locked'
    ].join('\n'),
    html:
      box('owt-au-leak', 20, 20, 220, '他のサイトから漏えい', '<span class="owt-big">1,000</span><span class="owt-small"> 組のメールとパスワード</span>', 'purple') +
      box('owt-au-api', 280, 20, 220, 'Sakura Ticket · ログイン', '<span class="owt-q" id="owt-au-rule">パスワードのみ</span>', 'gray') +
      box('owt-au-out', 540, 20, 240, '結果',
        '<div class="field"><i>試行</i><b id="owt-au-n0">–</b></div><div class="field"><i>ログイン成功</i><b id="owt-au-n1">–</b></div><div class="field"><i>ロック</i><b id="owt-au-n2">–</b></div>', 'gray') +
      note('owt-au-n-st', 20, 180, 480, '<b>クレデンシャルスタッフィング</b>：ここでは約 0.7% の人が同じパスワードを使い回していました。各アカウントは<b>1 回</b>しか試されないので、5 回失敗のロックアウトは発動しません。', 'red') +
      I('owt-au-bf', 20, 180, '<span class="owt-k">1 アカウントへのブルートフォース</span><div class="owt-chips">' +
        AU_BRUTE.map(function (r, i) { return '<span class="chip ' + (r === 'locked' ? 'amber' : 'red') + '">' + (i + 1) + ': ' + (r === 'locked' ? 'ロック' : '誤り') + '</span>'; }).join('') +
        '</div><div class="owt-small" style="margin-top:6px">ロックアウトで推測は止まります。<b>一時的</b>にしないと、攻撃者がわざと本物のユーザーを締め出せます。</div>', { w: 480, cls: 'owt-box amber hidden' }) +
      note('owt-au-rl', 20, 296, 480, 'IP や端末ごとの<b>レート制限</b>でボットを遅くできます。攻撃者は IP を次々に変えるので、役に立ちますがこれだけでは止まりません。', 'blue') +
      note('owt-au-mfa', 540, 180, 240, '<b>MFA</b>：正しい 7 件のパスワードでも、攻撃者が持たない 2 つ目の要素が必要です。', 'green') +
      note('owt-au-br', 540, 276, 240, '登録時と変更時に、<b>漏えいパスワード一覧</b>にあるパスワードを拒否します。', 'green') +
      I('owt-au-ses', 20, 180, '<span class="owt-k">大事な細かい点</span>' +
        '<span class="owt-line">ID 違いもパスワード違いも同じメッセージ：どのアカウントが存在するかを教えない。</span>' +
        '<span class="owt-line">ログイン後は<b>新しいセッション ID</b>。ログアウトでサーバー側のセッションも終了。</span>' +
        '<span class="owt-line">セッション Cookie：Secure、HttpOnly、SameSite。</span>', { w: 480, cls: 'owt-box blue hidden' }) +
      moral('owt-au-moral', 'パスワードは漏れているものと考え、MFA、上限、漏えいパスワードの確認を加える'),
    steps: []
  };
  au.steps = OWT.steps(au, {
    spec: [[0, 9, 'owt-au-leak owt-au-api owt-au-out'], [1, 3, 'owt-au-n-st'], [3, 4, 'owt-au-bf'], [4, 5, 'owt-au-bf owt-au-rl'], [5, 9, 'owt-au-mfa'],
      [6, 9, 'owt-au-br'], [7, 9, 'owt-au-ses'], [8, 9, 'owt-au-moral']],
    lines: function (match) {
      return [match('# stuffing'), match('def login', 'if not check_password', '# stuffing'), match('MAX_FAILS, WINDOW', 'recent = ', 'if len(recent)'),
        match('# brute force', 'if len(recent)', 'return "locked'), match('MAX_FAILS, WINDOW'), match('check_second_factor', 'MFA required'),
        match('if not check_password'), match('"wrong ID or password"', 'new_session'), match('def login')];
    },
    says: [
      '別のサイトが侵害され、<b>1,000</b> 組のメールアドレスとパスワードがネットに公開されました。攻撃者はそれを Sakura Ticket で試します。',
      'ボットが各組を 1 回ずつ試します。人はパスワードを使い回すので、<b>1,000 件中 7 件</b>が通ります（0.7%）。これが<b>クレデンシャルスタッフィング</b>です。',
      'チームは 15 分間に <b>5 回失敗</b>でロックする仕組みを入れます。スタッフィングには無力です：どのアカウントも 1 回しか試されません。<b>ロック 0 件</b>、侵入は 7 件のまま。',
      'ロックアウトが止めるのは<b>ブルートフォース</b>、つまり 1 つのアカウントへの大量の推測です。5 回間違えると 6 回目は拒否されます。一時的にしないと、本物のユーザーを締め出す手段になります。',
      'IP アドレスや端末ごとのレート制限でボットは遅くなります。攻撃者は多くの IP に試行を分散させるので、制限は役立ちますが単独では不十分です。',
      '強力な対策は<b>多要素認証</b>です。正しい 7 件のパスワードも、2 つ目の要素がなければ役に立ちません：<b>ログイン成功 0 件</b>。',
      '使い回しも元から断ちます：新しいパスワードを<b>漏えいパスワード一覧</b>と照合し、該当するものは拒否します。',
      '細かい点：ID 違いとパスワード違いで同じエラーメッセージ、ログイン後の<b>新しいセッション ID</b>、サーバー側のセッションを本当に終わらせるログアウト。',
      'A07 は本人確認をしっかり行う話です。ユーザーのパスワードはすでにどこかで漏れていると考え、それを前提にログインを設計しましょう。'
    ],
    state: function (a, k) {
      var rule = k < 2 ? 'パスワードのみ' : k < 4 ? 'パスワード + ロックアウト（5 回 / 15 分）' : k < 5 ? 'パスワード + ロックアウト + レート制限' : 'パスワード + MFA + 制限';
      a.text('owt-au-rule', rule);
      tone(a, 'owt-au-api', k >= 5 ? 'green' : k >= 2 ? 'amber' : 'gray');
      var tries = k === 0 ? '–' : k === 3 ? '6' : '1,000';
      var inn = k === 0 ? '–' : k === 3 ? '0' : k >= 5 ? '0' : '7';
      var lock = k < 2 ? (k === 0 ? '–' : '0') : k === 3 ? '1' : '0';
      a.text('owt-au-n0', tries); a.text('owt-au-n1', inn); a.text('owt-au-n2', lock);
      tone(a, 'owt-au-out', k === 0 ? 'gray' : inn === '7' ? 'red' : 'green');
      if (k === 1) a.send('owt-au-leak', 'owt-au-api', '1,000 回の試行', 'bad');
      if (k === 5) a.flash('owt-au-n1', 'changed');
    }
  });
  S.push(au);

  /* ======================= 7. Security misconfiguration ======================= */
  /* setting, insecure value, hardened value, finding; last one already passes */
  var MC = [
    ['DEBUG', 'True', 'False', '本番でデバッグが有効', true],
    ['ADMIN_PASSWORD', '"admin"', 'from secret store', 'default password', true],
    ['LIST_DIRECTORIES', 'True', 'False', 'directory listing', true],
    ['BACKUP_BUCKET_ACL', '"public-read"', '"private"', 'public bucket', true],
    ['SECURITY_HEADERS', '{}', 'HSTS, CSP, …', 'missing headers', true],
    ['FORCE_HTTPS', 'True', 'True', '平文の HTTP', false]
  ];
  var MC_FAIL = MC.filter(function (c) { return c[4]; }).length;
  if (MC.length !== 6 || MC_FAIL !== 5) throw new Error('misconfig: data');
  var mcRows = MC.map(function (c, i) { return 'owt-mc-r' + i; });

  var mc = {
    level: 'mid', id: 'misconfig', title: 'セキュリティ設定のミス', pillar: 'A05 設定ミス', file: 'audit_config.py',
    tag: '安全なコードも、安全でない環境では安全ではありません。デバッグページ、初期パスワード、公開バケットは、<b>スキャナーに数時間で</b>見つかります。',
    code: [
      'CONFIG = {',
      '    "DEBUG": True,',
      '    "ADMIN_PASSWORD": "admin",',
      '    "LIST_DIRECTORIES": True,',
      '    "BACKUP_BUCKET_ACL": "public-read",',
      '    "SECURITY_HEADERS": {},',
      '    "FORCE_HTTPS": True,',
      '}',
      'def audit(c):',
      '    issues = []',
      '    if c["DEBUG"]: issues.append("debug on in production")',
      '    if c["ADMIN_PASSWORD"] in {"admin", "password", ""}: issues.append("default password")',
      '    if c["LIST_DIRECTORIES"]: issues.append("directory listing")',
      '    if c["BACKUP_BUCKET_ACL"] != "private": issues.append("public bucket")',
      '    if "Strict-Transport-Security" not in c["SECURITY_HEADERS"]: issues.append("missing headers")',
      '    if not c["FORCE_HTTPS"]: issues.append("plain HTTP")',
      '    return issues',
      'print(len(audit(CONFIG)), "of 6 checks fail")   # 5 of 6, then 0'
    ].join('\n'),
    html:
      I('owt-mc-tl', 20, 4, '本番の設定 · Sakura Ticket', { cls: 'label hidden' }) +
      MC.map(function (c, i) {
        return row('owt-mc-r' + i, 20, 26 + i * 38, 400, '<span class="owt-l owt-mono">' + c[0] + ' = <b id="owt-mc-v' + i + '">' + c[1] + '</b></span><span class="owt-tag" id="owt-mc-g' + i + '">–</span>', 'gray', 32);
      }).join('') +
      box('owt-mc-err', 440, 26, 340, 'インターネット上の誰にでも見えるもの',
        '<span class="owt-q" id="owt-mc-see">–</span>', 'red') +
      box('owt-mc-score', 440, 178, 340, '監査', '<span class="owt-big" id="owt-mc-n">–</span><span class="owt-small"> / 6 項目が不合格</span>', 'gray') +
      I('owt-mc-hdr', 440, 262, '<span class="owt-k">送るべきセキュリティヘッダー</span><div class="owt-chips"><span class="chip green">HSTS</span><span class="chip green">CSP</span>' +
        '<span class="chip green">X-Content-Type-Options</span><span class="chip green">frame-ancestors</span></div>', { w: 340, cls: 'owt-box green hidden' }) +
      note('owt-mc-auto', 20, 266, 400, '強化した設定を 1 つコードで管理し（Infrastructure as Code）、<b>すべての環境で同じ</b>にし、CI で監査を実行してずれを検出します。', 'blue') +
      moral('owt-mc-moral', '既定で強化し、使わないものは外し、自動で確認する'),
    steps: []
  };
  mc.steps = OWT.steps(mc, {
    spec: [[0, 9, ['owt-mc-tl'].concat(mcRows)], [1, 5, 'owt-mc-err'], [5, 9, 'owt-mc-score'], [7, 9, 'owt-mc-hdr'], [8, 9, 'owt-mc-auto owt-mc-moral']],
    lines: function (match) {
      return [match('CONFIG = {'), match('"DEBUG": True', 'if c["DEBUG"]'), match('"ADMIN_PASSWORD": "admin"', 'if c["ADMIN_PASSWORD"]'),
        match('"LIST_DIRECTORIES"', '"BACKUP_BUCKET_ACL"', 'if c["LIST', 'if c["BACKUP'), match('"SECURITY_HEADERS"', 'Strict-Transport'),
        match('def audit', 'print(len(audit'), match('CONFIG = {'), match('"SECURITY_HEADERS"'), match('print(len(audit')];
    },
    says: [
      'Sakura Ticket のコードは問題ありませんが、<b>本番の設定</b>を見てください。どの行も開発中には便利だったものです。',
      '<b>DEBUG = True</b>：エラーのたびに、スタックトレース全体、ファイルパス、設定、ときには秘密鍵まで表示されます。',
      '管理画面は<b>初期パスワード</b>のままです。初期の認証情報は、自動スキャナーが真っ先に試すものの 1 つです。',
      'ディレクトリ一覧でアップロードされたファイルがすべて見え、バックアップ用バケットは <b>public-read</b>：URL を知っていれば誰でもデータベースのダンプをダウンロードできます。',
      'セキュリティヘッダーが送られていないので、ブラウザはフレーム埋め込み、コンテンツの推測、平文 HTTP への格下げに対する追加の保護を受けられません。',
      '監査スクリプトで数値にすると：<b>6 項目中 5 項目</b>が不合格。正しかったのは HTTPS へのリダイレクトだけです。',
      'すべての設定を強化します：デバッグはオフ、管理者の秘密はシークレットストアから、一覧表示はオフ、バケットは非公開。監査結果は <b>6 項目中 0</b> に下がります。',
      'セキュリティヘッダーを送ります：<b>HSTS</b> はブラウザを HTTPS に留め、<b>CSP</b> はスクリプトとフレーム埋め込みを制限し、nosniff はコンテンツタイプの推測を止めます。',
      '設定ミスはいつの間にか戻ってきます。設定はコードで管理し、すべての環境で同じにし、デプロイのたびに監査を実行しましょう。'
    ],
    state: function (a, k) {
      MC.forEach(function (c, i) {
        var hard = k >= 6;
        var flag = c[4] && ((i === 0 && k >= 1) || (i === 1 && k >= 2) || ((i === 2 || i === 3) && k >= 3) || (i === 4 && k >= 4));
        a.text('owt-mc-v' + i, hard ? c[2] : c[1]);
        a.text('owt-mc-g' + i, hard || (!c[4] && k >= 5) ? 'OK' : flag ? 'FAIL' : '–');
        tone(a, 'owt-mc-r' + i, hard || (!c[4] && k >= 5) ? 'green' : flag ? 'red' : 'gray');
      });
      var see = k === 1 ? 'Traceback (most recent call last):<br>File "/srv/app/views.py", line 88<br>SECRET_KEY = "dev-…"' :
        k === 2 ? 'POST /admin/login<br>user=admin&amp;password=admin → <b>200 OK</b>' :
        k === 3 ? 'GET /uploads/ → list of 1,204 files<br>GET backups/db-2026-12.sql.gz → <b>200</b>' :
        'レスポンスヘッダー：<br>Server: webframe/2.1.0<br>（HSTS なし、CSP なし）';
      a.text('owt-mc-see', see);
      a.text('owt-mc-n', k >= 6 ? '0' : String(MC_FAIL));
      tone(a, 'owt-mc-score', k >= 6 ? 'green' : 'red');
      if (k === 6) a.flash('owt-mc-n', 'changed');
    }
  });
  S.push(mc);

  /* ======================= 8. Vulnerable and outdated components ======================= */
  /* name, version, direct?, fixed-in (or ''), severity, upgraded version */
  var VC = [
    ['webframe', '2.1.0', true, '', '', '2.1.0'],
    ['templ', '1.4.2', false, '', '', '1.4.2'],
    ['imgtool', '9.4.1', true, '9.5.0', 'critical', '9.5.2'],
    ['yamlish', '5.3.0', true, '', '', '5.3.0'],
    ['httpkit', '3.2.0', true, '', '', '3.3.0'],
    ['urlparse-lite', '0.9.1', false, '1.0.0', 'high', '1.0.1']
  ];
  var ver = function (v) { return v.split('.').map(Number); };
  var lt = function (x, y) { x = ver(x); y = ver(y); for (var i = 0; i < 3; i++) { if (x[i] !== y[i]) return x[i] < y[i]; } return false; };
  var VC_HIT = VC.filter(function (c) { return c[3] && lt(c[1], c[3]); });
  var VC_AFTER = VC.filter(function (c) { return c[3] && lt(c[5], c[3]); });
  if (VC.length !== 6 || VC_HIT.length !== 2 || VC_AFTER.length !== 0 || VC.filter(function (c) { return !c[2]; }).length !== 2) throw new Error('vulnerable-components: data');
  var vcRows = VC.map(function (c, i) { return 'owt-vc-r' + i; });
  var vcDirect = [0, 2, 3, 4].map(function (i) { return 'owt-vc-r' + i; });

  var vc = {
    level: 'mid', id: 'vulnerable-components', title: '脆弱で古いコンポーネント', pillar: 'A06 コンポーネント', file: 'deps_check.py',
    tag: '出荷するコードの大半は、他の誰かが書いたものです。<b>すべての</b>コンポーネントとバージョンを把握し、セキュリティ勧告と照合し、最新に保ちましょう。',
    code: [
      'INSTALLED = {"webframe": "2.1.0", "templ": "1.4.2", "imgtool": "9.4.1",',
      '             "yamlish": "5.3.0", "httpkit": "3.2.0", "urlparse-lite": "0.9.1"}',
      'ADVISORIES = [("imgtool", "9.5.0", "critical", "code execution via crafted image"),',
      '              ("urlparse-lite", "1.0.0", "high", "host check bypass")]',
      '',
      'def ver(v):',
      '    return tuple(int(x) for x in v.split("."))',
      '',
      'for pkg, fixed, sev, what in ADVISORIES:',
      '    have = INSTALLED.get(pkg)',
      '    if have and ver(have) < ver(fixed):',
      '        print(sev, pkg, have, "-> upgrade to >=", fixed)',
      '# critical imgtool 9.4.1 -> upgrade to >= 9.5.0',
      '# high urlparse-lite 0.9.1 -> upgrade to >= 1.0.0'
    ].join('\n'),
    html:
      box('owt-vc-app', 20, 20, 150, 'あなたのコード', '<span class="owt-small">Sakura Ticket アプリ</span>', 'blue') +
      I('owt-vc-tl', 200, 4, 'コンポーネント · バージョン', { cls: 'label hidden' }) +
      VC.map(function (c, i) {
        return row('owt-vc-r' + i, c[2] ? 200 : 230, 26 + i * 38, c[2] ? 280 : 250, '<span class="owt-l owt-mono">' + (c[2] ? '' : '└ ') + c[0] + '</span><span class="owt-v" id="owt-vc-v' + i + '">' + c[1] + '</span>' +
          '<span class="owt-tag" id="owt-vc-g' + i + '">' + (c[2] ? '直接' : '推移的') + '</span>', 'gray', 32);
      }).join('') +
      box('owt-vc-adv', 500, 26, 280, 'セキュリティ勧告の配信（架空）',
        '<span class="owt-line"><b>ADV-2026-0142</b> imgtool &lt; 9.5.0 · critical<br>細工した画像によるコード実行</span>' +
        '<span class="owt-line"><b>ADV-2026-0187</b> urlparse-lite &lt; 1.0.0 · high<br>ホスト確認の回避</span>', 'purple') +
      note('owt-vc-sbom', 20, 270, 460, '<b>SBOM</b>（ソフトウェア部品表）は、出荷するすべてのコンポーネントとバージョンを、直接・推移的の両方とも一覧にしたものです。見えないものは修正できません。', 'blue') +
      I('owt-vc-lock', 500, 180, '<span class="owt-k">再現できるようにする</span><div class="owt-chips"><span class="chip green">ロックファイル：正確なバージョン</span><span class="chip green">ハッシュを確認</span><span class="chip green">毎回同じビルド</span></div>', { w: 280, cls: 'owt-box green hidden' }) +
      note('owt-vc-auto', 500, 290, 280, 'CI でビルドごと・毎日スキャンし、ボットに更新のプルリクエストを作らせ、<b>放置された</b>パッケージは置き換えます。', 'blue') +
      moral('owt-vc-moral', '出荷するものを把握し、勧告と照合し、計画的に更新する'),
    steps: []
  };
  vc.steps = OWT.steps(vc, {
    spec: [[0, 9, ['owt-vc-app', 'owt-vc-tl'].concat(vcDirect)], [1, 9, 'owt-vc-r1 owt-vc-r5'], [2, 9, 'owt-vc-sbom'], [3, 6, 'owt-vc-adv'],
      [6, 9, 'owt-vc-lock'], [7, 9, 'owt-vc-auto'], [8, 9, 'owt-vc-moral']],
    lines: function (match) {
      return [match('INSTALLED = {'), match('"templ"', '"urlparse-lite": "0.9.1"'), match('INSTALLED = {', '"urlparse-lite": "0.9.1"'), match('ADVISORIES = [', '("urlparse-lite", "1.0.0"'),
        match('for pkg, fixed', 'if have and ver(have)', '# critical', '# high'), match('# critical', '# high'), match('def ver'), match('for pkg, fixed'), match('print(sev')];
    },
    says: [
      'Sakura Ticket は自分で選んだ <b>4 つ</b>のオープンソースパッケージに依存しています：Web フレームワーク、画像ツール、YAML パーサー、HTTP クライアント。',
      'それらのパッケージにも依存先があります。<b>templ</b> と <b>urlparse-lite</b> は<b>推移的に</b>入ってきました：出荷しているのに選んだことのないコードです。',
      'すべて書き出します：<b>SBOM</b> はすべてのコンポーネントと正確なバージョン（ここでは 6 つ）の一覧です。これが照合の対象になります。',
      'セキュリティ勧告は毎日届きます。今日の勧告のうち 2 件が、この一覧のバージョンに該当します。',
      'バージョンを比べます：imgtool 9.4.1 は修正版 9.5.0 より古く（<b>critical</b>）、1 段下に隠れた urlparse-lite 0.9.1 も 1.0.0 より古い（<b>high</b>）。',
      '更新します：imgtool を 9.5.2 に、httpkit を 3.3.0 にすると urlparse-lite 1.0.1 が入ります。テストとスキャンをもう一度：<b>該当 0 件</b>。',
      '<b>ロックファイル</b>は正確なバージョンとハッシュを固定するので、テストしたビルドがそのままデプロイされ、スキャン結果も正しいままです。',
      '自動化します：ビルドごとと毎日スキャンし、ボットに更新を提案させ、保守されなくなったパッケージの置き換えを計画します。',
      'A06 は、自分が何を動かしているかを知ることです。コンポーネント経由の侵害の多くは、すでに修正版が出ていた穴を使っています。'
    ],
    state: function (a, k) {
      VC.forEach(function (c, i) {
        var hit = !!c[4] && k >= 4 && k < 5;
        var fixed = k >= 5;
        a.text('owt-vc-v' + i, fixed ? c[5] : c[1]);
        a.text('owt-vc-g' + i, hit ? c[4] : fixed && c[5] !== c[1] ? '更新済み' : (c[2] ? '直接' : '推移的'));
        tone(a, 'owt-vc-r' + i, hit ? 'red' : fixed && c[5] !== c[1] ? 'green' : (k >= 2 ? 'blue' : 'gray'));
      });
      if (k === 4) a.flash(['owt-vc-r2', 'owt-vc-r5'], 'shake');
    }
  });
  S.push(vc);

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'password-storage': {
      facts: [['ソルト', 'ユーザーごとのランダムなバイト列。ハッシュと一緒に保存し、同じパスワードでも違うハッシュにする'],
        ['作業係数（ワークファクター）', '各ハッシュを遅く（時間）、メモリを多く使うようにするコスト設定。ハードウェアの高速化に合わせて上げる'],
        ['ペッパー', 'データベースの外（例：鍵管理ストア）に置き、ハッシュ前に加える追加の秘密'],
        ['定数時間の比較', 'hmac.compare_digest：最初の違いがどこにあっても同じ時間がかかる']],
      pitfalls: ['汎用の高速ハッシュ（MD5、SHA-256）をそのままパスワードに使う。',
        '全ユーザー共通のソルト、またはユーザー名から作ったソルト。',
        'パスワードをハッシュせずに暗号化する。鍵を手に入れた人は全員のパスワードを手に入れます。',
        'リクエストのダンプなどで、うっかりパスワードをログに残す。'],
      uses: ['自作のコードではなく、フレームワークのパスワード機能（ソルトも低速アルゴリズムも対応済み）。',
        'アルゴリズムやコストを上げたとき、ユーザーの次回ログイン時に古いハッシュを作り直す。',
        '最新のアルゴリズムとコストの推奨は、OWASP Password Storage Cheat Sheet に従う。'],
      interview: [{ q: 'SHA-256 がパスワードの保存に向かないのはなぜですか？', a: '高速に動くよう設計されているため、攻撃者は 1 秒に何十億回も推測できます。Argon2id や bcrypt のようなパスワードハッシュは、わざと遅く、ソルト付きです。' },
        { q: 'ソルトは何を防ぎ、何を防がないのですか？', a: '事前計算した表を無力にし、同じパスワードのユーザーを隠します。1 つのハッシュへの推測を遅くはしません。それは低速アルゴリズムの役目です。' }]
    },
    'auth-failures': {
      facts: [['クレデンシャルスタッフィング', '他のサイトから漏れたユーザー名とパスワードの組を試すこと'],
        ['ブルートフォース', '1 つのアカウントに対して多数のパスワードを試すこと'],
        ['パスワードスプレー', 'ロックアウトにかからないよう、少数のよくあるパスワードを多数のアカウントに試すこと'],
        ['セッション固定', '既知のセッション ID を被害者に使わせること。ログイン時に新しい ID を発行して防ぐ']],
      pitfalls: ['攻撃者が本物のユーザーを好きに締め出せる、永久的なロックアウト。',
        '「そのユーザーはいません」と「パスワードが違います」で違うメッセージ（ユーザー列挙）。登録やリセットの画面も同様。',
        '期限切れにならない、または再利用できるパスワードリセットのリンク。',
        'ログイン前と後で同じセッション ID を使い続ける。'],
      uses: ['全ユーザーに MFA、管理者には必須。可能ならパスキー。',
        '新しいパスワードを漏えいパスワード一覧と照合する（例：k-匿名性を使う範囲検索 API）。',
        'ログインの急増や、多数のアカウントに分散した失敗にアラートを出す。'],
      interview: [{ q: 'アカウントのロックアウトでクレデンシャルスタッフィングを止められないのはなぜですか？', a: 'スタッフィングは漏れたパスワードで各アカウントを 1〜2 回しか試さないので、どのアカウントも失敗の上限に届きません。MFA、レート制限、漏えいパスワードの確認が必要です。' },
        { q: 'ログイン時、セッション ID はどうすべきですか？', a: '新しい ID を発行し、古いものは破棄します。そうしないと、ログイン前の ID を仕込んだり見たりした攻撃者が、ログイン後のセッションに便乗できます。' }]
    },
    'misconfig': {
      facts: [['ハードニング（強化）', '不要なものをオフにし、残りに安全な値を設定すること'],
        ['HSTS', 'Strict-Transport-Security：一定期間、ブラウザがそのサイトに HTTPS だけを使う'],
        ['最小限の機能', '本番にサンプルアプリ、未使用のポート、管理コンソール、デバッグ用エンドポイントを置かない'],
        ['ドリフト（設定のずれ）', '手作業の変更で設定が少しずつ変わり、環境同士が一致しなくなること']],
      pitfalls: ['本番に残されたデバッグ画面や詳しすぎるエラーページ。',
        '管理画面、データベース、機器の初期アカウントと初期パスワード。',
        '「ちょっとテストするだけ」で公開し、閉じ忘れたクラウドストレージ。',
        '本番を手作業で直し、コードと一致しなくなる。'],
      uses: ['CI でセキュリティチェックを行う Infrastructure as Code（ポリシー・アズ・コード）。',
        'ユーザーには汎用のエラーページ、詳細は社内のログにだけ。',
        '攻撃者と同じように、自社ドメインを定期的に外部からスキャンする。'],
      interview: [{ q: 'よくあるセキュリティ設定ミスを 3 つ挙げてください。', a: '本番でのデバッグモード、管理者の初期認証情報、誰でも読めるクラウドストレージ。セキュリティヘッダーの欠如やディレクトリ一覧の表示もあります。' },
        { q: '設定の安全性を長く保つにはどうしますか？', a: '設定をコードで定義し、すべての環境に同じ基準を適用し、デプロイごとに自動チェックを走らせ、ずれにアラートを出します。' }]
    },
    'vulnerable-components': {
      facts: [['推移的依存', '依存先が取り込むパッケージ。選ばずに出荷している'],
        ['SBOM', 'ソフトウェア部品表：すべてのコンポーネントとバージョンの一覧（SPDX や CycloneDX などの形式）'],
        ['CVE', 'Common Vulnerabilities and Exposures：既知の脆弱性の公開 ID'],
        ['ロックファイル', '正確なバージョンを（多くはハッシュ付きで）固定し、毎回同じコードでビルドする']],
      pitfalls: ['直接の依存だけをスキャンする。',
        '何かが壊れたときだけ更新し、更新の幅が大きく危険になる。',
        'ベースのコンテナイメージや OS のパッケージを無視する。',
        '修正が出ることのない、放置されたパッケージを使い続ける。'],
      uses: ['critical の指摘でビルドを失敗させる、CI の依存関係スキャン。',
        '小さな更新のプルリクエストを作り、テストが通ればマージされるボット。',
        'リリースごとに SBOM を渡し、顧客が新しい勧告を自分で確認できるようにする。'],
      interview: [{ q: '推移的依存とは何で、セキュリティ上なぜ重要なのですか？', a: '依存先のさらに依存先です。そのコードも出荷し実行するので、自分の要件一覧になくても、その脆弱性は自分のものになります。' },
        { q: 'なぜロックファイルを使うのですか？', a: 'ビルドを再現可能にするためです。スキャンしテストしたバージョンがそのままデプロイされ、ハッシュによって変更されたパッケージの混入を防げます。' }]
    }
  });
})();
