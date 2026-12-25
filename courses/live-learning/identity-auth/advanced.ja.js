/* Identity & Auth track: Advanced (level 'adv'): refresh rotation, single sign-on, RBAC/ABAC, passkeys.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Uses the IDAU kit from core.js: one draw(a, k) per lesson paints the full end state of step k.
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.IDAU, kv = K.kv, chk = K.chk, comma = K.comma;
  var S = [];

  /* ======================= 9. Refresh tokens, rotation and reuse detection ======================= */
  (function () {
    var L = new K.L('idau-rf-');
    var ACCESS = 15, REFRESH_DAYS = 30, SPAN = 60;           /* minutes; timeline is one hour */
    var AT = [[0, 15], [15, 30], [30, 45]];                   /* access token lifetimes */
    var RT = [0, 15, 30];                                     /* refresh token issue times */
    var ATTACK = 40, FAIL = 45;
    chk(AT.every(function (s) { return s[1] - s[0] === ACCESS; }) && RT[1] === AT[0][1] && ATTACK > RT[2] && ATTACK < AT[2][1] &&
      FAIL === AT[2][1] && REFRESH_DAYS * 24 * 3600 === 2592000, 'refresh');
    var px = function (m) { return 60 + m * 680 / SPAN; };

    var draw = function (a, k) {
      var on = ['ax', 'la', 'x0', 'x1', 'x2', 'x3', 'x4', 'a0'];
      if (k >= 1) on.push('lr', 'r0', 'fam', 'res');
      if (k >= 2) on.push('a1', 'r1');
      if (k >= 3) on.push('a2', 'r2');
      if (k >= 4) on.push('lx', 'atk');
      if (k >= 6) on.push('fl');
      if (k <= 8) on.push('n'); else on.push('m');
      L.paint(a, on);
      var NAMES = ['有効', '使用済み', '失効'], TN = ['green', 'gray', 'red'];
      var st = [k >= 2 ? 1 : 0, k >= 5 ? 2 : k >= 3 ? 1 : 0, k >= 5 ? 2 : 0];
      st.forEach(function (s, i) { L.text(a, 'f' + i, NAMES[s]); L.tone(a, 'f' + i + ' r' + i, TN[s]); });
      L.tone(a, 'fam', k >= 5 ? 'red' : 'purple');
      L.tone(a, 'a2', k === 7 ? 'amber' : 'blue');
      L.cls(a, 'a2', 'glow', k === 7);
      L.text(a, 'rt', [
        'AT1 と一緒に refresh_token RT1 を発行', 'AT1 と一緒に refresh_token RT1 を発行', 'refresh(RT1) → AT2 + RT2 · RT1 は使用済み', 'refresh(RT2) → AT3 + RT3 · RT2 は使用済み',
        '攻撃者が RT2 のコピーを持っている', '<span class="idau-no">refresh(RT2) → 再利用を検知: ファミリーを失効</span>',
        '<span class="idau-no">refresh(RT3) → 無効 · 再ログイン</span>', '盗まれたアクセストークン: 長くても 45 分まで有効',
        'リフレッシュトークン: 保存時はハッシュ化、クライアントに紐付け', 'リフレッシュトークン: 保存時はハッシュ化、クライアントに紐付け'][k]);
      if (k === 2) L.send(a, 'r0', 'r1', 'RT1', '');
      if (k === 3) L.send(a, 'r1', 'r2', 'RT2', '');
      if (k === 5) L.send(a, 'atk', 'fam', 'RT2 again', 'bad');
      var notes = [
        ['blue', 'アクセストークンは API がローカルで検証するので、途中で取り消しにくいです。短く保ちます: <b>' + ACCESS + ' 分</b>。'],
        ['purple', 'リフレッシュトークンは認可サーバーにだけ送り、API には送りません。ここでは最長 ' + REFRESH_DAYS + ' 日有効です。'],
        ['green', 'ローテーション: リフレッシュのたびに<b>新しい</b>リフレッシュトークンを返し、古いものは引退させます。'],
        ['green', '1 つのファミリーは 1 本の鎖: RT1 → RT2 → RT3。使えるのは最新の 1 つだけです。'],
        ['amber', 'RT2 のコピーがデバッグログに漏れました。攻撃者がそれを試す時点（分）: ' + ATTACK + '.'],
        ['red', 'RT2 はすでに使用済みです。2 回目の使用は 2 者が持っていることを意味し、サーバーはどちらが本物か分からないので、すべて失効させます。'],
        ['amber', '本物のアプリも巻き込まれ、再ログインが必要になります。攻撃者を締め出すための代償です。'],
        ['amber', 'リフレッシュトークンを失効しても、すでに渡したアクセストークンは取り戻せません。その有効期間が露出の窓です。'],
        ['blue', 'ブラウザでは、リフレッシュトークンをページの JavaScript から遠ざけます。サーバー側（BFF）に置き、Cookie を使います。']
      ];
      if (k <= 8) L.note(a, 'n', notes[k][0], notes[k][1]);
    };

    var html = L.I('ax', 60, 52, '', { w: 680, h: 4, cls: 'idau-tl' }) +
      [0, 15, 30, 45, 60].map(function (m, i) { return L.I('x' + i, px(m) - 30, 24, m + ' 分', { w: 60, cls: 'idau-lbl', style: 'text-align:center' }); }).join('') +
      L.I('la', 20, 66, 'アクセストークン', { cls: 'idau-lbl' }) +
      AT.map(function (s, i) { return L.I('a' + i, px(s[0]) + 2, 82, 'AT' + (i + 1), { w: px(s[1]) - px(s[0]) - 4, cls: 'idau-span blue' }); }).join('') +
      L.I('lr', 20, 118, 'リフレッシュトークン', { cls: 'idau-lbl' }) +
      RT.map(function (m, i) { return L.I('r' + i, px(m) + 2, 134, 'RT' + (i + 1), { cls: 'idau-chip green' }); }).join('') +
      L.I('lx', 20, 160, '攻撃者', { cls: 'idau-lbl' }) +
      L.I('atk', px(ATTACK) - 50, 174, 'RT2 のコピー', { w: 100, cls: 'idau-chip red', style: 'text-align:center' }) +
      L.I('fl', px(FAIL) + 6, 134, 'RT3 が失敗', { cls: 'idau-chip red' }) +
      L.I('fam', 20, 208, '<div class="hd">ファミリー F-77（Aki のノート PC）</div><div class="idau-b">' +
        [0, 1, 2].map(function (i) { return kv('RT' + (i + 1), L.span('f' + i, '有効', 'idau-st')); }).join('') + '</div>', { w: 360, h: 130, cls: 'card purple idau-tight' }) +
      L.I('res', 400, 208, '<div class="hd">認可サーバー</div><div class="idau-b">' + L.span('rt', '') + '</div>', { w: 380, h: 130, cls: 'card gray' }) +
      L.noteBox('n', 20, 348, 760, 44) +
      L.moral('m', '短いアクセストークン + ローテーションするリフレッシュトークン = 小さく、検知できる漏えい');

    S.push({
      level: 'adv', id: 'refresh-rotation', title: 'リフレッシュトークンとローテーション', pillar: '有効期間', file: 'refresh.py',
      tag: '短いアクセストークンで被害を抑え、<b>ローテーションするリフレッシュトークン</b>でログインを保ちつつ、盗まれたトークンを警報に変えます。',
      code: [
        'import secrets',
        '',
        'ACCESS_TTL = 15 * 60           # seconds',
        'REFRESH_TTL = 30 * 24 * 3600   # 30 days',
        'TOKENS = {}   # refresh token -> {family, used}',
        '',
        'def issue(family):',
        '    rt = "rt-" + secrets.token_hex(4)',
        '    TOKENS[rt] = {"family": family, "used": False}',
        '    return {"access_ttl": ACCESS_TTL, "refresh": rt}',
        '',
        'def refresh(rt):',
        '    rec = TOKENS.get(rt)',
        '    if rec is None:',
        '        return "invalid"',
        '    if rec["used"]:              # second use = theft',
        '        for r in TOKENS.values():',
        '            if r["family"] == rec["family"]:',
        '                r["used"] = True  # revoke family',
        '        return "reuse detected: family revoked"',
        '    rec["used"] = True           # rotation: one use',
        '    return issue(rec["family"])',
        '',
        'rt1 = issue("F-77")["refresh"]',
        'rt2 = refresh(rt1)["refresh"]   # rotation',
        'print(refresh(rt1))   # reuse detected: family revoked'
      ].join('\n'),
      html: html,
      steps: L.steps(draw, [
        [[2], '長寿命のアクセストークンは危険です。漏れると期限まで使えてしまいます。だからアクセストークンは<b>短く</b>、ここでは 15 分にします。'],
        [[3, 6, 7, 8, 9], '15 分ごとにログインしたい人はいません。<b>リフレッシュトークン</b>があれば、アプリは新しいアクセストークンを黙って取得できます。'],
        [[11, 12, 20, 21], '15 分の時点で、アプリは RT1 を新しいアクセストークン<b>と新しいリフレッシュトークン</b>に交換します。RT1 は使い切り。これが<b>ローテーション</b>です。'],
        [[20, 21], '30 分の時点で RT2 を RT3 に交換します。リフレッシュトークンはどれも<b>1 回</b>しか使えません。'],
        [[15], '攻撃者が漏れたログから RT2 を先にコピーしていたとします。40 分の時点で使おうとします。'],
        [[15, 16, 17, 18, 19], 'RT2 は使用済みなので、2 回目の使用は<b>コピーが存在する証拠</b>です。サーバーはアプリの RT3 も含めてファミリー全体を失効させます。'],
        [[13, 14], '45 分の時点で本物のアプリのリフレッシュも失敗し、Aki は再ログインします。一度は面倒ですが、盗んだ側は締め出されます。'],
        [[2], '盗んだ側がすでに得たアクセストークンは、期限まで使えます。その窓が<b>最長 15 分</b>であることが、アクセストークンを短く保つ理由です。'],
        [[4], 'リフレッシュトークンはパスワードのように扱います。サーバーではハッシュ化し、クライアントではページの JavaScript から届かない場所に置きます。'],
        [[20], '短命のアクセス、1 回限りのリフレッシュ、再利用ならファミリーごと失効。']
      ])
    });
  })();

  /* ======================= 10. Single sign-on ======================= */
  (function () {
    var L = new K.L('idau-ss-');
    var APPS = ['wiki', 'expense', 'mail'];
    var prompts = 0, idp = false, opened = [];
    APPS.forEach(function (app) { if (!idp) { prompts++; idp = true; } opened.push(app); });
    chk(prompts === 1 && opened.length === 3, 'sso');
    var AX = [20, 285, 550];

    var draw = function (a, k) {
      var on = ['br', 'pc', 'p0', 'p1', 'p2'];
      if (k >= 1) on.push('idp', 'w0', 'w1', 'w2');
      if (k <= 8) on.push('n'); else on.push('m');
      L.paint(a, on);
      var signed = [k >= 3 && k !== 7, k >= 4, k >= 5];
      APPS.forEach(function (app, i) {
        var t = k === 0 ? '個別のパスワード' : k === 6 && signed[i] ? '期限まではセッションが残る' : signed[i] ? '✓ aki としてサインイン済み' : k === 7 && i === 0 ? 'サインアウト（アプリのみ）' : 'IdP を信頼';
        L.text(a, 's' + i, t);
        L.tone(a, 'p' + i, k === 6 && signed[i] ? 'amber' : signed[i] ? 'green' : k === 7 && i === 0 ? 'amber' : 'gray');
      });
      L.text(a, 'pn', k === 0 ? '3' : String(k >= 2 ? 1 : 0));
      L.text(a, 'pl', k === 0 ? 'SSO なしのパスワード数' : 'ログイン要求');
      L.text(a, 'is', k === 6 ? '<span class="idau-no">aki: 無効化済み</span>' : k >= 2 ? 'セッション: aki · 8 時間' : 'セッションなし');
      L.text(a, 'pr', k === 8 ? 'SAML 2.0 · OIDC' : k === 2 ? 'パスワード + MFA' : '全アプリで 1 回のログイン');
      L.tone(a, 'idp', k === 6 ? 'red' : k === 2 ? 'amber' : 'purple');
      var ck = ['—'];
      if (k >= 2) ck = ['idp-session'];
      if (k >= 3 && k !== 7) ck.push('wiki');
      if (k >= 4) ck.push('expense');
      if (k >= 5) ck.push('mail');
      L.text(a, 'ck', ck.join(' · '));
      if (k === 2) L.send(a, 'p0', 'idp', 'リダイレクト', '');
      if (k === 3) L.send(a, 'idp', 'p0', '署名付きの応答', 'ok');
      if (k === 4) L.send(a, 'idp', 'p1', '入力なし', 'ok');
      if (k === 5) L.send(a, 'idp', 'p2', '入力なし', 'ok');
      var notes = [
        ['gray', '3 つのアプリに 3 つのパスワード DB、3 つのサインイン画面。退職者が出たとき IT が覚えておく場所も 3 つです。'],
        ['purple', '各アプリは IdP に一度だけ登録され（クライアント ID または SAML メタデータ）、IdP の署名鍵を信頼します。'],
        ['amber', 'パスワードと MFA の入力は IdP でだけ行います。IdP は自分のドメインにセッション Cookie を設定します。'],
        ['green', 'Wiki は応答の署名・発行者・受信者・有効期限を確認してから、自分のセッション Cookie を設定します。'],
        ['green', 'サイレントサインイン: ブラウザは IdP を訪れますが、IdP のセッションが有効なので何も入力しません。'],
        ['green', 'セッションは 4 つあります。IdP に 1 つ、各アプリに 1 つずつ。それぞれ有効期間が違います。'],
        ['red', 'IdP で一度無効化します。長いセッションを持つアプリは、バックチャネルログアウトに対応するか、こまめに再確認します。'],
        ['amber', 'Wiki からはサインアウトしましたが、IdP のセッションは生きています。Wiki を開き直すとそのままサインインされます。'],
        ['purple', 'SAML はブラウザ経由で XML のアサーションを送り、OIDC は JWT の ID トークンを送ります。どちらも署名付きの「これは aki です」を運びます。']
      ];
      if (k <= 8) L.note(a, 'n', notes[k][0], notes[k][1]);
    };

    var html = LL.svg(AX.map(function (x, i) {
      var cx = x + 115;
      return L.W('w' + i, 'M ' + cx + ' 232 L ' + (400 + (i - 1) * 40) + ' 140', { marker: 'none', cls: 'dashed' });
    }).join('')) +
      L.I('br', 20, 14, '<div class="hd">ブラウザ</div><div class="idau-b">Cookie<div class="idau-tok" style="margin-top:4px">' + L.span('ck', '—') + '</div></div>', { w: 230, h: 120, cls: 'card blue' }) +
      L.I('idp', 285, 14, '<div class="hd">ID プロバイダー</div><div class="idau-b">Sakura ID<br>' + L.span('is', '') + '<br>' + L.span('pr', '') + '</div>', { w: 230, h: 120, cls: 'card purple' }) +
      L.I('pc', 550, 14, '<div class="hd">回数</div><div class="idau-big">' + L.span('pn', '0') + '</div><div class="idau-b">' + L.span('pl', '') + '</div>', { w: 230, h: 120, cls: 'card amber' }) +
      APPS.map(function (app, i) {
        return L.I('p' + i, AX[i], 236, '<div class="hd">' + ['Wiki', '経費ツール', 'メール'][i] + '</div><div class="idau-b">' + L.span('s' + i, '') + '</div>', { w: 230, h: 96, cls: 'card gray' });
      }).join('') +
      L.noteBox('n', 20, 342, 760, 50) +
      L.moral('m', 'SSO: ID プロバイダー 1 つ、ログイン 1 回、アクセスを止める場所も 1 つ');

    S.push({
      level: 'adv', id: 'sso-federation', title: '複数アプリのシングルサインオン', pillar: 'SSO', file: 'sso.py',
      tag: '<b>シングルサインオン</b>では、多くのアプリが 1 つの ID プロバイダーを信頼します。ユーザーのログインは 1 回、IT がアクセスを止める場所も 1 つです。',
      code: [
        'IDP_SESSION = {}   # at the IdP: browser -> user',
        'APP_SESSIONS = {"wiki": {}, "expense": {}, "mail": {}}',
        'prompts = 0',
        '',
        'def open_app(app, browser):',
        '    global prompts',
        '    if browser in APP_SESSIONS[app]:',
        '        return app + ": already signed in"',
        '    # redirect to the IdP (OIDC or SAML)',
        '    if browser not in IDP_SESSION:',
        '        prompts += 1          # password + MFA, once',
        '        IDP_SESSION[browser] = "aki"',
        '    user = IDP_SESSION[browser]   # IdP vouches',
        '    APP_SESSIONS[app][browser] = user  # own session',
        '    return app + ": signed in as " + user',
        '',
        'for app in ["wiki", "expense", "mail"]:',
        '    print(open_app(app, "laptop-1"))',
        'print("login prompts:", prompts)   # 1, not 3'
      ].join('\n'),
      html: html,
      steps: L.steps(draw, [
        [[1], 'Sakura Systems の社員は Wiki、経費ツール、メールを使います。SSO がないと、パスワード 3 つ、ログイン 3 回、退職者を削除する場所も 3 つです。'],
        [[8], '<b>シングルサインオン</b>では、どのアプリも 1 つの <b>ID プロバイダー</b>（IdP）を信頼します。アプリはパスワードを見ず、IdP の署名付きの応答を受け入れます。'],
        [[4, 6, 8, 9, 10, 11], 'Aki が Wiki を開きます。セッションがないので IdP にリダイレクトされ、そこでパスワードと MFA コードを入力します: <b>入力 1 回目</b>。'],
        [[12, 13, 14], 'IdP は Wiki に署名付きの証明を送ります。<b>ID トークン</b>（OIDC）か <b>SAML アサーション</b>です。Wiki はそれから自分のセッションを作ります。'],
        [[9, 12, 13], '次に経費ツールを開きます。こちらも IdP にリダイレクトしますが、IdP にはもうセッションがあるので、すぐに応答します: <b>入力なし</b>。'],
        [[16, 17, 18], 'メールも同じです。アプリは 3 つ、ログイン入力は<b>1 回</b>。'],
        [[0], 'Aki が退職したら、IT は IdP で一度だけ無効化し、新しいサインインはどこでも失敗します。既存のアプリのセッションは期限まで残ります。'],
        [[1, 6, 7], '1 つのアプリからのログアウトは<b>そのアプリの</b>セッションしか終わらせません。すべてを終えるには IdP のセッションも終わらせます（シングルログアウト）。'],
        [[8], 'この役目を担うプロトコルは 2 つ: <b>SAML 2.0</b>（XML、企業向けアプリで長く一般的）と <b>OpenID Connect</b>（JSON と JWT、新しいアプリで一般的）です。'],
        [[2, 18], 'ログイン 1 回、アプリはたくさん、アクセスのスイッチは 1 つ。']
      ])
    });
  })();

  /* ======================= 11. Roles, attributes and scopes ======================= */
  (function () {
    var L = new K.L('idau-rb-');
    var PERMS = ['閲覧', '作成', '承認'];
    var ROLE = { viewer: [1, 0, 0], clerk: [1, 1, 0], manager: [1, 1, 1] };
    var ROLES = ['viewer', 'clerk', 'manager'];
    var USERS = [['ben', 'clerk', 'sales'], ['chie', 'manager', 'sales'], ['dai', 'manager', 'hr']];
    var INV = { dept: 'sales', by: 'ben', amount: 320000 }, BIG = 620000, LIMIT = 500000;
    /* per user: [role ok, same dept, not creator, under limit] for an amount */
    var evalU = function (u, amount) {
      var r = ROLE[u[1]][2] === 1;
      return [r, u[2] === INV.dept, u[0] !== INV.by, amount <= LIMIT];
    };
    var allow = function (amount) { return USERS.filter(function (u) { return evalU(u, amount).every(Boolean); }).map(function (u) { return u[0]; }); };
    chk(allow(INV.amount).join() === 'chie' && allow(BIG).length === 0, 'rbac-abac');
    var yen = function (n) { return '¥' + comma(n); };
    var mark = function (ok) { return ok ? '<span class="idau-ok">✓</span>' : '<span class="idau-no">✗</span>'; };

    var draw = function (a, k) {
      var on = ['mx'];
      if (k >= 1) on.push('ev');
      if (k >= 3) on.push('inv');
      if (k <= 8) on.push('n'); else on.push('m');
      L.paint(a, on);
      var amount = k === 7 ? BIG : INV.amount;
      L.text(a, 'amt', yen(amount));
      L.tone(a, 'amt', k === 7 ? 'red' : k === 6 ? 'green' : '');
      L.text(a, 'scp', k === 8 ? 'アプリのスコープ: invoice:read' : '');
      var cols = [k >= 2, k >= 4, k >= 5, k >= 6];
      USERS.forEach(function (u, i) {
        var e = evalU(u, amount), dead = false;
        e.forEach(function (ok, c) {
          var show = cols[c] && !dead;
          L.text(a, 'c' + i + c, show ? mark(ok) : cols[c] ? '–' : '');
          if (show && !ok) dead = true;
        });
        var fin = k >= 6 && e.every(Boolean);
        L.text(a, 'f' + i, k >= 6 ? (fin ? (k === 8 ? '<span class="idau-no">アプリ: ✗ スコープ</span>' : '<span class="idau-ok">承認できる</span>') : '<span class="idau-no">不可</span>') : '');
        L.tone(a, 'u' + i, k >= 6 && fin ? (k === 8 ? 'amber' : 'green') : '');
      });
      L.tone(a, 'mr2', k === 2 ? 'amber' : '');
      var notes = [
        ['blue', 'ロール 3 つ、権限 3 つ。会議で見直せるほど小さい表であることが大事です。'],
        ['blue', '人にロールを、ロールに権限を。Ben は担当者、Chie と Dai はマネージャーです。'],
        ['amber', 'ロールだけで見れば、マネージャー 2 人とも承認できます。判定は「approve ∈ 自分のロールの権限」です。'],
        ['gray', '請求書 INV-2207: 部署 sales、作成者 ben、 ' + yen(INV.amount) + '.'],
        ['red', 'ルール 1（ユーザーとリソースの属性）: Dai は人事部、請求書は営業部のものです。'],
        ['green', 'ルール 2（職務分掌）: 作成者は承認できません。Chie は作成していません。'],
        ['green', 'ルール 3（リクエストの属性）: ' + yen(INV.amount) + ' ≤ ' + yen(LIMIT) + '。結果: <b>Chie のみ</b>。'],
        ['red', yen(BIG) + ' は上限 ' + yen(LIMIT) + ' を超えるので、どのマネージャーも通りません。部長へエスカレーションします。'],
        ['amber', '実際の権限 = <b>ユーザー</b>ができること ∩ <b>アプリ</b>に許可されたこと。invoice:read では承認できません。']
      ];
      if (k <= 8) L.note(a, 'n', notes[k][0], notes[k][1]);
    };

    var mx = '<table class="idau-mx"><tr><th>ロール</th>' + PERMS.map(function (p) { return '<th>' + p + '</th>'; }).join('') + '</tr>' +
      ROLES.map(function (r) { return '<tr><td>' + r + '</td>' + ROLE[r].map(function (v, j) { return '<td' + (j === 2 ? ' id="idau-rb-mr' + (r === 'manager' ? '2' : 'x' + r) + '"' : '') + '>' + (v ? '✓' : '–') + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>';
    var heads = ['ユーザー', 'ロール', 'ロールで承認可', '同じ部署', '作成者でない', '≤ ¥500,000', '結果'];
    var ev = '<table class="idau-mx" style="width:100%"><tr>' + heads.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr>' +
      USERS.map(function (u, i) {
        return '<tr id="idau-rb-u' + i + '"><td>' + u[0] + '</td><td>' + u[1] + ' · ' + u[2] + '</td>' +
          [0, 1, 2, 3].map(function (c) { return '<td>' + L.span('c' + i + c, '') + '</td>'; }).join('') + '<td>' + L.span('f' + i, '') + '</td></tr>';
      }).join('') + '</table>';

    S.push({
      level: 'adv', id: 'rbac-abac', title: 'ロール、属性、スコープ', pillar: 'アクセス制御', file: 'policy.py',
      tag: '<b>ロール</b>が大枠の権限を与え、<b>属性</b>（部署・所有者・金額）が難しいケースを決め、<b>スコープ</b>がアプリにできることを制限します。',
      code: [
        'ROLE_PERMS = {',
        '    "viewer":  {"read"},',
        '    "clerk":   {"read", "create"},',
        '    "manager": {"read", "create", "approve"},',
        '}',
        'USERS = {"ben": ("clerk", "sales"),',
        '         "chie": ("manager", "sales"),',
        '         "dai": ("manager", "hr")}',
        '',
        'def rbac(user, perm):',
        '    role, _ = USERS[user]',
        '    return perm in ROLE_PERMS[role]',
        '',
        'def abac(user, perm, inv):',
        '    role, dept = USERS[user]',
        '    if not rbac(user, perm):',
        '        return False',
        '    if perm == "approve":',
        '        return (dept == inv["dept"]          # rule 1',
        '                and user != inv["created_by"]  # 2',
        '                and inv["amount"] <= 500_000)  # 3',
        '    return True',
        '',
        'inv = {"dept": "sales", "created_by": "ben",',
        '       "amount": 320_000}                   # yen',
        'print([u for u in USERS if abac(u, "approve", inv)])',
        '# [\'chie\']'
      ].join('\n'),
      html:
        L.I('mx', 20, 12, '<div class="hd">ロール → 権限</div>' + mx, { w: 370, h: 150, cls: 'card blue' }) +
        L.I('inv', 410, 12, '<div class="hd">請求書 INV-2207</div><div class="idau-b">' + kv('dept', 'sales') + kv('created_by', 'ben') +
          kv('amount', L.span('amt', '', 'idau-st')) + '<div style="margin-top:4px">' + L.span('scp', '') + '</div></div>', { w: 370, h: 150, cls: 'card gray' }) +
        L.I('ev', 20, 174, '<div class="hd">誰が承認できる？</div>' + ev, { w: 760, h: 158, cls: 'card purple' }) +
        L.noteBox('n', 20, 342, 760, 50) +
        L.moral('m', '大枠はロール、細部は属性、既定は拒否'),
      steps: L.steps(draw, [
        [[0, 1, 2, 3, 4], '<b>ロールベースのアクセス制御</b>（RBAC）は権限をロールにまとめます。権限を 1 つずつではなく、ロールを人に付与します。'],
        [[5, 6, 7], 'Ben は担当者、Chie と Dai はマネージャーです。異動のときは、ロールの割り当てを 1 つ変えるだけです。'],
        [[9, 10, 11], '請求書を<b>承認</b>できるのは誰？ ロールだけなら Chie と Dai、2 人のマネージャーです。'],
        [[23, 24], 'でもこの請求書は営業部のものです。人事部マネージャーの Dai が営業部の請求書を承認してよいでしょうか？ ロールだけでは決められません。'],
        [[13, 14, 17, 18], '<b>属性ベース</b>のルール（ABAC）は、ユーザー・リソース・リクエストの事実を加えます。ルール 1: 同じ部署。Dai は不合格です。'],
        [[19], 'ルール 2: 自分の請求書は誰も承認できません（職務分掌）。作成したのは Ben なので、Chie は合格です。'],
        [[20, 25, 26], 'ルール 3: マネージャーが承認できるのは ¥500,000 まで。¥320,000 は範囲内なので、答えは<b>Chie のみ</b>です。'],
        [[15, 16, 20], '金額を ¥620,000 に上げると、ルール 3 を通る人はいません。システムはより上位の承認者に回します。'],
        [[11], 'OAuth の<b>スコープ</b>は、<b>アプリ</b>がユーザーの代わりにできることを制限します。invoice:read だけのアプリは、Chie のためでも承認できません。'],
        [[21], 'ロールから始め、明確な属性ルールを少し足し、許可されていないことはすべて拒否します。']
      ])
    });
  })();

  /* ======================= 12. Passkeys ======================= */
  (function () {
    var L = new K.L('idau-pa-');
    var RP = 'https://paperkite.example', FAKE = 'https://paperkite-login.example';
    chk(RP !== FAKE && FAKE.indexOf('paperkite') > 0, 'passkeys');

    var draw = function (a, k) {
      var on = ['dv', 'bw', 'sv'];
      if (k >= 1) on.push('kp');
      if (k === 6) on.push('ph');
      if (k <= 8) on.push('n'); else on.push('m');
      L.paint(a, on);
      L.text(a, 'pk', k >= 2 ? 'aki の公開鍵 ✓' : '鍵は未保存');
      L.text(a, 'ch', k >= 3 && k !== 6 ? 'チャレンジ 7f3a…c2（ランダム 32 バイト）' : k === 6 ? 'チャレンジ 91be…0d' : '');
      L.text(a, 'vr', k === 5 || k === 7 || k === 8 ? '<span class="idau-ok">✓ 署名は有効: aki がサインイン</span>' : k === 6 ? '<span class="idau-no">署名は届かない</span>' : '');
      L.text(a, 'og', k === 6 ? FAKE : RP);
      L.tone(a, 'og', k === 6 ? 'red' : k >= 4 ? 'green' : '');
      L.text(a, 'ds', k === 6 ? '<span class="idau-no">このサイト用のパスキーはない</span>' : k >= 4 ? '署名済み: チャレンジ + オリジン' : k >= 1 ? 'ロック解除: 指紋または PIN' : '');
      L.text(a, 'kpt', k === 7 ? 'Aki の端末間で同期、または 1 本のハードウェアキーに保管' : '秘密鍵 🔑 paperkite.example 専用');
      L.tone(a, 'sv', k === 5 ? 'green' : 'gray');
      L.tone(a, 'bw', k === 6 ? 'red' : 'blue');
      if (k === 2) L.send(a, 'kp', 'sv', '公開鍵', 'ok');
      if (k === 3) L.send(a, 'sv', 'dv', 'チャレンジ', '');
      if (k === 4) L.send(a, 'dv', 'sv', '署名', 'ok');
      var notes = [
        ['red', 'パスワードも 6 桁のコードも、間違ったサイトに入力できてしまいます。'],
        ['blue', 'サイトごとに新しい鍵ペア。秘密鍵は端末やその安全なハードウェアが、ローカルのロック解除の奥で保管します。'],
        ['green', 'サーバーが持つのは公開鍵とクレデンシャル ID。漏れても誰もサインインできません。'],
        ['blue', '毎回新しいチャレンジ: 盗んだ署名は次のログインでは役に立ちません。'],
        ['green', 'ブラウザが本当のオリジンを署名対象に加えます。ページは自分の場所を偽れません。'],
        ['green', '保存した公開鍵で検証しました。共有の秘密は入力も送信も保存もしていません。'],
        ['red', 'そっくりなドメイン → 違うオリジン → 認証器はパスキーを出しません。フィッシングするものがありません。'],
        ['purple', '同期パスキーならスマホをなくしても大丈夫。端末に固定のセキュリティキーは管理者や高リスクの社員向きです。'],
        ['amber', 'アカウント回復を強く保ちます（2 つ目のパスキー、確認済みのサポート手順）。弱いリセット手順は効果を台無しにします。']
      ];
      if (k <= 8) L.note(a, 'n', notes[k][0], notes[k][1]);
    };

    S.push({
      level: 'adv', id: 'passkeys', title: 'パスキーと WebAuthn', pillar: 'パスワードレス', file: 'passkey.py',
      tag: '<b>パスキー</b>は 1 つのサイト専用の鍵ペアです。端末が新しいチャレンジに署名し、その署名は<b>本物のオリジン</b>でしか通用しません。',
      code: [
        'import hashlib, secrets',
        '',
        '# Stand-ins: real authenticators use an asymmetric',
        '# key pair (often ECDSA P-256) in secure hardware.',
        'def make_keypair():   return "priv-1", "pub-1"',
        'def sign(priv, data): return hashlib.sha256(data).hexdigest()',
        'def verify(pub, data, sig): return sig == sign(None, data)',
        '',
        '# registration: a key pair for THIS site only',
        'priv, pub = make_keypair()',
        'SERVER_KEYS = {"aki": pub}   # no shared secret',
        '',
        '# login: a fresh random challenge',
        'challenge = secrets.token_bytes(32)',
        'def authenticator(origin, challenge):',
        '    if origin != "https://paperkite.example":',
        '        return None          # no key for that site',
        '    return sign(priv, origin.encode() + challenge)',
        '',
        'o = "https://paperkite.example"',
        'sig = authenticator(o, challenge)',
        'print(verify(SERVER_KEYS["aki"], o.encode() + challenge, sig))',
        'print(authenticator("https://paperkite-login.example", challenge))'
      ].join('\n'),
      html:
        L.I('dv', 20, 14, '<div class="hd">Aki のスマホ</div><div class="idau-b">認証器<br>' + L.span('ds', '') + '</div>', { w: 240, h: 200, cls: 'card green' }) +
        L.I('kp', 34, 120, L.span('kpt', ''), { w: 212, h: 80, cls: 'idau-note purple' }) +
        L.I('bw', 290, 14, '<div class="hd">ブラウザ</div><div class="idau-b">伝えるオリジン:<div style="margin-top:6px">' + L.span('og', '', 'idau-st') + '</div></div>', { w: 220, h: 200, cls: 'card blue' }) +
        L.I('sv', 540, 14, '<div class="hd">PaperKite サーバー</div><div class="idau-b">' + L.span('pk', '') + '<div style="margin-top:8px">' + L.span('ch', '') + '</div><div style="margin-top:8px">' + L.span('vr', '') + '</div></div>', { w: 240, h: 200, cls: 'card gray' }) +
        L.I('ph', 290, 226, '<div class="hd">そっくりページ</div><div class="idau-b">paperkite-login.example が Aki に「サインイン」を求める</div>', { w: 220, h: 96, cls: 'card red' }) +
        L.noteBox('n', 20, 334, 760, 54) +
        L.moral('m', 'パスキーはフィッシングに強い: 鍵は自分のサイトにしか応えない'),
      steps: L.steps(draw, [
        [[0], 'パスワードもワンタイムコードも偽サイトに入力できてしまいます。WebAuthn 標準に基づく<b>パスキー</b>は、それらを鍵ペアに置き換えます。'],
        [[8, 9], '登録時、Aki の端末は<b>このサイト専用</b>の鍵ペアを作ります。秘密鍵は端末に残り、指紋か PIN で使えるようになります。'],
        [[10], 'サーバーが保存するのは<b>公開鍵</b>だけ。DB が漏れても、攻撃者がサインインに使えるものはありません。'],
        [[12, 13], 'ログイン時、サーバーは新しいランダムな<b>チャレンジ</b>を送るので、古い応答は再利用できません。'],
        [[14, 17, 19, 20], 'ローカルのロック解除のあと、端末はチャレンジと<b>サイトのオリジン</b>をまとめて署名します。オリジンはページではなくブラウザが渡します。'],
        [[21], 'サーバーは保存した公開鍵で署名を検証します。有効なら、秘密を入力せずに Aki はログインできます。'],
        [[15, 16, 22], 'そっくりサイトでは、ブラウザは本当のオリジン <b>paperkite-login.example</b> を伝えます。そのサイト用のパスキーはないので、盗むものも中継するものもありません。'],
        [[2, 3], 'パスキーはプラットフォームのアカウントを通じて本人の端末間で同期できます。厳しい用途では 1 本のハードウェアセキュリティキーに留めます。'],
        [[8], '端のケースを計画します: アカウント回復、端末の紛失、共用 PC。回復手段がいちばん弱い入口になるので、そこを守ります。'],
        [[14, 15], 'サイトごとの鍵ペア、新しいチャレンジ、ブラウザが確認するオリジン。']
      ])
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'refresh-rotation': {
      facts: [['アクセストークン', '短命（数分）、API に送る、通常はローカルで検証'],
        ['リフレッシュトークン', '長めの寿命、新しいアクセストークンを得るため認可サーバーにだけ送る'],
        ['ローテーション', 'リフレッシュのたびに新しいリフレッシュトークンを返し、古いものを無効にする'],
        ['再利用の検知', '使用済みのリフレッシュトークンが再提示されたら → トークンファミリー全体を失効'],
        ['失効 / イントロスペクション', 'RFC 7009 はトークンを失効させ、RFC 7662 は API がトークンがまだ有効か問い合わせる方法']],
      pitfalls: ['リフレッシュが「面倒そう」だからと、長寿命（数日）のアクセストークンにする。',
        'リフレッシュトークンを localStorage に置き、注入されたスクリプトに読まれる。',
        '再利用検知のないローテーション: 盗んだ側とアプリが早い者勝ちになるだけ。',
        'ブラウザは消すが、サーバーのリフレッシュトークンは有効なまま残すログアウト。'],
      uses: ['アクセストークンは数分でも、何週間もログイン状態を保つモバイルアプリ。',
        'トークンが新しい国から現れたらファミリーを失効させるリスク判定システム。'],
      interview: [{ q: '失効の仕組みがあるのに、なぜアクセストークンを短くするのですか？', a: '自己完結型のアクセストークンはローカルで検証されるので、API はイントロスペクションを呼ばない限り失効に気づきません。短い有効期間なら、毎回の通信なしで漏えいの被害を抑えられます。' },
        { q: 'リフレッシュトークンが盗まれたら、ローテーションでは何が起きますか？', a: '盗んだ側かアプリのどちらかが先に使います。もう一方が同じトークンを出すと、サーバーは再利用を検知してファミリーを失効させ、再ログインを強制して盗んだ側を締め出します。' }]
    },
    'sso-federation': {
      facts: [['IdP', 'ID プロバイダー: ユーザーを認証し、署名付きのアサーションやトークンを発行する'],
        ['SP / RP', 'サービスプロバイダー（SAML）またはリライングパーティー（OIDC）: IdP を信頼するアプリ'],
        ['SAML 2.0', 'XML ベースのフェデレーション標準。企業向け SaaS で一般的'],
        ['OpenID Connect', 'OAuth 2.0 の上の JSON/JWT による ID レイヤー。Web やモバイルで一般的'],
        ['シングルログアウト', 'IdP と全アプリのセッションを終わらせること。OIDC のバックチャネルログアウトはその方法の 1 つ']],
      pitfalls: ['IdP の変更を無視する長いアプリセッションのせいで、無効化されたユーザーが何日も使い続ける。',
        'SAML 署名を正しく検証しない（署名ラッピング攻撃）。保守されているライブラリを使う。',
        'SSO と並べてローカルパスワードも許し、退職処理で漏れる。'],
      uses: ['社員が 1 つのアカウントと MFA で何十もの SaaS にサインインする。',
        '企業顧客向けに「お客様の IdP で SSO」を提供する B2B SaaS。'],
      interview: [{ q: '退職処理のあとも、無効化したユーザーがアクセスできてしまうのはなぜですか？', a: 'アプリは自分のセッションやリフレッシュトークンを持っています。IdP での無効化は新しいログインを止めるだけなので、短いセッション、バックチャネルログアウト、SCIM による削除、定期的な再確認が必要です。' },
        { q: '新しいアプリには SAML と OIDC のどちらを使いますか？', a: '新しい Web やモバイルアプリには、たいてい OIDC のほうが簡単です。ただし SAML を求める企業顧客も多いので、B2B 製品は両方に対応することがよくあります。' }]
    },
    'rbac-abac': {
      facts: [['RBAC', '権限をロールにまとめ、ユーザーにロールを付与する'],
        ['ABAC', 'ユーザー・リソース・操作・状況の属性に対するルール'],
        ['ReBAC', '関係ベース: 「文書を持つチームのメンバー」のような関係をたどってアクセスを決める'],
        ['最小権限', '作業に必要な分だけ付与し、残りは見直して外す'],
        ['職務分掌', '同じものを 1 人で作成と承認の両方はしない']],
      pitfalls: ['ロールの爆発: 例外ごとにロールを作り、誰も理解できなくなる。',
        '1 つのポリシー関数ではなく、散らばった if 文でロールを確認する。',
        '新しい操作で「既定は拒否」を忘れる。'],
      uses: ['ロールと金額で上限を決める経費・購買の承認。',
        'すべてのクエリでテナント ID も絞り込むマルチテナント SaaS。'],
      interview: [{ q: 'RBAC に ABAC を加えるのはどんなときですか？', a: '判断がデータ（所有者、部署、金額、時刻、場所）に左右され、ロールだけで表すとロールが爆発的に増えてしまうときです。' },
        { q: 'OAuth のスコープとユーザーのロールはどう関係しますか？', a: 'スコープはクライアントアプリがユーザーの代わりにできることを制限します。実際の権限は、ユーザーの権限とアプリに許可されたスコープの重なりです。' }]
    },
    'passkeys': {
      facts: [['WebAuthn', '公開鍵クレデンシャルのための W3C のブラウザ API。CTAP と合わせて FIDO2 を構成する'],
        ['リライングパーティー ID', 'クレデンシャルが紐付くドメイン。ブラウザが強制する'],
        ['チャレンジ', 'サーバーが出すランダム値。認証器が署名して新しさを証明する'],
        ['同期型と端末固定型', '同期パスキーはプラットフォームのアカウントを通じて移動し、端末固定の鍵は 1 台から出ない'],
        ['ユーザー検証', '端末上のローカル確認（生体認証または PIN）。生体情報はサーバーに送られない']],
      pitfalls: ['パスキーを完全に迂回できる弱い SMS リセットを残す。',
        '1 アカウントにパスキーを 1 つしか許さず、スマホ紛失がサポート対応になる。',
        '生体情報がサーバーに送られると思い込む。実際は端末に留まる。'],
      uses: ['パスワードやフィッシングされやすいコードをなくす一般向けサインイン。',
        '管理者や経理担当者向けのハードウェアセキュリティキー。'],
      interview: [{ q: 'パスキーがフィッシングに強いのはなぜですか？', a: 'ブラウザが各リクエストを本当のオリジンに結び付け、認証器は一致するリライングパーティー ID のクレデンシャルしか使わないので、そっくりなドメインには署名が渡りません。' },
        { q: 'パスキーのためにサーバーは何を保存しますか？', a: 'クレデンシャル ID、公開鍵、署名カウンターなどのメタデータです。再利用できる秘密はありません。' }]
    }
  });
})();
