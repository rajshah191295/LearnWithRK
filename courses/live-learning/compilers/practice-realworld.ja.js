/* Compilers & How Code Runs track: "Check yourself" quiz and "Try it" task for the Real-world lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Hoshizora Mart and all figures are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'rule-dsl': {
    quiz: [
      { q: 'チームが、バイヤーの書いたルールのテキストを <code>eval</code> しなかったのはなぜ？',
        o: ['eval はレジ処理には遅すぎる', 'eval は比較ができない', 'eval は利用者が打った Python を何でも、サーバーの権限で実行してしまう', 'eval は数しか扱えない'], a: 2,
        why: 'フォームに打ち込まれたものが何でもサーバー上のコードになってしまいます。小さな DSL なら、文法が許すことしか表せません。' },
      { q: 'カート B：¥4,800、会員、3 点。どの割引になりますか？',
        o: ['ルール 2 による 5% = ¥240', 'ルール 1 による 10% = ¥480', '割引なし', '両方を足して 15%'], a: 0,
        why: 'ルール 1 は total ≥ 5000 が必要なので外れます。ルール 2（items ≥ 3）が一致します：4,800 × 5 // 100 = 240。' },
      { q: 'カート D は両方のルールに一致します。「割引の大きいほうが勝つ」という方針はどこに置くべきですか？',
        o: ['各バイヤーの頭の中', 'ルールがたまたま保存された順番', '字句解析器の中', 'エンジンの 1 つの関数の中に、文書化してテスト付きで'], a: 3,
        why: '競合の方針はビジネス上の決定です。一度だけコードにし（ここでは <code>max(pcts)</code>）、ゴールデンカートでテストします。' },
      { q: 'ルールに <code>when totl &gt;= 5000</code> とあります。利用者はいつそれを知るべきですか？',
        o: ['ルールの保存時に、「total のことですか？」というヒント付きで', 'お客様がレジを通るとき', '月末に', '知らせない。未知の項目は 0 として扱う'], a: 0,
        why: '検査器は許された項目を知っているので、保存時に打ち間違いを拒否し、difflib で最も近い名前を提案できます。' }
    ],
    tryit: {
      task: '<b>新しい項目を安全に加えよう。</b>クライアントは <code>when category == 3: discount 8%</code> のようなルールを求めています。言語に <code>category</code> を加え、ゴールデンカートでテストしましょう。',
      hint: '項目のリストは言語の安全の境界です。<code>FIELDS</code> に加え、<code>==</code> が <code>OPS</code> にあることを確かめ、一致すべきカートと一致すべきでないカートを加えます。',
      solution: [
        'import operator',
        'FIELDS = {"total", "items", "member", "category"}',
        'OPS = {">=": operator.ge, "<": operator.lt, "==": operator.eq}',
        '',
        'def compile_rule(tree):',
        '    tests = [(f, OPS[op] if op else None, v) for f, op, v in tree["tests"]]',
        '    def matches(cart):',
        '        return all(cart[f] if op is None else op(cart[f], v) for f, op, v in tests)',
        '    return matches, tree["pct"]',
        '',
        'rule = compile_rule({"tests": [("category", "==", 3)], "pct": 8})',
        'yes = {"total": 2000, "items": 1, "member": False, "category": 3}',
        'no = dict(yes, category=4)',
        'assert rule[0](yes) and not rule[0](no)',
        'print(yes["total"] * rule[1] // 100)   # 160'
      ].join('\n'),
      lang: 'python'
    }
  },

  'fullwidth-input': {
    quiz: [
      { q: '全角数字の ５ はどのコードポイントですか？',
        o: ['U+0035', 'U+3000', 'U+FF15', 'U+FF10'], a: 2,
        why: 'ふつうの 5 は U+0035 です。ASCII の全角形は U+FF01–U+FF5E にあり、５ は U+FF15、０ は U+FF10 です。U+3000 は全角スペースです。' },
      { q: '<code>unicodedata.normalize("NFKC", "５０００")</code> は何を返しますか？',
        o: ['"５０００" のまま', '"5000"', 'エラー', '"0005"'], a: 1,
        why: 'NFKC は、全角数字のような互換文字をふつうの形に対応させます。' },
      { q: '<code>normalize_code</code> が引用符の中のテキストを飛ばすのはなぜ？',
        o: ['引用符の中が日本語になることはないから', 'そのほうが速いから', 'NFKC は引用符を読めないから', 'NFKC は、半角カナの商品名のようなデータまで変えてしまうから'], a: 3,
        why: 'NFKC は ﾎﾟｲﾝﾄ を ポイント に、① を 1 に、㈱ を (株) に書き換えます。コードならよいのですが、店のデータが黙って変わってしまいます。' },
      { q: '行は <code>total□&gt;＝…</code>（□ = U+3000）です。＝ は表示上の何列目から始まりますか？',
        o: ['8。全角スペースが 2 列を使うから', '7。文字の位置', '6', '9'], a: 0,
        why: '「total」が 5 列、全角スペースが 2 列、「&gt;」が 1 列：5 + 2 + 1 = 8。7 列目にキャレットを置くと、違う文字を指してしまいます。' }
    ],
    tryit: {
      task: '<b>役に立つエラーメッセージを作ろう。</b><code>unicodedata.name</code> と NFKC を使って直し方を示し、<code>"full-width space (U+3000): type a normal space"</code> のような平易なメッセージを返す <code>describe_bad_char(ch)</code> を書きましょう。',
      hint: '<code>unicodedata.name("５")</code> は <code>"FULLWIDTH DIGIT FIVE"</code> です。NFKC でその文字がふつうの ASCII になるなら、その文字を提案します。',
      solution: [
        'import unicodedata',
        '',
        'def describe_bad_char(ch):',
        '    code = f"U+{ord(ch):04X}"',
        '    name = unicodedata.name(ch, "unknown character").lower()',
        '    plain = unicodedata.normalize("NFKC", ch)',
        '    if plain == " ":',
        '        return f"{name} ({code}): type a normal space"',
        '    if plain.isascii() and plain != ch:',
        '        return f"{name} ({code}): type {plain!r} instead"',
        '    return f"{name} ({code}) is not allowed here"',
        '',
        'for ch in "\\u3000\\uff15\\uff1d\\u20ac":',
        '    print(describe_bad_char(ch))',
        '# ideographic space (U+3000): type a normal space',
        '# fullwidth digit five (U+FF15): type \'5\' instead',
        '# fullwidth equals sign (U+FF1D): type \'=\' instead',
        '# euro sign (U+20AC) is not allowed here'
      ].join('\n'),
      lang: 'python'
    }
  },

  'parse-cache': {
    quiz: [
      { q: 'ルールが 40 個、コンパイルが 0.25 ms、評価が 0.002 ms のとき、各リクエストのどれだけがコンパイルに使われましたか？',
        o: ['約 50%', '約 80%', '約 99%', '約 10%'], a: 2,
        why: '10.08 ms のうち 10 ms がコンパイルで、99.2% です。40 ルールすべての評価は 0.08 ms しかかかりませんでした。' },
      { q: '毎秒 900 リクエスト、1 件あたり CPU 10.08 ms のとき、何コアがふさがっていますか？',
        o: ['約 0.9', '約 9.1', '約 90', '約 1.0'], a: 1,
        why: '900 × 10.08 ms = 毎秒 9,072 ms の CPU、約 9.1 コアです。' },
      { q: 'キャッシュのキーを、ルールの<b>テキスト</b>のハッシュにするのはなぜ？',
        o: ['ハッシュは表示が短いから', 'ルールを暗号化するため', 'ルールを並べ替えるため', 'テキストが少しでも変わればキーが変わるので、古いコンパイル済みルールが再利用されない'], a: 3,
        why: '入力全体をカバーするキーなら、無効化は自動です。新しいテキスト、新しいキー、新しいコンパイルです。' },
      { q: 'セール中に、新しく公開したルールセットのコンパイルが失敗しました。どうすべきですか？',
        o: ['前のバージョンを稼働させたまま、作成者に知らせる', '直るまでレジを止める', '壊れたルールを黙って飛ばす', 'リクエストのたびにコンパイルを再試行する'], a: 0,
        why: '切り替える前に新しいバージョンを完全に作ります。作成に失敗しても、お客様には何も変わらず、作成者には診断メッセージが届きます。' }
    ],
    tryit: {
      task: '<b>切り替えを安全にしよう。</b><code>publish(text)</code> と <code>current()</code> を持つ <code>RuleStore</code> を書きます。<code>publish</code> は先にコンパイルし、成功したときだけ切り替えます。公開に失敗しても古いルールが稼働し続けなければなりません。',
      hint: '<code>try</code> の中でローカル変数にコンパイルします。リスト全体のコンパイルが済んでから <code>self._live</code> に代入します。エラーは呼び出し元に返します。',
      solution: [
        'class RuleStore:',
        '    def __init__(self, compile_line):',
        '        self._compile = compile_line',
        '        self._live = (None, [])                 # (version text, compiled rules)',
        '',
        '    def publish(self, text):',
        '        try:',
        '            rules = [self._compile(l) for l in text.splitlines() if l.strip()]',
        '        except SyntaxError as e:',
        '            return f"not published, old rules stay live: {e}"',
        '        self._live = (text, rules)              # one reference swap',
        '        return f"published {len(rules)} rules"',
        '',
        '    def current(self):',
        '        return self._live[1]',
        '',
        'def compile_line(line):',
        '    if ":" not in line:',
        '        raise SyntaxError(f"expected \':\' in {line!r}")',
        '    return line',
        '',
        'store = RuleStore(compile_line)',
        'print(store.publish("when items >= 3: discount 5%"))   # published 1 rules',
        'print(store.publish("when member discount 3%"))        # not published, ...',
        'print(store.current())                                 # still the old rule'
      ].join('\n'),
      lang: 'python'
    }
  },

  'diagnostics': {
    quiz: [
      { q: 'バイヤーにとっていちばん役に立つメッセージはどれですか？',
        o: ['Error: unexpected token', 'rules.txt:2:6 E201 unknown field "itms" (hint: did you mean "items"?)', 'SyntaxError in parse_rule()', 'ルールが無効です'], a: 1,
        why: '場所（ファイル、行、列）、何が悪いか、直し方を示し、検索できる安定したコードを持っているからです。' },
      { q: 'エラー回復によって、検査器は何ができるようになりますか？',
        o: ['利用者のルールを自動で直す', 'エラーのあるルールを実行する', '最初のエラーで止まらず、3 つのエラーすべてを 1 回の実行で報告する', 'エラーを利用者から隠す'], a: 2,
        why: 'エラーを記録し、安全な地点（次の行）まで飛ばして続けるので、利用者はすべてを一度に直せます。' },
      { q: 'エラーコード（E102）を日本語と英語のメッセージで同じにしておくのはなぜ？',
        o: ['サポート、利用者、ドキュメントが、どちらの言語でも 1 つのコードで検索できる', 'コードはメッセージより短いから', '日本語では数字を表示できないから', 'ディスク容量の節約になるから'], a: 0,
        why: 'テキストはカタログで翻訳されますが、コードはチケット、ドキュメント、ログを結びつける安定した識別子です。' },
      { q: '<code>when total &gt;= 5000 and: discount 10%</code> で、診断メッセージは <code>:</code> を 1 始まりで何列目と示しますか？',
        o: ['22', '24', '20', '23'], a: 3,
        why: 'コロンは 0 から数えて位置 22 にあるので、人に見せる 1 始まりの列は 23 です。' }
    ],
    tryit: {
      task: '<b>「もしかして」を加えよう。</b>項目が十分近いときは <code>difflib.get_close_matches</code> のヒントを付けて、整形済みの診断メッセージを返す <code>unknown_field(name, line, col)</code> を書きましょう。',
      hint: '<code>get_close_matches(name, FIELDS, n=1)</code> を使います。列は 1 始まりで表示し、一致があるときだけヒントの行を加えます。',
      solution: [
        'import difflib',
        'FIELDS = ["total", "items", "member"]',
        '',
        'def unknown_field(name, line, col):',
        '    out = [f"rules.txt:{line}:{col + 1}: E201 unknown field {name!r}"]',
        '    near = difflib.get_close_matches(name, FIELDS, n=1)',
        '    if near:',
        '        out.append(f"  hint: did you mean {near[0]!r}?")',
        '    return "\\n".join(out)',
        '',
        'print(unknown_field("itms", 2, 5))',
        '# rules.txt:2:6: E201 unknown field \'itms\'',
        '#   hint: did you mean \'items\'?',
        'print(unknown_field("colour", 3, 5))   # no hint: nothing is close'
      ].join('\n'),
      lang: 'python'
    }
  }
});
