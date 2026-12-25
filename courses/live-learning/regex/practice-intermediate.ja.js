/* Regular Expressions track: "Check yourself" quizzes and "Try it" tasks for the Intermediate (mid) lessons.
 * Numbers match the lessons (intermediate.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'anchors-boundaries': {
    quiz: [
      { q: '<code>\'cat concat cat. scatter cat\'</code> で、<code>\\bcat\\b</code> はいくつマッチしますか?',
        o: ['2', '3', '4', '5'], a: 1,
        why: '単語全体の 3 つだけです。concat と scatter では cat がほかの文字に接していて、少なくとも片側に単語境界がありません。' },
      { q: '3 行のログのうち 2 行が ERROR で始まります。フラグなしの <code>re.findall(r\'^ERROR\', log)</code> は何を返しますか?',
        o: ['両方の ERROR', 'テキスト中のあらゆる ERROR', '^ には re.M が必要なのでエラー', 'テキストのいちばん先頭の ERROR だけ'], a: 3,
        why: 're.M がなければ ^ は文字列全体の先頭です。re.MULTILINE を付けると、各改行の後にもマッチします。' },
      { q: '<code>\'2026\'</code> を受け入れ、<code>\'20261\'</code> を拒否する呼び出しはどれですか?',
        o: ['<code>re.fullmatch(r\'\\d{4}\', s)</code>', '<code>re.search(r\'\\d{4}\', s)</code>', '<code>re.match(r\'\\d{4}\', s)</code>', '<code>re.findall(r\'\\d{4}\', s)</code>'], a: 0,
        why: 'fullmatch はパターンが文字列全体を覆う必要があります。search と match はどちらも 20261 の中に 2026 を見つけます。' },
      { q: 'アンカーを「幅ゼロ」にしているのは何ですか?',
        o: ['空文字列にだけマッチすること', 'テキストの先頭でしか動かないこと', '位置を確かめるだけで文字を消費しないこと', 'findall に無視されること'], a: 2,
        why: 'アンカーと境界はエンジンのいる場所を確かめ、次のトークンは同じ位置から始まります。マッチのテキストには決して現れません。' }
    ],
    tryit: {
      task: 'コードレビューで、スニペット中の変数 <code>id</code> を <code>user_id</code> に変える必要があります。<code>idx</code>、<code>valid</code>、<code>id_card</code> には触れてはいけません。<code>re.sub</code> の呼び出しを書いてください。',
      hint: '両側に単語境界を置きます。_ は単語文字なので、id_card の id の後には境界がないことに注意します。',
      solution: [
        'import re',
        '',
        "code = 'id = idx + valid(id) or id_card'",
        "print(re.sub(r'\\bid\\b', 'user_id', code))",
        "# user_id = idx + valid(user_id) or id_card"
      ].join('\n'),
      lang: 'python'
    }
  },

  'groups-captures': {
    quiz: [
      { q: '日付が 2 つあるとき、<code>re.findall(r\'(\\d{4})-(\\d{2})-(\\d{2})\', s)</code> は何を返しますか?',
        o: ['日付全体の文字列 2 つのリスト', '年・月・日を持つタプル 2 つのリスト', 'マッチオブジェクト 1 つ', '6 つの数が平らに並んだリスト'], a: 1,
        why: 'グループが 2 つ以上あると、findall はマッチごとにグループの値のタプルを 1 つ返します。' },
      { q: '<code>re.findall(r\'\\w+\\.(png|jpg)\', f)</code> が <code>[\'png\', \'jpg\']</code> しか返さないのはなぜですか?',
        o: ['\\w+ が怠惰だから', 'png と jpg が予約語だから', 'ドットがエスケープされているから', 'キャプチャグループが 1 つだと、findall はマッチ全体ではなくそのグループを返すから'], a: 3,
        why: 'ファイル名全体が欲しければ、グループを非キャプチャ <code>(?:png|jpg)</code> にするか、パターン全体をグループで囲みます。' },
      { q: 'マッチ <code>m</code> から名前付きグループ <code>(?P&lt;y&gt;\\d{4})</code> を読むには?',
        o: ['<code>m[\'y\']</code> or <code>m.group(\'y\')</code>', '<code>m.y</code>', '<code>m.named(\'y\')</code>', '<code>m.groups()[\'y\']</code>'], a: 0,
        why: 'マッチオブジェクトでは m[\'y\']、m.group(\'y\')、m.groupdict()[\'y\'] が使えます。groups() はタプルを返すので、名前では引けません。' },
      { q: '<code>\\b(\\w+) \\1\\b</code> は何を見つけますか?',
        o: ['任意の 2 つの単語', '数が続く単語', '「the the」のように 2 回続けて繰り返された単語', '各行の最初の単語'], a: 2,
        why: '<code>\\1</code> は後方参照です。グループ 1 が取り込んだのとまったく同じテキストにマッチしなければなりません。' }
    ],
    tryit: {
      task: 'リリースログのバージョンタグは <code>v3.12.1</code> の形です。<code>major</code>、<code>minor</code>、<code>patch</code> を整数で持つ辞書を返し、タグがなければ <code>None</code> を返す関数を書いてください。',
      hint: '数字に名前付きグループを 3 つ使い、ドットをエスケープし、groupdict の値を int() で変換します。',
      solution: [
        'import re',
        '',
        "TAG = re.compile(r'v(?P<major>\\d+)\\.(?P<minor>\\d+)\\.(?P<patch>\\d+)')",
        '',
        'def version(text):',
        '    m = TAG.search(text)',
        '    if not m:',
        '        return None',
        '    return {k: int(v) for k, v in m.groupdict().items()}',
        '',
        "print(version('Released v3.12.1 today'))",
        "# {'major': 3, 'minor': 12, 'patch': 1}"
      ].join('\n'),
      lang: 'python'
    }
  },

  'greedy-lazy': {
    quiz: [
      { q: '<code>re.findall(r\'&lt;.+&gt;\', \'A &lt;b&gt;Sale&lt;/b&gt; or &lt;i&gt;new&lt;/i&gt;!\')</code> は何を返しますか?',
        o: ['タグ 4 つ', '最初の &lt; から最後の &gt; までの 1 つのマッチ', 'タグの組ごとに 1 つ、計 2 つのマッチ', 'マッチなし'], a: 1,
        why: '貪欲な .+ は最後まで進み、後ろに &gt; が来るところまでしか戻りません。それはテキストの最後の &gt; です。' },
      { q: '<code>.+?</code> の <code>?</code> は何をしますか?',
        o: ['グループ全体を省略可能にする', '0 文字を許す', '大文字小文字を区別しなくする', '量指定子を怠惰にする: できるだけ少ない文字数'], a: 3,
        why: '量指定子の後の ? は怠惰に切り替えます。トークンの直後に単独で置いた ? は 0 回か 1 回の意味です。' },
      { q: '<code>&lt;[^&gt;]+&gt;</code> が <code>&lt;.+?&gt;</code> より良いことが多いのはなぜですか?',
        o: ['&gt; を越えられないのでバックトラックが不要で、ルールもはっきり書けるから', '入れ子の HTML も解析できるから', '貪欲なので、より多くのタグを見つけるから', 're モジュールなしで動くから'], a: 0,
        why: '否定クラスはタグの中に何が来てよいかを正確に表します。ここではどちらも同じ答えですが、クラスの方が分かりやすく、仕事も少なくて済みます。' },
      { q: '大量の本物の Web ページからリンクをすべて集めたい。最適な道具は?',
        o: ['<code>href="(.*?)"</code> のような怠惰な正規表現', '貪欲な正規表現', 'html.parser のような HTML パーサー', '引用符で str.split する'], a: 2,
        why: '本物の HTML には入れ子、シングルクォート、変な空白、コメントがあります。パーサーはそれらを扱えますが、正規表現が使えるのは小さく分かっている入力だけです。' }
    ],
    tryit: {
      task: '設定の 1 行に引用符付きの値がいくつかあります: <code>name="Aoi" city="Kobe" team="Data"</code>。引用符なしで 3 つの値だけを返すパターンを書いてください。',
      hint: '引用符にマッチし、引用符以外の文字の並びを取り込み、閉じ引用符で終えます。findall はグループを返します。',
      solution: [
        'import re',
        '',
        "line = 'name=\"Aoi\" city=\"Kobe\" team=\"Data\"'",
        "print(re.findall(r'\"([^\"]*)\"', line))",
        "# ['Aoi', 'Kobe', 'Data']"
      ].join('\n'),
      lang: 'python'
    }
  }
});
