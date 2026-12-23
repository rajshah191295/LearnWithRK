/* Cybersecurity track — intermediate lessons: CSRF, secrets handling, MFA (how TOTP works), input validation.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed from the fixed data below (TOTP with a real HMAC-SHA1, entropy,
 * validators run on the sample inputs) and checked, so the pictures cannot drift from the code.
 * Every step sets its end state directly (a.later runs immediately while fast-forwarding).
 * Defensive framing: attacks are shown as concepts, each followed by the fix.
 * CSS: intermediate.css (every class and id prefixed dsc-m-); shared sc-* look from track.css. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  /* escape text for display (sample inputs never become live HTML) */
  var E = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
  /* short ids → prefixed ids: P('cf')('a b') → 'dsc-m-cf-a dsc-m-cf-b' */
  var P = function (pre) {
    return function (s) { return s.split(' ').map(function (k) { return 'dsc-m-' + pre + '-' + k; }).join(' '); };
  };
  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var field = function (label, id, val) { return '<div class="field"><i>' + label + '</i><b id="' + id + '">' + val + '</b></div>'; };
  var commas = function (v) { return String(Math.abs(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var yen = function (v) { return (v < 0 ? '−' : '') + '¥' + commas(v); };

  var S = [];

  /* ======================= 1. CSRF ======================= */
  var C = P('cf');
  var CF_BAL = 120000, CF_AMT = 50000, CF_AFTER = CF_BAL - CF_AMT;
  if (CF_AFTER !== 70000) throw new Error('csrf: data');
  var cfSrv = function (a, t, s1, s2, s3, s4) {
    tone(a, C('sv'), t);
    a.text(C('s1'), s1); a.text(C('s2'), s2); a.text(C('s3'), s3); a.text(C('s4'), s4);
  };
  var cfBal = function (a, v, t, note) { a.text(C('bv'), yen(v)); a.text(C('bn'), note); tone(a, C('bal'), t); };
  var cfReq = function (a, ck, org, tok) { a.text(C('rc'), ck); a.text(C('ro'), org); a.text(C('rt'), tok); };
  S.push({
    level: 'mid', id: 'csrf', title: 'クロスサイトリクエストフォージェリ（CSRF）と CSRF トークン', pillar: 'アプリケーションセキュリティ', file: 'transfer.py',
    tag: 'ブラウザは、あるサイトへの<b>すべての</b>リクエストに Cookie を付けます。別のページが始めたリクエストでも同じです。秘密の <b>CSRF トークン</b>が、リクエストが本物のフォームから来たことを証明します。',
    code: [
      'import hmac, secrets',
      '',
      '# VULNERABLE: the cookie is the only check',
      'def transfer_bad(req, sess):',
      '    if "user" not in sess:',
      '        return 401',
      '    move(sess["user"], req.form["to"],',
      '         int(req.form["amount"]))',
      '',
      '# FIX 1: a secret token per session',
      'sess["csrf"] = secrets.token_urlsafe(32)',
      '# real form: <input type="hidden"',
      '#   name="csrf" value="{{ csrf }}">',
      'def transfer(req, sess):',
      '    sent = req.form.get("csrf", "")',
      '    if not hmac.compare_digest(',
      '            sent, sess["csrf"]):',
      '        return 403   # forged request',
      '    ...   # then the same checks + move',
      '',
      '# FIX 2: no cookie on cross-site POSTs',
      'resp.set_cookie("sid", sid, secure=True,',
      '    httponly=True, samesite="Lax")',
      '# FIX 3: Origin must be our own site',
      '#   if req.headers["Origin"] != ME: 403'
    ].join('\n'),
    html: svg() +
      I(C('br'), 20, 54, '<div class="hd">🌐 Alice のブラウザ</div>' + field('タブ 1', C('t1'), '—') +
        field('タブ 2', C('t2'), '—') + field('cookie', C('ck'), '—'), { w: 236, cls: 'card blue hidden' }) +
      I(C('ev'), 20, 206, '<div class="hd">evil.example · 「当選しました！」</div>' +
        '<div class="sc-line sc-sub">隠しフォームが自動で送信：</div>' +
        '<div class="sc-line">POST bank.example/transfer</div>' +
        '<div class="sc-line">to=mallory · amount=' + CF_AMT + '</div>' +
        '<div class="sc-line sc-sub">ブラウザが Cookie を付ける</div>', { w: 236, cls: 'card red hidden' }) +
      I(C('rq'), 278, 54, '<div class="hd">bank.example へのリクエスト</div>' + field('POST', C('rp'), '/transfer') +
        field('Cookie', C('rc'), '—') + field('Origin', C('ro'), '—') + field('csrf', C('rt'), '—'), { w: 246, cls: 'card amber hidden' }) +
      I(C('sv'), 546, 54, '<div class="hd">bank.example · サーバー</div>' + field('セッション', C('s1'), '—') +
        field('CSRF トークン', C('s2'), '—') + field('Origin', C('s3'), '—') + field('結果', C('s4'), '—'), { w: 234, cls: 'card gray hidden' }) +
      I(C('why'), 278, 238, 'Cookie が証明するのは<b>誰が</b>頼んでいるかで、<b>どのページが</b>頼んだかではありません。', { w: 246, cls: 'dsc-m-note amber hidden' }) +
      I(C('bal'), 546, 238, '<span class="dsc-m-big" id="dsc-m-cf-bv">' + yen(CF_BAL) + '</span><small id="dsc-m-cf-bn">alice · 残高</small>',
        { w: 234, cls: 'sc-res green hidden' }) +
      I(C('d1'), 20, 334, '<b>1 · CSRF トークン</b><span>自分のフォームだけが持つ秘密</span>', { w: 246, cls: 'sc-def hidden' }) +
      I(C('d2'), 277, 334, '<b>2 · SameSite=Lax の Cookie</b><span>クロスサイトの POST では送られない</span>', { w: 246, cls: 'sc-def hidden' }) +
      I(C('d3'), 534, 334, '<b>3 · Origin チェック</b><span>自サイトの許可リスト</span>', { w: 246, cls: 'sc-def hidden' }) +
      moral(C('moral'), 398, 'Cookie は「あなたが誰か」を示し、CSRF トークンは「リクエストが自分のページから来たこと」を証明する'),
    steps: [
      { line: [3, 4, 5], say: 'Alice は <b>bank.example</b> にサインインします。ブラウザはセッション Cookie を保持し、銀行は残高を表示します。', run: function (a) {
        a.show(C('br sv bal'));
        a.text(C('t1'), 'bank.example ✓'); a.text(C('t2'), '—'); a.text(C('ck'), 'sid=7Qx…（銀行）');
        cfSrv(a, 'gray', 'alice ✓', '—', '—', '—'); cfBal(a, CF_BAL, 'green', 'alice · 残高');
      }, wait: 2600 },
      { line: 2, say: 'サインインしたまま、Alice は別のタブで <b>evil.example</b> を開きます。このページには、銀行を狙ったフォームが隠されています。', run: function (a) {
        a.show(C('ev')); a.text(C('t2'), 'evil.example ⚠'); a.flash(C('ev'));
      }, wait: 2800 },
      { line: 3, say: 'フォームが自動で送信されます。宛先は bank.example なので、ブラウザは <b>Alice の Cookie を自動的に付けます</b>。', run: function (a) {
        a.show(C('rq')); cfReq(a, 'sid=7Qx…（自動）', 'evil.example', '— なし');
        a.send(C('ev'), C('rq'), 'POST', 'bad');
        a.later(700, function () { a.add(C('rc'), 'dsc-m-hit'); });
      }, wait: 2900 },
      { line: [4, 5, 6, 7], say: '古いハンドラーは「セッションはあるか？」しか確認しません。答えは「はい」なので、¥' + commas(CF_AMT) + ' を Mallory に送金してしまいます。', run: function (a) {
        a.rm(C('rc'), 'dsc-m-hit');
        a.send(C('rq'), C('sv'), 'sid ✓', '');
        a.later(700, function () {
          cfSrv(a, 'red', 'alice ✓', '未確認', '未確認', '200 · 送金済み ⚠');
          cfBal(a, CF_AFTER, 'red', '−' + yen(CF_AMT) + ' → mallory');
          a.flash(C('bal'), 'shake');
        });
      }, wait: 3000 },
      { line: 2, say: 'バグの原因：Cookie は<b>誰が</b>頼んでいるかは証明しますが、<b>どのページが</b>リクエストを送ったかは証明しません。', run: function (a) {
        a.show(C('why')); a.flash(C('why'));
      }, wait: 2800 },
      { line: [9, 10, 11, 12], say: '巻き戻して修正 1 を加えます。ログイン時に銀行は<b>ランダムなトークン</b>を作り、セッションに保存して、自分のフォームに埋め込みます。', run: function (a) {
        a.hide(C('why')); a.show(C('d1'));
        cfSrv(a, 'gray', 'alice ✓', 'Tk9… を期待', '—', '—'); cfBal(a, CF_BAL, 'green', 'alice · 残高');
        cfReq(a, '—', '—', '—');
      }, wait: 3000 },
      { line: [13, 14, 15, 16, 17], say: 'evil.example は銀行のページを読めないので、トークンをコピーできません。偽造リクエストにはトークンがない → <b>403</b>。', run: function (a) {
        cfReq(a, 'sid=7Qx…（自動）', 'evil.example', '— なし');
        a.send(C('ev'), C('rq'), 'POST', 'bad');
        a.later(700, function () {
          cfSrv(a, 'green', 'alice ✓', '✕ 欠落', '—', '403 · ブロック ✓');
          a.flash(C('sv'));
        });
      }, wait: 3000 },
      { line: [20, 21, 22], say: '修正 2：<code>SameSite=Lax</code> では、別のサイトが始めた POST にブラウザが <b>Cookie を付けません</b>。', run: function (a) {
        a.show(C('d2'));
        cfReq(a, '— 送信されない', 'evil.example', '— なし');
        cfSrv(a, 'green', '✕ なし', '—', '—', '401 · セッションなし');
      }, wait: 3000 },
      { line: [23, 24], say: '修正 3：<b>Origin</b> ヘッダーはブラウザ自身が設定します。銀行は自分のオリジンだけを受け付けるので、このリクエストも失敗します。', run: function (a) {
        a.show(C('d3'));
        cfSrv(a, 'green', '—', '—', '✕ evil.example', '403 · オリジン不一致');
        cfBal(a, CF_BAL, 'green', 'alice · 残高（安全）');
      }, wait: 3000 },
      { say: '状態を変更するすべてのリクエストにトークンを使い、SameSite と Origin のチェックは予備の防御層として残しましょう。', run: function (a) {
        a.show(C('moral'));
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. Secrets handling ======================= */
  var K = P('sk');
  var SK_KEY = 'kp_live_9fQ2xLr7Vt3mZ8wB';       /* fictional "Kumo Pay" key */
  var entropy = function (s) {
    var f = {}, n = s.length, h = 0;
    for (var k = 0; k < n; k++) f[s[k]] = (f[s[k]] || 0) + 1;
    Object.keys(f).forEach(function (c) { var p = f[c] / n; h -= p * Math.log(p) / Math.LN2; });
    return h;
  };
  var SK_TH = 4.0, SK_MIN = 20, SK_MAXB = 5;
  var SK_S = [SK_KEY, 'password_reset_url', 'invoice_due_reminder'].map(function (s) {
    var h = entropy(s);
    return { s: s, h: h, flag: h >= SK_TH && s.length >= SK_MIN };
  });
  var SK_COPIES = ['ノート PC', 'CI ランナー', 'フォーク', 'バックアップ'];
  if (SK_S[0].h.toFixed(2) !== '4.50' || !SK_S[0].flag || SK_S[1].flag || SK_S[2].flag || SK_KEY.length !== 24) throw new Error('secrets: data');
  var SK_BAD = 'API_KEY = "<span class="dsc-m-hl">' + SK_KEY + '</span>"';
  var SK_DEL = '<span class="dsc-m-dim"># API_KEY line deleted</span>';
  var SK_GOOD = 'API_KEY = os.environ["KUMO_API_KEY"]';
  var skRight = function (a, which) { a.hide(K('sc vt rot hook')); if (which) a.show(K(which)); };
  var commit = function (k, hash, msg, chip) {
    return '<div class="dsc-m-cm dsc-m-ghost" id="dsc-m-sk-c' + k + '"><code>' + hash + '</code><span>' + msg + '</span>' + chip + '</div>';
  };
  S.push({
    level: 'mid', id: 'secrets-handling', title: 'シークレット：鍵をコードに入れない', pillar: 'シークレット', file: 'config.py',
    tag: 'ソースコード内の鍵は、すべてのクローンにコピーされ、git の履歴に残り続けます。シークレットは<b>実行時</b>に読み込み、ログに出さず、漏えいした鍵は<b>ローテーション</b>します。',
    code: [
      '# BAD: key pasted into the source',
      'API_KEY = "' + SK_KEY + '"',
      '# commit + push -> every clone, fork and',
      '# backup keeps it, even after deletion',
      '',
      '# GOOD: read it at run time',
      'import os, logging',
      'API_KEY = os.environ["KUMO_API_KEY"]',
      '# injected by the vault or CI, never git',
      '# .gitignore:  .env   (local dev only)',
      '',
      '# never write the secret to logs',
      'log = logging.getLogger("pay")',
      'log.info("key ok, len=%d", len(API_KEY))',
      '',
      '# scanners flag long random strings',
      'from collections import Counter',
      'from math import log2',
      'def entropy(s):   # bits per character',
      '    n = len(s)',
      '    return -sum(k / n * log2(k / n)',
      '        for k in Counter(s).values())',
      '# entropy(old key) -> ' + SK_S[0].h.toFixed(2) + ': flagged',
      '# leaked? ROTATE: new key, revoke old'
    ].join('\n'),
    html: svg() +
      I(K('file'), 20, 54, '<div class="hd" id="dsc-m-sk-fh">config.py</div><div class="dsc-m-code" id="dsc-m-sk-fl">' + SK_BAD + '</div>',
        { w: 380, cls: 'card gray hidden' }) +
      I(K('git'), 20, 136, '<div class="hd">git 履歴 · すべてのクローンが全履歴を持つ</div>' +
        commit(0, 'a1f3', '決済クライアントを追加', '<b class="dsc-m-tagk" id="dsc-m-sk-c0k">鍵 ⚠</b>') +
        commit(1, 'b72c', '設定から鍵を削除', '<b class="dsc-m-tagk dsc-m-tago">鍵なし</b>') +
        commit(2, 'c09d', '環境変数から鍵を読む', '<b class="dsc-m-tagk dsc-m-tago">鍵なし</b>'), { w: 380, cls: 'card purple hidden' }) +
      I(K('cp'), 20, 290, '<div class="dsc-m-chips">' + SK_COPIES.map(function (c, k) {
        return '<span class="chip red" id="dsc-m-sk-p' + k + '">' + c + '</span>';
      }).join('') + '</div><small id="dsc-m-sk-cpn">鍵は今や、さらに ' + SK_COPIES.length + ' か所に存在</small>', { w: 380, cls: 'sc-res red hidden' }) +
      I(K('log'), 20, 136, '<div class="hd">アプリのログ · 多くのツールにコピーされる</div><div class="dsc-m-logs"><div class="sc-con red" id="dsc-m-sk-l0">✕ key=' + SK_KEY + '</div>' +
        '<div class="sc-con green" id="dsc-m-sk-l1">✓ key ok, len=' + SK_KEY.length + '</div></div>', { w: 380, cls: 'card gray hidden' }) +
      I(K('sc'), 420, 54, '<div class="hd">シークレットスキャナー · エントロピー</div>' +
        SK_S.map(function (r, k) {
          return '<div class="dsc-m-er" id="dsc-m-sk-e' + k + '"><code>' + r.s + '</code><b>' + r.h.toFixed(2) + '</b></div>' +
            '<span class="dsc-m-trk"><i id="dsc-m-sk-b' + k + '"></i><em style="left:' + (100 * SK_TH / SK_MAXB) + '%"></em></span>';
        }).join('') +
        '<div class="sc-line sc-sub">検出条件：≥ ' + SK_TH.toFixed(1) + ' ビット/文字 かつ ≥ ' + SK_MIN + ' 文字</div>', { w: 360, cls: 'card amber hidden' }) +
      I(K('rot'), 420, 236, '<div class="hd">対応：鍵をローテーション</div>' +
        field('旧 kp_live_9fQ…', 'dsc-m-sk-r0', '失効 ✕') + field('新しい鍵', 'dsc-m-sk-r1', 'Vault 内のみ') +
        field('古いコピー', 'dsc-m-sk-r2', 'もう無意味'), { w: 360, cls: 'card green hidden' }) +
      I(K('vt'), 420, 54, '<div class="hd">実行時</div><div class="sc-flow">' +
        '<div class="sc-step">🔐 Vault / CI のシークレットストア</div>' +
        '<div class="sc-step">→ 環境変数 <b>KUMO_API_KEY</b></div>' +
        '<div class="sc-step">→ プロセスのメモリ内だけ</div></div>' +
        '<div class="sc-line sc-sub">git、イメージ、チケットには一切残らない</div>', { w: 360, cls: 'card blue hidden' }) +
      I(K('hook'), 420, 236, '<div class="hd">pre-commit チェック · ローカル</div>' +
        '<div class="sc-line">ステージした変更をスキャン</div>' +
        '<div class="sc-line sc-bad">✕ 高エントロピーの文字列 → 拒否</div>' +
        '<div class="sc-line sc-good">✓ .env は .gitignore に記載済み</div>', { w: 360, cls: 'card purple hidden' }) +
      moral(K('moral'), 398, 'シークレットは Vault に置き、実行時に受け取り、git やログには残さない。漏えいしたらローテーション'),
    steps: [
      { line: [0, 1], say: 'デモを動かすために、開発者が決済用の鍵を <code>config.py</code> に直接貼り付けます。', run: function (a) {
        a.show(K('file')); tone(a, K('file'), 'red');
        a.text(K('fh'), 'config.py'); a.text(K('fl'), SK_BAD);
      }, wait: 2600 },
      { line: [2, 3], say: 'コミットしてプッシュすると、鍵はリポジトリと、その<b>すべてのコピー</b>に入ります。', run: function (a) {
        a.show(K('git cp')); a.rm(K('c0'), 'dsc-m-ghost'); a.add(K('c0'), 'dsc-m-bad');
        tone(a, K('cp'), 'red'); tone(a, K('p0 p1 p2 p3'), 'red');
        a.text(K('cpn'), '鍵は今や、さらに ' + SK_COPIES.length + ' か所に存在');
      }, wait: 2800 },
      { line: [2, 3], say: '行を削除すると新しいコミットが増えるだけで、古いコミットは残っています。<code>git log -p</code> で誰でも読めます。', run: function (a) {
        a.text(K('fl'), SK_DEL); tone(a, K('file'), 'gray');
        a.rm(K('c1'), 'dsc-m-ghost'); a.flash(K('c0'));
      }, wait: 3000 },
      { line: [15, 16, 17, 18, 19, 20, 21, 22], say: 'スキャナーは、長くてランダムに見える文字列を探します。この鍵のスコアは<b>1 文字あたり' + SK_S[0].h.toFixed(2) + ' ビット</b>で、普通の名前のスコアはおよそ ' + SK_S[1].h.toFixed(1) + '.', run: function (a) {
        skRight(a, 'sc');
        SK_S.forEach(function (r, k) {
          a.css(K('b' + k), 'width', (100 * Math.min(r.h, SK_MAXB) / SK_MAXB).toFixed(1) + '%');
          tone(a, K('e' + k + ' b' + k), r.flag ? 'red' : 'green');
        });
      }, wait: 3200 },
      { line: 23, say: 'したがって、漏えいした鍵は盗まれたものとして扱い、<b>ローテーション</b>します。新しい鍵を作って古い鍵を失効させれば、どのコピーも役に立たなくなります。', run: function (a) {
        a.show(K('rot'));
        tone(a, K('cp'), 'gray'); tone(a, K('p0 p1 p2 p3'), 'gray'); a.text(K('cpn'), 'コピーにあるのは失効済みの鍵：無害');
        a.text(K('c0k'), '失効済み');
      }, wait: 3000 },
      { line: [5, 6, 7, 8], say: 'コードでの修正：鍵を環境変数から読み込みます。Vault や CI システムが<b>実行時に注入</b>します。', run: function (a) {
        skRight(a, 'vt');
        a.text(K('fl'), SK_GOOD); tone(a, K('file'), 'green');
        a.rm(K('c2'), 'dsc-m-ghost');
      }, wait: 3000 },
      { line: 9, say: 'ローカル開発では、シークレットを <code>.gitignore</code> に記載した <code>.env</code> ファイルに置きます。pre-commit スキャンが事故を防ぎます。', run: function (a) {
        skRight(a, 'vt hook');
      }, wait: 3000 },
      { line: [11, 12, 13], say: 'ログは多くのツールにコピーされます。シークレットは決して出力せず、長さのような、シークレットに関する事実だけを記録します。', run: function (a) {
        skRight(a, 'vt hook');
        a.hide(K('cp git')); a.show(K('log'));
      }, wait: 3000 },
      { say: '鍵は厳重に守られた 1 か所に置き、実行時に受け取り、漏えいしたらローテーションします。', run: function (a) {
        a.show(K('moral'));
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. MFA: how TOTP codes work ======================= */
  var M = P('mf');
  /* SHA-1 and HMAC-SHA1 on byte arrays (RFC 3174 / RFC 2104), enough for RFC 6238 TOTP */
  var sha1 = function (bytes) {
    var m = bytes.slice(), bits = m.length * 8, h = [0x67452301, 0xEFCDAB89, 0x98BADCFE, 0x10325476, 0xC3D2E1F0], w = [], t, k;
    m.push(0x80);
    while (m.length % 64 !== 56) m.push(0);
    for (k = 7; k >= 0; k--) m.push(k > 3 ? 0 : (bits >>> (k * 8)) & 255);
    for (var o = 0; o < m.length; o += 64) {
      for (t = 0; t < 80; t++) {
        if (t < 16) w[t] = (m[o + 4 * t] << 24) | (m[o + 4 * t + 1] << 16) | (m[o + 4 * t + 2] << 8) | m[o + 4 * t + 3];
        else { var x = w[t - 3] ^ w[t - 8] ^ w[t - 14] ^ w[t - 16]; w[t] = (x << 1) | (x >>> 31); }
      }
      var A = h[0], B = h[1], Cc = h[2], D = h[3], Ee = h[4];
      for (t = 0; t < 80; t++) {
        var f = t < 20 ? (B & Cc) | (~B & D) : t < 40 ? B ^ Cc ^ D : t < 60 ? (B & Cc) | (B & D) | (Cc & D) : B ^ Cc ^ D;
        var kk = t < 20 ? 0x5A827999 : t < 40 ? 0x6ED9EBA1 : t < 60 ? 0x8F1BBCDC : 0xCA62C1D6;
        var tmp = (((A << 5) | (A >>> 27)) + f + Ee + kk + w[t]) | 0;
        Ee = D; D = Cc; Cc = (B << 30) | (B >>> 2); B = A; A = tmp;
      }
      h = [(h[0] + A) | 0, (h[1] + B) | 0, (h[2] + Cc) | 0, (h[3] + D) | 0, (h[4] + Ee) | 0];
    }
    var out = [];
    h.forEach(function (v) { out.push((v >>> 24) & 255, (v >>> 16) & 255, (v >>> 8) & 255, v & 255); });
    return out;
  };
  var hmac1 = function (key, msg) {
    var kb = key.length > 64 ? sha1(key) : key.slice();
    while (kb.length < 64) kb.push(0);
    var ip = kb.map(function (b) { return b ^ 0x36; }), op = kb.map(function (b) { return b ^ 0x5c; });
    return sha1(op.concat(sha1(ip.concat(msg))));
  };
  var b32 = function (s) {
    var al = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567', bits = '', out = [];
    for (var k = 0; k < s.length; k++) bits += ('00000' + al.indexOf(s[k]).toString(2)).slice(-5);
    for (k = 0; k + 8 <= bits.length; k += 8) out.push(parseInt(bits.slice(k, k + 8), 2));
    return out;
  };
  var hex2 = function (b) { return ('0' + b.toString(16)).slice(-2); };
  var MF_SECRET = 'JBSWY3DPEHPK3PXP', MF_KEY = b32(MF_SECRET), MF_T = 1767225600, MF_STEP = 30;
  var totp = function (n) {
    var msg = [0, 0, 0, 0, (n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255];
    var h = hmac1(MF_KEY, msg), o = h[19] & 15;
    var x = ((h[o] << 24) | (h[o + 1] << 16) | (h[o + 2] << 8) | h[o + 3]) & 0x7FFFFFFF;
    return { n: n, msg: msg, h: h, o: o, x: x, code: x % 1000000 };
  };
  var code6 = function (c) { var s = ('00000' + c).slice(-6); return s.slice(0, 3) + ' ' + s.slice(3); };
  var MF_N = Math.floor(MF_T / MF_STEP);
  var T0 = totp(MF_N), TM = totp(MF_N - 1), TP = totp(MF_N + 1);
  var MF_TRIES = 5, MF_SPACE = 1000000, MF_RATE = 1000, MF_WIN = 3;
  var MF_LUCKY = MF_TRIES * MF_WIN;                                        /* 15 in a million */
  var MF_FREE = MF_RATE * MF_WIN * MF_STEP;                                /* guesses in 90 s */
  var MF_PFREE = 1 - Math.pow(1 - MF_WIN / MF_SPACE, MF_FREE);
  if (T0.code !== 260025 || TP.code !== 307890 || T0.o !== 15 || T0.x !== 1127260025 || MF_N !== 58907520 ||
      MF_LUCKY !== 15 || Math.round(100 * MF_PFREE) !== 24) throw new Error('mfa: data');
  var utc = function (t) { return new Date(t * 1000).toISOString().slice(11, 19); };
  var mfPanel = function (a, which) { a.hide(M('pl drift replay rate phish')); if (which) a.show(M(which)); };
  var mfRows = function (a, n) { for (var k = 0; k < 5; k++) a[k < n ? 'rm' : 'add'](M('r' + k), 'dsc-m-ghost'); };
  var mfBytes = function (a, mode) {
    var all = [];
    for (var k = 0; k < 20; k++) all.push('by' + k);
    a.rm(M(all.join(' ')), 'dsc-m-lo dsc-m-hot');
    if (mode >= 1) a.add(M('by19'), 'dsc-m-lo');
    if (mode >= 2) a.add(M(['by' + T0.o, 'by' + (T0.o + 1), 'by' + (T0.o + 2), 'by' + (T0.o + 3)].join(' ')), 'dsc-m-hot');
  };
  var W3 = [TM, T0, TP];
  S.push({
    level: 'mid', id: 'mfa', title: 'MFA：ワンタイムコードの仕組み', pillar: 'ID', file: 'totp.py',
    tag: '6 桁のコードは <b>HMAC(共有鍵, 時刻 ÷ 30)</b> を 6 桁に切り詰めたものです。サーバーは多少の時刻のずれを許容し、使用済みのコードを拒否し、推測の回数を制限します。',
    code: [
      'import hmac, hashlib, struct',
      '',
      'def totp(key, t, step=30):',
      '    n = int(t // step)       # counter',
      '    msg = struct.pack(">Q", n)  # 8 bytes',
      '    h = hmac.new(key, msg,',
      '                 hashlib.sha1).digest()',
      '    o = h[19] & 0x0F         # offset',
      '    x = struct.unpack(">I",',
      '                      h[o:o + 4])[0]',
      '    x &= 0x7FFFFFFF          # 31 bits',
      '    return x % 10**6         # 6 digits',
      '',
      'def verify(key, code, now, last):',
      '    for d in (-1, 0, 1):     # clock drift',
      '        n = int(now // 30) + d',
      '        if n <= last:',
      '            continue         # replayed',
      '        if totp(key, n * 30) == code:',
      '            return n         # save as last',
      '    return None',
      '# + rate limit: ' + MF_TRIES + ' tries, then lock',
      '# phishing-proof: passkeys (WebAuthn)'
    ].join('\n'),
    html: svg() +
      I(M('ph'), 20, 54, '<b>📱 Alice のスマートフォン</b><small id="dsc-m-mf-phs">認証アプリ</small>', { w: 200, h: 52, cls: 'sc-box purple hidden' }) +
      I(M('key'), 240, 62, '🔑 共有鍵 · ' + MF_SECRET, { w: 320, cls: 'sc-kc amber hidden' }) +
      I(M('sv'), 580, 54, '<b>🖥 サーバー</b><small id="dsc-m-mf-svs">同じ鍵を安全に保管</small>', { w: 200, h: 52, cls: 'sc-box gray hidden' }) +
      I(M('pl'), 20, 124, '<div class="hd">両側で同じ手順を計算</div>' +
        '<div class="dsc-m-pl dsc-m-ghost" id="dsc-m-mf-r0">t = ' + MF_T + ' (' + utc(MF_T) + ' UTC) → n = t // 30 = <b>' + MF_N + '</b></div>' +
        '<div class="dsc-m-pl dsc-m-ghost" id="dsc-m-mf-r1">msg = ' + T0.msg.map(hex2).join(' ') + '  ·  HMAC-SHA1(key, msg) = 20 バイト：</div>' +
        '<div class="dsc-m-by" id="dsc-m-mf-by">' + T0.h.map(function (b, k) {
          return '<i id="dsc-m-mf-by' + k + '"><small>' + k + '</small>' + hex2(b) + '</i>';
        }).join('') + '</div>' +
        '<div class="dsc-m-pl dsc-m-ghost" id="dsc-m-mf-r2">最後のバイト ' + hex2(T0.h[19]) + ' → 下位 4 ビット = オフセット o = <b>' + T0.o + '</b></div>' +
        '<div class="dsc-m-pl dsc-m-ghost" id="dsc-m-mf-r3">バイト ' + T0.o + '–' + (T0.o + 3) + ' = 0x' +
          [0, 1, 2, 3].map(function (k) { return hex2(T0.h[T0.o + k]); }).join('') + ' → 31 ビットを残す = <b>' + T0.x + '</b></div>' +
        '<div class="dsc-m-pl dsc-m-ghost" id="dsc-m-mf-r4">' + T0.x + ' mod 1,000,000 = <b class="dsc-m-code6">' + code6(T0.code) + '</b></div>',
        { w: 760, cls: 'card blue hidden' }) +
      I(M('drift'), 20, 124, '<div class="hd">サーバーは 3 つのウィンドウを受理：n − 1、n、n + 1</div><div class="dsc-m-ws">' +
        W3.map(function (r, k) {
          return '<div class="dsc-m-w" id="dsc-m-mf-w' + k + '"><small>n ' + ['− 1', '', '+ 1'][k] + ' · ' + utc(r.n * MF_STEP) + '–' + utc((r.n + 1) * MF_STEP) +
            '</small><b>' + code6(r.code) + '</b></div>';
        }).join('') + '</div>' +
        '<div class="sc-line sc-sub" id="dsc-m-mf-dn">スマートフォンの時計が 25 秒遅れ → コードは n − 1 のもの → それでも受理</div>', { w: 760, cls: 'card amber hidden' }) +
      I(M('replay'), 20, 262, '<div class="hd">リプレイチェック · last = ' + MF_N + '</div>' +
        field('初回使用 ' + code6(T0.code), 'dsc-m-mf-u0', '✓ n = ' + MF_N) +
        field('同じコードを再使用', 'dsc-m-mf-u1', '✕ n ≤ last') +
        field('ログから盗まれた', 'dsc-m-mf-u2', '✕ 使用済み'), { w: 370, cls: 'card green hidden' }) +
      I(M('rate'), 410, 262, '<div class="hd">6 桁のコードを推測する</div>' +
        field('制限なし、 ' + commas(MF_RATE) + '/s, 90 s', 'dsc-m-mf-g0', '≈ ' + Math.round(100 * MF_PFREE) + '% ⚠') +
        field(MF_TRIES + ' 回試行後にロック', 'dsc-m-mf-g1', MF_LUCKY + ' / ' + commas(MF_SPACE)) +
        field('同時に有効なコード数', 'dsc-m-mf-g2', String(MF_WIN)), { w: 370, cls: 'card red hidden' }) +
      I(M('phish'), 20, 124, '<div class="hd">フィッシング：中間に入る偽サイト</div>' +
        '<div class="dsc-m-two"><div class="sc-res red"><b>TOTP コード</b><small>偽サイトがコードを要求</small>' +
        '<small>30 秒以内にリプレイ ⚠</small></div>' +
        '<div class="sc-res green"><b>パスキー（WebAuthn）</b><small>ブラウザが本物のオリジンに署名</small>' +
        '<small>偽のドメインは役立つものを得られない ✓</small></div></div>', { w: 760, cls: 'card purple hidden' }) +
      moral(M('moral'), 398, 'TOTP = HMAC(鍵, タイムステップ)：ずれを確認し、再利用を防ぎ、推測を制限し、パスキーを優先する'),
    steps: [
      { line: [2, 3], say: 'セットアップ時に、スマートフォンとサーバーは<b>同じ秘密鍵</b>（QR コード）を受け取ります。そして両方が時刻をカウンターに変換します：n = t ÷ 30。', run: function (a) {
        a.show(M('ph key sv')); mfPanel(a, 'pl'); mfRows(a, 1); mfBytes(a, 0);
        a.add(M('by'), 'dsc-m-ghost');
      }, wait: 3000 },
      { line: [4, 5, 6], say: 'カウンターは 8 バイトになり、<b>HMAC-SHA1</b> がそれを鍵と混ぜて 20 バイトにします。鍵がなければ誰も計算できません。', run: function (a) {
        mfPanel(a, 'pl'); mfRows(a, 2); a.rm(M('by'), 'dsc-m-ghost'); mfBytes(a, 0);
      }, wait: 3000 },
      { line: 7, say: '<b>動的切り詰め（dynamic truncation）</b>：最後のバイトの下位 4 ビットがオフセットを選びます。ここではバイト ' + T0.o + '.', run: function (a) {
        mfPanel(a, 'pl'); mfRows(a, 3); a.rm(M('by'), 'dsc-m-ghost'); mfBytes(a, 1);
      }, wait: 2900 },
      { line: [8, 9, 10], say: 'そのオフセットから 4 バイトを取って 1 つの数にし、最上位ビットを落として正の値にします：<b>' + T0.x + '</b>.', run: function (a) {
        mfPanel(a, 'pl'); mfRows(a, 4); a.rm(M('by'), 'dsc-m-ghost'); mfBytes(a, 2);
      }, wait: 3000 },
      { line: 11, say: '最後の 6 桁を残します：<b>' + code6(T0.code) + '</b>。スマートフォンがこれを表示し、サーバーも同じ値を計算して比較します。', run: function (a) {
        mfPanel(a, 'pl'); mfRows(a, 5); a.rm(M('by'), 'dsc-m-ghost'); mfBytes(a, 2);
        a.text(M('phs'), '表示 ' + code6(T0.code)); a.text(M('svs'), '期待 ' + code6(T0.code));
        tone(a, M('sv'), 'green');
      }, wait: 3000 },
      { line: [13, 14, 15], say: '時計はずれるので、サーバーは<b>直前と直後</b>のウィンドウも試します。合計 90 秒です。', run: function (a) {
        mfPanel(a, 'drift'); tone(a, M('w0'), 'amber'); tone(a, M('w1'), 'green'); tone(a, M('w2'), 'gray');
        a.text(M('phs'), '表示 ' + code6(TM.code) + ' （遅れ）'); a.text(M('svs'), '3 つのウィンドウを受理');
      }, wait: 3000 },
      { line: [16, 17, 18, 19], say: 'コードが通ると、サーバーは <b>last = n</b> を保存します。同じコードは、そのウィンドウ内であっても再び使えません。', run: function (a) {
        mfPanel(a, 'drift replay'); tone(a, M('w0'), 'gray'); tone(a, M('w1'), 'green'); tone(a, M('w2'), 'gray');
        a.text(M('phs'), '表示 ' + code6(T0.code)); a.text(M('svs'), 'last = ' + MF_N);
        a.flash(M('replay'));
      }, wait: 3000 },
      { line: 21, say: '推測：制限がなければ、 ' + commas(MF_FREE) + ' 回の推測を 90 秒で行うと、約 ' + Math.round(100 * MF_PFREE) + '% の確率で当たります。試行を ' + MF_TRIES + ' 回に制限すると、確率は ' + MF_LUCKY + ' / 100 万です。', run: function (a) {
        mfPanel(a, 'drift replay rate');
      }, wait: 3200 },
      { line: 22, say: 'TOTP でも<b>フィッシング</b>は可能です：偽サイトがコードをすぐに転送するからです。パスキーは本物のサイトのオリジンに署名するので、偽サイトは役立つものを何も得られません。', run: function (a) {
        mfPanel(a, 'phish replay rate');
        a.text(M('svs'), 'オリジンを確認');
      }, wait: 3200 },
      { say: '2 要素目の強さは、そのチェック次第です：ずれの許容幅、再利用の禁止、推測の制限、そして可能ならパスキー。', run: function (a) {
        a.show(M('moral'));
      }, wait: 3400 }
    ]
  });

  /* ======================= 4. Input validation ======================= */
  var V = P('iv');
  var IV_PRICE = 1200, IV_SIZES = ['S', 'M', 'L'], IV_RE = /^[A-Z0-9]{6}$/;
  var ivQty = function (q) { return typeof q === 'number' && Number.isInteger(q) && q >= 1 && q <= 10; };
  var ivCanon = function (c) { return String(c).normalize('NFKC').trim().toUpperCase(); };
  /* returns error keys (indexes into IV_ERR) — never compares display text */
  var IV_ERR = ['qty: whole number 1-10', 'size: S, M or L', 'coupon: bad format'];
  var ivCheck = function (d) {
    var e = [], c = ivCanon(d.coupon || '');
    if (!ivQty(d.qty)) e.push(0);
    if (IV_SIZES.indexOf(d.size) < 0) e.push(1);
    if (c && !IV_RE.test(c)) e.push(2);
    return { err: e, coupon: c };
  };
  var IV_BAD = { qty: -3, size: 'XXL', coupon: 'SAVE-10', note: 'gift' };
  var IV_GOOD = { qty: 2, size: 'M', coupon: 'ｓａｖｅ１０ ', note: 'It\'s <b>great</b>' };
  var IV_QT = [-3, 2.5, '2', 11, 2];
  var IV_ST = ['M', 'XXL', '', 'M\';--'];
  var ivBlock = function (s) { return s.indexOf('\'') < 0 && s.indexOf(';') < 0; };   /* block-list: "no quote, no semicolon" */
  var ivAllow = function (s) { return IV_SIZES.indexOf(s) >= 0; };
  var IV_CT = ['SAVE10', 'SAVE-10', 'SAVE1'];
  var rb = ivCheck(IV_BAD), rg = ivCheck(IV_GOOD);
  var IV_QOK = IV_QT.filter(ivQty).length;
  var IV_BLOCK_BAD = IV_ST.filter(function (s) { return ivBlock(s) && !ivAllow(s); }).length;
  var IV_ALLOW_BAD = IV_ST.filter(function (s) { return ivAllow(s) && !ivAllow(s); }).length;
  var IV_NAIVE = IV_BAD.qty * IV_PRICE, IV_TOTAL = IV_GOOD.qty * IV_PRICE;
  if (rb.err.join() !== '0,1,2' || rg.err.length || rg.coupon !== 'SAVE10' || IV_QOK !== 1 || IV_BLOCK_BAD !== 2 ||
      IV_ALLOW_BAD !== 0 || IV_NAIVE !== -3600 || IV_TOTAL !== 2400 || IV_CT.filter(function (c) { return IV_RE.test(c); }).length !== 1) throw new Error('input-validation: data');
  var ok = function (b) { return '<b class="' + (b ? 'dsc-m-ok">✓' : 'dsc-m-no">✕') + '</b>'; };
  var showV = function (v) { return v === '' ? '<i>（空）</i>' : E(typeof v === 'string' ? '"' + v + '"' : String(v)); };
  var ivRight = function (a, which) { a.hide(V('naive qt st cn ct cs note')); if (which) a.show(V(which)); };
  var ivReq = function (a, d) {
    a.text(V('q'), showV(d.qty)); a.text(V('s'), showV(d.size)); a.text(V('c'), showV(d.coupon)); a.text(V('n'), showV(d.note));
  };
  /* a visible space: a small dashed box */
  var vis = function (s) { return E(s).replace(/ /g, '<i class="dsc-m-sp"></i>'); };
  S.push({
    level: 'mid', id: 'input-validation', title: '入力検証：許可リストとスキーマ', pillar: 'アプリケーションセキュリティ', file: 'orders.py',
    tag: 'すべての入力を<b>サーバー</b>で、許可された内容（型、範囲、固定リスト、正確なパターン）と照合します。まず正規化し、リクエスト全体を早めに拒否します。',
    code: [
      'import re, unicodedata as ud',
      'SIZES = {"S", "M", "L"}   # allow-list',
      'CODE = re.compile(r"[A-Z0-9]{6}")',
      'PRICE = ' + IV_PRICE + '               # yen per item',
      '',
      'def validate(d):          # server side!',
      '    err = []',
      '    q = d.get("qty")',
      '    if type(q) is not int or \\',
      '            not 1 <= q <= 10:',
      '        err.append("' + IV_ERR[0] + '")',
      '    if d.get("size") not in SIZES:',
      '        err.append("' + IV_ERR[1] + '")',
      '    c = ud.normalize("NFKC",',
      '            str(d.get("coupon", "")))',
      '    c = c.strip().upper()',
      '    if c and not CODE.fullmatch(c):',
      '        err.append("' + IV_ERR[2] + '")',
      '    if err:',
      '        raise BadRequest(err)  # 400',
      '    return Order(q, d["size"], c)',
      '',
      '# BAD: total = d["qty"] * PRICE',
      '# valid is not safe: still escape output'
    ].join('\n'),
    html: svg() +
      I(V('req'), 20, 54, '<div class="hd">POST /order · JSON ボディ</div>' + field('qty', V('q'), '—') + field('size', V('s'), '—') +
        field('coupon', V('c'), '—') + field('note', V('n'), '—'), { w: 300, cls: 'card blue hidden' }) +
      I(V('res'), 20, 236, '<div class="hd" id="dsc-m-iv-rh">レスポンス</div><div id="dsc-m-iv-rb"></div>', { w: 300, cls: 'card gray hidden' }) +
      I(V('naive'), 340, 54, '<div class="hd">検証なし</div>' +
        '<div class="sc-line">total = qty × ' + yen(IV_PRICE) + '</div>' +
        '<div class="sc-line">      = ' + IV_BAD.qty + ' × ' + commas(IV_PRICE) + ' = <b class="dsc-m-no">' + yen(IV_NAIVE) + '</b></div>' +
        '<div class="sc-line sc-bad">→ 店が客にお金を払うことに ⚠</div>', { w: 440, cls: 'card red hidden' }) +
      I(V('qt'), 340, 54, '<div class="hd">qty のルール · int かつ 1 ≤ q ≤ 10</div>' +
        '<div class="dsc-m-tr dsc-m-th"><span>入力</span><span>合格？</span></div>' +
        IV_QT.map(function (v) {
          return '<div class="dsc-m-tr"><code>' + showV(v) + '</code>' + ok(ivQty(v)) + '</div>';
        }).join('') + '<div class="sc-line sc-sub">' + IV_QOK + ' / ' + IV_QT.length + ' 件が合格 · "2" は文字列で、数値ではない</div>', { w: 440, cls: 'card purple hidden' }) +
      I(V('st'), 340, 54, '<div class="hd">size · ブロックリスト vs 許可リスト</div>' +
        '<div class="dsc-m-tr dsc-m-tr3 dsc-m-th"><span>入力</span><span>\' と ; なし</span><span>{S,M,L} に含まれる</span></div>' +
        IV_ST.map(function (v) {
          return '<div class="dsc-m-tr dsc-m-tr3"><code>' + showV(v) + '</code>' + ok(ivBlock(v)) + ok(ivAllow(v)) + '</div>';
        }).join('') +
        '<div class="sc-line sc-sub">通ってしまった不正な値：ブロックリスト ' + IV_BLOCK_BAD + ' · 許可リスト ' + IV_ALLOW_BAD + '</div>', { w: 440, cls: 'card amber hidden' }) +
      I(V('cn'), 340, 54, '<div class="hd">coupon · まず正規化</div><div class="dsc-m-chain">' +
        '<code>' + vis(IV_GOOD.coupon) + '</code><span>NFKC →</span><code>' + vis(IV_GOOD.coupon.normalize('NFKC')) + '</code>' +
        '<span>strip · upper →</span><code class="dsc-m-okc">' + rg.coupon + '</code></div>' +
        '<div class="sc-line sc-sub">日本語キーボードの全角文字が ASCII になる</div>', { w: 440, cls: 'card blue hidden' }) +
      I(V('ct'), 340, 196, '<div class="hd">次に正確なパターン · fullmatch</div>' +
        IV_CT.map(function (c) { return '<div class="dsc-m-tr"><code>' + showV(c) + '</code>' + ok(IV_RE.test(c)) + '</div>'; }).join(''),
        { w: 440, cls: 'card purple hidden' }) +
      I(V('cs'), 340, 54, '<div class="hd">ブラウザのチェックは回避できる</div>' +
        '<div class="sc-line">🌐 required + min=1 付きのフォーム → ユーザーの助けになる</div>' +
        '<div class="sc-line sc-bad">🛠 スクリプトが JSON を直接 POST → 素通り</div>' +
        '<div class="sc-line sc-good">🖥 サーバー上の validate() → 必ず実行される</div>', { w: 440, cls: 'card amber hidden' }) +
      I(V('note'), 340, 196, '<div class="hd">有効 ≠ 安全</div>' +
        '<div class="sc-line">note ' + showV(IV_GOOD.note) + ' は有効なテキスト</div>' +
        '<div class="sc-line sc-good">→ SQL：パラメータ化クエリ</div>' +
        '<div class="sc-line sc-good">→ HTML：出力時にエンコード</div>', { w: 440, cls: 'card green hidden' }) +
      moral(V('moral'), 398, 'サーバーで検証する：正規化し、想定したものだけを許可し、早めに拒否する'),
    steps: [
      { line: 22, say: '届いた注文は <b>qty = ' + IV_BAD.qty + '</b> です。これを信用するコードは、マイナスの合計を計算してしまいます： ' + yen(IV_NAIVE) + '.', run: function (a) {
        a.show(V('req')); ivReq(a, IV_BAD); a.hide(V('res'));
        ivRight(a, 'naive');
      }, wait: 2800 },
      { line: [7, 8, 9, 10], say: 'ルール 1：<b>型と範囲</b>を確認します。1 から 10 までの整数だけが通り、数値に見える文字列は通りません。', run: function (a) {
        ivRight(a, 'qt');
      }, wait: 3000 },
      { line: [1, 11, 12], say: 'ルール 2：<b>許可リスト</b>。「悪い文字」のブロックリストでは誤ったサイズが ' + IV_BLOCK_BAD + ' 個通ってしまいますが、正しい値のリストなら 1 つも通しません。', run: function (a) {
        ivRight(a, 'st');
      }, wait: 3200 },
      { line: [13, 14, 15], say: 'チェックの<b>前に</b>正規化します：NFKC で全角の <code>ｓａｖｅ１０</code> を ASCII に変え、前後の空白を除いて大文字にします。', run: function (a) {
        ivRight(a, 'cn');
      }, wait: 3000 },
      { line: [2, 16, 17], say: '次に、値全体を<b>正確なパターン</b>と照合します：英大文字または数字がちょうど 6 文字で、それ以外は不可です。', run: function (a) {
        ivRight(a, 'cn ct');
      }, wait: 2900 },
      { line: [18, 19], say: '問題をすべて集め、価格・在庫・データベースのコードが動く前に、400 で<b>リクエスト全体を拒否</b>します。', run: function (a) {
        ivRight(a, 'cn ct'); ivReq(a, IV_BAD);
        a.show(V('res')); tone(a, V('res'), 'red'); a.text(V('rh'), '400 Bad Request · ' + rb.err.length + ' 件のエラー');
        a.text(V('rb'), rb.err.map(function (k) { return '<div class="sc-line sc-bad">✕ ' + IV_ERR[k] + '</div>'; }).join(''));
      }, wait: 3000 },
      { line: 20, say: '正しいリクエストは通過し、<b>型付きの注文</b>になります。ここで初めて合計が計算されます： ' + yen(IV_TOTAL) + '.', run: function (a) {
        ivRight(a, 'cn ct'); ivReq(a, IV_GOOD);
        a.show(V('res')); tone(a, V('res'), 'green'); a.text(V('rh'), '201 Created');
        a.text(V('rb'), '<div class="sc-line">Order(' + IV_GOOD.qty + ', "' + IV_GOOD.size + '", "' + rg.coupon + '")</div>' +
          '<div class="sc-line sc-good">total = ' + yen(IV_TOTAL) + '</div>');
      }, wait: 3000 },
      { line: 5, say: 'ブラウザのチェックは正直なユーザーを助けるだけです。スクリプトは JSON を API に直接送れるので、<b>サーバー</b>で検証する必要があります。', run: function (a) {
        ivRight(a, 'cs');
      }, wait: 3000 },
      { line: 23, say: '有効であることは安全を意味しません。このメモは許可されたテキストですが、それでも<b>パラメータ化 SQL</b> と<b>出力エンコーディング</b>が必要です。', run: function (a) {
        ivRight(a, 'cs note');
      }, wait: 3000 },
      { say: '正規化してから想定したものだけを許可し、サーバー側で早めに拒否しましょう。', run: function (a) {
        a.show(V('moral'));
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'csrf': {
      facts: [
        ['概要', '別のサイトが被害者のブラウザに、状態を変更するリクエストを送らせる。ブラウザは Cookie を付けてしまう'],
        ['シンクロナイザートークン', 'セッションごとのランダムな値をすべてのフォームに入れ、<code>hmac.compare_digest</code> で比較する'],
        ['SameSite', '<code>Lax</code>（最近のブラウザの既定）はクロスサイトの POST で Cookie を送らない。<code>Strict</code> はリンクでも送らない'],
        ['Origin / Sec-Fetch-Site', 'ブラウザ自身が設定するヘッダー。ページからは偽造できない']
      ],
      pitfalls: [
        'GET で状態を変更すること（<code>/delete?id=7</code>）：リンクや画像から発動でき、SameSite=Lax でもトップレベルの GET には Cookie が送られます。',
        'トークンがないリクエストを受け付けること、または全ユーザーに同じトークンを使うこと。',
        'CORS で CSRF を防げると考えること：CORS が制御するのはレスポンスを誰が<b>読める</b>かであり、単純なフォーム POST が送られるかどうかではありません。',
        '自サイトに XSS が 1 つでもあれば CSRF トークンは無力です。スクリプトが自分のオリジンで動き、トークンを読めるからです。'
      ],
      uses: [
        '銀行、設定、パスワードやメールアドレスの変更 — 何かを変更するすべてのフォーム。',
        'フレームワークの保護機能：Django、Rails、Laravel、Spring はトークンを自動で付けてくれます。有効のままにしておきましょう。',
        'ヘッダーで Bearer トークンを使う API は、同じようには狙われません。ブラウザがそのヘッダーを自動では付けないからです。'
      ],
      interview: [
        { q: 'CSRF トークンはなぜ効果があるのですか？', a: '攻撃者のページはブラウザにリクエストを送らせることはできますが、同一オリジンポリシーによって銀行のページを読めないため、トークンを知ることができません。正しいトークンのないリクエストは拒否されます。' },
        { q: 'SameSite=Lax だけで十分ですか？', a: 'クロスサイトの POST の大半は防げますが、古いブラウザ、状態を変更する GET リクエスト、同じサイト内のサブドメインはまだ問題になり得ます。トークンや Origin チェックと並ぶ 1 つの層として使いましょう。' }
      ]
    },

    'secrets-handling': {
      facts: [
        ['シークレット', 'アクセスを与えるものすべて：API キー、DB パスワード、署名鍵、トークン'],
        ['保管場所', 'シークレットマネージャーまたは Vault（あるいは CI のシークレットストア）。実行時に注入する'],
        ['履歴', 'git はすべてのバージョンを保持する。行を削除しても、古いコミットやクローンからは消えない'],
        ['ローテーション', '新しいシークレットを発行してデプロイし、古いものを失効させる。必要になる前に手順を決めておく']
      ],
      pitfalls: [
        '<code>.env</code> ファイルをコミットすること、またはシークレットを Docker イメージのレイヤーに焼き込むこと。',
        '設定やリクエストヘッダーをログやエラーページに出力し、シークレットをログツールにコピーしてしまうこと。',
        'git の履歴を書き換えて鍵は安全だと考えること — クローンやフォークはすでに持っています。まずローテーションしましょう。',
        '何でもできる共有鍵を 1 つだけ使うこと：サービスごとに、範囲を最小にした専用の鍵を与えましょう。'
      ],
      uses: [
        'CI/CD パイプラインが、プラットフォームのシークレットストアからデプロイ鍵を読み込む。',
        '有効期間の短い認証情報（クラウドのロール、OIDC）を使い、漏えいし得る長期の鍵をなくす。',
        'プッシュ時と pre-commit フックでのシークレットスキャン。'
      ],
      interview: [
        { q: '鍵が公開リポジトリにプッシュされました。最初に何をしますか？', a: '直ちに鍵を失効またはローテーションし、次に使用ログで悪用がないかを確認します。コピーがすでに存在し得るので、履歴の削除は二の次です。' },
        { q: '環境変数が完璧ではないのはなぜですか？', a: 'クラッシュダンプ、デバッグページ、子プロセスを通じて漏れることがあります。ソースコードよりは良いですが、有効期間の短い認証情報とアクセスログを備えたシークレットマネージャーのほうがさらに良い方法です。' }
      ]
    },

    'mfa': {
      facts: [
        ['TOTP', 'RFC 6238：カウンター n = ⌊時刻 ÷ 30⌋ を使う HOTP（RFC 4226）'],
        ['コード', 'HMAC-SHA1(key, n) → 動的切り詰め → 31 ビットの数 → mod 10⁶'],
        ['要素', '知っているもの・持っているもの・自分自身。異なる 2 種類を組み合わせると MFA になる'],
        ['パスキー', 'サイトごとの WebAuthn 鍵ペア。署名がオリジンを含むので、フィッシングに強い']
      ],
      pitfalls: [
        '同じコードをそのウィンドウ内で 2 回許すこと（リプレイチェックなし）。',
        'レート制限なし：6 桁のコードは高速な推測で破られます。',
        'TOTP のシークレットをパスワードハッシュの隣に平文で保存すること。サーバーは値そのものを必要とするのでハッシュ化はできません。暗号化しましょう。',
        'SMS のコードは SIM スワップに弱いです。アプリ、セキュリティキー、パスキーを優先しましょう。'
      ],
      uses: [
        '社員と顧客アカウントの認証アプリ。',
        '支払いやメールアドレス変更などの危険な操作の前に行う、ステップアップ認証。',
        '管理者や、フィッシングの標的になりやすい人にはパスキーやセキュリティキー。'
      ],
      interview: [
        { q: 'サーバーが隣のウィンドウのコードも受け付けるのはなぜですか？', a: 'スマートフォンとサーバーの時計が完全に一致することはなく、ユーザーが入力する時間も必要です。n − 1 と n + 1 を受け付けると、推測の空間を小さく保ちながら約 30 秒のずれを許容できます。' },
        { q: 'パスキーが TOTP よりフィッシングに強いのはなぜですか？', a: 'TOTP コードはユーザーがどのサイトにも入力できる単なる数字なので、偽サイトが中継できます。パスキーの署名はブラウザによって本物のオリジンに結び付けられるので、似たドメインでは役に立ちません。' }
      ]
    },

    'input-validation': {
      facts: [
        ['どこで', 'すべての信頼境界で、サーバー上で。クライアントのチェックは使いやすさのためだけ'],
        ['許可リスト', '何が有効か（型、範囲、集合、パターン）を定義し、それ以外はすべて拒否する'],
        ['まず正規化', 'Unicode NFKC、前後の空白除去、大文字小文字の統一 — その後で正規化した値を検証する'],
        ['スキーマ', 'JSON Schema、pydantic、marshmallow：形を一度宣言すれば、型付きのオブジェクトが得られる']
      ],
      pitfalls: [
        '「悪い」文字のブロックリスト：攻撃者は別の書き方を見つけます。',
        '検証した後で、正規化した値ではなく元の生の値を使うこと。',
        '検証がパラメータ化クエリや出力エンコーディングの代わりになると考えること — なりません。',
        'アンカーのない正規表現（<code>fullmatch</code> ではなく <code>search</code>）は、有効な部分の前後にある不要な文字も受け入れてしまいます。'
      ],
      uses: [
        'API のリクエストボディ、クエリ文字列、ヘッダー、ファイルアップロード。',
        '数量の上限、価格の範囲、許可されたステータス変更などのビジネスルール。',
        'ファイルやパートナーから取り込むデータ。これも信頼できない入力です。'
      ],
      interview: [
        { q: 'ブロックリストより許可リストが好まれるのはなぜですか？', a: '有効なものは正確に列挙できますが、悪い入力をすべて列挙することはできません。新しいエンコーディングや手口はブロックリストをすり抜けます。' },
        { q: '入力を検証しているのに、なぜ SQL をパラメータ化するのですか？', a: '有効なテキスト（O’Brien のような名前や、引用符を含むメモ）にも、SQL や HTML にとって意味を持つ文字が含まれ得ます。検証は意味をチェックし、エンコーディングとパラメータはデータがコードになるのを防ぎます。' }
      ]
    }
  });
})();
