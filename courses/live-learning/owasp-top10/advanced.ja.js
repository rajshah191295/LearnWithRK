/* OWASP Top 10 Hands-on track: Advanced lessons (level 'adv').
 * Server-side request forgery (A10) · software and data integrity (A08) · logging and monitoring (A09) · insecure design (A04).
 * Uses the helpers in core.js (window.OWT). Every class and id starts with owt- (CSS: core.css, advanced.css).
 * People, companies, hosts, IP addresses (documentation ranges) and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire, OWT = window.OWT;
  var tone = OWT.tone, box = OWT.box, note = OWT.note, row = OWT.row, moral = OWT.moral;
  var S = [];

  /* ======================= 9. SSRF ======================= */
  /* url, kind of target, verdict after the allowlist + IP check */
  var SR_T = [
    ['https://img.partner.example/a.png', '許可', 'ok'],
    ['http://169.254.169.254/latest/meta-data/', 'link-local', 'blocked'],
    ['http://localhost:8080/admin', 'loopback', 'blocked'],
    ['https://10.0.0.5/internal', 'private', 'blocked']
  ];
  var SR_OK = SR_T.filter(function (t) { return t[2] === 'ok'; }).length;
  if (SR_T.length !== 4 || SR_OK !== 1) throw new Error('ssrf: data');
  var srTests = SR_T.map(function (t, i) { return 'owt-sr-t' + i; });

  var sr = {
    level: 'adv', id: 'ssrf', title: 'サーバーサイドリクエストフォージェリ（SSRF）', pillar: 'A10 SSRF', file: 'fetch_url.py',
    tag: 'ユーザーが指定した URL をサーバーがそのまま取得すると、ユーザーはサーバーに<b>社内ネットワークの内側</b>を呼び出させることができます。ホストを許可リストで絞り、内部アドレスを拒否し、ネットワークも制限しましょう。',
    code: [
      'import ipaddress, socket',
      'from urllib.parse import urlparse',
      'ALLOWED_HOSTS = {"img.partner.example"}',
      '',
      'def check_url(url):',
      '    u = urlparse(url)',
      '    if u.scheme != "https" or u.hostname not in ALLOWED_HOSTS:',
      '        raise ValueError("host not allowed")',
      '    ip = ipaddress.ip_address(socket.gethostbyname(u.hostname))',
      '    if ip.is_private or ip.is_loopback or ip.is_link_local:',
      '        raise ValueError("internal address")',
      '    return str(ip)     # connect to this IP, follow no redirects',
      '',
      'TESTS = ["https://img.partner.example/a.png",',
      '         "http://169.254.169.254/latest/meta-data/",',
      '         "http://localhost:8080/admin",',
      '         "https://10.0.0.5/internal"]',
      '# 1 allowed, 3 blocked'
    ].join('\n'),
    html: svg(wire('owt-sr-w', 'M 250 120 L 250 120', { marker: 'none' })) +
      box('owt-sr-u', 20, 30, 200, 'ユーザー ·「URL からアバター」', '<span class="owt-q" id="owt-sr-url">–</span>', 'blue') +
      I('owt-sr-net', 250, 10, '<span class="region-l">クラウドネットワーク · ファイアウォールの内側</span>', { w: 530, h: 220, cls: 'region hidden' }) +
      box('owt-sr-srv', 270, 50, 190, 'Sakura Ticket のサーバー', '<span class="owt-q" id="owt-sr-st">fetch(url)</span>', 'gray') +
      box('owt-sr-md', 500, 40, 260, 'メタデータ 169.254.169.254', '<span class="owt-small">一時的なクラウド認証情報</span>', 'gray') +
      box('owt-sr-adm', 500, 110, 260, 'localhost:8080 · 管理画面', '<span class="owt-small">ログインなし：「内側からしか届かない」</span>', 'gray') +
      box('owt-sr-db', 500, 170, 260, '10.0.0.5 · 内部 API', '<span class="owt-small">ネットワーク内の呼び出しをすべて信頼</span>', 'gray') +
      box('owt-sr-img', 20, 140, 200, 'img.partner.example', '<span class="owt-small">公開の画像ホスト</span>', 'green') +
      I('owt-sr-tl', 20, 244, '<span class="owt-k">4 つのテスト URL に check_url()</span>', { cls: 'hidden' }) +
      SR_T.map(function (t, i) {
        return row('owt-sr-t' + i, 20, 264 + i * 32, 520, '<span class="owt-l owt-mono">' + t[0] + '</span><span class="owt-tag" id="owt-sr-g' + i + '">–</span>', 'gray', 28);
      }).join('') +
      note('owt-sr-leak', 20, 250, 520, '応答には<b>アクセスキー、シークレット、トークン</b>が含まれています。攻撃者は外部から、サーバーのクラウドロールとして振る舞えます。', 'red') +
      note('owt-sr-in', 20, 250, 520, '内部サービスは「自社サーバーしか届かない」という理由でログインを省きがちです。SSRF では、攻撃者が<b>自社サーバーそのもの</b>になります。', 'red') +
      I('owt-sr-net2', 560, 264, '<span class="owt-k">ネットワークでも制限</span><span class="owt-line">リダイレクトしない、または毎回再チェック</span><span class="owt-line">外向き通信のファイアウォール：パートナーホストのみ</span><span class="owt-line">メタデータにセッショントークン必須（例：AWS IMDSv2）</span>', { w: 220, cls: 'owt-box green hidden' }) +
      moral('owt-sr-moral', 'サーバーの行き先を許可リストで決め、内部 IP を拒否し、外向き通信を制限する'),
    steps: []
  };
  sr.steps = OWT.steps(sr, {
    spec: [[0, 9, 'owt-sr-u owt-sr-net owt-sr-srv owt-sr-md owt-sr-adm owt-sr-db owt-sr-img'], [2, 3, 'owt-sr-leak'], [3, 4, 'owt-sr-in'],
      [4, 9, ['owt-sr-tl'].concat(srTests)], [6, 9, 'owt-sr-net2'], [8, 9, 'owt-sr-moral']],
    lines: function (match) {
      return [match('TESTS = ["https://img'), match('"http://169.254'), match('"http://169.254'), match('"http://localhost', '"https://10.0.0.5'),
        match('ALLOWED_HOSTS = ', 'if u.scheme', 'raise ValueError("host'), match('ip = ipaddress', 'if ip.is_private', 'raise ValueError("internal'),
        match('return str(ip)'), match('return str(ip)'), match('# 1 allowed')];
    },
    says: [
      'Sakura Ticket では、アバター画像を <b>URL から</b>設定できます。画像はサーバー自身がダウンロードします。通常の URL は公開の画像ホストを指します。',
      '攻撃者はクラウドのメタデータアドレス <b>http://169.254.169.254/…</b> を入力します。リクエストはネットワークの<b>内側</b>にあるサーバーから出ていきます。',
      'メタデータサービスはサーバーの<b>一時的なクラウド認証情報</b>を返し、アプリはその応答をそのまま表示します。攻撃者はサーバーの立場を借りたのです。',
      '同じ手口で、<b>localhost</b> 上の管理画面や、「外からは誰も届かない」はずの 10.x アドレスの内部 API にも届きます。',
      '対策 1：<b>許可リスト</b>。パートナーの画像ホストへの https だけを許します。内部向けの 3 つの URL は、リクエストを送る前に拒否されます。',
      '対策 2：名前を解決し、<b>プライベート、ループバック、リンクローカル</b>のアドレスを拒否したうえで、確認済みの IP に接続します。DNS を変えられても宛先はすり替わりません。',
      '対策 3：<b>リダイレクトをたどらない</b>（または毎回チェックする）。取得した応答や詳しいエラーをユーザーにそのまま返さないこと。',
      'ネットワークの層も追加します：パートナーホストだけを許す<b>外向き通信のファイアウォール</b>と、AWS IMDSv2 のようにセッショントークンを必須にするメタデータサービスです。',
      'SSRF はサーバーを攻撃者のプロキシに変えます。行き先を決め、すべての URL を確認し、同じルールをネットワークにも守らせましょう。'
    ],
    state: function (a, k) {
      var u = k === 0 ? SR_T[0][0] : k <= 2 ? SR_T[1][0] : k === 3 ? SR_T[2][0] : SR_T[1][0];
      a.text('owt-sr-url', u);
      tone(a, 'owt-sr-u', k >= 1 && k <= 3 ? 'red' : k >= 4 ? 'green' : 'blue');
      a.text('owt-sr-st', k >= 6 ? 'check_url(url) · リダイレクトなし' : k >= 5 ? 'check_url(url) · 許可リスト + IP チェック' : k >= 4 ? 'check_url(url) · 許可リスト' : 'fetch(url)');
      tone(a, 'owt-sr-srv', k >= 4 ? 'green' : k >= 1 ? 'red' : 'gray');
      tone(a, 'owt-sr-md', k === 1 || k === 2 ? 'red' : 'gray');
      tone(a, 'owt-sr-adm owt-sr-db', k === 3 ? 'red' : 'gray');
      tone(a, 'owt-sr-img', k === 0 || k >= 4 ? 'green' : 'gray');
      SR_T.forEach(function (t, i) {
        var on = k >= 4;
        a.text('owt-sr-g' + i, on ? (t[2] === 'ok' ? '許可' : (k >= 5 ? t[1] : '許可されていないホスト')) : '–');
        tone(a, 'owt-sr-t' + i, on ? (t[2] === 'ok' ? 'green' : 'red') : 'gray');
      });
      if (k === 0) { a.send('owt-sr-u', 'owt-sr-srv', 'URL'); a.later(600, function () { a.send('owt-sr-srv', 'owt-sr-img', 'GET'); }); }
      if (k === 1) { a.send('owt-sr-u', 'owt-sr-srv', 'URL', 'bad'); a.later(600, function () { a.send('owt-sr-srv', 'owt-sr-md', 'GET', 'bad'); }); }
      if (k === 2) { a.send('owt-sr-md', 'owt-sr-srv', 'キー', 'bad'); a.later(600, function () { a.send('owt-sr-srv', 'owt-sr-u', 'キー', 'bad'); }); }
      if (k === 3) { a.send('owt-sr-srv', 'owt-sr-adm', 'GET', 'bad'); a.send('owt-sr-srv', 'owt-sr-db', 'GET', 'bad'); }
    }
  });
  S.push(sr);

  /* ======================= 10. Software and data integrity ======================= */
  var IN_EXP = '9f2c…e81a', IN_GOT = '41ab…07d3';     /* expected vs downloaded sha256 (shortened, example values) */
  if (IN_EXP === IN_GOT) throw new Error('integrity-failures: data');

  var ig = {
    level: 'adv', id: 'integrity-failures', title: 'ソフトウェアとデータの完全性', pillar: 'A08 完全性', file: 'signed_cookie.py',
    tag: '信頼の境界を越えるデータやコードは、途中で書き換えられることがあります。渡すものには<b>署名</b>し、受け取るものは<b>検証</b>し、ユーザーのデータを unpickle してはいけません。',
    code: [
      'import hmac, hashlib, json',
      'KEY = b"from-the-secret-store"          # never sent to the client',
      '',
      'def sign(data):',
      '    body = json.dumps(data, sort_keys=True).encode()',
      '    return body, hmac.new(KEY, body, hashlib.sha256).hexdigest()',
      '',
      'def load(body, sig):',
      '    good = hmac.new(KEY, body, hashlib.sha256).hexdigest()',
      '    if not hmac.compare_digest(good, sig):',
      '        raise ValueError("tampered")',
      '    return json.loads(body)',
      '',
      'body, sig = sign({"user": "mika", "role": "member"})',
      'evil = body.replace(b"member", b"admin")',
      'load(evil, sig)        # ValueError: tampered',
      '',
      '# never: pickle.loads(data_from_user)   -> can run code',
      '# updates and builds: check a signature or a pinned hash'
    ].join('\n'),
    html:
      box('owt-ig-ck', 20, 20, 300, 'ブラウザの Cookie', '<span class="owt-q" id="owt-ig-c">–</span>', 'blue') +
      box('owt-ig-srv', 360, 20, 210, 'サーバー', '<span class="owt-q" id="owt-ig-s">–</span>', 'gray') +
      box('owt-ig-res', 600, 20, 180, '結果', '<span class="owt-q" id="owt-ig-r">–</span>', 'gray') +
      note('owt-ig-hm', 20, 170, 550, '<b>HMAC</b> は、データと<b>秘密鍵</b>から計算するタグです。鍵がなければ、書き換えたデータに有効なタグは作れません。', 'green') +
      note('owt-ig-pk', 20, 170, 550, '<b>pickle</b> はどんな Python オブジェクトでも復元でき、オブジェクトは「読み込み時に os.system を呼べ」と指示できます。ユーザーのデータを unpickle すると、ユーザーに<b>コードを実行</b>させることになります。JSON を使い、内容を検証しましょう。', 'red') +
      I('owt-ig-up', 20, 250, '<span class="owt-k">プラグイン更新 · ダウンロードしてインストール</span>' +
        '<span class="owt-line">期待する sha256 <b>' + IN_EXP + '</b></span><span class="owt-line">ダウンロードしたファイル <b id="owt-ig-h">' + IN_GOT + '</b></span>' +
        '<span class="owt-line" id="owt-ig-v">–</span>', { w: 380, cls: 'owt-box gray hidden' }) +
      I('owt-ig-ci', 420, 250, '<span class="owt-k">パイプラインを守る</span><div class="owt-chips"><span class="chip green">レビュー済みのマージ</span><span class="chip green">クリーンなビルド環境</span>' +
        '<span class="chip green">署名付き成果物</span><span class="chip green">固定したアクション</span></div>', { w: 360, cls: 'owt-box green hidden' }) +
      moral('owt-ig-moral', '渡すものに署名し、受け取るものを検証し、ユーザーのデータは決して unpickle しない'),
    steps: []
  };
  ig.steps = OWT.steps(ig, {
    spec: [[0, 9, 'owt-ig-ck owt-ig-srv owt-ig-res'], [2, 4, 'owt-ig-hm'], [4, 5, 'owt-ig-pk'], [5, 9, 'owt-ig-up'], [7, 9, 'owt-ig-ci'], [8, 9, 'owt-ig-moral']],
    lines: function (match) {
      return [match('body, sig = sign('), match('evil = body.replace'), match('def sign', 'hmac.new(KEY, body, hashlib.sha256).hexdigest()', 'KEY = '),
        match('def load', 'good = hmac', 'if not hmac.compare', 'load(evil, sig)'), match('pickle.loads'), match('# updates and builds'),
        match('# updates and builds'), match('# updates and builds'), match('KEY = ')];
    },
    says: [
      'ログイン後、Sakura Ticket はユーザーの情報を Cookie に保存します：<b>{"user": "mika", "role": "member"}</b>。エンコードしているだけで、保護はされていません。',
      'ミカは Cookie を <b>"role": "admin"</b> に書き換えます。サーバーは戻ってきた値をそのまま信じ、管理画面が開きます。',
      '対策：サーバーが、サーバーの外に出ない秘密鍵を使ってデータに HMAC で<b>署名</b>します。タグは Cookie と一緒に送られます。',
      'すると書き換えた Cookie は通りません。サーバーがタグを計算し直すと一致せず、リクエストは<b>拒否</b>されます。',
      '項目の書き換えより悪いケース：サーバーが Cookie を <b>pickle</b> で読むと、細工された値が読み込み中にコマンドを実行できます。ユーザーからのデータは決して unpickle しないこと。',
      '同じ考え方でコードも守れます。プラグインの自動更新がミラーからファイルをダウンロードしますが、誰かがすり替えていました。ハッシュが公開値と一致しません。',
      'インストール前に<b>署名か固定したハッシュ</b>を確認すれば止められます。確認しなければ、更新によって攻撃者のコードがあらゆる場所に入っていました。',
      'ビルドパイプラインも対象です：レビュー済みのマージ、クリーンなビルドマシン、<b>署名付き成果物</b>、バージョンを固定したサードパーティのアクション。',
      'A08 は、データやコードの出どころと改ざんされていないことを確かめてから信頼する、という話です。'
    ],
    state: function (a, k) {
      var role = k >= 1 && k !== 2 ? 'admin' : 'member';
      var tag = k >= 2 && k !== 4 ? '<br>署名: <b>5c1e…a90b</b>' : '';
      a.text('owt-ig-c', k === 4 ? 'gASV…（pickle されたオブジェクト）' : '{"user": "mika", "role": "<span class="owt-in' + (role === 'admin' ? ' red' : '') + '">' + role + '</span>"}' + tag);
      tone(a, 'owt-ig-ck', k === 1 || k === 3 || k === 4 ? 'red' : 'blue');
      a.text('owt-ig-s', k === 0 ? 'json.loads(cookie)' : k === 1 ? 'json.loads(cookie)<br>検証なし' : k === 2 ? 'sign(data)' : k === 3 ? 'load(body, sig)<br>タグ不一致' : k === 4 ? 'pickle.loads(cookie)' : 'load(body, sig)');
      tone(a, 'owt-ig-srv', k === 1 || k === 4 ? 'red' : k >= 2 ? 'green' : 'gray');
      a.text('owt-ig-r', k === 0 ? '会員ページ' : k === 1 ? '<b>管理画面</b>' : k === 2 ? '会員ページ' : k === 3 ? '400 拒否' : k === 4 ? '<b>コードが実行</b>' : '会員ページ');
      tone(a, 'owt-ig-res', k === 1 || k === 4 ? 'red' : k === 3 ? 'green' : 'gray');
      a.text('owt-ig-v', k >= 6 ? '不一致 → <b>インストール拒否</b>' : '検証なし → 2,300 サイトにインストール');
      tone(a, 'owt-ig-up', k >= 6 ? 'green' : 'red');
      if (k === 1) a.send('owt-ig-ck', 'owt-ig-srv', 'role=admin', 'bad');
      if (k === 3) a.send('owt-ig-srv', 'owt-ig-res', '400', 'ok');
    }
  });
  S.push(ig);

  /* ======================= 11. Logging and monitoring ======================= */
  var LG_B = [4, 6, 5, 3, 7, 5, 48, 130, 142, 96, 8, 5];       /* failed logins per 5 minutes, 00:00 to 00:55 */
  var LG_TH = 40, LG_MAX = 150;
  var LG_AL = []; LG_B.forEach(function (n, i) { if (n >= LG_TH) LG_AL.push(i); });
  var LG_SUM = LG_AL.reduce(function (s, i) { return s + LG_B[i]; }, 0);
  var LG_IP = [['203.0.113.7', 210], ['203.0.113.9', 150], ['198.51.100.4', 56]];
  if (LG_AL.join() !== '6,7,8,9' || LG_SUM !== 416 || LG_IP.reduce(function (s, x) { return s + x[1]; }, 0) !== LG_SUM) throw new Error('logging-monitoring: data');
  var LG_H = 170, lgY = function (n) { return 30 + LG_H - Math.round(LG_H * n / LG_MAX); };

  var lg = {
    level: 'adv', id: 'logging-monitoring', title: 'ログとモニタリング', pillar: 'A09 ログ', file: 'login_alerts.py',
    tag: '気づかれない攻撃は何か月も続きます。<b>セキュリティイベント</b>を記録し（秘密情報は記録しない）、パターンでアラートを出し、そのアラートが必ず<b>人</b>に届くようにしましょう。',
    code: [
      'import json',
      'from collections import Counter',
      '',
      'def log_event(kind, user, ip, ok):',
      '    log.info(json.dumps({"ts": now(), "event": kind, "user": user,',
      '                         "ip": ip, "ok": ok}))   # never the password',
      '',
      'FAILS_PER_5MIN = [4, 6, 5, 3, 7, 5, 48, 130, 142, 96, 8, 5]',
      'THRESHOLD = 40',
      'alerts = [i for i, n in enumerate(FAILS_PER_5MIN) if n >= THRESHOLD]',
      'print(alerts)                                     # [6, 7, 8, 9]',
      'print(sum(FAILS_PER_5MIN[i] for i in alerts))     # 416',
      '',
      'by_ip = Counter(e["ip"] for e in events if not e["ok"])',
      'print(by_ip.most_common(3))   # 3 addresses, 416 fails',
      '# alert -> on-call person + runbook, not just a dashboard'
    ].join('\n'),
    html: svg(wire('owt-lg-th', 'M 20 ' + lgY(LG_TH) + ' L 470 ' + lgY(LG_TH), { cls: 'dashed', marker: 'none' })) +
      I('owt-lg-cl', 20, 4, '5 分ごとのログイン失敗数 · 00:00–00:55', { cls: 'label hidden' }) +
      I('owt-lg-ch', 20, 30, '<div class="owt-cols">' + LG_B.map(function (n, i) {
        return '<div class="owt-col"><b id="owt-lg-v' + i + '">' + n + '</b><i id="owt-lg-b' + i + '"></i><small>:' + (i * 5 < 10 ? '0' : '') + i * 5 + '</small></div>';
      }).join('') + '</div>', { w: 450, h: LG_H + 16, cls: 'hidden' }) +
      I('owt-lg-thl', 400, lgY(LG_TH) - 18, 'アラート ≥ 40', { cls: 'label hidden' }) +
      box('owt-lg-good', 490, 20, 290, '役に立つログの 1 行', '<span class="owt-mono">{"ts": "2026-11-14T00:31:07Z", "event": "login", "user": "mika", "ip": "203.0.113.7", "ok": false}</span>', 'green') +
      box('owt-lg-bad', 490, 128, 290, 'これは決して記録しない', '<span class="owt-mono">login mika password=<span class="owt-in red">sakura2024</span> session=8f2c…</span>', 'red') +
      box('owt-lg-al', 490, 128, 290, 'アラート · 00:30', '<span class="owt-small">40 超えの時間帯 <b>4</b> つ · ログイン失敗 <b>416</b> 件</span><div class="owt-chips" style="margin-top:6px">' +
        LG_IP.map(function (x) { return '<span class="chip red">' + x[0] + ' · ' + x[1] + '</span>'; }).join('') + '</div>', 'red') +
      note('owt-lg-late', 20, 250, 450, 'アラートがなければ、この夜の出来事は<b>数週間後</b>、顧客から不審な注文の苦情が来て初めて見つかります。', 'amber') +
      note('owt-lg-who', 20, 250, 450, 'アラートは手順書（ランブック）付きで<b>当番の担当者</b>に届きます：IP をブロックし、どのアカウントがログインされたか確認し、パスワードを強制リセット。誰も開かないダッシュボードはモニタリングではありません。', 'blue') +
      I('owt-lg-keep', 490, 284, '<span class="owt-k">ログ自体を守る</span><div class="owt-chips"><span class="chip green">集中保管</span><span class="chip green">追記のみ</span><span class="chip green">時刻同期</span><span class="chip green">十分な保存期間</span></div>', { w: 290, cls: 'owt-box green hidden' }) +
      moral('owt-lg-moral', '秘密情報なしでセキュリティイベントを記録し、パターンでアラートを出し、人に届ける'),
    steps: []
  };
  lg.steps = OWT.steps(lg, {
    spec: [[0, 9, 'owt-lg-cl owt-lg-ch'], [1, 2, 'owt-lg-late'], [2, 4, 'owt-lg-good'], [3, 4, 'owt-lg-bad'], [4, 9, 'owt-lg-th owt-lg-thl'],
      [5, 9, 'owt-lg-al'], [6, 9, 'owt-lg-who'], [7, 9, 'owt-lg-keep owt-lg-good'], [8, 9, 'owt-lg-moral']],
    lines: function (match) {
      return [match('FAILS_PER_5MIN = ['), match('FAILS_PER_5MIN = ['), match('def log_event', 'log.info', '"ip": ip'), match('never the password'),
        match('THRESHOLD = 40', 'alerts = [', 'print(alerts)'), match('print(sum(', 'by_ip = Counter', 'most_common'), match('# alert ->'), match('log.info'), match('# alert ->')];
    },
    says: [
      'Sakura Ticket はログインイベントをログファイルに書いていますが、誰も見ていません。普段の夜は 5 分ごとに <b>3〜7 件</b>のログイン失敗があります。',
      'ところがある夜、失敗が 5 分間で <b>48、130、142、96</b> 件に跳ね上がります。誰も見ていないので、何も起きません。',
      'まずは正しいイベントを記録すること：ログイン、ログイン失敗、アクセス拒否、管理操作。それぞれ<b>誰が、何を、いつ、どこから</b>と結果を、構造化データで残します。',
      'そして秘密情報は記録しないこと：パスワード、セッショントークン、カード番号はログに入れません。ログは多くの人が読み、長く保管されます。',
      '次はルールです：5 分間のログイン失敗が <b>40</b> 件に達したらアラート。4 つの時間帯が線を超え、最初のアラートは <b>00:30</b> に鳴ります。',
      'アラートには、わずか 3 つのアドレスからの <b>416</b> 件のログイン失敗が表示されます。チームは、起きている最中に状況を把握できます。',
      '3 つ目：アラートは、最初に何をすべきかが書かれた手順書とともに、当番の<b>人</b>に届かなければなりません。',
      'ログ自体も守ります：1 か所に集め、侵入者が痕跡を消せないよう追記のみにし、時刻を同期し、調査できるだけの期間保管します。',
      'A09 は「気づくこと」です。侵害は始まってからずっと後に外部の人に見つかることが多く、良いログとアラートがその差を縮めます。'
    ],
    state: function (a, k) {
      LG_B.forEach(function (n, i) {
        var shown = i < 6 || k >= 1;
        a.css('owt-lg-b' + i, 'height', shown ? Math.round(LG_H * n / LG_MAX) + 'px' : '0px');
        a.css('owt-lg-v' + i, 'opacity', shown ? '1' : '0');
        tone(a, 'owt-lg-b' + i, i >= 6 && i <= 9 && k >= 1 ? (k >= 4 ? 'red' : 'amber') : 'blue');
      });
      a.draw('owt-lg-th');
      if (k === 5) a.flash('owt-lg-al');
    }
  });
  S.push(lg);

  /* ======================= 12. Insecure design ======================= */
  var DS_P = { 'T-100': 3000, 'T-200': 1500 };
  var DS_BAD = DS_P['T-100'] * 1 + DS_P['T-200'] * -3;
  var DS_COUPON = 1000, DS_BASE = 3000;
  var DS_RACE = DS_BASE - 2 * DS_COUPON, DS_FIX = DS_BASE - DS_COUPON;
  if (DS_BAD !== -1500 || DS_RACE !== 1000 || DS_FIX !== 2000) throw new Error('insecure-design: data');
  var yen = OWT.yen;
  var dsMoney = function (v) { return (v < 0 ? '−' : '') + yen(Math.abs(v)); };

  var ds = {
    level: 'adv', id: 'insecure-design', title: '安全でない設計とビジネスロジック', pillar: 'A04 設計', file: 'checkout.py',
    tag: '欠陥の中には、コードの 1 行のバグではなく<b>ルールの欠落</b>であるものがあります。脅威モデルと悪用ケースで早めに見つけ、サーバー側で強制しましょう。',
    code: [
      'PRICES = {"T-100": 3000, "T-200": 1500}',
      '',
      'def checkout_bad(cart, coupon):',
      '    total = sum(PRICES[sku] * qty for sku, qty in cart)',
      '    if coupon_is_unused(coupon):          # check ...',
      '        total -= 1000',
      '        mark_used(coupon)                 # ... then use: a race',
      '    return total',
      'print(checkout_bad([("T-100", 1), ("T-200", -3)], None))   # -1500',
      '',
      'def checkout(cart, coupon, user):',
      '    if any(qty < 1 or qty > 10 for _, qty in cart):',
      '        raise ValueError("bad quantity")',
      '    total = sum(PRICES[sku] * qty for sku, qty in cart)',
      '    # one atomic step: UPDATE coupons SET used = 1',
      '    #                  WHERE code = ? AND user = ? AND used = 0',
      '    if coupon and redeem_once(coupon, user):   # 1 row changed?',
      '        total -= 1000',
      '    return max(total, 0)'
    ].join('\n'),
    html:
      box('owt-ds-cart', 20, 20, 250, 'ブラウザが送ったカート', '<span class="owt-q" id="owt-ds-c">–</span>', 'blue') +
      box('owt-ds-srv', 300, 20, 220, 'サーバー側のチェックアウト', '<span class="owt-q" id="owt-ds-s">–</span>', 'gray') +
      box('owt-ds-tot', 550, 20, 230, '支払い合計', '<span class="owt-big" id="owt-ds-t">–</span>', 'gray') +
      note('owt-ds-gap', 20, 170, 500, '「間違った」コードはありません。<b>数量は 1〜10</b> というルールを誰も書かなかったのです。ルールの欠落は設計上の欠陥です。', 'amber') +
      I('owt-ds-race', 20, 170, '<span class="owt-k">2 つのリクエスト、同じクーポン、同じ瞬間</span>' +
        '<span class="owt-line">リクエスト A：未使用？ <b>はい</b> → −¥1,000</span><span class="owt-line">リクエスト B：未使用？ <b>はい</b> → −¥1,000</span>' +
        '<span class="owt-line" id="owt-ds-rl">–</span>', { w: 500, cls: 'owt-box red hidden' }) +
      I('owt-ds-tm', 20, 170, '<span class="owt-k">脅威モデル：チェックアウトで何が起こりうるか？</span><div class="owt-chips">' +
        '<span class="chip amber">マイナスや巨大な数量</span><span class="chip amber">クーポンの二重使用</span><span class="chip amber">ブラウザが送る価格</span>' +
        '<span class="chip amber">支払い手順の飛ばし</span><span class="chip amber">ギフトカード番号の推測</span></div>', { w: 500, cls: 'owt-box amber hidden' }) +
      note('owt-ds-tests', 550, 170, 230, '悪用ケースを 1 つずつ<b>自動テスト</b>にし、コード確認へのレート制限などの上限も加えます。', 'blue') +
      moral('owt-ds-moral', 'まずルールと悪用ケースを書き出し、サーバー側で強制する'),
    steps: []
  };
  ds.steps = OWT.steps(ds, {
    spec: [[0, 9, 'owt-ds-cart owt-ds-srv owt-ds-tot'], [2, 3, 'owt-ds-gap'], [3, 4, 'owt-ds-race'], [4, 6, 'owt-ds-tm'], [6, 7, 'owt-ds-race'], [7, 9, 'owt-ds-tm owt-ds-tests'], [8, 9, 'owt-ds-moral']],
    lines: function (match) {
      return [match('PRICES = ', 'total = sum'), match('print(checkout_bad'), match('def checkout_bad'), match('if coupon_is_unused', 'mark_used'),
        match('def checkout(cart'), match('if any(qty < 1', 'raise ValueError("bad', 'return max(total'), match('# one atomic', 'WHERE code = ?', 'redeem_once'),
        match('def checkout(cart'), match('def checkout(cart')];
    },
    says: [
      'Sakura Ticket のチェックアウトはカートを合計します。T-100 のチケット 1 枚は <b>¥3,000</b>。正直なユーザーにとっては、単純で正しい処理です。',
      '攻撃者はリクエストを書き換えます：T-200 の数量を <b>−3</b> に。サーバーは ¥3,000 − ¥4,500 = <b>−¥1,500</b> と計算し、店が代金を払う側になります。',
      '直すべきタイプミスはありません。数量は 1〜10 でなければならないと、誰も決めていなかったのです。欠陥は 1 行ではなく<b>設計</b>にあります。',
      '2 つ目の穴：¥1,000 のクーポンは「1 人 1 回」。同時に送られた 2 つのリクエストがどちらも未使用と判断し、<b>2 回</b>適用されます。¥2,000 のはずが ¥1,000 に。',
      'こうした穴は<b>脅威モデル</b>で早めに見つけます。機能ごとに、どう悪用できるかを考え、答えを悪用ケースとして書き出します。',
      'ルールはサーバー側で強制します：数量は 1〜10、価格はサーバー自身の表から、合計は決してマイナスにならない。',
      'クーポンの利用を<b>1 つのアトミックな処理</b>にします：used = 0 のときだけ成功する UPDATE です。2 つ目のリクエストは 0 行しか変更できず、合計は ¥2,000 のままです。',
      '悪用ケースをテストにし、上限（例：ギフトカード番号の推測）も加えます。スキャナーに見えないものは設計レビューが捕まえます。',
      'A04 は、作る<b>前に</b>攻撃者のように考えることを求めます。書かれていないルールは、決して守られません。'
    ],
    state: function (a, k) {
      var cart = k === 0 ? 'T-100 × 1' : k <= 2 || k === 5 ? 'T-100 × 1<br>T-200 × <span class="owt-in red">−3</span>' : 'T-100 × 1 + クーポン<br>（同時に 2 回送信）';
      if (k === 4 || k >= 7) cart = 'T-100 × 1 + クーポン';
      a.text('owt-ds-c', cart);
      tone(a, 'owt-ds-cart', k === 1 || k === 2 || k === 3 ? 'red' : 'blue');
      var srv = k <= 3 ? 'sum(price × qty)<br>ルールなし' : k === 4 ? '悪用ケースを洗い出し中…' : k === 5 ? '数量 1〜10？ <b>−3 は拒否</b>' : '数量 1〜10 · サーバーの価格<br>redeem_once（アトミック）';
      a.text('owt-ds-s', srv);
      tone(a, 'owt-ds-srv', k >= 5 ? 'green' : k >= 1 && k <= 3 ? 'red' : 'gray');
      var t = k === 0 ? dsMoney(DS_BASE) : k <= 2 ? dsMoney(DS_BAD) : k === 3 ? dsMoney(DS_RACE) : k === 4 ? '?' : k === 5 ? '400' : dsMoney(DS_FIX);
      a.text('owt-ds-t', t);
      tone(a, 'owt-ds-tot', k === 0 || k >= 5 ? 'green' : k === 4 ? 'gray' : 'red');
      a.text('owt-ds-rl', k === 6 ? 'アトミックな利用：A は <b>1 行</b>、B は <b>0 行</b>を変更 → ¥2,000' : '合計 ¥3,000 − ¥2,000 = <b>¥1,000</b>');
      tone(a, 'owt-ds-race', k === 6 ? 'green' : 'red');
      if (k === 1) a.send('owt-ds-cart', 'owt-ds-srv', '数量 −3', 'bad');
      if (k === 3) { a.send('owt-ds-cart', 'owt-ds-srv', 'A', 'bad'); a.send('owt-ds-cart', 'owt-ds-srv', 'B', 'bad'); }
    }
  });
  S.push(ds);

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ssrf': {
      facts: [['SSRF', '攻撃者が選んだ宛先へ、あなたのサーバーにリクエストを送らせる攻撃'],
        ['メタデータサービス', 'サーバーに設定と一時的な認証情報を渡すクラウドのアドレス（169.254.169.254）'],
        ['IMDSv2', '先に PUT リクエストでセッショントークンを取得する必要がある AWS のメタデータ方式。単純な SSRF の多くを防ぐ'],
        ['DNS リバインディング', '確認時には安全な IP、取得時には内部 IP に解決される名前']],
      pitfalls: ['「危険な」文字列の拒否リスト：攻撃者は別の書き方（10 進数の IP、IPv6、リダイレクト、別の DNS 名）を使います。',
        'URL を確認したあと、HTTP ライブラリに名前を再解決させ、リダイレクトもたどらせてしまう。',
        '取得した本文や詳しいエラーを返し、ブラインド SSRF を完全な読み取りに変えてしまう。',
        'ネットワーク内からのリクエストをすべて信頼する内部サービス。'],
      uses: ['Webhook、リンクプレビュー、PDF や画像の生成、「URL から取り込み」機能には、どれも SSRF 対策が必要です。',
        '取得処理を、外向き通信の許可リスト付きの隔離されたネットワークセグメントで動かす。',
        'メタデータサービスにトークンを必須にし、サーバーには最小権限のロールを与える。'],
      interview: [{ q: 'SSRF では、なぜ拒否リストより許可リストが良いのですか？', a: '内部アドレスの書き方はたくさんあります（10 進数、IPv6、短縮形、DNS 名、リダイレクト）。既知のホストの許可リストならそれ以外をすべて拒否するので、新しい手口も初めから失敗します。' },
        { q: 'クラウドで SSRF が特に深刻なのはなぜですか？', a: 'メタデータサービスは、サーバーのロールの一時的な認証情報を渡すことがあります。SSRF で攻撃者がそれを読み取り、外部からクラウドアカウントを使えてしまいます。' }]
    },
    'integrity-failures': {
      facts: [['HMAC', '鍵付きハッシュ：鍵を持つ者が作り、改ざんされていないことを証明する'],
        ['安全でないデシリアライゼーション', '信頼できないバイト列を、コードを起動しうる形式でオブジェクトに戻すこと'],
        ['コード署名', '配布元がリリースに署名し、インストーラーは実行前に署名を検証する'],
        ['サプライチェーン攻撃', 'ビルドシステム、パッケージ、更新チャネルを乗っ取り、一度に多くの被害者に届く攻撃']],
      pitfalls: ['ロールや価格を、署名もサーバー側の確認もなしにクライアント側のデータに置く。',
        '信頼の境界を越えたデータに、pickle などのネイティブなオブジェクト形式を使う。',
        'ビルドツールやスクリプトを、チェックサムなしの curl | sh でダウンロードする。',
        '書き込み権限があれば誰でも変更でき、秘密情報を漏らせてしまう CI ジョブ。'],
      uses: ['署名付きのセッション Cookie やトークン（毎リクエストで署名を検証）。',
        'パッケージやコンテナイメージの、ハッシュ付きロックファイルと署名付きリリース。',
        'CI/CD での保護ブランチ、必須レビュー、デプロイ専用の認証情報。'],
      interview: [{ q: '信頼できないデータに pickle が危険なのはなぜですか？', a: 'unpickle はデータが指定する任意の関数（例：os.system）を呼べるため、攻撃者のデータを読み込むと攻撃者のコードが動きます。JSON のようなデータ専用の形式を使い、内容を検証しましょう。' },
        { q: 'Cookie のエンコードと署名の違いは何ですか？', a: 'エンコード（base64）は形式を変えるだけで、誰でもデコードして編集できます。署名は秘密鍵で作ったタグを付けるので、どんな変更も検出できます。' }]
    },
    'logging-monitoring': {
      facts: [['セキュリティイベント', 'ログイン、ログイン失敗、アクセス拒否、管理者による変更、入力検証の失敗'],
        ['構造化ログ', 'ツールで検索・集計できる、キーと値（JSON）の行'],
        ['アラートのしきい値', '「5 分間にログイン失敗 40 件」のように、人を起こすルール'],
        ['SIEM', 'セキュリティ情報・イベント管理：ログを集め、検知ルールを実行する']],
      pitfalls: ['保存すべきでないパスワード、トークン、個人データをログに残す。',
        '頻繁に鳴りすぎて無視されるアラート（アラート疲れ）。',
        '攻撃されたサーバーにだけ保存され、侵入者が消せてしまうログ。',
        '当番がおらず、アラートが月曜まで放置される。'],
      uses: ['ログインの急増、1 人のユーザーからの大量の 403、新しい管理者アカウントの検知ルール。',
        'インシデント調査：時刻が同期された集中ログから、何が起きたかを再構成する。',
        '規制対象データへのアクセスの監査証跡。'],
      interview: [{ q: 'セキュリティログの 1 行には何を含めるべきですか？', a: 'いつ（UTC 時刻）、どのイベントか、誰が（ユーザー ID）、どこから（IP や端末）、どのリソースに、結果はどうだったか。パスワード、セッショントークン、カード番号は決して含めません。' },
        { q: 'アラート疲れはどう防ぎますか？', a: '実データでしきい値を調整し、関連するイベントを 1 つのアラートにまとめ、各アラートに担当者と手順書を付け、誰も対応しないアラートは削除します。' }]
    },
    'insecure-design': {
      facts: [['脅威モデリング', '設計中に、何が起こりうるか、どれほど悪いか、どう対処するかを問うこと'],
        ['悪用ケース', '攻撃者の側から書いたユーザーストーリー：「攻撃者として、1 枚のクーポンを 2 回使う」'],
        ['競合状態（レースコンディション）', '2 つのリクエストが確認と更新の間に割り込み合い、ルールが破られること'],
        ['STRIDE', '脅威のチェックリスト：なりすまし、改ざん、否認、情報漏えい、サービス妨害、権限昇格']],
      pitfalls: ['ブラウザからの値を信じる：価格、数量、割引、完了済みの手順。',
        'トランザクションやアトミックな更新のない「確認してから実行」のコード。',
        'コードが完成してからのセキュリティレビュー。その時点では設計変更が高くつく。',
        'お金がかかる・情報が分かる操作に上限がない（ギフトカード確認、SMS 送信）。'],
      uses: ['新機能ごとに短い脅威モデリングの場を持ち、設計と一緒に記録する。',
        '悪用ケースを受け入れ基準と自動テストに加える。',
        '実績のある安全なパターンを再利用する：サーバー側の価格決定、冪等キー、アトミックなカウンター。'],
      interview: [{ q: '安全でない設計は、実装のバグとどう違いますか？', a: '実装のバグは、正しいルールを誤ってコードにしたものです。安全でない設計は、ルールがそもそも定義されていないので、完璧なコードでも安全ではありません。設計を変えて直します。' },
        { q: '並行リクエストでクーポンが 2 回使われるのをどう防ぎますか？', a: '利用をアトミックにします：1 つの UPDATE … WHERE used = 0（または一意制約）を使い、ちょうど 1 行が変わったときだけ割引を適用します。' }]
    }
  });
})();
