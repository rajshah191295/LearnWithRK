/* Operating Systems track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Numbers match the lessons: balance 41 + two deposits; locks A and B; a 10,000-byte file in 4 KiB blocks. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'os-race': {
    quiz: [
      { q: '2つのスレッドが、ロックなしで 41 に対して balance += 1 を実行します。最終値として起こり得るのはどれですか?', o: ['43 だけ', '42 か 43', '42 だけ', '41、42、43 のいずれか'], a: 1,
        why: '更新が重ならなければ 43 です。両方が書き込む前に 41 を読み込むと、更新が1つ失われて 42 になります。' },
      { q: 'そもそも balance += 1 で競合が起きるのはなぜですか?', o: ['Python の整数は変更可能だから', 'GIL が永久に解放されるから', '実際には読み込み、加算、書き込みの3つで、その間に切り替えが入り得るから', '40 を超える整数はアトミックではないから'], a: 2,
        why: '読み込み・変更・書き込みは複数の操作です。読み込みと書き込みの間に別のスレッドが動けます。' },
      { q: 'ミューテックスを使うとき、T1 がロックを持っている間 T2 は何をしますか?', o: ['T1 が解放するまでブロックされる', 'とにかく更新を実行する', 'CPU 100% で永久に空回りする', 'エラーで終了する'], a: 0,
        why: '保持中のロックを取ろうとすると、スレッドは解放されるまでスリープ (ブロック) します。' },
      { q: '正しさを壊さずにロック区間を短くする変更はどれですか?', o: ['書き込みをロックの外に出す', '遅い I/O (リモートサーバーへのログ送信など) はロックの外で行い、共有データの更新だけを中に残す', '読み込みと書き込みに別々のロックを使う', 'ロックを外して sleep(0) を足す'], a: 1,
        why: 'ロックは共有状態に触れるコードの間だけ持ちます。読み込みと書き込みは一緒にロックの中に置く必要があります。' }
    ],
    tryit: {
      task: '<b>どうしますか?</b> 競合を目に見えるようにします。8スレッドを起動し、それぞれ読み込みと書き込みの間に短い間を入れた安全でない加算を 10,000 回行わせて合計を表示し、次にロックを使って繰り返します。',
      hint: '値を読んでから書き戻すまでの間に time.sleep(0) を入れます。最悪の瞬間にスレッド切り替えを誘います。',
      solution: [
        'import threading, time',
        'N, T = 10_000, 8',
        'count = 0',
        'lock = threading.Lock()',
        'def unsafe():',
        '    global count',
        '    for _ in range(N):',
        '        tmp = count',
        '        time.sleep(0)          # invite a switch here',
        '        count = tmp + 1',
        'def safe():',
        '    global count',
        '    for _ in range(N):',
        '        with lock:',
        '            count += 1',
        'for fn in (unsafe, safe):',
        '    count = 0',
        '    ts = [threading.Thread(target=fn) for _ in range(T)]',
        '    for t in ts: t.start()',
        '    for t in ts: t.join()',
        '    print(fn.__name__, count, "expected", N * T)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'os-deadlock': {
    quiz: [
      { q: 'T1 はロック A を持って B を待ち、T2 は B を持って A を待っています。これは何ですか?', o: ['競合状態', '飢餓状態', 'デッドロック', 'スラッシング'], a: 2,
        why: 'タスクの循環で、それぞれが次のタスクが必要なものを持っており、どれも進めない状態です。' },
      { q: 'デッドロックに必要な4つの条件に含まれないのはどれですか?', o: ['相互排他', '保持しながら待つ', '循環待ち', 'CPU 使用率が高い'], a: 3,
        why: '4つは相互排他、保持しながら待つ、横取りなし、循環待ちです。CPU 使用率は関係なく、デッドロックしたスレッドはたいてい暇です。' },
      { q: 'transfer_ok() は sorted([src, dst]) の順でロックします。これでなくなる条件はどれですか?', o: ['循環待ち', '相互排他', '横取りなし', '保持しながら待つ'], a: 0,
        why: '全スレッドが同じ全体の順序でロックを取れば、持っているロックより「前」のロックを待つことはなく、循環はできません。' },
      { q: '2つのトランザクションがデッドロックすると、データベースは通常どうしますか?', o: ['永久に待つ', '循環を検出し、片方のトランザクションを中止してもう片方を進める', 'サーバーを再起動する', '2つのトランザクションを統合する'], a: 1,
        why: 'データベースは待ちグラフを持ち、犠牲にする方を選んでロールバックします。アプリケーションはそれを再試行するべきです。' }
    ],
    tryit: {
      task: '<b>どうしますか?</b> 2つ目のロックをタイムアウト付きで取る <code>transfer(src, dst)</code> を書きます。0.1 秒以内に取れなければ1つ目のロックを解放し、短いランダムな時間待ってからやり直します。',
      hint: 'lock.acquire(timeout=0.1) はタイムアウトで False を返します。やり直す前に必ず持っているものを解放し、ランダムなバックオフで一斉の再試行を避けます。',
      solution: [
        'import threading, time, random',
        'locks = {"A": threading.Lock(), "B": threading.Lock()}',
        'def transfer(src, dst, tries=50):',
        '    for _ in range(tries):',
        '        with locks[src]:',
        '            if locks[dst].acquire(timeout=0.1):',
        '                try:',
        '                    return f"moved {src} -> {dst}"',
        '                finally:',
        '                    locks[dst].release()',
        '        time.sleep(random.uniform(0, 0.05))   # back off',
        '    raise TimeoutError("gave up")',
        'out = []',
        'ts = [threading.Thread(target=lambda s=s, d=d: out.append(transfer(s, d)))',
        '      for s, d in (("A", "B"), ("B", "A"))]',
        'for t in ts: t.start()',
        'for t in ts: t.join()',
        'print(out)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'os-filesystem': {
    quiz: [
      { q: 'ファイルの名前はどこに保存されていますか?', o: ['inode の中', '最初のデータブロックの中', 'inode を指すディレクトリエントリの中', 'ページキャッシュの中'], a: 2,
        why: 'ディレクトリが名前を inode 番号に対応づけます。inode は名前を持たないので、1つの inode が複数の名前を持てます。' },
      { q: '10,000 バイトのファイルには 4 KiB のブロックがいくつ必要ですか?', o: ['2', '3', '4', '10'], a: 1,
        why: '10,000 ÷ 4,096 ≈ 2.44 を切り上げて 3 ブロック。最後のブロックには 1,808 バイトが入ります。' },
      { q: 'write() が成功を返した直後に停電しました。データは安全ですか?', o: ['必ずしも安全ではない。まだページキャッシュにしかないかもしれない', '安全。write() は常にディスクを待つ', 'ファイルをバイナリモードで開いていれば安全', 'ファイルが 4 KiB 未満のときだけ安全'], a: 0,
        why: 'write() は通常、データが RAM に入った時点で戻ります。安定したストレージへの書き込みを待つには、(ユーザー空間のバッファを flush した後で) fsync() を呼びます。' },
      { q: 'ハードリンクが2つあるファイルの名前を1つ削除しました。データはどうなりますか?', o: ['すぐに削除される', 'ごみ箱に移る', '読み取り専用になる', '残る。リンク数が 1 に減る'], a: 3,
        why: 'データブロックが解放されるのは、リンク数が 0 になり、どのプロセスもファイルを開いていないときだけです。' }
    ],
    tryit: {
      task: '<b>どうしますか?</b> 書きかけのファイルを決して残さない <code>save_atomic(path, text)</code> を書きます。同じフォルダの一時ファイルに書き、flush と fsync をしてから、1回の操作で古いファイルを置き換えます。',
      hint: 'os.replace() は同じファイルシステム上ならアトミックに名前を変えます。一時ファイルは tempfile.NamedTemporaryFile(dir=..., delete=False) で作れます。',
      solution: [
        'import os, tempfile',
        'def save_atomic(path, text):',
        '    folder = os.path.dirname(os.path.abspath(path))',
        '    with tempfile.NamedTemporaryFile("w", dir=folder, delete=False) as f:',
        '        f.write(text)',
        '        f.flush()',
        '        os.fsync(f.fileno())',
        '        tmp = f.name',
        '    os.replace(tmp, path)     # readers see old or new, never half',
        'save_atomic("settings.json", \'{"theme": "dark"}\')',
        'print(open("settings.json").read())'
      ].join('\n'),
      lang: 'python'
    }
  }
});
