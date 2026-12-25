/* Operating Systems track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Numbers match the lessons: jobs A 8 / B 4 / C 2 ms; 4 KiB pages; access string 1 2 3 1 4 1 2 5 1 2 with 3 frames. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'os-scheduling': {
    quiz: [
      { q: 'ジョブ A (8 ms)、B (4 ms)、C (2 ms) が同時に到着し、この順に FCFS で実行されます。C の待ち時間は?', o: ['2 ms', '8 ms', '12 ms', '14 ms'], a: 2,
        why: 'C は A (8 ms) と B (4 ms) が終わってから始まります。待ちは 8 + 4 = 12 ms です。' },
      { q: 'この3つのジョブで平均待ち時間が最小になる順序はどれですか?', o: ['C, B, A', 'A, B, C', 'B, A, C', 'A, C, B'], a: 0,
        why: '最短ジョブ優先: 待ちは 0、2、6 ms で平均 2.67 ms。短いジョブを先にすると、早く終わるジョブが増えます。' },
      { q: 'スライス 2 ms のラウンドロビンで、B が初めて CPU を得るのはいつですか?', o: ['0 ms', '2 ms', '4 ms', '8 ms'], a: 1,
        why: '順序は A (0–2)、B (2–4)、C (4–6) と続きます。どのジョブも1巡目のうちに始まります。' },
      { q: 'ラウンドロビンのスライスをとても長くするとどうなりますか?', o: ['SJF になる', 'コンテキストスイッチが増える', 'FCFS と同じになる', 'ジョブが終わらなくなる'], a: 2,
        why: 'すべてのジョブが1スライス内で終わるなら、誰も横取りされず、結果はただの先着順です。' }
    ],
    tryit: {
      task: '<b>どうしますか?</b> 他と一緒に到着する4つ目のジョブ D (3 ms) を加え、FCFS、SJF、ラウンドロビン (q = 2) の平均待ち時間を表示します。今度はどの方式が勝ちますか?',
      hint: 'レッスンの3つの関数をそのまま使います。変わるのは JOBS と割る数だけです (len(w) を使う)。',
      solution: [
        'JOBS = [("A", 8), ("B", 4), ("C", 2), ("D", 3)]',
        'def fcfs(jobs):',
        '    t, wait = 0, {}',
        '    for name, burst in jobs:',
        '        wait[name] = t; t += burst',
        '    return wait',
        'def sjf(jobs):',
        '    return fcfs(sorted(jobs, key=lambda j: j[1]))',
        'def rr(jobs, q=2):',
        '    left, t, done = dict(jobs), 0, {}',
        '    queue = [n for n, _ in jobs]',
        '    while queue:',
        '        n = queue.pop(0); run = min(q, left[n])',
        '        t += run; left[n] -= run',
        '        if left[n]: queue.append(n)',
        '        else: done[n] = t',
        '    return {n: done[n] - b for n, b in jobs}',
        'for f in (fcfs, sjf, rr):',
        '    w = f(JOBS)',
        '    print(f.__name__, round(sum(w.values()) / len(w), 2))',
        '# fcfs 8.5, sjf 4.0, rr 7.75 -> SJF still has the lowest average wait'
      ].join('\n'),
      lang: 'python'
    }
  },

  'os-virtual-memory': {
    quiz: [
      { q: '4 KiB ページで、仮想アドレス 0x2A3C のページとオフセットは?', o: ['ページ 0x2A、オフセット 0x3C', 'ページ 2、オフセット 0xA3C', 'ページ 0xA3C、オフセット 2', 'ページ 3、オフセット 0xA3C'], a: 1,
        why: '4 KiB = 2^12 なので、下位12ビット (16進3桁、0xA3C) がオフセットで、残り (0x2) がページ番号です。' },
      { q: 'ページ 2 はフレーム 3 に対応します。0x2A3C の物理アドレスは?', o: ['0x2A3C', '0x3000', '0xA3C3', '0x3A3C'], a: 3,
        why: 'ページ番号をフレーム番号に置き換え、オフセットはそのまま: 3 × 0x1000 + 0xA3C = 0x3A3C。' },
      { q: 'TLB は何をしますか?', o: ['ページからフレームへの最近の変換を CPU 内にキャッシュする', 'スワップアウトされたページを保存する', 'スレッドをコアに割り当てる', 'メモリを暗号化する'], a: 0,
        why: 'アクセスのたびにページテーブルをたどると遅いので、TLB が最近の変換を持ち、ほとんどのアクセスはテーブルをたどらずに済みます。' },
      { q: 'プログラムが、有効だが RAM にないページに触れました。何が起きますか?', o: ['プログラムがすぐに落ちる', 'CPU がディスクを直接読む', 'ページフォールト: カーネルがページを読み込み、テーブルを更新して命令をやり直す', 'アドレスが最も近い有効なフレームに丸められる'], a: 2,
        why: 'フォールトはカーネルが処理し、かかる時間を除けばプログラムからは見えません。' }
    ],
    tryit: {
      task: '<b>どうしますか?</b> divmod の代わりにビット演算で (page, offset) を返す <code>split(vaddr, page_size)</code> を書き、4 KiB ページで 0x2A3C と 0x3010 に同じ答えを出すか確かめます。',
      hint: 'ページサイズが2のべき乗なら、offset = vaddr &amp; (size − 1)、page = vaddr &gt;&gt; log2(size) です。シフト量は int.bit_length() で求められます。',
      solution: [
        'def split(vaddr, page_size=4096):',
        '    shift = page_size.bit_length() - 1      # 12 for 4096',
        '    return vaddr >> shift, vaddr & (page_size - 1)',
        'for va in (0x2A3C, 0x3010):',
        '    page, off = split(va)',
        '    assert (page, off) == divmod(va, 4096)',
        '    print(hex(va), "-> page", page, "offset", hex(off))',
        '# 0x2a3c -> page 2 offset 0xa3c',
        '# 0x3010 -> page 3 offset 0x10'
      ].join('\n'),
      lang: 'python'
    }
  },

  'os-page-replacement': {
    quiz: [
      { q: '3フレームでアクセス列 1 2 3 1 4 … のとき、4 が来たときに FIFO が追い出すページは?', o: ['1', '2', '3', 'なし。空きがある'], a: 0,
        why: 'FIFO は最初に読み込んだページ、つまり 1 を追い出します。1 はついさっき使われたばかりでもです。' },
      { q: '同じ時点で、LRU が追い出すページは?', o: ['1', '2', '3', '4'], a: 1,
        why: 'ページ 1 は1つ前に使われたので、最も長く使われていないのはページ 2 です。' },
      { q: 'レッスンのアクセス列で、FIFO、LRU、最適方式のフォールト数はそれぞれいくつですか?', o: ['6, 7, 5', '7, 7, 5', '7, 6, 4', '7, 6, 5'], a: 3,
        why: 'FIFO 7、LRU 6、最適 5。最適方式は未来を知る必要があるので、目安でしかありません。' },
      { q: 'CPU はほとんど暇なのに、サーバーが時間の大半をディスクからのページ読み込みに使っています。これは何ですか?', o: ['スラッシング: よく使うページが RAM に収まらない', 'デッドロック', 'CPU のスロットリング', '競合状態'], a: 0,
        why: 'ワーキングセットが RAM より大きいと、ページは追い出されてもすぐまた必要になります。負荷を減らすかメモリを増やします。' }
    ],
    tryit: {
      task: '<b>どうしますか?</b> アクセス列 <code>1 2 3 4 1 2 5 1 2 3 4 5</code> で、3フレームと4フレームの場合の FIFO のフォールト数を数えます。メモリを増やせば FIFO は必ず良くなりますか?',
      hint: 'レッスンの fifo() を再利用し、フレーム数を引数で渡します。',
      solution: [
        'def fifo(refs, frames):',
        '    mem, faults = [], 0',
        '    for p in refs:',
        '        if p in mem: continue',
        '        faults += 1',
        '        if len(mem) == frames: mem.pop(0)',
        '        mem.append(p)',
        '    return faults',
        'REFS = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5]',
        'print(fifo(REFS, 3), fifo(REFS, 4))   # 9 10',
        '# More frames, more faults: Belady\'s anomaly. LRU never does this.'
      ].join('\n'),
      lang: 'python'
    }
  }
});
