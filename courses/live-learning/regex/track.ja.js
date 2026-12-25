/* Regular Expressions track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all four levels. Patterns use Python's re syntax. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: '文字と文字クラス',
      rows: [
        ['abc', '英字と数字はそれ自身にマッチ'],
        ['.', '改行以外の任意の 1 文字(re.S なら改行にもマッチ)'],
        ['\\. \\* \\(', 'メタ文字を文字どおりにマッチさせるにはエスケープ。<code>re.escape(s)</code> で文字列全体をエスケープ'],
        ['[abc] [a-z] [^0-9]', '集合の 1 文字、範囲の 1 文字、または集合にない 1 文字'],
        ['\\d \\w \\s', '数字・単語文字・空白。\\D \\W \\S はその逆(re.ASCII でなければ Unicode 対応)']
      ]
    },
    {
      h: '量指定子',
      rows: [
        ['? * +', '0 回か 1 回 · 0 回以上 · 1 回以上'],
        ['{3} {2,} {2,4}', 'ちょうど 3 回 · 2 回以上 · 2〜4 回'],
        ['貪欲', 'できるだけ多く取り、残りが失敗したら返す'],
        ['怠惰: *? +? ??', 'できるだけ少なく取り、後で伸ばす'],
        ['強欲 / アトミック', '<code>a++</code>、<code>(?&gt;...)</code> は決して返さない(Python 3.11 以降)']
      ]
    },
    {
      h: 'アンカー・グループ・lookaround',
      rows: [
        ['^ $', 'テキストの先頭 / 末尾。re.M なら各行の先頭 / 末尾'],
        ['\\b \\A \\Z', '単語境界 · いちばん先頭 · いちばん末尾'],
        ['( ) (?: )', 'キャプチャグループ · 非キャプチャグループ'],
        ['(?P&lt;name&gt; ) \\1', '名前付きグループ · グループ 1 への後方参照'],
        ['(?= ) (?! ) (?&lt;= ) (?&lt;! )', '先読み、否定先読み、後読み(固定幅)、否定後読み']
      ]
    },
    {
      h: 'Python の re の関数',
      rows: [
        ['re.search / re.match', 'どこかで最初のマッチ · 位置 0 だけ'],
        ['re.fullmatch', '文字列全体がマッチする必要がある。検証にはこれを使う'],
        ['re.findall / re.finditer', 'すべてのマッチを文字列かタプルで · マッチオブジェクトで'],
        ['re.sub / re.split', '置換(\\1、\\g&lt;name&gt;、または関数) · パターンで分割'],
        ['フラグ', 're.I 大文字小文字を無視 · re.M 複数行 · re.S dotall · re.X verbose · re.A ASCII']
      ]
    },
    {
      h: '安全な習慣',
      rows: [
        ['raw 文字列', 'パターンは必ず <code>r\'...\'</code> で書く'],
        ['まず正規化', 'マッチの前に strip()、大文字小文字、日本語の入力なら NFKC'],
        ['量指定子を入れ子にしない', '<code>(a+)+</code> のようなものは、とても長くバックトラックすることがある(ReDoS)'],
        ['形と意味', '形式に本物のルールがあるなら datetime、json、csv、html.parser を使う'],
        ['テストの一覧', '良い例と悪い例をパラメータ化したテストとして残す']
      ]
    }
  ],
  project: {
    title: '散らかった顧客データの出力をきれいにする',
    intro: '架空のショップ Sakura Zakka は、3 つの古いシステムから顧客の行を出力します。郵便番号、電話番号、注文 ID がばらばらの形式で届きます。 ' +
      '各項目を正規化し、fullmatch で検証し、きれいな CSV を書き出し、直せなかった行をすべて一覧にする小さな Python スクリプトを作ります。',
    steps: [
      '<b>行を読む。</b> <code>export.txt</code> を読み込み(形式はスターターにあります)、前後の空白を許して re.split で各行を <code>|</code> で分けます。',
      '<b>正規化する。</b> どのパターンを使うよりも前に、すべての項目に <code>unicodedata.normalize(\'NFKC\', ...)</code> と strip() を適用します。',
      '<b>郵便番号。</b> 省略可能な 〒、数字 3 桁、省略可能なダッシュ類、数字 4 桁を受け入れます。グループから組み立てた <code>NNN-NNNN</code> の形で保存します。',
      '<b>電話番号。</b> 名前付きグループを使い、ハイフン省略可能な 10 桁か 11 桁を受け入れて、ハイフン付きの 1 つの形で保存します。',
      '<b>注文 ID。</b> <code>re.fullmatch(r\'SZ-[0-9]{6}\', s.upper())</code> を使います。検証に search は決して使いません。',
      '<b>報告する。</b> 正しい行は csv モジュールで <code>clean.csv</code> に、悪い行は理由付きで <code>errors.csv</code> に書き出します。件数を表示します。',
      '<b>テストする。</b> スターターのサンプルをすべて、期待する結果とともに pytest の parametrize の一覧に入れます。'
    ],
    starter: [
      'import re, csv, unicodedata',
      '',
      '# export.txt  (name | postal | phone | order id)',
      '# Aoi Tanaka | 〒150-0001 | 03-1234-5678 | SZ-104233',
      '# Ken Mori   | １５０－０００１ | ０９０１２３４５６７８ | sz-104234',
      '# Yui Abe    | 1500001 | 090-1234-567 | SZ-10423',
      '',
      "SPLIT = re.compile(r'\\s*\\|\\s*')",
      "POSTAL = re.compile(r'〒?([0-9]{3})[-ー‐−]?([0-9]{4})')",
      '',
      'def norm(s):',
      "    return unicodedata.normalize('NFKC', s).strip()",
      '',
      'def clean_postal(s):',
      '    m = POSTAL.fullmatch(norm(s))',
      "    return f'{m[1]}-{m[2]}' if m else None",
      '',
      '# TODO: clean_phone, clean_order, read rows, write clean.csv / errors.csv'
    ].join('\n'),
    done: [
      'どの項目もマッチの前に NFKC で正規化している',
      '検証はすべて re.fullmatch で、re.search は使っていない',
      '郵便番号と電話番号は、グループから組み立てた 1 つの正規の形で保存している',
      'errors.csv に、悪い行ごとに項目と理由が並んでいる',
      'パラメータ化したテストが、スターターのサンプルを良いものも悪いものもすべて網羅している'
    ],
    stretch: [
      '電話番号のパターンに re.VERBOSE とコメントを加える。',
      '10,000 文字の「惜しい」文字列でパターンの時間を測り、ひどいバックトラックがないことを確かめる。',
      'フリガナ欄から名前の読みを [ァ-ヶー]+ で取り出し、カタカナだけかをチェックする。'
    ]
  }
};
