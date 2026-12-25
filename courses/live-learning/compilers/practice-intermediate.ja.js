/* Compilers & How Code Runs track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'tree-walk': {
    quiz: [
      { q: '<code>price = 120</code>、<code>qty = 3</code> のとき、<code>total = price * qty - 60</code> でインタプリタは <code>total</code> に何を保存しますか？',
        o: ['360', '300', '-60', '180'], a: 1,
        why: '<code>*</code> が木の深い位置にあるので先に動きます：120 × 3 = 360、次に 360 − 60 = 300。' },
      { q: '<code>evaluate</code> はその木のノードをどの順番で訪れますか？',
        o: ['根が先、次に左から右', '右から左、葉が先', 'price、qty、*、60、−、最後に代入', '数のノードをすべて先に、次に名前をすべて'], a: 2,
        why: '子を親より先に評価します（後順）：左の部分木、右の部分木、そしてノード自身です。' },
      { q: 'ソースには <code>tax</code> とありますが、どの行も設定していません。この木をたどるインタプリタは、いつ問題を報告しますか？',
        o: ['字句解析器が <code>tax</code> を読んだとき', '構文解析器が木を作ったとき', '報告しない。0 を使う', 'evaluate が実行時にそのノードに着いたときだけ'], a: 3,
        why: '実行前に名前を検査するものがないので、その行が実行されたときに初めて辞書の検索が失敗します。' },
      { q: '木をたどるインタプリタがバイトコード VM より遅いことが多いのはなぜ？',
        o: ['ノードを訪れるたびに、散らばったオブジェクトを通る別々の関数呼び出しが起きる', '掛け算ができない', '毎回ソースを字句解析し直す必要がある', '木はディスクを多く使う'], a: 0,
        why: 'ノードごとに呼び出し、型チェック、ポインタ追跡のコストがかかります。バイトコードはコンパクトな配列で、1 つのループで順に進みます。' }
    ],
    tryit: {
      task: '<b>比較と <code>if</code> を加えよう。</b><code>evaluate</code> を拡張し、二項演算子 <code>("&lt;", a, b)</code> と <code>("if", test, then_stmts, else_stmts)</code> ノードを扱えるようにします。<code>if total &lt; 500: discount = 0 else: discount = 50</code> を実行しましょう。',
      hint: 'OPS に <code>"&lt;": operator.lt</code> を加えます。<code>if</code> では条件を評価し、文のリストのうち片方だけを実行します。',
      solution: [
        'import operator',
        'OPS = {"+": operator.add, "-": operator.sub, "*": operator.mul, "<": operator.lt}',
        '',
        'def evaluate(node, env):',
        '    kind = node[0]',
        '    if kind == "num":',
        '        return node[1]',
        '    if kind == "name":',
        '        if node[1] not in env:',
        '            raise NameError(f"name {node[1]!r} is not defined")',
        '        return env[node[1]]',
        '    if kind == "bin":',
        '        _, op, left, right = node',
        '        return OPS[op](evaluate(left, env), evaluate(right, env))',
        '    if kind == "set":',
        '        env[node[1]] = evaluate(node[2], env)',
        '    if kind == "if":',
        '        _, test, then_s, else_s = node',
        '        for stmt in (then_s if evaluate(test, env) else else_s):',
        '            evaluate(stmt, env)',
        '',
        'env = {"total": 300}',
        'evaluate(("if", ("bin", "<", ("name", "total"), ("num", 500)),',
        '          [("set", "discount", ("num", 0))],',
        '          [("set", "discount", ("num", 50))]), env)',
        'print(env["discount"])   # 0, because 300 < 500'
      ].join('\n'),
      lang: 'python'
    }
  },

  'scopes': {
    quiz: [
      { q: '<code>fee</code> の中で、<code>amount * rate // 100</code> はどの <code>rate</code> を使いますか？',
        o: ['グローバルの rate（10）', '両方。足し合わせる', 'ローカルの rate（5）。いちばん内側のスコープから探すから', 'どちらでもない。エラーになる'], a: 2,
        why: 'リゾルバはいちばん内側のスコープから外へ探します。<code>fee</code> の中では、ローカルの <code>rate</code> がグローバルのものを隠します。' },
      { q: '<code>total</code> の中で <code>resolve("fee")</code> は何を返しますか？',
        o: ['(0, 1)', '(1, 1): one scope out, slot 1', '(1, 0)', 'NameError'], a: 1,
        why: '<code>fee</code> は <code>total</code> のスコープ（深さ 0）にはありません。1 つ外のグローバルスコープでは、スロット 1 にあります（rate が 0、fee が 1、total が 2）。' },
      { q: 'ローカル変数それぞれにスロット番号を付けるのはなぜ？',
        o: ['名前を長くできるように', '変数をアルファベット順に並べるため', 'Python が辞書を禁止しているから', 'VM が名前の検索ではなく、配列の添字でローカル変数を読めるように'], a: 3,
        why: '配列の添字アクセスは、名前のハッシュ計算より安いです。CPython の <code>LOAD_FAST</code> も同じように、ローカル変数を添字で読みます。' },
      { q: '素の CPython では、<code>total</code> の中の未定義の名前 <code>bonus</code> はいつ報告されますか？',
        o: ['その行が実行されたときに NameError として', 'ファイルがバイトコードにコンパイルされたとき', 'モジュールのインポート時、呼び出しより前に', '報告されない'], a: 0,
        why: 'Python はグローバル変数を実行時に解決するので、エラーはその行が実行されたときに初めて出ます。リンター（や Java、Go、Rust のような言語）はもっと早く見つけます。' }
    ],
    tryit: {
      task: '<b>未使用の変数を見つけよう。</b><code>Resolver</code> を拡張し、スコープを出るときに、そこで宣言されたのに一度も解決されなかった名前をすべて報告させましょう。',
      hint: 'スコープごとに、使われた名前の集合を持ちます。<code>resolve</code> では、名前が見つかったスコープの集合に加えます。<code>leave</code> で比べます。',
      solution: [
        'class Resolver:',
        '    def __init__(self):',
        '        self.scopes, self.used = [{}], [set()]',
        '    def enter(self):',
        '        self.scopes.append({}); self.used.append(set())',
        '    def leave(self):',
        '        scope, used = self.scopes.pop(), self.used.pop()',
        '        return sorted(set(scope) - used)      # unused names',
        '    def declare(self, name):',
        '        self.scopes[-1].setdefault(name, len(self.scopes[-1]))',
        '    def resolve(self, name):',
        '        for depth in range(len(self.scopes)):',
        '            scope = self.scopes[-1 - depth]',
        '            if name in scope:',
        '                self.used[-1 - depth].add(name)',
        '                return depth, scope[name]',
        '        raise NameError(f"undefined name {name!r}")',
        '',
        'r = Resolver(); r.enter()',
        'for n in ("amount", "rate", "tmp"):',
        '    r.declare(n)',
        'r.resolve("amount"); r.resolve("rate")',
        'print(r.leave())   # [\'tmp\']'
      ].join('\n'),
      lang: 'python'
    }
  },

  'bytecode': {
    quiz: [
      { q: '<code>total = price * qty - 60</code> に対して、レッスンのコンパイラは何を出力しますか？',
        o: ['MUL, SUB, LOAD price, LOAD qty, PUSH 60, STORE total', 'STORE total, SUB, MUL, LOAD price, LOAD qty, PUSH 60', 'LOAD price, LOAD qty, PUSH 60, MUL, SUB, STORE total', 'LOAD price, LOAD qty, MUL, PUSH 60, SUB, STORE total'], a: 3,
        why: '後順です：<code>*</code> のオペランド 2 つ、次に MUL、次に 60 と SUB、最後にストア。3 番目の選択肢では qty × 60 を先に計算してしまいます。' },
      { q: 'オペコード 1 バイトとオペランド 1 バイトで、この 6 命令は何バイトになりますか？',
        o: ['6', '12', '18', '24'], a: 1,
        why: 'オペランドを使わない命令（MUL、SUB）でも、各命令は 2 バイトです。6 × 2 = 12。' },
      { q: '<code>PUSH 60</code> が数 60 そのものではなく添字（0）を持つのはなぜ？',
        o: ['定数は表に一度だけ置かれ、命令は添字で参照する', '60 は 1 バイトに収まらないから', '利用者から値を隠すため', '添字のほうが表示が速いから'], a: 0,
        why: '定数表があれば、どんな定数（大きな数、文字列）も小さな固定長のオペランドで参照でき、各定数は一度だけ保存されます。' },
      { q: 'CPython のバイトコードについて正しいのはどれですか？',
        o: ['どの Python のバージョンでも同じ', 'CPU 向けの機械語である', 'バージョン間で変わることがあるので、<code>dis</code> の出力も違う', 'Python はバイトコードを使わない'], a: 2,
        why: '命令の名前や細部はリリースごとに変わります（たとえば 3.11 では、加算や乗算の個別の命令が <code>BINARY_OP</code> に置き換わりました）。.pyc ファイルも 1 つのバージョンに結びついています。' }
    ],
    tryit: {
      task: '<b>対応する VM を書こう。</b>LOAD、PUSH、ADD、SUB、MUL、STORE を扱う <code>run(code, env)</code> を書き、レッスンの 6 命令を <code>price=120, qty=3</code> で実行しましょう。',
      hint: '右のオペランドを先に、次に左をポップします：<code>b = stack.pop(); a = stack.pop()</code>。SUB では順番が重要です。',
      solution: [
        'import operator',
        'BIN = {"ADD": operator.add, "SUB": operator.sub, "MUL": operator.mul}',
        '',
        'def run(code, env):',
        '    stack = []',
        '    for op, arg in code:',
        '        if op == "PUSH":',
        '            stack.append(arg)',
        '        elif op == "LOAD":',
        '            stack.append(env[arg])',
        '        elif op == "STORE":',
        '            env[arg] = stack.pop()',
        '        else:',
        '            b = stack.pop(); a = stack.pop()',
        '            stack.append(BIN[op](a, b))',
        '    return env',
        '',
        'code = [("LOAD", "price"), ("LOAD", "qty"), ("MUL", None),',
        '        ("PUSH", 60), ("SUB", None), ("STORE", "total")]',
        'print(run(code, {"price": 120, "qty": 3})["total"])   # 300'
      ].join('\n'),
      lang: 'python'
    }
  }
});
