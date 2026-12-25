/* Software Testing track: "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons.
 * People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'fixtures': {
    quiz: [
      { q: 'pytest のテストは account フィクスチャーをどうやって受け取りますか？', o: ['自分で account() を呼ぶ', 'conftest.py からインポートする', '関数の引数として account と名前を書く', '自分に @account デコレーターをつける'], a: 2,
        why: 'pytest は引数名をフィクスチャーと照らし合わせ、作って渡します。conftest.py のフィクスチャーはインポート不要です。' },
      { q: '40 件のテストが、読み込みに 2 秒かかるレート表を必要とします。function スコープと session スコープでは、読み込みにそれぞれ何秒かかりますか？', o: ['80 秒 対 2 秒', '40 秒 対 2 秒', '2 秒 対 80 秒', '80 秒 対 40 秒'], a: 0,
        why: 'function スコープはテストごとに作り直します: 40 × 2 = 80 秒。session スコープは 1 回だけ作ります: 2 秒。' },
      { q: 'yield フィクスチャーでは、後片付けのコードはどこに書きますか？', o: ['yield の前', 'yield の後', '別のテストの中', 'conftest.py の中だけ'], a: 1,
        why: 'yield の前が準備、後が後片付けです。後片付けはテストが終わったとき、成功でも失敗でも実行されます。' },
      { q: 'あるテストは単独では成功しますが、スイート全体では失敗します。session スコープのフィクスチャーが関わっています。最も考えられる原因は？', o: ['pytest が壊れている', '別のテストが共有オブジェクトを変えたので、結果が順番に左右される', 'session フィクスチャーはテストの後に実行される', 'フィクスチャーが速すぎる'], a: 1,
        why: '共有のフィクスチャーは読み取り専用にすべきです。あるテストが変更すると、後のテストにその変更が見えます。function スコープにするか、テストごとにコピーしましょう。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> 新しいフォルダーに 1 行「hello」の <code>notes.txt</code> を作り、そのパスをテストに渡し、テストの後にファイルがまだあるかを確かめるフィクスチャー <code>notes_file</code> を書きましょう。それから、1 行追記して 2 行とも読み戻すテストを書きます。',
      hint: '自分のフィクスチャーの中で組み込みの tmp_path フィクスチャーを使い、パスを yield します。yield の後のコードは後片付けとして実行されます。',
      solution: [
        'import pytest',
        '',
        '@pytest.fixture',
        'def notes_file(tmp_path):',
        '    p = tmp_path / "notes.txt"',
        '    p.write_text("hello\\n")',
        '    yield p',
        '    assert p.exists()   # teardown check',
        '',
        'def test_append_keeps_old_lines(notes_file):',
        '    with open(notes_file, "a") as f:',
        '        f.write("world\\n")',
        '    lines = notes_file.read_text().splitlines()',
        '    assert lines == ["hello", "world"]'
      ].join('\n'),
      lang: 'python'
    }
  },

  'test-doubles': {
    quiz: [
      { q: '注文テストの時計は常に "2026-04-01" を返します。どの種類のダブルですか？', o: ['モック', 'フェイク', 'スタブ', 'スパイ'], a: 2,
        why: 'スタブは呼び出しに決まった答えを返します。モックは呼び出しの検証に使い、フェイクは動く単純化した実装です。' },
      { q: 'FakeRepo は注文を dict に持ち、本当に保存して読み込みます。これは何ですか？', o: ['ダミー', 'フェイク', 'スタブ', 'モック'], a: 1,
        why: 'フェイクは動きます。ただ本物より軽い方法で（データベースサーバーの代わりにメモリで）。' },
      { q: 'shop/orders.py が `from shop.payments import charge` をしています。何をパッチすべきですか？', o: ['"shop.payments.charge"', '"charge"', '"shop.orders.charge"', '"payments.charge"'], a: 2,
        why: 'from-import は名前を shop.orders にコピーします。テスト対象のコードが探す場所でパッチします: shop.orders.charge。' },
      { q: 'メールライブラリが変わり、send() に引数が 3 つ必要になりました。普通の Mock() を使ったテストはまだ成功します。最も役立つのは？', o: ['モックをもっと増やす', 'autospec=True と、本物のライブラリを使う小さな結合テスト', 'テストを削除する', 'テストを 2 回実行する'], a: 1,
        why: 'autospec は本物のシグネチャーなら拒否する呼び出しをモックにも拒否させ、結合テストは本物がまだ動くことを確かめます。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> <code>greet(user_id, repo, clock)</code> は 12:00 より前なら「Good morning, Aoi」、後なら「Good afternoon, Aoi」を返します。本物の時刻を使わず、<b>フェイク</b>のリポジトリと<b>スタブ</b>の時計で両方のケースをテストしましょう。',
      hint: 'フェイクは get() を持つ dict ベースのクラスでよく、スタブの時計は決まった時を返す lambda で構いません。',
      solution: [
        'def greet(user_id, repo, clock):',
        '    name = repo.get(user_id)',
        '    part = "morning" if clock() < 12 else "afternoon"',
        '    return f"Good {part}, {name}"',
        '',
        'class FakeUsers:',
        '    def __init__(self, rows): self.rows = rows',
        '    def get(self, i): return self.rows[i]',
        '',
        'def test_morning_greeting():',
        '    repo = FakeUsers({1: "Aoi"})',
        '    assert greet(1, repo, lambda: 9) == "Good morning, Aoi"',
        '',
        'def test_afternoon_greeting():',
        '    repo = FakeUsers({1: "Aoi"})',
        '    assert greet(1, repo, lambda: 15) == "Good afternoon, Aoi"'
      ].join('\n'),
      lang: 'python'
    }
  },

  'pyramid-integration': {
    quiz: [
      { q: 'あるスイートには 0.005 秒の単体テストが 1,200 件、0.2 秒の結合テストが 150 件、9 秒の E2E テストが 20 件あります。合計時間は？', o: ['36 s', '216 s', '180 s', '1,370 s'], a: 1,
        why: '6 秒 + 30 秒 + 180 秒 = 216 秒、約 3.6 分です。20 件の E2E テストがその大半を占めている点に注目してください。' },
      { q: '「アイスクリームコーン」とは何ですか？', o: ['E2E テストと手動テストばかりで、単体テストが少ないスイート', '結合テストが多めのピラミッド', 'コンテナで実行するテスト', 'テスト結果をキャッシュする方法'], a: 0,
        why: 'ピラミッドを逆さにしたものです。遅く、不安定で、フィードバックが来るのが遅すぎます。' },
      { q: 'データベースのテストごとに、新しいデータベースやロールバックするトランザクションを用意するのはなぜですか？', o: ['テストを遅くするため', 'どのテストも他のテストが残した行を見ず、順番が関係なくなるように', 'SQLite が要求するから', 'カバレッジを上げるため'], a: 1,
        why: '分離すると結果が再現できます。残った行は、単独では成功し一緒だと失敗するテストを生みます。' },
      { q: '結合テストは SQLite で成功しますが、本番の PostgreSQL ではクエリが失敗します。最善の対策は？', o: ['SQL のテストをやめる', 'データベースをモックする', 'CI のコンテナで PostgreSQL に対しても結合テストを実行する', 'E2E テストを増やす'], a: 2,
        why: 'エンジンごとに型、関数、ロックが違います。本物のエンジンでテストすれば本番と一致し、コンテナなら安く済みます。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> メモリ上の <code>sqlite3</code> を使って <code>OrderRepo</code> の結合テストを書きましょう。フィクスチャーが <code>orders</code> テーブルを作り、テストは注文 7（¥3,200）と 8（¥1,500）を保存して <code>total_sales()</code> が 4,700 であることを確かめます。',
      hint: 'yield フィクスチャーで接続を作り、CREATE TABLE を実行し、それを yield して、後で閉じます。リポジトリは INSERT と SELECT SUM(total) を実行します。',
      solution: [
        'import sqlite3, pytest',
        '',
        'class OrderRepo:',
        '    def __init__(self, con): self.con = con',
        '    def save(self, i, total):',
        '        self.con.execute(',
        '            "INSERT INTO orders VALUES (?, ?)", (i, total))',
        '    def total_sales(self):',
        '        row = self.con.execute(',
        '            "SELECT COALESCE(SUM(total), 0) FROM orders").fetchone()',
        '        return row[0]',
        '',
        '@pytest.fixture',
        'def db():',
        '    con = sqlite3.connect(":memory:")',
        '    con.execute("CREATE TABLE orders (id INTEGER PRIMARY KEY, total INTEGER)")',
        '    yield con',
        '    con.close()',
        '',
        'def test_total_sales(db):',
        '    repo = OrderRepo(db)',
        '    repo.save(7, 3200)',
        '    repo.save(8, 1500)',
        '    assert repo.total_sales() == 4700'
      ].join('\n'),
      lang: 'python'
    }
  },

  'coverage': {
    quiz: [
      { q: 'あるテストが shipping(6000, False) を呼び、すべての行が実行されます。if の分岐カバレッジは？', o: ['100%', '50%', '0%', '測定できない'], a: 1,
        why: '通ったのは if の真の結果だけです。分岐カバレッジは両方の結果を数えるので、2 つ中 1 つ = 50% です。' },
      { q: 'あるテストは shipping(1000, False) を呼びますが、assert がありません。何が加わりますか？', o: ['カバレッジだけで、確認はなし', '何もない', '小口注文の送料の完全な確認', '失敗するテスト'], a: 0,
        why: 'コードは実行されるのでカバレッジは上がりますが、結果が間違っていても成功します。カバレッジが測るのは実行で、検証ではありません。' },
      { q: '行と分岐のカバレッジが 100% でも、まだ通ってしまうバグはどれですか？', o: ['構文エラー', '¥5,000 の境界で >= の代わりに > を使うこと', 'インポートの抜け', '毎回の呼び出しで起きる無限ループ'], a: 1,
        why: 'ちょうど ¥5,000 を使うテストがないので、境界のバグはどのテスト結果も変えません。カバレッジには、どの値が試されたかは見えません。' },
      { q: '最も役に立つカバレッジの使い方は？', o: ['すべてのレガシーコードに 100% の厳しい関門を設ける', 'カバレッジで開発者を順位づけする', 'どのテストも実行しないコードを見つけ、新しい変更の差分カバレッジを確かめる', 'コードレビューの代わりにする'], a: 2,
        why: 'カバーされていないコードは確実に未テストなので、カバレッジは穴を見つけるのに向いています。目標にすると、何も確かめないテストを招きます。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> 送料のテストはカバレッジ 100% ですが、バグを見逃しています。<code>&gt;</code> と <code>&gt;=</code> の境界のバグと、壊れた <code>member</code> のルールを捕まえるテストを足し、assert のないテストを直しましょう。',
      hint: 'ちょうど ¥5,000 とそのすぐ下（¥4,999）、そして member=True の小口注文をテストします。どのテストにも assert が必要です。',
      solution: [
        'def shipping(total, member):',
        '    return 0 if total >= 5000 or member else 500',
        '',
        'def test_small_order_pays():',
        '    assert shipping(1000, False) == 500',
        '',
        'def test_free_at_exactly_5000():',
        '    assert shipping(5000, False) == 0',
        '',
        'def test_just_below_threshold_pays():',
        '    assert shipping(4999, False) == 500',
        '',
        'def test_member_ships_free():',
        '    assert shipping(100, True) == 0'
      ].join('\n'),
      lang: 'python'
    }
  }
});
