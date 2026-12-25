/* Operating Systems track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (21 bytes, fd 3, pid 412, 3 threads x 1,000). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'os-kernel': {
    quiz: [
      { q: 'プログラムがディスクと直接やり取りせず os.write() を呼ぶのはなぜですか?', o: ['Python にはファイル機能がないから', 'ハードウェアにアクセスできるのは、カーネルモードで動くカーネルだけだから', 'カーネルを飛ばすほうが速いから', 'ディスクは Python のオブジェクトしか受け付けないから'], a: 1,
        why: 'ユーザーモードのコードは特権命令を実行できず、デバイスにも触れられません。システムコールは、それをカーネルに頼む制御された方法です。' },
      { q: '新しいプロセスが最初のファイルを開きます。通常どのディスクリプタ番号になりますか?', o: ['0', '1', '2', '3'], a: 3,
        why: '0、1、2 はすでに stdin、stdout、stderr で、カーネルは空いている最小の番号を渡します。' },
      { q: 'os.write() が 21 を返しました。今バイトがある可能性が最も高いのはどこですか?', o: ['RAM 上のカーネルのページキャッシュ', 'すでにディスクの磁気面やフラッシュのセル', 'まだプログラムの msg 変数の中だけ', 'CPU のレジスタ'], a: 0,
        why: 'write() はデータをページキャッシュにコピーして戻ります。カーネルは後で (または fsync 時に) デバイスに書きます。' },
      { q: 'プログラムが 10,000 行を、1行ごとに write() を1回呼んで書きます。主なコストは何ですか?', o: ['テキストをバイトに変換すること', '1行ごとのディスクのシーク時間', 'カーネルへの切り替えと復帰が 10,000 回', 'Python のガベージコレクション'], a: 2,
        why: 'システムコールのたびにモード切り替えが起きます。行をバッファにためて大きな塊で書けば、呼び出しは数回になります。' }
    ],
    tryit: {
      task: '<b>どうしますか?</b> 短い行を 1,000 行ファイルに書くスクリプトを2通り書きます。1行ごとに <code>os.write</code> を1回呼ぶ版と、行を連結して <code>os.write</code> を1回だけ呼ぶ版です。それぞれのシステムコールの回数を数えます。',
      hint: '自分で呼んだ os.write の回数を変数で数えます。2つ目の版では "".join(...) で行を連結し、1回だけエンコードします。',
      solution: [
        'import os',
        'lines = [f"line {i}\\n".encode() for i in range(1000)]',
        'calls = 0',
        'fd = os.open("a.txt", os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o644)',
        'for b in lines:',
        '    os.write(fd, b); calls += 1',
        'os.close(fd)',
        'print("one per line:", calls)        # 1000',
        'fd = os.open("b.txt", os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o644)',
        'os.write(fd, b"".join(lines))',
        'os.close(fd)',
        'print("buffered: 1")',
        'print(os.path.getsize("a.txt") == os.path.getsize("b.txt"))  # True'
      ].join('\n'),
      lang: 'python'
    }
  },

  'os-process': {
    quiz: [
      { q: 'pid 412 は実行可能状態です。何を待っていますか?', o: ['ディスクの読み込みが終わること', '空いた CPU コア', '親が wait() を呼ぶこと', 'ユーザーがキーを押すこと'], a: 1,
        why: '実行可能とは今すぐ動けるという意味で、スケジューラがコアを渡してくれるのを待つだけです。' },
      { q: 'pid 412 が要求した読み込みをディスクが終えました。412 は次にどこへ行きますか?', o: ['直接、実行中へ', '終了へ', '新規に戻る', '実行可能へ'], a: 3,
        why: '割り込みで実行可能になるので、実行可能キューに並びます。実際にいつ動くかはスケジューラが決めます。' },
      { q: '実行中のプロセスを、本人が頼まないのに実行可能へ戻すものは何ですか?', o: ['タイムスライスの終わりのタイマー割り込み', 'メモリのページが解放されること', 'ソケットに対して read() を呼ぶこと', '終了コード'], a: 0,
        why: 'プリエンプション: タイマー割り込みでカーネルが CPU を取り戻すので、どのプロセスも独占できません。' },
      { q: '終了したプロセスが ps で状態 Z のまま表示されます。なぜですか?', o: ['まだバックグラウンドで動いているから', 'ディスクにスワップアウトされているから', '親が wait() で終了ステータスを回収していないから', 'I/O を待っているから'], a: 2,
        why: 'ゾンビは親が読むまで終了ステータスだけを持ちます。wait() を呼ばない親はゾンビを溜め込みます。' }
    ],
    tryit: {
      task: '<b>どうしますか?</b> 5状態のモデルを拡張します。不正な遷移 (例えば 待機 → 実行中、新規 → 実行中) でエラーを出す <code>move(p, to)</code> を書き、レッスンの遷移の流れを通してみます。',
      hint: '状態ごとに許される次の状態を dict にまとめ、p["state"] を変える前に含まれているか確認します。',
      solution: [
        'ALLOWED = {"new": {"ready"}, "ready": {"running"},',
        '           "running": {"ready", "waiting", "done"},',
        '           "waiting": {"ready"}, "done": set()}',
        'def move(p, to):',
        '    if to not in ALLOWED[p["state"]]:',
        '        raise ValueError(f"{p[\'state\']} -> {to} not allowed")',
        '    p["state"] = to',
        'p = {"pid": 412, "state": "new"}',
        'for s in ["ready", "running", "ready", "running", "waiting",',
        '          "ready", "running", "done"]:',
        '    move(p, s)',
        'print(p)            # state: done',
        'try:',
        '    move({"pid": 9, "state": "waiting"}, "running")',
        'except ValueError as e:',
        '    print(e)        # waiting -> running not allowed'
      ].join('\n'),
      lang: 'python'
    }
  },

  'os-threads': {
    quiz: [
      { q: '1つのプロセスの3つのスレッドが、すべて同じグローバル変数を変更します。何を共有していますか?', o: ['何も共有しない。それぞれがコピーを持つ', 'コードだけ', 'ヒープとグローバル変数 (とコード)', 'スタックだけ'], a: 2,
        why: 'プロセス内のスレッドはアドレス空間 (コード、ヒープ、グローバル変数) を共有します。スタックとレジスタはそれぞれが持ちます。' },
      { q: 'レッスンで、local への加算にロックが不要だったのはなぜですか?', o: ['local は各スレッド自身のスタックにあり、他のスレッドからは見えないから', 'Python がすべての変数を自動でロックするから', 'ループが速すぎて割り込まれないから', 'local は定数だから'], a: 0,
        why: '保護が必要なのは共有データだけです。ローカル変数は1つのスレッドのスタックに属します。' },
      { q: 'プロセス内の1つのスレッドがセグメンテーション違反で落ちました。通常どうなりますか?', o: ['そのスレッドだけが止まる', '他のスレッドが新しいプロセスに移る', 'カーネルがそのスレッドを再起動する', 'プロセス全体が、すべてのスレッドとともに終了する'], a: 3,
        why: 'スレッドは1つのアドレス空間を共有するので、致命的な違反はプロセスを終わらせます。プロセスは障害を分離しますが、スレッドはしません。' },
      { q: '標準の CPython で、スレッドの効果が最も大きい処理はどれですか?', o: ['純粋な Python での数値計算', 'ほとんど待っているネットワーク呼び出しを多数', '巨大なリストを1つソートする', '純粋な Python でファイルを圧縮する'], a: 1,
        why: 'GIL のため同時に Python バイトコードを実行するのは1スレッドだけですが、I/O を待つ間は解放されます。CPU を多く使う処理にはプロセスを使います。' }
    ],
    tryit: {
      task: '<b>どうしますか?</b> <code>concurrent.futures</code> を使い、CPU を多く使う同じ関数を4回実行します。まず ThreadPoolExecutor で、次に ProcessPoolExecutor で実行し、両方の時間を測ります。',
      hint: '数百万までの二乗の和を求めるループで CPU は忙しくなります。プロセスプールのコードは if __name__ == "__main__": で守ります。',
      solution: [
        'import time',
        'from concurrent.futures import ThreadPoolExecutor, ProcessPoolExecutor',
        'def work(n):',
        '    return sum(i * i for i in range(n))',
        'def timed(pool_cls):',
        '    t = time.perf_counter()',
        '    with pool_cls(max_workers=4) as pool:',
        '        list(pool.map(work, [3_000_000] * 4))',
        '    return round(time.perf_counter() - t, 2)',
        'if __name__ == "__main__":',
        '    print("threads  ", timed(ThreadPoolExecutor))',
        '    print("processes", timed(ProcessPoolExecutor))',
        '# on a multi-core machine with standard CPython, processes win'
      ].join('\n'),
      lang: 'python'
    }
  }
});
