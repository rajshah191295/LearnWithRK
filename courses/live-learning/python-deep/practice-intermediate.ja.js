/* Python Deep Dive track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'py-dataclasses': {
    quiz: [
      { q: '素の <code>@dataclass</code> がデフォルトで生成するメソッドは？', o: ['__init__、__repr__、__eq__', '__init__ だけ', '__init__、__hash__、__lt__', '__repr__ と __str__ だけ'], a: 0,
        why: 'デフォルトでは __init__、__repr__、__eq__ が生成されます。順序比較には order=True、ハッシュは frozen=True（と eq）で付きます。' },
      { q: 'データクラスが <code>items: list[Item] = []</code> を拒否するのはなぜ？', o: ['リストには注釈を付けられない', '1 つのリストがすべてのインスタンスで共有されてしまう', 'データクラスはデフォルト値を許さない', 'データクラスではタプルしか使えない'], a: 1,
        why: 'デフォルト値は 1 回だけ作られます。field(default_factory=list) を使えば、各インスタンスが自分の新しいリストを持てます。' },
      { q: 'Order が Item("tea-500", 1200, 2) と Item("mug-01", 2400) を持っています。<code>o.total</code> は？', o: ['3600', '6000', '4800', '2400'], a: 2,
        why: '1,200 × 2 + 2,400 × 1 = 4,800。マグの qty はデフォルトの 1 です。' },
      { q: 'Item が <code>frozen=True</code> のとき、<code>item.price = 0</code> で何が起きる？', o: ['価格は黙ってそのまま', '新しい Item が返される', '警告が表示されるだけ', 'FrozenInstanceError が発生する'], a: 3,
        why: 'frozen のインスタンスは属性への代入を禁止します。変更したコピーは dataclasses.replace(item, price=0) で作ります。' }
    ],
    tryit: {
      task: '<b>お金を安全にモデル化しよう。</b>frozen なデータクラス <code>Money(amount: int, currency: str)</code> を書き、異なる通貨の加算を拒否する <code>add</code> メソッドを付けます。等しい 2 つの Money が等しく比較され、set で使えることを示します。',
      hint: 'frozen=True で __eq__ と __hash__ が付きます。通貨が違えば ValueError を発生させ、add() からは新しい Money を返します。',
      solution: [
        'from dataclasses import dataclass',
        '',
        '@dataclass(frozen=True)',
        'class Money:',
        '    amount: int',
        '    currency: str = "JPY"',
        '',
        '    def add(self, other: "Money") -> "Money":',
        '        if other.currency != self.currency:',
        '            raise ValueError("currency mismatch")',
        '        return Money(self.amount + other.amount,',
        '                     self.currency)',
        '',
        'a = Money(1200).add(Money(800))',
        'print(a, a == Money(2000))   # ... True',
        'print(len({Money(5), Money(5)}))  # 1'
      ].join('\n'),
      lang: 'python'
    }
  },

  'py-decorators-ctx': {
    quiz: [
      { q: '<code>def fetch</code> の上の <code>@retry(times=3)</code> はどういう意味？', o: ['fetch = retry(fetch, 3)', 'fetch = retry(times=3)(fetch)', 'fetch が戻るたびに retry が呼ばれる', 'import 時に fetch が 3 回実行される'], a: 1,
        why: 'retry(times=3) がまず実行されてデコレータを返し、そのデコレータが fetch を受け取って、置き換えるラッパーを返します。' },
      { q: 'デコレータで <code>functools.wraps</code> を使うのはなぜ？', o: ['ラッパーの実行が速くなる', '例外を自動で捕まえる', '元の名前と docstring をラッパーに残す', 'デコレータが動くために必須'], a: 2,
        why: '使わないと、包まれた関数の名前は "inner" になり docstring も失われ、ログ、デバッガ、文書が分かりにくくなります。' },
      { q: '<code>@contextmanager</code> の関数では、後片付けのコードをどこに置く？', o: ['yield を囲む finally ブロック', 'yield の前', 'try なしで yield の後', '__init__ の中'], a: 0,
        why: 'with ブロックで例外が起きると、素の yield の後のコードは実行されません。try/finally なら後片付けが保証されます。' },
      { q: '試行に 100 ms、100 ms、80 ms かかります（3 回目が成功）。タイマーは何を表示する？', o: ['sync: 80 ms', 'sync: 100 ms', 'sync: 200 ms', 'sync: 280 ms'], a: 3,
        why: 'with ブロックはリトライ込みの呼び出し全体を囲みます：100 + 100 + 80 = 280 ms。' }
    ],
    tryit: {
      task: '<b>時間計測のデコレータを書こう。</b>関数にかかった時間をミリ秒で表示し、結果もそのまま返す <code>@timed</code> を作ります。元の関数名は保ちます。',
      hint: '呼び出しの前後で time.perf_counter() を使い、ラッパーには functools.wraps(fn) を付けます。エラーのときも動くよう、print は finally ブロックに置きます。',
      solution: [
        'import functools, time',
        '',
        'def timed(fn):',
        '    @functools.wraps(fn)',
        '    def inner(*a, **kw):',
        '        t0 = time.perf_counter()',
        '        try:',
        '            return fn(*a, **kw)',
        '        finally:',
        '            ms = (time.perf_counter() - t0) * 1000',
        '            print(f"{fn.__name__}: {ms:.1f} ms")',
        '    return inner',
        '',
        '@timed',
        'def total(xs: list[int]) -> int:',
        '    return sum(xs)',
        '',
        'print(total([1200, 2400]), total.__name__)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'py-packaging': {
    quiz: [
      { q: 'pyproject.toml で、どのツールでパッケージをビルドするかを pip に伝えるテーブルは？', o: ['[project]', '[tool.build]', '[project.scripts]', '[build-system]'], a: 3,
        why: '[build-system] はビルドに必要なものと build-backend（たとえば hatchling や setuptools）を並べます。' },
      { q: 'wheel のファイル名にある <code>py3-none-any</code> の意味は？', o: ['コンパイル済みの部分がない純 Python 3 のコードで、どのプラットフォームでも使える', 'Python 3.0 専用', '依存関係なしでビルドされた', '署名もテストもされていないビルド'], a: 0,
        why: 'タグは Python タグ、ABI タグ、プラットフォームタグです。none/any はコンパイル済みの拡張がないことを表し、1 つの wheel がどの OS にも合います。' },
      { q: '毎週本番にデプロイするアプリケーションです。依存関係のバージョンはどう扱うべき？', o: ['pyproject.toml の範囲だけ', 'バージョン指定なしで常に最新', '範囲に加えて、正確なバージョンのロックファイル', 'パッケージをリポジトリにコピーする'], a: 2,
        why: '範囲は何と互換かを表し、ロックファイルはどのデプロイでもテスト済みの正確な組み合わせをインストールさせます。' },
      { q: 'kanjikit 1.4.0 で公開関数を削除します。次のバージョンは？', o: ['1.4.1', '2.0.0', '1.5.0', '1.4.0-fix'], a: 1,
        why: '公開 API の削除はユーザーのコードを壊しうるので、セマンティックバージョニングでは新しいメジャーバージョンにします。' }
    ],
    tryit: {
      task: '<b>バージョンのルールを確かめよう。</b><code>"1.4.0"</code> のような現在のバージョンと変更の種類（<code>"fix"</code>、<code>"feature"</code>、<code>"breaking"</code>）を受け取り、次のセマンティックバージョンを返す関数を書きます。',
      hint: 'ドットで分けて 3 つの int にします。破壊的変更はメジャーを上げてマイナーとパッチを 0 に、新機能はマイナーを上げてパッチを 0 にします。',
      solution: [
        'def bump(version: str, change: str) -> str:',
        '    major, minor, patch = map(int, version.split("."))',
        '    if change == "breaking":',
        '        return f"{major + 1}.0.0"',
        '    if change == "feature":',
        '        return f"{major}.{minor + 1}.0"',
        '    if change == "fix":',
        '        return f"{major}.{minor}.{patch + 1}"',
        '    raise ValueError(change)',
        '',
        'print(bump("1.4.0", "fix"))       # 1.4.1',
        'print(bump("1.4.0", "feature"))   # 1.5.0',
        'print(bump("1.4.0", "breaking"))  # 2.0.0'
      ].join('\n'),
      lang: 'python'
    }
  }
});
