/* Regular Expressions track: "Check yourself" quizzes and "Try it" tasks for the Advanced (adv) lessons.
 * Numbers match the lessons (advanced.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'lookaround': {
    quiz: [
      { q: '<code>\'Pay $40 now, $125 later, 300 pts\'</code> に対して、<code>re.findall(r\'(?&lt;=\\$)\\d+\', t)</code> は何を返しますか?',
        o: ['<code>[\'$40\', \'$125\']</code>', '<code>[\'40\', \'125\', \'300\']</code>', '<code>[\'40\', \'125\']</code>', '<code>[\'300\']</code>'], a: 2,
        why: '後読みは数字の前に $ があることを求めますが、$ はマッチに含めません。' },
      { q: '<code>(?&lt;!\\$)\\b\\d+</code> に <code>\\b</code> が必要なのはなぜですか?',
        o: ['ないと、$125 の中の 25 にマッチしてしまうから', '後読みは \\b の隣でしか動かないから', 'パターンが速くなるから', '数の終わりでマッチを止めるから'], a: 0,
        why: '125 の 2 の位置では直前の文字が $ ではなく 1 なので、否定の後読みは通ってしまいます。\\b が数の途中から始まるのを防ぎます。' },
      { q: '先頭から調べて、文字列のどこかに数字が少なくとも 1 つあることを求めるパターンはどれですか?',
        o: ['<code>^\\d</code>', '<code>^(?=.*\\d)</code>', '<code>^(?!\\d)</code>', '<code>\\d$</code>'], a: 1,
        why: '先読みはエンジンを動かさずに、先頭から数字を探して先を見渡します。<code>^\\d</code> は最初の 1 文字しか見ません。' },
      { q: 'Python の組み込み re が拒否する後読みはどれですか?',
        o: ['<code>(?&lt;=\\$)</code>', '<code>(?&lt;=USD )</code>', '<code>(?&lt;!-)</code>', '<code>(?&lt;=\\$\\s*)</code>'], a: 3,
        why: 'Python の re の後読みは固定幅が必要です。\\s* は任意の長さになりうるので、コンパイル時にエラーになります。' }
    ],
    tryit: {
      task: '請求書の 1 行に <code>Total: 4800 JPY, tax 480 JPY, ref 2026</code> とあります。後ろに <code> JPY</code> が続く金額だけを、通貨を含めずに取り出してください。',
      hint: '数字にマッチさせ、空白と JPY の先読みを付けます。',
      solution: [
        'import re',
        '',
        "line = 'Total: 4800 JPY, tax 480 JPY, ref 2026'",
        "print(re.findall(r'\\d+(?= JPY)', line))",
        "# ['4800', '480']"
      ].join('\n'),
      lang: 'python'
    }
  },

  'catastrophic-backtracking': {
    quiz: [
      { q: '<code>(a+)+</code> は <code>aaaa</code> を何通りのグループに分けられますか?',
        o: ['4', '6', '8', '16'], a: 2,
        why: 'a が n 個なら 2<sup>n-1</sup> 通りに分けられます。4 個なら 8 通りで、レッスンのチップの数です。' },
      { q: '<code>^(a+)+$</code> が遅くなるのはいつですか?',
        o: ['ほとんどマッチするのに最後で失敗する入力。たとえば a がたくさんと !', 'マッチする入力すべて', '空の入力', 're.I フラグを付けたときだけ'], a: 0,
        why: '成功するときは、うまくいく最初の分け方で返ります。「惜しい」入力では、エンジンはだめだと言う前にすべての分け方を試すしかありません。' },
      { q: '<code>^(a+)+$</code> を書き直して、同じ文字列にマッチし、しかも爆発しないものはどれですか?',
        o: ['<code>^(a*)*$</code>', '<code>^a+$</code>', '<code>^(a|aa)+$</code>', '<code>^(a+)+?$</code>'], a: 1,
        why: '1 つ以上の a からなる文字列はどちらにも合いますが、^a+$ はマッチの仕方が 1 通りだけです。他の選択肢は重なり合う選び方が残ります。' },
      { q: 'アプリでユーザーが自分で検索パターンを入力できます。いちばん安全な選択は?',
        o: ['怠惰な量指定子を使った Python の re', 'パターンを 2 回実行する', 're.VERBOSE を付ける', 'RE2 のような線形時間を保証するエンジンと、入力の制限'], a: 3,
        why: 'ユーザーのパターンにはどんな入れ子も入りえます。RE2 系のエンジンはバックトラックしないので、実行時間は入力に比例して伸びるだけです。' }
    ],
    tryit: {
      task: '同僚が、欄に単語が 1 つずつの空白で並んでいるかをチェックするため <code>^(\\w+\\s?)+$</code> と書きました。<code>!</code> で終わる長い入力で API が固まります。どの文字も 1 通りでしかマッチしないように書き直してください。',
      hint: '単語の間の空白を必須にします。1 つの単語の後に、「空白 + 単語」の組をいくつでも続けます。',
      solution: [
        'import re',
        '',
        "SAFE = re.compile(r'^\\w+(?: \\w+)*$')",
        '',
        "print(bool(SAFE.match('tokyo osaka kobe')))   # True",
        "print(bool(SAFE.match('a' * 50 + '!')))        # False, at once"
      ].join('\n'),
      lang: 'python'
    }
  },

  'sub-split-flags': {
    quiz: [
      { q: '<code>re.sub(r\'(\\d{2})/(\\d{2})/(\\d{4})\', r\'\\3-\\1-\\2\', \'12/25/2026\')</code> は何を返しますか?',
        o: ['<code>\'2026-25-12\'</code>', '<code>\'12-25-2026\'</code>', '<code>\'2026-12-25\'</code>', '<code>\'25-12-2026\'</code>'], a: 2,
        why: 'グループ 3 が年、グループ 1 が月、グループ 2 が日なので、\\3-\\1-\\2 で年-月-日になります。' },
      { q: '<code>re.split(r\'[,;]\\s*\', \'tea, rice;miso;  nori\')</code> は何を返しますか?',
        o: ['<code>[\'tea\', \'rice\', \'miso\', \'nori\']</code>', '<code>[\'tea\', \' rice\', \'miso\', \'  nori\']</code>', '<code>[\'tea, rice\', \'miso\', \'nori\']</code>', '<code>[\'tea\', \',\', \'rice\', \';\', \'miso\', \';\', \'nori\']</code>'], a: 0,
        why: '区切りのパターンは、各カンマやセミコロンの後の空白もいっしょに取ります。区切り文字がリストに入るのは、パターンにキャプチャグループがあるときだけです。' },
      { q: '<code>re.sub(p, r, s, re.IGNORECASE)</code> の何が問題ですか?',
        o: ['何も問題はなく、大文字小文字を無視する', 'IGNORECASE は存在しない', 're.sub はフラグを受け取れない', '4 番目の位置引数は count なので、フラグが回数として使われる'], a: 3,
        why: 'シグネチャは re.sub(pattern, repl, string, count=0, flags=0) です。flags=re.IGNORECASE と名前で渡します。' },
      { q: '<code>re.VERBOSE</code> は何を変えますか?',
        o: ['デバッグ出力を表示する', 'パターン中の空白が無視され、# からはコメントになる', '大文字小文字を区別しなくなる', 'ドットが改行にもマッチする'], a: 1,
        why: 'VERBOSE を使うと、長いパターンをコメント付きで複数行に並べられます。本物の空白が必要なときは \\s か [ ] を使います。' }
    ],
    tryit: {
      task: 'ログがサーバーを出る前に、メールアドレスをマスクする必要があります。<code>a***@example.jp</code> のように最初の 1 文字とドメインを残します。re.sub と置換用の関数で <code>mask(text)</code> を書いてください。',
      hint: '最初の 1 文字、ローカル部の残り、@ドメインをそれぞれグループで取り込みます。関数は m[1] と m[3] から新しいテキストを組み立てます。',
      solution: [
        'import re',
        '',
        "EMAIL = re.compile(r'([\\w.+-])([\\w.+-]*)(@[\\w-]+(?:\\.[\\w-]+)+)')",
        '',
        'def mask(text):',
        "    return EMAIL.sub(lambda m: m[1] + '***' + m[3], text)",
        '',
        "print(mask('login ok: aoi.tanaka@example.jp'))",
        "# login ok: a***@example.jp"
      ].join('\n'),
      lang: 'python'
    }
  }
});
