/* Regular Expressions track: "Check yourself" quizzes and "Try it" tasks for the Real world (pro) lessons.
 * Numbers match the lessons (realworld.js). Companies and data are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'log-parsing': {
    quiz: [
      { q: 'Hoshizora Mart のログで、名前付きグループのパターンは 7 行のうち何行を解析できましたか?',
        o: ['5', '6', '7', '3'], a: 1,
        why: 'リクエストの 6 行は形式に合いました。ヘルスチェックの行は合わず、未解析として数えられました。' },
      { q: 'マッチしなかった行のリストを残すのはなぜですか?',
        o: ['スクリプトを遅くするため', 're がそれを求めるから', '形式の変更や壊れた行が、黙って消えずにそこに現れるから', '2 回保存するため'], a: 2,
        why: 'デプロイでログ形式が変わると、新しい行はすべて失敗します。失敗を数えれば、それが目に見えるシグナルになります。' },
      { q: '<code>... /pay 503 2410ms</code> のステータス欄に最も安全なパターンはどれですか?',
        o: ['^ と $ で固定したパターンの中で、2 つの空白に挟んだ <code>(?P&lt;status&gt;\\d{3})</code>', '行のどこかにある <code>5\\d\\d</code>', '<code>.*(\\d+).*</code>', '<code>\\d+</code>'], a: 0,
        why: '行全体を固定し、欄を隣の欄の間に置けば、パスの中の 503 や 1503 ms のような時間をステータスと取り違えません。' },
      { q: '解析したデータでは、5xx はすべて POST /pay で、約 2.6 秒かかっています。正しい次の一手は?',
        o: ['すべてのサーバーを一斉に再起動する', '遅い行をログから消す', 'たった 3 行なのでアラートを閉じる', '手がかりとして扱い、決済サービスのメトリクスとステータスで確かめる'], a: 3,
        why: 'ログの一部から得られるのは仮説です。本番で何かを変える前に、別のデータで確かめます。' }
    ],
    tryit: {
      task: '同じアクセスログの形式から、名前付きグループ <code>path</code> と <code>ms</code> を使って、<b>パスごと</b>の平均レイテンシ(ms)を表示するコードを書いてください。',
      hint: 'パスごとに ms の値のリストを辞書に集め(collections.defaultdict(list) が便利です)、合計を個数で割ります。',
      solution: [
        'import re',
        'from collections import defaultdict',
        '',
        "LINE = re.compile(r'^(?P<ip>\\S+) (?P<verb>[A-Z]+) (?P<path>\\S+) '",
        "                  r'(?P<status>\\d{3}) (?P<ms>\\d+)ms$')",
        'by_path = defaultdict(list)',
        'for line in open(\'access.log\'):',
        '    m = LINE.match(line.rstrip(\'\\n\'))',
        '    if m:',
        "        by_path[m['path']].append(int(m['ms']))",
        'for path, ms in by_path.items():',
        "    print(path, round(sum(ms) / len(ms)))"
      ].join('\n'),
      lang: 'python'
    }
  },

  'japanese-text': {
    quiz: [
      { q: 'Python 3 で <code>re.fullmatch(r\'\\d+\', \'１５０\')</code> はマッチしますか?',
        o: ['いいえ、\\d は 0-9 だけ', 'はい、\\d は全角を含む任意の Unicode の 10 進数字にマッチする', 're.UNICODE を明示したときだけ', 'エラーになる'], a: 1,
        why: 'str のパターンでは、\\d は標準で Unicode 対応です。ASCII の数字だけのつもりなら [0-9] か re.ASCII を使います。' },
      { q: 'NFKC 正規化は <code>１５０－０００１</code> をどうしますか?',
        o: ['何もしない', 'ハイフンを取り除く', '<code>150-0001</code> に変える', '漢数字に変える'], a: 2,
        why: 'NFKC は、数字や全角ハイフンマイナスを含む全角の ASCII 文字を、通常の形に変えます。' },
      { q: 'NFKC の後も <code>150ー0001</code> が「better」パターンで失敗したのはなぜですか?',
        o: ['ー はハイフンではなくカタカナの長音記号で、NFKC はそのまま残すから', '数字が多すぎるから', 'NFKC がハイフンを消したから', '\\d が 0 にマッチしないから'], a: 0,
        why: 'ー はダッシュに見えますが、別の文字です。最終パターンは見た目の似た文字を明示的に並べています: [-ー‐−]。' },
      { q: '<code>\\p{Katakana}</code> で任意のカタカナにマッチさせたい。何を使いますか?',
        o: ['Python の組み込み re', 're.ASCII フラグ', 'str.isalpha()', 'サードパーティの regex モジュール'], a: 3,
        why: 'Python の組み込み re には \\p{...} がありません。[ァ-ヶー] のような範囲を使うか、PyPI の regex モジュールを使います。' }
    ],
    tryit: {
      task: '架空の会員フォームに、<code>０３－１２３４－５６７８</code>、<code>03-1234-5678</code>、<code>0312345678</code> のような電話番号が届きます。正規化し、2 桁目と 6 桁目の後にハイフンが省略可能な 10 桁の番号かをチェックして、<code>03-1234-5678</code> の形か None を返す <code>clean_phone(s)</code> を書いてください。',
      hint: 'NFKC で正規化し、間にハイフンを省略可能で挟んだ [0-9] のグループ 3 つで fullmatch して、グループをハイフンでつなぎます。',
      solution: [
        'import re, unicodedata',
        '',
        "TEL = re.compile(r'([0-9]{2})-?([0-9]{4})-?([0-9]{4})')",
        '',
        'def clean_phone(s):',
        "    s = unicodedata.normalize('NFKC', s).strip()",
        '    m = TEL.fullmatch(s)',
        "    return '-'.join(m.groups()) if m else None",
        '',
        "print(clean_phone('０３－１２３４－５６７８'))   # 03-1234-5678",
        "print(clean_phone('0312345678'))           # 03-1234-5678"
      ].join('\n'),
      lang: 'python'
    }
  },

  'validation-tradeoffs': {
    quiz: [
      { q: 'Kumo Travel の 5 つの入力のうち、バグのある <code>re.search(r\'KT-\\d{6}\', s)</code> が誤って受け入れたのはどれですか?',
        o: ['kt-204816', 'KT-20481', 'XKT-2048160', 'KT-204816'], a: 2,
        why: 'search は XKT-2048160 の中に KT-204816 を見つけました。この値には余分な X と 7 桁の数字があるので、失敗すべきです。' },
      { q: 'Python で <code>^KT-\\d{6}$</code> でも変なものを通してしまうことがあるのはなぜですか?',
        o: ['$ は末尾の改行の直前にもマッチするので、\'KT-204816\\n\' が通る', 'Python では ^ が無視される', '\\d{6} は 7 桁を許す', '通さない。fullmatch とまったく同じ'], a: 0,
        why: 'Python の $ は末尾か、最後の改行の直前にマッチします。re.fullmatch(または \\Z)は本当の文字列の終わりを求めます。' },
      { q: 'メールアドレスが使えると確かめる最も確実な方法は?',
        o: ['アドレスの規格をすべて実装した正規表現', '.com か .jp で終わるかを調べる', 'プラス記号を含むアドレスを拒否する', 'ゆるい形のチェックの後、ユーザーがクリックする確認メールを送る'], a: 3,
        why: 'アドレスが存在する証拠は配信だけです。厳しいパターンは、+ を含むものや新しいドメイン名など、本物のアドレスばかりを拒否しがちです。' },
      { q: '欄には YYYY-MM-DD 形式の実在する日付が必要です。コードはどうすべきですか?',
        o: ['正規表現だけ', 'datetime.strptime で解析し、ValueError を処理する', '長さが 10 かを調べる', '何でも受け入れて後で直す'], a: 1,
        why: '正規表現は形を確かめ、strptime はカレンダーも確かめます。だから 2026-02-30 は拒否されます。' }
    ],
    tryit: {
      task: 'レッスンの <code>strict(s)</code> に対する、パラメータ化した pytest のテストを書いてください。5 つの入力と、それぞれが通るべきかどうかです。誰かがパターンを壊した日に失敗するようにします。',
      hint: '(入力, 期待値) の組で pytest.mark.parametrize を使い、bool(strict(s)) == expected を assert します。',
      solution: [
        'import pytest',
        'from validate import strict',
        '',
        "@pytest.mark.parametrize('s, ok', [",
        "    ('KT-204816', True),",
        "    ('kt-204816', True),",
        "    ('XKT-2048160', False),",
        "    ('KT-20481', False),",
        "    (' KT-204816 ', True),",
        '])',
        'def test_strict(s, ok):',
        '    assert bool(strict(s)) == ok'
      ].join('\n'),
      lang: 'python'
    }
  }
});
