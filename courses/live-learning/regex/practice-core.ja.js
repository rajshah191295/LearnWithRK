/* Regular Expressions track: "Check yourself" quizzes and "Try it" tasks for the Foundations (core) lessons.
 * Numbers match the lessons (core.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'regex-literals': {
    quiz: [
      { q: 'レッスンのテキストで、<code>re.findall(r\'v2.5\', text)</code> は 2 つのマッチを返しました。<code>v2x5</code> がマッチしたのはなぜですか?',
        o: ['findall はドットを無視するから', 'ドットは x を含む任意の 1 文字にマッチするから', 'v2x5 は誤字なのでエンジンが直すから', 'findall は単語の一部にしかマッチしないから'], a: 1,
        why: 'エスケープしていない <code>.</code> は、改行以外の任意の 1 文字にマッチするメタ文字です。だから v2x5 は v2.5 に合います。' },
      { q: '文字どおりのテキスト <code>3.14</code> だけにマッチするパターンはどれですか?',
        o: ['<code>r\'3.14\'</code>', '<code>r\'3..14\'</code>', '<code>r\'3\\.14\'</code>', '<code>r\'[3.14]\'</code>'], a: 2,
        why: '<code>\\.</code> はエスケープした本物のドットです。<code>3.14</code> は 3x14 にもマッチし、<code>[3.14]</code> は 1 文字にマッチする文字クラスです。' },
      { q: 'パターンが 2 回現れるとき、<code>re.search</code> は何を返しますか?',
        o: ['両方のマッチのリスト', '最後のマッチ', 'マッチの数', '最初のマッチのマッチオブジェクト'], a: 3,
        why: 'search は最初の(いちばん左の)マッチで止まります。すべて欲しいときは findall か finditer を使います。' },
      { q: '<code>\'\\b\\w+\'</code> ではなく <code>r\'\\b\\w+\'</code> と書くのはなぜですか?',
        o: ['通常の文字列では、re が見る前に \\b がバックスペース文字になるから', 'raw 文字列の方が速く動くから', 'r がないとパターンが大文字小文字を無視するから', 're は raw 文字列しか受け付けないから'], a: 0,
        why: 'Python は通常の文字列のエスケープを先に処理します。<code>\'\\b\'</code> はバックスペース文字です。raw 文字列ならバックスラッシュがそのまま re に渡ります。' }
    ],
    tryit: {
      task: 'サポートツールで、スタッフが <code>C++ (v2)</code> のような入力したテキストでチケットを検索できます。入力テキストにメタ文字が含まれていても<b>文字どおりに</b>現れる場所をすべて返す関数 <code>find_all(needle, text)</code> を書いてください。',
      hint: '入力テキストをそのままパターンに入れてはいけません。特別な文字をすべてエスケープしてくれる関数が re にあります。',
      solution: [
        'import re',
        '',
        'def find_all(needle, text):',
        '    pattern = re.escape(needle)   # C\\+\\+\\ \\(v2\\)',
        '    return [m.start() for m in re.finditer(pattern, text)]',
        '',
        "print(find_all('C++ (v2)', 'Bug in C++ (v2); C++ (v2) again'))   # [7, 17]"
      ].join('\n'),
      lang: 'python'
    }
  },

  'char-classes': {
    quiz: [
      { q: '<code>\'Gate A7 opens 9:45, gate B12 at 10:05\'</code> で、<code>[0-9]</code> はいくつマッチしますか?',
        o: ['4', '5', '10', '37'], a: 2,
        why: '文字クラスは 1 文字にマッチするので、数字はそれぞれ別のマッチです: 7, 9, 4, 5, 1, 2, 1, 0, 0, 5 = 10。' },
      { q: '<code>[^aeiou]</code> は何にマッチしますか?',
        o: ['小文字の母音ではない任意の 1 文字', 'テキスト先頭の母音', '母音を含まない任意の単語', '文字 ^、a、e、i、o、u'], a: 0,
        why: '<code>[</code> の直後の <code>^</code> は文字クラスを否定します。クラス内の他の位置なら ^ は普通の文字です。' },
      { q: '<code>re.ASCII</code> フラグ付きの Python のパターンで、<code>\\d</code> と同じ文字クラスはどれですか?',
        o: ['<code>[0-9A-F]</code>', '<code>[0-9]</code>', '<code>[\\w]</code>', '<code>[.0-9]</code>'], a: 1,
        why: 're.ASCII なら \\d はちょうど 0-9 です。付けなければ、Python 3 の \\d は全角などの Unicode の数字にもマッチします。' },
      { q: '製品コードは大文字 2 文字と数字 1 桁です(例: <code>AB7</code>)。合うパターンはどれですか?',
        o: ['<code>[A-Z]\\d</code>', '<code>[A-Z][0-9][0-9]</code>', '<code>\\w\\w\\w</code>', '<code>[A-Z][A-Z]\\d</code>'], a: 3,
        why: '文字クラスは 1 文字ずつにマッチするので、英字のクラス 2 つと数字 1 つが必要です。<code>\\w\\w\\w</code> では 777 や a_b も通ってしまいます。' }
    ],
    tryit: {
      task: 'チャットのモデレーション用スクリプトで、メッセージ中の英字・数字・空白<b>以外</b>の文字(句読点や記号)を数える必要があります。<code>count_symbols(text)</code> を書いてください。',
      hint: '単語文字と空白を入れたクラスを否定し、マッチの数を数えます。',
      solution: [
        'import re',
        '',
        'def count_symbols(text):',
        "    return len(re.findall(r'[^\\w\\s]', text))",
        '',
        "print(count_symbols('Hi!! Meet at 9:30, ok?'))   # 5"
      ].join('\n'),
      lang: 'python'
    }
  },

  'quantifiers': {
    quiz: [
      { q: '<code>re.findall(r\'\\d{3}\', \'2026\')</code> は何を返しますか?',
        o: ['<code>[\'202\']</code>', '<code>[\'202\', \'026\']</code>', '<code>[\'2026\']</code>', '<code>[]</code>'], a: 0,
        why: 'マッチは重なりません。202 の後は 6 から検索が続き、3 桁には足りません。' },
      { q: '<code>colou?r</code> はどの文字列にマッチしますか?',
        o: ['colour だけ', 'color と colour', 'color、colour、colouur', 'colr と color'], a: 1,
        why: '<code>?</code> で u が省略可能になります。u は 0 個か 1 個。colouur は 2 個あり、colr は o が足りません。' },
      { q: '<code>re.findall(r\'\\d*\', \'a1\')</code> が空文字列も返すのはなぜですか?',
        o: ['findall は必ず空文字列を加えるから', '\\d* が貪欲だから', '* は 0 回の繰り返しを許すので、数字のない位置で空文字列にマッチするから', 'a は数字ではないのでエラーになるから'], a: 2,
        why: '何もない所にマッチできるパターンは、数字がない所すべてで「何もない」にマッチします。少なくとも 1 つ必要なら + を使います。' },
      { q: 'ababab のように <code>ab</code> を 1 回以上繰り返したいとき、正しいパターンはどれですか?',
        o: ['<code>ab+</code>', '<code>[ab]+</code>', '<code>a+b+</code>', '<code>(ab)+</code>'], a: 3,
        why: '量指定子は直前のトークンに効きます。<code>ab+</code> は b だけを繰り返し、<code>[ab]+</code> は bbaa も許すので、組をグループにします。' }
    ],
    tryit: {
      task: '架空の CRM から出力した日本の携帯番号は <code>090-1234-5678</code> の形ですが、ハイフンのないもの <code>09012345678</code> もあります。どちらの形もテキストから見つけられる、ハイフン省略可能なパターンを書いてください。',
      hint: '数字 3 桁、省略可能なハイフン、4 桁、省略可能なハイフン、4 桁です。各ハイフンの後に ? を付けます。',
      solution: [
        'import re',
        '',
        "PHONE = r'\\d{3}-?\\d{4}-?\\d{4}'",
        "text = 'Call 090-1234-5678 or 08098765432.'",
        'print(re.findall(PHONE, text))',
        "# ['090-1234-5678', '08098765432']"
      ].join('\n'),
      lang: 'python'
    }
  }
});
