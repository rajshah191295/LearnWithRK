/* Operating Systems track: "Check yourself" quiz and "Try it" task for the Real-world lessons.
 * Numbers match the lessons: 512 MiB limit and exit 137; cpu.max 50000 100000 with 4 threads x 15 ms;
 * 24 + 125 descriptors an hour against a 1024 limit. Companies are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'os-oom-incident': {
    quiz: [
      { q: 'コンテナが終了コード 137 で終了しました。何が分かりますか?', o: ['main() が 137 を返した', 'シグナル 9 (SIGKILL) で強制終了された: 128 + 9', 'ディスク容量が尽きた', 'Ctrl+C で止められた'], a: 1,
        why: '128 より大きいコードは「シグナル (コード − 128) で終了」を意味します。理由が OOMKilled なら、カーネルの OOM キラーが SIGKILL を送りました。' },
      { q: 'ジョブ自身からエラーメッセージが出なかったのはなぜですか?', o: ['夜間はログが無効だったから', 'Python がメモリエラーを隠すから', 'SIGKILL は捕捉できないので、プロセスにログを書く機会がなかったから', 'ログファイルが満杯だったから'], a: 2,
        why: 'SIGKILL はプロセスを即座に終わらせます。ハンドラも finally ブロックも、バッファ済みログの書き出しもありません。' },
      { q: '毎晩、データ量に合わせてメモリが着実に増えます。最もよい対策は?', o: ['データを固定サイズの塊で処理し、メモリを一定に保つ', '上限を 2 GiB に上げる', 'Pod を1時間ごとに再起動する', 'ジョブを2回実行する'], a: 0,
        why: 'ストリーミングにすれば、入力の大きさとメモリの結びつきがなくなります。上限を大きくしてもクラッシュを先送りするだけです。' },
      { q: '上限 512 MiB、80% でアラートの場合、アラートが出るメモリ量は?', o: ['256 MiB', '400 MiB', '512 MiB', '約 410 MiB'], a: 3,
        why: '0.8 × 512 = 409.6 MiB。レッスンでは 01:00 にこの線を越え、強制終了の1時間前でした。' }
    ],
    tryit: {
      task: '<b>どうしますか?</b> ジェネレーター <code>chunks(rows, size)</code> を書き、2,100,000 行の偽データを 10,000 行ずつ「エクスポート」します。書いた塊の数と、メモリに保持した最大の塊の大きさを表示します。',
      hint: 'リストが size に達したら yield して新しいリストを始め、最後に残りのリストを yield します。',
      solution: [
        'def chunks(rows, size):',
        '    batch = []',
        '    for r in rows:',
        '        batch.append(r)',
        '        if len(batch) == size:',
        '            yield batch',
        '            batch = []',
        '    if batch:',
        '        yield batch',
        'written, biggest = 0, 0',
        'for part in chunks(range(2_100_000), 10_000):',
        '    written += 1',
        '    biggest = max(biggest, len(part))',
        'print(written, biggest)    # 210 10000'
      ].join('\n'),
      lang: 'python'
    }
  },

  'os-cpu-throttling': {
    quiz: [
      { q: 'cpu.max = "50000 100000" はどういう意味ですか?', o: ['常にすべてのコアの 50%', '100,000 µs に 50,000 スレッド', 'グループ全体で、100 ms の期間ごとに最大 50 ms の CPU 時間', '50 MHz のクロック'], a: 2,
        why: 'cgroup v2 の cpu.max はマイクロ秒単位の「クォータ 期間」です。期間ごとに CPU 0.5 個分の時間を、グループ内の全スレッドで分け合います。' },
      { q: 'その上限のもとで、4つのスレッドがそれぞれ 15 ms の CPU を必要とします。最初にスロットルされるのはいつですか?', o: ['実時間で 12.5 ms 後', '50 ms 後', '15 ms 後', 'されない'], a: 0,
        why: '並列に動くと 1 ms あたり 4 ms のクォータを使うので、50 ms の予算は 12.5 ms でなくなります。' },
      { q: '1分平均の CPU が無害に見えたのはなぜですか?', o: ['メトリクスが壊れていたから', 'スロットリングは CPU を使わないから', '数ミリ秒のバーストは長い平均でならされて消えるから', 'コンテナは CPU を報告しないから'], a: 2,
        why: 'スロットリングは 100 ms の期間の中で起きます。1分平均では短いバーストと停止が隠れます。' },
      { q: 'スロットリングを直接確認できる指標はどれですか?', o: ['cpu.stat の nr_throttled と throttled_usec が増えている', 'メモリ使用量が多い', '終了コード 137', '開いたファイルディスクリプタが多い'], a: 0,
        why: 'cpu.stat は、何回の期間でどれだけの時間スロットルされたかを数えます。遅延と見比べます。' }
    ],
    tryit: {
      task: '<b>どうしますか?</b> レッスンのモデルを使い、CPU 上限 0.5、1、1.5、2 CPU (100 ms の期間ごとにクォータ 50、100、150、200 ms) でリクエスト1件の完了時間を表示します。スロットリングはどこで止まりますか?',
      hint: 'finish_time(quota) をループで呼びます。クォータが 60 ms の仕事全体を1期間で賄えれば、スロットリングは止まります。',
      solution: [
        'PERIOD_MS, THREADS, WORK_MS = 100, 4, 15',
        'def finish_time(quota):',
        '    t, left = 0.0, THREADS * WORK_MS',
        '    while True:',
        '        burst = min(quota, left)',
        '        if burst == left:',
        '            return t + burst / THREADS',
        '        left -= burst',
        '        t += PERIOD_MS',
        'for quota in (50, 100, 150, 200):',
        '    print(quota / 100, "CPU ->", finish_time(quota), "ms")',
        '# 0.5 -> 102.5 ms; 1.0, 1.5 and 2.0 -> 15.0 ms (60 ms of work fits)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'os-fd-leak': {
    quiz: [
      { q: '"OSError: [Errno 24] Too many open files" はどういう意味ですか?', o: ['ディスクが満杯', 'プロセスが開けるファイルディスクリプタの上限に達した', 'ファイルが別のユーザーにロックされている', 'パスが長すぎる'], a: 1,
        why: 'Errno 24 (EMFILE) は、プロセスが RLIMIT_NOFILE の許す数だけディスクリプタを開いていることを意味します。' },
      { q: 'トラフィックは上下したのに、開いたディスクリプタは8時間で 24 から 1,024 に増えました。何が考えられますか?', o: ['通常の負荷', 'リーク: どこかで開いたまま閉じていない', '遅いディスク', 'CPU のスロットリング'], a: 1,
        why: '負荷はトラフィックに合わせて上下します。一度も下がらない一直線の増加はリークの特徴です。' },
      { q: '上限を 65,536 に上げるのがここで対策にならないのはなぜですか?', o: ['カーネルが禁止しているから', 'すべての open() が遅くなるから', '1時間に 125 件のリークでは、約21日でまた埋まるから', '既存のファイルが閉じられるから'], a: 2,
        why: '(65,536 − 24) ÷ 125 ≈ 524 時間 ≈ 21日。リークは続き、障害の時期がずれるだけです。' },
      { q: '例外が出てもファイルが必ず閉じられる Python の書き方はどれですか?', o: ['関数の最後で close() を呼ぶ', '変数に None を入れる', 'gc.collect() を呼ぶ', 'with 文 (または try/finally)'], a: 3,
        why: 'コンテキストマネージャーは、例外を含むすべての抜け道でファイルを閉じます。' }
    ],
    tryit: {
      task: '<b>どうしますか?</b> Linux で /proc/self/fd の項目数を数える <code>open_fds()</code> を書き、リークを証明します。PNG でないファイルに対してリークする関数を50回呼び、前後の数を比べます。安全な版でも繰り返します。',
      hint: '各呼び出しの ValueError を捕捉します。os.listdir("/proc/self/fd") は開いたディスクリプタごとに1項目を返します。',
      solution: [
        'import os',
        'def open_fds():',
        '    return len(os.listdir("/proc/self/fd"))',
        'def leaky(path):',
        '    fd = os.open(path, os.O_RDONLY)',
        '    if os.read(fd, 4) != b"\\x89PNG":',
        '        raise ValueError("not a PNG")   # fd stays open',
        '    os.close(fd)',
        'def safe(path):',
        '    with open(path, "rb") as f:',
        '        if f.read(4) != b"\\x89PNG":',
        '            raise ValueError("not a PNG")',
        'with open("photo.heic", "wb") as f:',
        '    f.write(b"not a png")',
        'for fn in (leaky, safe):',
        '    before = open_fds()',
        '    for _ in range(50):',
        '        try: fn("photo.heic")',
        '        except ValueError: pass',
        '    print(fn.__name__, open_fds() - before)   # leaky 50, safe 0'
      ].join('\n'),
      lang: 'python'
    }
  }
});
