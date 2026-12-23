/* Cybersecurity track — quiz + Try-it for the intermediate lessons (intermediate.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {

  'csrf': {
    quiz: [
      { q: 'evil.example からの偽造 POST に Alice のセッション Cookie が付いているのはなぜですか？', o: ['evil.example が JavaScript で Cookie を読んだから', 'どのページが始めたかに関係なく、ブラウザは bank.example へのすべてのリクエストに Cookie を付けるから', 'Alice がフォームに Cookie を入力したから', '銀行が evil.example に Cookie を送ったから'], a: 1,
        why: 'Cookie は、送信<b>先</b>のサイトに属します。だから Cookie は誰が頼んでいるかは証明しても、どのページが頼んだかは証明しません。' },
      { q: 'evil.example が自分のフォームに正しい CSRF トークンを入れられないのはなぜですか？', o: ['トークンが暗号化されているから', 'トークンは GET リクエストでしか機能しないから', '同一オリジンポリシーにより銀行のページを読めず、トークンを見られないから', '入れられるが、トークンがすぐに期限切れになるから'], a: 2,
        why: '別のサイトはブラウザにリクエストを<b>送らせる</b>ことはできても、銀行のレスポンスを<b>読む</b>ことはできません。トークンはそのレスポンスの中にしか現れません。' },
      { q: '<code>SameSite=Lax</code> は攻撃の何を変えますか？', o: ['Cookie が暗号化される', 'JavaScript から Cookie を読めなくなる', 'Cookie が HTTPS でのみ送られる', '別のサイトが始めた POST に、ブラウザが Cookie を付けなくなる'], a: 3,
        why: 'Cookie がなければリクエストにセッションがないので、銀行は 401 を返します。<code>HttpOnly</code> と <code>Secure</code> は、ほかの 2 つの選択肢に当たります。' },
      { q: 'トークンの比較に <code>==</code> ではなく <code>hmac.compare_digest</code> を使うのはなぜですか？', o: ['一致する文字数に関係なく同じ時間がかかるので、処理時間からトークンが漏れないから', '== より高速だから', '先にトークンを復号するから', '== は文字列に使えないから'], a: 0,
        why: '通常の比較は、最初に一致しない文字で止まることがあります。その時間を測ればトークンが少しずつ分かってしまうおそれがありますが、定数時間の比較ではそうなりません。' }
    ],
    tryit: {
      task: '<code>check(form, sess, origin)</code> を書きましょう。セッションがなければ 401、外部の Origin なら 403、トークンがないか間違っていれば 403、それ以外は 200 を返します。本物のフォームと 2 つの偽造リクエストでテストします。',
      hint: '次の順にチェックします：セッション、許可リストと照らした Origin、最後に <code>hmac.compare_digest(form.get("csrf", ""), sess["csrf"])</code>。',
      solution: [
        'import hmac, secrets',
        '',
        'ME = {"https://bank.example"}',
        'BANK, EVIL = ("https://bank.example",',
        '              "https://evil.example")',
        '',
        'def login(sess, user):',
        '    sess["user"] = user',
        '    sess["csrf"] = secrets.token_urlsafe(32)',
        '',
        'def check(form, sess, origin):',
        '    if "user" not in sess:',
        '        return 401',
        '    if origin not in ME:',
        '        return 403',
        '    sent = form.get("csrf", "")',
        '    if not hmac.compare_digest(',
        '            sent, sess["csrf"]):',
        '        return 403',
        '    return 200',
        '',
        's = {}',
        'login(s, "alice")',
        'real = {"csrf": s["csrf"], "amount": "10"}',
        'fake = {"amount": "50000"}',
        'print(check(real, s, BANK))   # 200',
        'print(check(fake, s, EVIL))   # 403',
        'print(check(fake, s, BANK))   # 403',
        'print(check(real, {}, BANK))  # 401'
      ].join('\n'),
      lang: 'python'
    }
  },

  'secrets-handling': {
    quiz: [
      { q: '鍵がコミットされ、次のコミットでその行が削除されました。鍵は安全になりましたか？', o: ['はい、最新のコードには鍵がない', 'はい、リポジトリが非公開なら', 'いいえ：古いコミットとすべてのクローンにまだ残っているので、鍵をローテーションする', 'いいえ、ただし git の履歴を書き換えれば完全に解決する'], a: 2,
        why: 'git はすべてのバージョンを保持し、クローン、フォーク、バックアップはすでにコピーを持っています。<b>ローテーション</b>（新しい鍵の発行と古い鍵の失効）だけが、それらのコピーを無意味にします。' },
      { q: 'スキャナーが <code>kp_live_9fQ2xLr7Vt3mZ8wB</code> を検出し、<code>password_reset_url</code> を検出しないのはなぜですか？', o: ['10 文字より長いから', 'アンダースコアを含むから', '数字だけでできているから', '文字がランダムに見えるから：1 文字あたり 4.50 ビットで、しきい値 4.0 を超えている'], a: 3,
        why: 'エントロピーは、文字がどれだけ散らばっているかを測ります。普通の単語は同じ文字を繰り返すので約 3.3〜3.4 ですが、ランダムな鍵はもっと高くなります。' },
      { q: '本番の鍵はどこから来るべきですか？', o: ['実行時に Vault や CI のシークレットストアから注入する（例：環境変数として）', '<code>config.py</code> 内の定数', 'それを使うコードの横のコメント', 'プロジェクトの README'], a: 0,
        why: 'そうすれば鍵は git、イメージ、チケットに一切残らず、コードを変更せずにローテーションできます。' },
      { q: '安全なログ行はどれですか？', o: ['<code>key=kp_live_9fQ2xLr7Vt3mZ8wB</code>', '<code>key ok, len=24</code>', '鍵の先頭 20 文字', 'base64 でエンコードした鍵'], a: 1,
        why: 'ログは多くのツールや人にコピーされます。シークレットについての事実（設定されていること、長さ）を記録し、値やその大部分は決して記録しません。Base64 は保護になりません。' }
    ],
    tryit: {
      task: '<code>find_secrets(text)</code> を書きましょう。20 文字以上で、エントロピーが 1 文字あたり 4.0 ビット以上のトークンをすべて返します。架空の鍵を含む行と、普通の名前を含む行でテストします。',
      hint: '<code>re.findall(r"[\\w\\-]+", text)</code> で分割します。エントロピーは文字の出現頻度に対する <code>-sum(p * log2(p))</code> で、<code>Counter</code> を使って求めます。',
      solution: [
        'import re',
        'from collections import Counter',
        'from math import log2',
        '',
        'def entropy(s):',
        '    n = len(s)',
        '    return -sum(k / n * log2(k / n)',
        '        for k in Counter(s).values())',
        '',
        'def find_secrets(text, th=4.0, size=20):',
        '    hits = []',
        '    for t in re.findall(r"[\\w\\-]+", text):',
        '        if len(t) >= size and \\',
        '                entropy(t) >= th:',
        '            hits.append(t)',
        '    return hits',
        '',
        'src = (\'KEY = "kp_live_9fQ2xLr7Vt3mZ8wB"\\n\'',
        '       \'URL = "password_reset_url"\')',
        'print(find_secrets(src))',
        '# [\'kp_live_9fQ2xLr7Vt3mZ8wB\']'
      ].join('\n'),
      lang: 'python'
    }
  },

  'mfa': {
    quiz: [
      { q: 'TOTP コードを作る 2 つの入力は何ですか？', o: ['パスワードとユーザー名', '電話番号と日付', 'サーバーが送るランダムな数', 'セットアップ時に共有した秘密鍵と、現在のタイムステップ（時刻 ÷ 30）'], a: 3,
        why: 'コード = HMAC-SHA1(鍵, ⌊t ÷ 30⌋) を 6 桁に切り詰めたものです。両側が鍵と時計を持っているので、通信しなくても同じコードが得られます。' },
      { q: 'HMAC の最後のバイトが <code>ff</code> です。どのバイトがコードになりますか？', o: ['バイト 15〜18。ff の下位 4 ビットが 15 だから', 'バイト 0〜3', 'バイト 16〜19', '最後の 6 バイト'], a: 0,
        why: '動的切り詰め：offset = 最後のバイト &amp; 0x0F。0xff &amp; 0x0f = 15 なので、バイト 15、16、17、18 が使われます。' },
      { q: '<code>verify()</code> が <code>last</code> を保持するのはなぜですか？', o: ['失敗した試行を数えるため', '同じコードを、ウィンドウ内であっても 2 回使えないようにするため', '時計のずれを補正するため', 'HMAC を高速にするため'], a: 1,
        why: '一度見られたコード（例えば肩越しやログで）は、二度と通ってはいけません。n ≤ last はすべて拒否されます。' },
      { q: 'パスキーが TOTP コードよりフィッシングに強いのはなぜですか？', o: ['数字が長いから', '10 秒ごとに変わるから', 'ブラウザが本物のサイトのオリジンに署名するので、似たサイトは役立つものを得られないから', 'SMS で送られるから'], a: 2,
        why: 'TOTP コードは人がどのサイトにも入力できる単なる数字で、偽サイトは 30 秒以内にそれを転送できます。パスキーの署名は、作成されたオリジンでしか機能しません。' }
    ],
    tryit: {
      task: '標準ライブラリだけで <code>totp(key, t)</code> と <code>verify(key, code, now, last)</code> を書きましょう。秘密鍵 <code>JBSWY3DPEHPK3PXP</code> が <code>t = 1767225600</code> で <code>260025</code> になること、そして同じコードが 2 回目には拒否されることを確認します。',
      hint: 'カウンターには <code>struct.pack(">Q", n)</code>、HMAC には <code>hmac.new(key, msg, hashlib.sha1)</code> を使います。オフセット = <code>h[19] &amp; 0x0F</code>。<code>verify</code> では n − 1、n、n + 1 を試し、n ≤ last はスキップします。',
      solution: [
        'import base64, hashlib, hmac, struct',
        '',
        'def totp(key, t, step=30):',
        '    n = int(t // step)',
        '    h = hmac.new(key, struct.pack(">Q", n),',
        '                 hashlib.sha1).digest()',
        '    o = h[19] & 0x0F',
        '    x = struct.unpack(">I", h[o:o + 4])[0]',
        '    return (x & 0x7FFFFFFF) % 10**6',
        '',
        'def verify(key, code, now, last):',
        '    for d in (-1, 0, 1):',
        '        n = int(now // 30) + d',
        '        if n <= last:',
        '            continue',
        '        if totp(key, n * 30) == code:',
        '            return n',
        '    return None',
        '',
        'key = base64.b32decode("JBSWY3DPEHPK3PXP")',
        't = 1767225600',
        'print(totp(key, t))           # 260025',
        'n = verify(key, 260025, t + 20, -1)',
        'print(n)                      # 58907520',
        'print(verify(key, 260025, t, n))  # None'
      ].join('\n'),
      lang: 'python'
    }
  },

  'input-validation': {
    quiz: [
      { q: '<code>"2"</code>（文字列）は数値に見えるのに、<code>qty</code> で拒否されるのはなぜですか？', o: ['ルールは整数を求めており、文字列は別の型で後から違う動きをし得るから', '文字列は常に攻撃だから', 'JSON は文字列を保持できないから', '短すぎるから'], a: 0,
        why: '型チェックは想定外の動作を防ぎます：Python の <code>"2" * 1200</code> は 2,400 ではなく長い文字列です。必要な型を受け付けるか、意図して変換してからチェックしましょう。' },
      { q: 'サイズについて、ブロックリスト（「<code>\'</code> や <code>;</code> を含まない」）と許可リスト（<code>{S, M, L}</code>）を比べて、レッスンでは何が示されましたか？', o: ['どちらもすべての不正な値をブロックした', 'ブロックリストは XXL と空の値を通し、許可リストは何も通さなかった', '許可リストが <code>M\';--</code> を通した', 'ブロックリストが <code>M</code> を拒否した'], a: 1,
        why: 'ブロックリストは想定したものしか止めません。許可リストは正しい値を列挙するので、それ以外はすべて失敗します。' },
      { q: 'パターンと照合する前に、クーポンを NFKC で正規化するのはなぜですか？', o: ['暗号化するため', '短くするため', '全角の <code>ｓａｖｅ１０</code> を ASCII の <code>SAVE10</code> にして、チェックする値と使う値を一致させるため', '数字を取り除くため'], a: 2,
        why: '同じテキストの異なる表記は、まず 1 つの形にそろえる必要があります。生の値をチェックして正規化した値を使うと、その間を不正なデータがすり抜けます。' },
      { q: 'メモ <code>It\'s &lt;b&gt;great&lt;/b&gt;</code> は検証を通ります。まだ何が必要ですか？', o: ['何も要らない：有効なら安全', 'もっと長い最大長', 'クライアント側のチェック', '保存時のパラメータ化 SQL と、表示時の出力エンコーディング'], a: 3,
        why: '検証はデータが意味をなすかをチェックします。引用符や &lt; のような許可された文字が、SQL や HTML にとって意味を持つことは防げません。' }
    ],
    tryit: {
      task: '<code>validate(d)</code> を書きましょう。<code>qty</code>（int 1〜10）、<code>size</code>（S、M、L）、<code>coupon</code>（任意。NFKC、strip、upper の後、A–Z/0–9 がちょうど 6 文字）について、エラーキーのリストを返します。レッスンの不正な注文と、全角クーポン付きの正しい注文でテストします。',
      hint: '<code>type(q) is int</code>（<code>True</code> や <code>"2"</code> が失敗するように）、<code>unicodedata.normalize("NFKC", s)</code>、<code>re.fullmatch</code> を使います。',
      solution: [
        'import re, unicodedata as ud',
        'SIZES = {"S", "M", "L"}',
        'CODE = re.compile(r"[A-Z0-9]{6}")',
        '',
        'def validate(d):',
        '    err = []',
        '    q = d.get("qty")',
        '    if type(q) is not int or \\',
        '            not 1 <= q <= 10:',
        '        err.append("qty")',
        '    if d.get("size") not in SIZES:',
        '        err.append("size")',
        '    c = str(d.get("coupon", ""))',
        '    c = ud.normalize("NFKC", c)',
        '    c = c.strip().upper()',
        '    if c and not CODE.fullmatch(c):',
        '        err.append("coupon")',
        '    return err',
        '',
        'bad = {"qty": -3, "size": "XXL",',
        '       "coupon": "SAVE-10"}',
        'good = {"qty": 2, "size": "M",',
        '        "coupon": "ｓａｖｅ１０ "}',
        'print(validate(bad))   # 3 error keys',
        'print(validate(good))  # []'
      ].join('\n'),
      lang: 'python'
    }
  }
});
