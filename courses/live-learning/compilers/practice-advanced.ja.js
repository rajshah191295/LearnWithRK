/* Compilers & How Code Runs track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'stack-vm': {
    quiz: [
      { q: 'レッスンのプログラムが停止したとき、<code>s</code> の値はいくつですか？',
        o: ['4', '10', '3', '6'], a: 3,
        why: '<code>4 &lt; 4</code> が偽になるまでに、ループは i = 0、1、2、3 を足します：0 + 1 + 2 + 3 = 6。' },
      { q: 'コードをループさせているのはどの命令ですか？',
        o: ['本体の最後の <code>JUMP 4</code>。pc を条件判定に戻す', '<code>LT</code>', '<code>STORE i</code>', '<code>HALT</code>'], a: 0,
        why: 'バイトコードのループは後ろ向きのジャンプです。<code>JUMP_IF_FALSE 17</code> はループを抜ける前向きのジャンプです。' },
      { q: 'ループ本体は 4 回しか動かないのに、VM は 61 命令を実行しました。この数はどこから来ますか？',
        o: ['VM はすべての命令を 2 回繰り返す', '準備 4 + 4 周 × 13（判定 4 + 本体 9）+ 最後の判定 4 + HALT 1', 'Python が隠れた命令を追加する', '61 はバイト数である'], a: 1,
        why: '4 + 4 × 13 + 4 + 1 = 61。各周で 4 命令の判定と 9 命令の本体（戻りのジャンプを含む）が動きます。' },
      { q: 'スタック VM と比べたレジスタ VM の主な利点は？',
        o: ['コンパイラがいらない', 'メモリを使わない', '同じ仕事を少ない命令でこなせるので、ディスパッチのオーバーヘッドが小さい', 'バイトコードが常に小さい'], a: 2,
        why: '<code>ADD r1 r2 r3</code> は LOAD、LOAD、ADD、STORE の代わりになります。1 命令は大きくなりますが、フェッチとデコードする命令の数が減ります。' }
    ],
    tryit: {
      task: '<b>ディスパッチを数えよう。</b><code>run</code> に命令カウンタを加え、レッスンのプログラムが 61 命令を実行することを確かめましょう。次にループの上限を 4 から 10 に変えると、いくつになりますか？',
      hint: '<code>while True</code> ループを 1 周するたびにカウンタを増やします。式を考えましょう：4 + n × 13 + 4 + 1。',
      solution: [
        'def run(code):',
        '    stack, env, pc, count = [], {}, 0, 0',
        '    while True:',
        '        op, *arg = code[pc]',
        '        pc += 1; count += 1',
        '        if op == "PUSH": stack.append(arg[0])',
        '        elif op == "LOAD": stack.append(env[arg[0]])',
        '        elif op == "STORE": env[arg[0]] = stack.pop()',
        '        elif op in ("ADD", "LT"):',
        '            b, a = stack.pop(), stack.pop()',
        '            stack.append(a + b if op == "ADD" else a < b)',
        '        elif op == "JUMP": pc = arg[0]',
        '        elif op == "JUMP_IF_FALSE":',
        '            if not stack.pop(): pc = arg[0]',
        '        elif op == "HALT": return env, count',
        '',
        'def program(n):',
        '    return [("PUSH", 0), ("STORE", "i"), ("PUSH", 0), ("STORE", "s"),',
        '            ("LOAD", "i"), ("PUSH", n), ("LT",), ("JUMP_IF_FALSE", 17),',
        '            ("LOAD", "s"), ("LOAD", "i"), ("ADD",), ("STORE", "s"),',
        '            ("LOAD", "i"), ("PUSH", 1), ("ADD",), ("STORE", "i"),',
        '            ("JUMP", 4), ("HALT",)]',
        '',
        'print(run(program(4)))    # ({\'i\': 4, \'s\': 6}, 61)',
        'print(run(program(10)))   # ({\'i\': 10, \'s\': 45}, 139)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'optimize': {
    quiz: [
      { q: '<code>PUSH 2, PUSH 50, MUL</code> を <code>PUSH 100</code> に変えるのはどのパスですか？',
        o: ['不要なストアの除去', '定数伝播', '定数畳み込み', 'インライン展開'], a: 2,
        why: '畳み込みは、入力がすべて定数の演算をコンパイル時に計算します。' },
      { q: '4 つのパスをすべて通した後、<code>late_fee</code> は何命令ですか？',
        o: ['4', '6', '11', '13'], a: 0,
        why: '13 → 11（畳み込み）→ 11（伝播は書き換えだけで削除なし）→ 6（到達しない分岐）→ 4（不要なストア）：LOAD days、PUSH 100、MUL、RETURN。' },
      { q: '結果が使われないというだけで、最適化器が <code>log("late fee")</code> を消しては<b>いけない</b>のはなぜ？',
        o: ['文字列は最適化できない', '呼び出しは常に速い', '呼び出しに、ログファイルへの書き込みのような副作用があるかもしれない', 'Python が禁止している'], a: 2,
        why: 'コードを消して安全なのは、観測できるものが何も変わらないときだけです。ここで消せたのは、その分岐が決して実行されないからにすぎません。' },
      { q: '<code>optimize</code> がループでパスを繰り返すのはなぜ？',
        o: ['わざとコンパイルを遅くするため', 'あるパスが別のパスの新しい機会を作るので、何も変わらなくなるまで繰り返す', '各パスは 1 命令しか扱えない', '構文エラーを確認するため'], a: 1,
        why: '畳み込みで <code>rate</code> が既知の定数になり、そのおかげで伝播、さらに不要なストアの除去が働きました。不動点まで繰り返すと、こうした連鎖を取りこぼしません。' }
    ],
    tryit: {
      task: '<b>到達しない分岐を消すパスを書こう。</b>ジャンプ先が絶対位置の命令列で、<code>PUSH False, JUMP_IF_FALSE t</code> の組と、<code>t</code> までの到達できないコードを取り除きます。簡単のため、取り除くブロックの中に他のジャンプは着地しないものとします。',
      hint: '添字でリストをたどります。パターンを見つけたら添字 t まで一気に飛ばします。後でジャンプ先を振り直すこと（またはラベルを使うこと）を忘れずに。',
      solution: [
        'def drop_dead_branches(code):',
        '    out, i = [], 0',
        '    while i < len(code):',
        '        op, arg = code[i]',
        '        nxt = code[i + 1] if i + 1 < len(code) else (None, None)',
        '        if op == "PUSH" and arg is False and nxt[0] == "JUMP_IF_FALSE":',
        '            i = nxt[1]                 # always jumps: skip the dead block',
        '            continue',
        '        out.append((op, arg))',
        '        i += 1',
        '    return out   # (a real pass would also renumber later jump targets)',
        '',
        'code = [("PUSH", False), ("JUMP_IF_FALSE", 5), ("PUSH", "x"),',
        '        ("CALL", "log"), ("POP", None), ("LOAD", "days"), ("RETURN", None)]',
        'print(drop_dead_branches(code))   # [(\'LOAD\', \'days\'), (\'RETURN\', None)]'
      ].join('\n'),
      lang: 'python'
    }
  },

  'jit-tiers': {
    quiz: [
      { q: 'レッスンの数値（解釈実行 40 ns、コンパイル後 4 ns、1,000 回の後に 360 µs のコンパイル）で、損益分岐点はどこですか？',
        o: ['1,000 回', '9,000 回', '10,000 回', '11,000 回'], a: 3,
        why: '1,000 回は解釈実行です。その後、360,000 ns ÷ 1 回あたりの節約 36 ns = 10,000 回でコンパイルの元が取れます。1,000 + 10,000 = 11,000。' },
      { q: '5,000 回の実行で JIT のほうが遅かったのはなぜ？',
        o: ['コンパイルのコスト（360 µs）が、速い呼び出しで節約できた時間より大きかった', '機械語はバイトコードより遅い', 'ガードが毎回失敗した', 'カウンタがあふれた'], a: 0,
        why: '機械語を使ったのは 4,000 回だけで、節約は 4,000 × 36 ns = 144 µs。コンパイルに使った 360 µs より少ないのです。' },
      { q: '特殊化した機械語のガードが失敗すると何が起きますか？',
        o: ['プログラムがクラッシュする', '関数が間違った結果を返す', 'エンジンが脱最適化し、最適化の弱い段階で呼び出しを続ける', 'エンジンがプログラム全体を再起動する'], a: 2,
        why: '脱最適化で答えは正しいまま、失うのは速さだけです。エンジンは後で新しい型の情報を使って再コンパイルすることがあります。' },
      { q: 'JIT エンジンで、ある関数の最初の 100 回の呼び出しだけを計測するベンチマークは、主に何を測っていますか？',
        o: ['定常状態のコンパイル済みの速さ', 'ウォームアップ：関数がホットになる前のインタプリタの速さ', 'ガベージコレクションだけ', 'ディスクの速さ'], a: 1,
        why: 'ホットなコードは何度も呼ばれた後にコンパイルされます。良いベンチマークは、先にウォームアップしてから計測します。' }
    ],
    tryit: {
      task: '<b>損益分岐点をモデル化しよう。</b>レッスンの <code>total_ns</code> を使い、JIT がインタプリタより速くなる最小の呼び出し回数を、式ではなく探索で求めましょう。',
      hint: '呼び出し回数をループで回し（または二分探索し）、<code>total_ns(n)</code> と <code>total_ns(n, jit=False)</code> を比べます。',
      solution: [
        'INTERP_NS, JIT_NS, COMPILE_NS, HOT = 40, 4, 360_000, 1_000',
        '',
        'def total_ns(calls, jit=True):',
        '    if not jit or calls <= HOT:',
        '        return calls * INTERP_NS',
        '    return HOT * INTERP_NS + COMPILE_NS + (calls - HOT) * JIT_NS',
        '',
        'lo, hi = 1, 10_000_000',
        'while lo < hi:                         # first n where the JIT is strictly faster',
        '    mid = (lo + hi) // 2',
        '    if total_ns(mid) < total_ns(mid, jit=False):',
        '        hi = mid',
        '    else:',
        '        lo = mid + 1',
        'print(lo)   # 11001: equal at 11,000, faster from the next call on'
      ].join('\n'),
      lang: 'python'
    }
  }
});
