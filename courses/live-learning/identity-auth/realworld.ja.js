/* Identity & Auth track: Real world (level 'pro'): a token-leak incident, an enterprise SSO rollout in Japan,
 * and an auth design review for web + mobile.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Uses the IDAU kit from core.js: one draw(a, k) per lesson paints the full end state of step k.
 * People, companies and figures are fictional examples. Legal points are general education, not legal advice. */
(function () {
  'use strict';
  var K = window.IDAU, kv = K.kv, chk = K.chk, comma = K.comma;
  var S = [];

  /* ======================= 13. Incident: tokens in the logs ======================= */
  (function () {
    var L = new K.L('idau-in-');
    /* log line: [before, secret or '', after] */
    var LOGS = [
      ['10:01 GET /orders auth=', 'Bearer eyJ.aa.bb', ''],
      ['10:02 POST /token ', 'refresh_token=rt-9f3a', ''],
      ['10:02 GET /health', '', ''],
      ['10:03 GET /orders auth=', 'Bearer eyJ.cc.dd', ''],
      ['10:04 POST /token ', 'refresh_token=rt-77c1', '']
    ];
    /* secret: kind (0 access, 1 refresh), logged at (minutes after 10:00) */
    var SEC = [[0, 1], [1, 2], [0, 3], [1, 4]];
    var ACCESS = 15, FOUND = 40;                            /* access token minutes; found at 10:40 */
    var hm = function (m) { return (10 + Math.floor(m / 60)) + ':' + ('0' + (m % 60)).slice(-2); };
    var EXPIRES = SEC.map(function (s) { return s[0] === 0 ? s[1] + ACCESS : null; });
    var nSec = LOGS.filter(function (l) { return l[1]; }).length;
    chk(nSec === 4 && SEC.length === 4 && EXPIRES[0] === 16 && EXPIRES[2] === 18 && EXPIRES[2] < FOUND && hm(FOUND) === '10:40', 'incident');
    var TL = [['10:40', '共有ログでトークンを発見'], ['10:55', '範囲: 期間内に秘密 4 つ'], ['11:10', 'リフレッシュトークンを失効'],
      ['11:40', 'トークンの使用を確認: 悪用なし'], ['13:00', 'マスキングフィルターを導入'], ['2 日目', 'ログのコピーを削除、閲覧者を限定'], ['5 日目', 'アラート追加、非難しない振り返り']];
    var TLAT = [0, 1, 1, 2, 3, 4, 5, 6, 6, 6];               /* last timeline row visible at each step */
    var KIND = ['アクセストークン', 'リフレッシュトークン'];

    var draw = function (a, k) {
      var on = ['lg', 'tl'];
      if (k >= 1) on.push('tb');
      if (k <= 8) on.push('n'); else on.push('m');
      L.paint(a, on);
      LOGS.forEach(function (l, i) {
        if (!l[1]) return;
        L.text(a, 's' + i, k >= 5 ? '[REDACTED]' : l[1]);
        L.cls(a, 's' + i, 'idau-sec', k >= 1 && k < 5);
      });
      TL.forEach(function (t, i) { L.cls(a, 't' + i, 'idau-dim', i > TLAT[k]); L.tone(a, 't' + i, i === TLAT[k] && k < 9 ? 'amber' : ''); });
      SEC.forEach(function (s, i) {
        var st = k < 2 ? '発見' : s[0] === 0 ? '期限切れ ' + hm(EXPIRES[i]) : k >= 3 ? '失効済み' : '有効: 最長 30 日';
        L.text(a, 'x' + i, st);
        L.tone(a, 'x' + i, k < 2 ? 'amber' : s[0] === 0 ? 'gray' : k >= 3 ? 'green' : 'red');
      });
      L.text(a, 'use', k >= 4 ? '使用元はいつもの端末のみ' : '');
      var notes = [
        ['red', '前のスプリントで追加したデバッグ行が、リクエストヘッダーを丸ごと出力していました。ログ基盤は社員 60 人とベンダー 1 社が共有しています。'],
        ['amber', '動く前に測ります: どんな種類の秘密が、いくつ、どの期間に、誰が読めたか。'],
        ['amber', '10:01 と 10:03 に記録されたアクセストークンは、見つかる前の 10:16 と 10:18 に期限切れでした。リフレッシュトークンは違います。'],
        ['green', 'ファミリー単位で失効させれば、漏れたものからローテーション済みのトークンも無効になります。再ログインは 2 人だけ: 低コストです。'],
        ['blue', '報告には証拠が大事: トークンの使用ログ、端末とネットワーク、漏えい期間の前後。'],
        ['green', 'マスキングは各サービスではなく、共有のログライブラリで行います（ヘッダー、トークンの形をした文字列）。'],
        ['blue', '漏れたデータはコピーとして残ります: ベンダーのインデックス、エクスポート、バックアップ。依頼して削除し、確認をもらいます。'],
        ['purple', '検知があれば次はもっと小さく済みます。非難しない振り返りは、誰がミスしたかではなく、何がミスを起こしやすくしたかを問います。'],
        ['amber', '日本では、個人データの漏えいで <b>PPC</b>（個人情報保護委員会）への報告や本人への通知の義務が生じることがあります。早めに法務を巻き込みます。']
      ];
      if (k <= 8) L.note(a, 'n', notes[k][0], notes[k][1]);
    };

    var html =
      L.I('lg', 20, 12, '<div class="hd">共有ログ基盤</div>' + LOGS.map(function (l, i) {
        return '<div class="idau-kv"><b style="text-align:left">' + l[0] + (l[1] ? L.span('s' + i, l[1]) : '') + l[2] + '</b></div>';
      }).join(''), { w: 470, h: 176, cls: 'card gray idau-tight' }) +
      L.I('tb', 20, 198, '<div class="hd">見つかった秘密</div><div class="idau-b">' + SEC.map(function (s, i) {
        return kv(KIND[s[0]] + ' · ' + hm(s[1]), L.span('x' + i, '', 'idau-st'));
      }).join('') + '<small>' + L.span('use', '') + '</small></div>', { w: 470, h: 152, cls: 'card purple idau-tight' }) +
      L.I('tl', 510, 12, '<div class="hd">インシデントの経過</div>' + TL.map(function (t, i) {
        return '<div class="idau-kv" id="idau-in-t' + i + '"><i>' + t[0] + '</i><b style="text-align:right">' + t[1] + '</b></div>';
      }).join(''), { w: 270, h: 338, cls: 'card amber idau-tight' }) +
      L.noteBox('n', 20, 360, 760, 52) +
      L.moral('m', '範囲を確かめ、寿命で封じ込め、原因を直し、次をもっと小さくする', 404);

    S.push({
      level: 'pro', id: 'token-leak-incident', title: 'インシデント: ログの中のトークン', pillar: 'インシデント', file: 'incident.py',
      tag: 'Kumo Logistics が共有ログ基盤で Bearer トークンを見つけました。プロらしく対応します: <b>範囲の確認</b>、<b>トークンの寿命での封じ込め</b>、原因の修正、検知の追加。',
      code: [
        'import re',
        '',
        'LOGS = [',
        '    "10:01 GET /orders auth=Bearer eyJ.aa.bb",',
        '    "10:02 POST /token refresh_token=rt-9f3a",',
        '    "10:02 GET /health",',
        '    "10:03 GET /orders auth=Bearer eyJ.cc.dd",',
        '    "10:04 POST /token refresh_token=rt-77c1",',
        ']',
        'SECRET = re.compile(r"Bearer \\S+|refresh_token=\\S+")',
        '',
        'found = [m for l in LOGS for m in SECRET.findall(l)]',
        'print(len(found))                  # 4 secrets',
        'rts = [f.split("=")[1] for f in found',
        '       if f.startswith("refresh_token=")]',
        'print("revoke:", rts)   # [\'rt-9f3a\', \'rt-77c1\']',
        '',
        'def redact(line):          # the permanent fix',
        '    return SECRET.sub("[REDACTED]", line)',
        '',
        'print(redact(LOGS[1]))',
        '# 10:02 POST /token [REDACTED]'
      ].join('\n'),
      html: html,
      steps: L.steps(draw, [
        [[2, 3, 4, 5, 6, 7, 8], '10:40。Kumo Logistics のセキュリティエンジニアが、共有ログ基盤で <b>Authorization ヘッダー</b>が丸ごと出ているのに気づきます。'],
        [[9, 11, 12], 'まず<b>範囲を確かめます</b>。期間内をスキャンすると、5 行に秘密が 4 つ: アクセストークン 2 つとリフレッシュトークン 2 つです。'],
        [[13, 14], '寿命で優先度を付けます。アクセストークンの寿命は 15 分で、すでに期限切れでした。<b>リフレッシュトークン</b>は最長 30 日有効で、こちらが本当のリスクです。'],
        [[15], '封じ込め: 両方のリフレッシュトークンをファミリーごと失効させます。影響を受けた 2 人は再ログインするだけです。'],
        [[15], '調査: 他の誰かに使われたか？ トークンの使用記録では、リフレッシュはユーザーのいつもの端末からだけでした。'],
        [[17, 18, 20, 21], '症状ではなく原因を直します: 共有ログライブラリに<b>マスキングフィルター</b>を入れ、どのサービスもクレデンシャルを記録できなくします。'],
        [[3, 6], '後始末: ログベンダーが持つコピーも含めて該当エントリーを削除し、生ログを読める人を絞ります。'],
        [[9], '検知を追加: ログ内のトークンの形をした文字列にアラートを出します。そして 1 週間以内に、非難しない振り返りを書きます。'],
        [[0], '個人データが含まれる場合、日本の <b>APPI</b>（個人情報保護法）により個人情報保護委員会への報告が必要になることがあります。法務と公式の情報源を確認しましょう。'],
        [[17, 18], '範囲確認、封じ込め、修正、検知、そして記録。']
      ])
    });
  })();

  /* ======================= 14. Client project: enterprise SSO ======================= */
  (function () {
    var L = new K.L('idau-es-');
    var STAFF = 2400;
    var WAVES = [['IT パイロット', 40, '1〜2 週目'], ['本社', 560, '3〜5 週目'], ['工場', 1800, '6〜10 週目']];
    var total = WAVES.reduce(function (s, w) { return s + w[1]; }, 0);
    var MAP = [['sub', 'external_id'], ['email', 'email'], ['name', 'display_name'], ['groups', 'role']];
    var GROUPS = [['pk-admins', 'admin'], ['pk-staff', 'member']];
    var REQ = ['SSO: SAML 2.0 か OIDC', '先方の IdP で MFA を必須化', '入社・退職を自動で反映', 'サインインの監査ログ', '日本語の画面とメール'];
    var DONE = [2, 8, 5, 8, 7];                               /* step at which each requirement is ticked */
    chk(total === STAFF && WAVES[2][1] / STAFF === 0.75 && REQ.length === DONE.length, 'enterprise-sso');

    var draw = function (a, k) {
      var on = ['br'];
      if (k >= 1) on.push('rq');
      if (k >= 2 && k <= 5) on.push('mp');
      if (k >= 4 && k <= 5) on.push('sc');
      if (k >= 6) on.push('wv');
      if (k <= 8) on.push('n'); else on.push('m');
      L.paint(a, on);
      REQ.forEach(function (r, i) { L.text(a, 'q' + i, k >= DONE[i] ? '<span class="idau-ok">✓</span>' : '☐'); });
      L.tone(a, 'g0 g1', k === 3 ? 'amber' : '');
      L.text(a, 'su', k === 5 ? 'PATCH active=false → <span class="idau-no">ログイン不可</span>' :
        'POST /Users s-0077 · Ito Mei<br>ロール member · 有効 ✓<br><small>電話番号: 破棄（不要）</small>');
      L.tone(a, 'sc', k === 5 ? 'red' : 'green');
      WAVES.forEach(function (w, i) { L.bar(a, 'b' + i, k >= 6 ? w[1] / WAVES[2][1] : 0); });
      var notes = [
        ['gray', '日本の大企業は契約前にセキュリティチェックシートを送ってくることがよくあります。SSO、MFA、監査ログはたいてい項目に入っています。'],
        ['blue', 'チェックシートを確認できるリストにして、先方の IT チームと書面で合意します。'],
        ['purple', 'IdP の安定した ID（sub または NameID）をキーにします。メールは結婚やドメイン移行で変わります。'],
        ['amber', 'アクセス管理は先方の IT チームが IdP で行います。PaperKite はグループを読んでロールに対応付けるだけです。'],
        ['green', 'SCIM（RFC 7643/7644）で入社日より前にユーザーを作ります。PaperKite に不要な項目は保存しません。'],
        ['red', '退職は先方の人事手続き → IdP → SCIM で処理。PaperKite のサポートへのチケットは不要です。'],
        ['blue', '波に分けて影響範囲を限定します。工場は最後: シフト勤務、共用 PC、最多の人数（' + Math.round(100 * WAVES[2][1] / STAFF) + '%).'],
        ['amber', '工場の共用 PC: 短いアイドルタイムアウト、「ログインしたままにする」はなし、大きなサインアウトボタン。'],
        ['red', '緊急用アカウント: SSO の外にローカル管理者を 1 つ、強い MFA、クレデンシャルは封印、使うたびに記録して確認。']
      ];
      if (k <= 8) L.note(a, 'n', notes[k][0], notes[k][1]);
    };

    S.push({
      level: 'pro', id: 'enterprise-sso-rollout', title: '顧客プロジェクト: 日本でのエンタープライズ SSO', pillar: '顧客プロジェクト', file: 'sso_rollout.py',
      tag: '社員 2,400 人のメーカーは、<b>自社の IdP による SSO</b> がある場合だけ PaperKite を導入します。属性の対応付け、プロビジョニング、展開の波、緊急時の入り方を計画します。',
      code: [
        'STAFF = 2400',
        'WAVES = [("IT pilot", 40), ("Head office", 560),',
        '         ("Factories", 1800)]',
        'assert sum(n for _, n in WAVES) == STAFF',
        '',
        '# IdP claim -> PaperKite field (agreed in writing)',
        'MAPPING = {"sub": "external_id", "email": "email",',
        '           "name": "display_name", "groups": "role"}',
        'GROUP_TO_ROLE = {"pk-admins": "admin",',
        '                 "pk-staff": "member"}',
        '',
        'def provision(scim_user):       # SCIM POST /Users',
        '    u = {MAPPING[k]: v for k, v in scim_user.items()',
        '         if k in MAPPING}       # drop the rest',
        '    u["role"] = GROUP_TO_ROLE[u["role"]]',
        '    u["active"] = True',
        '    return u',
        '',
        'def deprovision(u):             # SCIM active=false',
        '    u["active"] = False         # login stops now',
        '    return u',
        '',
        'u = provision({"sub": "s-0077",',
        '    "email": "ito@sakura.example", "name": "Ito Mei",',
        '    "groups": "pk-staff", "phone": "090-0000-0000"})',
        'print(u)',
        'print(deprovision(u)["active"])   # False'
      ].join('\n'),
      html:
        L.card('br', 20, 12, 250, 158, '顧客の要望', '<b>Sakura Systems</b>、メーカー<br>' + comma(STAFF) + ' 人、工場 3 か所<br>' +
          'IdP: 自社のもの（例: Microsoft Entra ID、Okta、HENNGE One）<br>まずセキュリティチェックシート', 'gray') +
        L.I('rq', 290, 12, '<div class="hd">必須要件</div>' + REQ.map(function (r, i) { return kv(r, L.span('q' + i, '☐')); }).join(''), { w: 490, h: 158, cls: 'card blue idau-tight' }) +
        L.I('mp', 20, 182, '<div class="hd">属性の対応付け</div>' + MAP.map(function (m) { return kv(m[0], '→ ' + m[1]); }).join('') +
          GROUPS.map(function (g, i) { return '<div class="idau-kv" id="idau-es-g' + i + '"><i>' + g[0] + '</i><b>→ ' + g[1] + '</b></div>'; }).join(''), { w: 370, h: 176, cls: 'card purple idau-tight' }) +
        L.I('sc', 410, 182, '<div class="hd">先方 IdP からの SCIM</div><div class="idau-b">' + L.span('su', '') + '</div>', { w: 370, h: 176, cls: 'card green' }) +
        L.I('wv', 20, 182, '<div class="hd">展開の波</div>' + WAVES.map(function (w, i) {
          return '<div class="idau-b" style="margin-top:6px"><b>' + w[0] + '</b> · ' + comma(w[1]) + ' 人 · ' + w[2] + '</div><div class="idau-bar blue"><i id="idau-es-b' + i + '"></i></div>';
        }).join(''), { w: 760, h: 176, cls: 'card blue' }) +
        L.noteBox('n', 20, 368, 760, 52) +
        L.moral('m', 'エンタープライズ SSO はプロジェクト: 対応付け、プロビジョニング、波、緊急時の入り方', 404),
      steps: L.steps(draw, [
        [[0], '社員 2,400 人のメーカー Sakura Systems は、社員が<b>会社の IdP</b> でサインインできる場合だけ PaperKite を導入します。セキュリティチームはまずチェックシートを送ってきます。'],
        [[0], '必須要件: SSO（SAML 2.0 か OIDC）、先方 IdP による MFA の必須化、<b>入社と退職</b>の自動処理、サインインの監査ログ、日本語の画面。'],
        [[5, 6, 7], '<b>属性の対応付け</b>は早めに合意します: どのクレームが安定したユーザー ID か、どれがメールか、IdP のグループをどうアプリのロールにするか。'],
        [[8, 9, 14], 'ロールは <b>IdP のグループ</b>から決めるので、先方の IT チームが 1 か所でアクセスを管理できます: pk-admins → admin、pk-staff → member。'],
        [[11, 12, 13, 15, 22, 23, 24, 25], '<b>SCIM</b> で新入社員を初出社の前に登録します。電話番号など PaperKite に不要な項目は破棄: 使うものだけを集めます。'],
        [[18, 19, 20, 26], '退職者は SCIM が active = false にし、すぐにログインできなくなります。顧客の監査人が最も重視する統制です。'],
        [[1, 2, 3], '波に分けて展開します: IT パイロット 40 人、本社（560 人）、そして工場（1,800 人）。各波の最後に実施可否を判断します。'],
        [[1, 2], '工場の現場は<b>共用 PC</b>を使います: 短いアイドルタイムアウト、「ログインしたままにする」はなし、分かりやすいサインアウトボタン。'],
        [[0], 'IdP 自体が止まったときのために、SSO の外に<b>緊急用</b>の管理者アカウントを置き、強い MFA をかけて厳重に保管します。'],
        [[3], '計画を書き、チェックシートを埋め、波に分けて展開する。']
      ])
    });
  })();

  /* ======================= 15. Design review: where do tokens live? ======================= */
  (function () {
    var L = new K.L('idau-dr-');
    var CR = ['xss', 'ops', 'effort', 'csrf'];
    var CRL = ['XSS の危険', '運用', '開発工数', 'CSRF 対策'];
    var W1 = [0.40, 0.25, 0.20, 0.15], W2 = [0.20, 0.25, 0.30, 0.25];
    var OPT = [['A', 'localStorage', [1, 3, 5, 5]], ['B', 'BFF + Cookie', [4, 4, 3, 3]], ['C', 'メモリのみ', [3, 2, 3, 5]]];
    var score = function (o, w) { return Math.round(100 * o[2].reduce(function (s, v, i) { return s + v * w[i]; }, 0)) / 100; };
    var S1 = OPT.map(function (o) { return score(o, W1); }), S2 = OPT.map(function (o) { return score(o, W2); });
    var sum = function (w) { return Math.round(100 * w.reduce(function (s, v) { return s + v; }, 0)); };
    chk(sum(W1) === 100 && sum(W2) === 100 && S1.join() === '2.9,3.65,3.05' && S2.join() === '3.7,3.45,3.25', 'design-review');
    var f2 = function (v) { return v.toFixed(2); };

    var draw = function (a, k) {
      var on = [];
      if (k >= 0) on.push('o0');
      if (k >= 2) on.push('o2');
      if (k >= 3) on.push('o1');
      if (k >= 4 && k !== 6 && k !== 7) on.push('cr');
      if (k === 6) on.push('mob');
      if (k === 7) on.push('api');
      if (k >= 5) on.push('sc');
      if (k <= 8) on.push('n'); else on.push('m');
      if (k === 0) on.push('ctx');
      L.paint(a, on);
      var w = k === 8 ? W2 : W1, sc = k === 8 ? S2 : S1;
      CR.forEach(function (c, i) { L.text(a, 'w' + i, Math.round(100 * w[i]) + '%'); L.bar(a, 'wb' + i, w[i] / 0.4); });
      OPT.forEach(function (o, i) {
        L.text(a, 'v' + i, f2(sc[i]));
        L.bar(a, 'sb' + i, sc[i] / 5);
        var best = sc.indexOf(Math.max.apply(null, sc)) === i;
        L.tone(a, 'o' + i, k >= 5 && best ? 'green' : ['red', 'blue', 'amber'][i]);
        L.text(a, 'os' + i, k >= 5 ? '点数 ' + f2(sc[i]) : '');
      });
      L.tone(a, 'cr', k === 8 ? 'amber' : 'purple');
      var notes = [
        ['gray', 'Kotoba Learn: Web アプリ（React の SPA）、iOS と Android のアプリ、API が 1 つ。リリースは 6 週間後です。'],
        ['red', 'ページで動くスクリプト（XSS バグ、乗っ取られた npm パッケージ）なら何でも localStorage を読み、トークンを外へ送れます。'],
        ['amber', 'メモリだけのトークンは再読み込みで消え、サイレントリフレッシュの工夫が必要です。注入されたスクリプトは、タブが開いている間は API を呼べてしまいます。'],
        ['blue', 'BFF がトークンをサーバー側で持ち、ブラウザーは HttpOnly で SameSite の Cookie を持ちます。状態を変えるリクエストには CSRF 対策を加えます。'],
        ['purple', '重みはチームで決めます。結果から逆算されないよう、点数を付ける前に書き留めます。'],
        ['green', '重み付き合計: A ' + f2(S1[0]) + ' · C ' + f2(S1[2]) + ' · <b>B ' + f2(S1[1]) + '</b>。決定: Web アプリは BFF。'],
        ['blue', 'ネイティブアプリ: システムブラウザ（埋め込み WebView ではない）、認可コード + PKCE、トークンは OS の安全なストレージへ。'],
        ['purple', 'API 1 つに発行者 1 つ: BFF 経由でもスマホからでも、すべてのリクエストを同じ方法で確認します。'],
        ['amber', '開発工数を最も重くすると A が勝つ（' + f2(S2[0]) + ' 対 ' + f2(S2[1]) + '）。記録を見れば B を選んだ理由が分かります。']
      ];
      if (k <= 8) L.note(a, 'n', notes[k][0], notes[k][1]);
    };

    var desc = ['SPA がトークンを <b>localStorage</b> に保存', '<b>BFF</b> がトークンを保持し、ブラウザーは Cookie を持つ', 'SPA がトークンを<b>メモリ</b>だけに保持'];
    S.push({
      level: 'pro', id: 'auth-design-review', title: '設計レビュー: Web、モバイル、API 1 つ', pillar: 'アーキテクチャ', file: 'design_review.py',
      tag: 'スタートアップはリリース前に<b>トークンをどこに置くか</b>を決めなければなりません。重み付きの基準で案を比べ、理由を書き残します。',
      code: [
        'W = {"xss": 0.40, "ops": 0.25,',
        '     "effort": 0.20, "csrf": 0.15}',
        '# scores: 1 = bad ... 5 = good',
        'OPTIONS = {',
        '    "A localStorage": {"xss": 1, "ops": 3,',
        '                       "effort": 5, "csrf": 5},',
        '    "B BFF + cookie": {"xss": 4, "ops": 4,',
        '                       "effort": 3, "csrf": 3},',
        '    "C memory only":  {"xss": 3, "ops": 2,',
        '                       "effort": 3, "csrf": 5},',
        '}',
        'def score(o, w):',
        '    total = sum(w[c] * s for c, s in o.items())',
        '    return round(total, 2)',
        '',
        'for name, o in OPTIONS.items():',
        '    print(name, score(o, W))   # 2.9 3.65 3.05',
        '',
        '# what if build speed mattered most?',
        'W2 = {"xss": 0.20, "ops": 0.25,',
        '      "effort": 0.30, "csrf": 0.25}',
        'for name, o in OPTIONS.items():',
        '    print(name, score(o, W2))  # 3.7 3.45 3.25'
      ].join('\n'),
      html:
        OPT.map(function (o, i) {
          return L.I('o' + i, 20 + i * 260, 12, '<div class="hd">案 ' + o[0] + '</div><div class="idau-b">' + desc[i] + '<br>' + L.span('os' + i, '') + '</div>', { w: 240, h: 110, cls: 'card gray' });
        }).join('') +
        L.I('ctx', 20, 134, '<div class="hd">Kotoba Learn</div><div class="idau-b">Web SPA · iOS · Android · API 1 つ<br>ID プロバイダー 1 つ、OIDC</div>', { w: 370, h: 150, cls: 'card gray' }) +
        L.I('cr', 20, 134, '<div class="hd">基準の重み</div>' + CR.map(function (c, i) {
          return '<div class="idau-b" style="display:flex;justify-content:space-between"><span>' + CRL[i] + '</span><b>' + L.span('w' + i, '') + '</b></div><div class="idau-bar purple" style="margin-top:2px;height:7px"><i id="idau-dr-wb' + i + '"></i></div>';
        }).join(''), { w: 370, h: 180, cls: 'card purple' }) +
        L.I('mob', 20, 134, '<div class="hd">モバイルアプリ</div><div class="idau-b">アプリ → システムブラウザ → /authorize + PKCE<br>→ コード → /token<br>→ トークンは Keychain / Keystore へ<br><small>埋め込み WebView でのログインはしない</small></div>', { w: 370, h: 180, cls: 'card blue' }) +
        L.I('api', 20, 134, '<div class="hd">API</div><div class="idau-b">JWT の署名を検証（発行者の JWKS）<br>iss · aud · exp · scope を確認<br>どのクライアントにも同じルール</div>', { w: 370, h: 180, cls: 'card purple' }) +
        L.I('sc', 410, 134, '<div class="hd">重み付きの点数（5 点満点）</div>' + OPT.map(function (o, i) {
          return '<div class="idau-b" style="display:flex;justify-content:space-between;margin-top:8px"><span>' + o[0] + ' · ' + o[1] + '</span><b>' + L.span('v' + i, '') + '</b></div><div class="idau-bar green"><i id="idau-dr-sb' + i + '"></i></div>';
        }).join(''), { w: 370, h: 180, cls: 'card green' }) +
        L.noteBox('n', 20, 326, 760, 64) +
        L.moral('m', 'Web ではトークンをページのスクリプトから遠ざけ、モバイルでは PKCE とキーチェーンを使う'),
      steps: L.steps(draw, [
        [[0], 'Kotoba Learn には Web アプリ、iOS と Android のアプリ、API が 1 つあります。チームはリリース前にトークンの置き場所を決めなければなりません。'],
        [[4, 5], '案 A: SPA がトークンを <b>localStorage</b> に保存。簡単ですが、注入されたスクリプトなら何でも読んで外へ送れます。'],
        [[8, 9], '案 C: トークンは<b>メモリ</b>だけ。保存中の盗難には強いものの、再読み込みで消え、ページが開いている間は注入されたスクリプトに使われてしまいます。'],
        [[6, 7], '案 B: <b>BFF</b>（backend-for-frontend）が OAuth フローを実行し、トークンをサーバー側で持ちます。ブラウザーは HttpOnly で SameSite の Cookie だけを持ちます。'],
        [[0, 1], 'チームは 4 つの基準で比べます。最も重いのは XSS の危険（40%）、次に運用（25%）、開発工数（20%）、CSRF 対策（15%）です。'],
        [[11, 12, 13, 15, 16], '各案を 1〜5 で採点して重みを掛けます: A 2.90、C 3.05、<b>B 3.65</b>。Web アプリは BFF に決まりです。'],
        [[2], 'モバイルアプリはシステムブラウザで <b>PKCE 付きの認可コードフロー</b>を使い、トークンを OS のキーチェーンやキーストアに保存します。'],
        [[2], 'API は 1 つの発行者を信頼し、どのクライアントから来たアクセストークンでも署名、iss、aud、exp、scope を確認します。'],
        [[18, 19, 20, 21, 22], '重みが結果を決めます。開発の速さが最優先なら、3.70 対 3.45 で A が勝っていました。重みを意思決定の記録に書き残します。'],
        [[16], '案、重み、点数、そして書き残した理由。']
      ])
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'token-leak-incident': {
      facts: [['影響範囲', 'どの秘密が、いくつ、どのユーザーの、どの期間に、誰が読めたか'],
        ['寿命で封じ込める', '期限切れのトークンは対応不要。長く有効なもの（リフレッシュトークン、API キー、クライアントシークレット）から失効させる'],
        ['マスキング', 'ログを書く前にクレデンシャルを除く。共有ライブラリ 1 か所で'],
        ['APPI', '日本の個人情報保護法。一定の漏えいは PPC への報告が必要（公式の情報源を確認）'],
        ['非難しない振り返り', '誰かを責めるのではなく、ミスを許した条件と対策に注目する']],
      pitfalls: ['範囲を確かめずに全部を一度に失効させ、ピーク時に全顧客をログアウトさせる。',
        '調査が終わる前に証拠を消す。',
        '共有ロガーではなく、記録した 1 サービスだけを直す。',
        'ベンダー、エクスポート、バックアップにあるコピーを忘れる。'],
      uses: ['ログ、チケット、チャットツールでの秘密スキャンのアラート。',
        '「トークン漏えい」の手順を含むインシデントランブック: 範囲確認、失効、確認、報告。'],
      interview: [{ q: 'ログにアクセストークンとリフレッシュトークンを見つけました。最初に何をしますか？', a: '漏えいの範囲（種類、数、期間、読めた人）を確かめ、寿命で封じ込めます: リフレッシュトークンと長く有効なクレデンシャルを失効させ、使われたか確認し、ログ出力を直し、コピーを消し、報告するかを法務と決めます。' },
        { q: 'トークンの寿命で緊急度が変わるのはなぜですか？', a: '15 分のアクセストークンは 1 時間後に見つかった時点でもう無効です。30 日のリフレッシュトークンは新しいアクセストークンを作れるので、こちらが本当の漏えいです。' }]
    },
    'enterprise-sso-rollout': {
      facts: [['SCIM 2.0', 'RFC 7643/7644: ユーザーの作成、更新、無効化の標準 API'],
        ['JIT プロビジョニング', 'SSO の初回ログイン時にアカウントを作る。簡単だが、退職者は自動では消えない'],
        ['属性の対応付け', 'IdP のクレーム → アプリの項目の合意済みリスト。安定した ID がキー'],
        ['緊急用アカウント', 'SSO の外にある緊急用のローカル管理者。強く守り、監視する'],
        ['セキュリティチェックシート', '日本の企業が契約前によく送ってくる質問票（セキュリティチェックシート）']],
      pitfalls: ['メールをユーザーのキーにして、メールが変わるとアカウントが壊れる。',
        'SSO 導入後もローカルのパスワードを残し、退職者に裏口を残す。',
        'パイロットも戻す計画もなく、1 日で全員に展開する。',
        'アプリに必要以上の個人データを集める。'],
      uses: ['SSO と SCIM がよく求められる、大企業向けの B2B SaaS の販売。',
        'グループからロールへの対応付けで、顧客の IT チームがベンダーへのチケットなしにアクセスを管理できる。'],
      interview: [{ q: 'SCIM とジャストインタイムのプロビジョニング、どちらにしますか？', a: 'JIT は早く作れますが、ログイン時にユーザーを作るだけで、削除はしません。SCIM は更新と無効化も扱い、監査人が重視するので、企業の顧客はたいてい SCIM を求めます。' },
        { q: '顧客の IdP が止まったとき、締め出されないようにするには？', a: 'SSO の外に文書化した緊急用の管理者を置き、強い MFA、封印したクレデンシャル、使うたびのアラートを付けます。' }]
    },
    'auth-design-review': {
      facts: [['BFF', 'BFF（backend-for-frontend）: SPA の代わりに OAuth を実行し、トークンをサーバー側で持つサーバー部品'],
        ['ネイティブアプリのガイダンス', 'RFC 8252: 埋め込み WebView ではなく、システムブラウザと PKCE を使う'],
        ['安全なストレージ', '端末上のトークンには iOS の Keychain、Android の Keystore を使うストレージ'],
        ['重み付き意思決定マトリクス', '基準 × 重み × 点数。重みは採点の前に記録する'],
        ['ADR', 'アーキテクチャ決定記録: 背景、案、決定、影響']],
      pitfalls: ['「とりあえず」localStorage を選び、二度と見直さない。',
        '埋め込み WebView の中でログインさせ、アプリにパスワードが見えてしまう。',
        '同じ API の Web とモバイルのクライアントで、トークンのルールが違う。',
        '先に案を採点し、お気に入りに合うよう後から重みを選ぶ。'],
      uses: ['リリースやセキュリティ監査の前の、スタートアップのアーキテクチャレビュー。',
        'SPA を localStorage のトークンから、Cookie を使う BFF へ移行する。'],
      interview: [{ q: 'トークンに localStorage が危険なのはなぜですか？', a: 'ページで動くスクリプトなら何でも読めるので、XSS バグ 1 つや乗っ取られた依存関係でトークンを盗まれ、よそで使われます。HttpOnly Cookie はスクリプトから読めません。' },
        { q: 'BFF があれば CSRF 対策は不要になりますか？', a: 'いいえ。Cookie は自動で送られるので、状態を変えるリクエストには SameSite Cookie に加えて CSRF トークンかオリジンの確認が必要です。' }]
    }
  });
})();
