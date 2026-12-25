/* Operating Systems track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Facts are general Linux / POSIX behaviour; check your own system's documentation for exact defaults. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'カーネルとプロセス',
      rows: [
        ['カーネル / ユーザーモード', 'カーネルのコードは特権で動きハードウェアを管理する。プログラムはユーザーモードで動き、システムコールで頼む'],
        ['システムコール', 'open、read、write、close、fork、exec、mmap、exit …。どれもカーネルへの切り替えと復帰を伴う'],
        ['ファイルディスクリプタ', 'ファイル、パイプ、ソケットを示すプロセスごとの小さな番号。0 stdin、1 stdout、2 stderr'],
        ['プロセスの状態', '新規 → 実行可能 ⇄ 実行中 → 待機 → 実行可能 … → 終了 (親が wait() を呼ぶまでゾンビ)'],
        ['プロセスとスレッド', 'プロセスは別々のメモリを持つ。1つのプロセスのスレッドはヒープとコードを共有し、スタックはそれぞれが持つ'],
        ['コンテキストスイッチ', 'あるタスクのレジスタを保存し、別のタスクのものを読み込む。タイムスライス、ブロッキング I/O、割り込みで起きる']
      ]
    },
    {
      h: 'スケジューリング',
      rows: [
        ['FCFS', '到着順に最後まで実行。単純だが、短いジョブが長いジョブの後ろで待つ (コンボイ効果)'],
        ['SJF', '最短バースト優先。バーストが分かれば平均待ちは最小だが、長いジョブは飢餓状態になり得る'],
        ['ラウンドロビン', '固定のタイムスライスの後、キューの最後へ。応答時間は良いが、切り替えが増える'],
        ['待ち時間 / 応答時間', '待ち = 実行可能だが実行されていない時間。応答 = 初めて実行されるまでの時間'],
        ['Linux', '重みによる CPU の公平配分 (CFS、カーネル 6.6 から EEVDF)。nice 値と cgroup の重みで取り分を調整']
      ]
    },
    {
      h: 'メモリ',
      rows: [
        ['仮想メモリ', '各プロセスが専用のアドレスを持ち、MMU がページテーブルで変換する'],
        ['ページとオフセット', '4 KiB ページ: 下位12ビット = オフセット、残り = ページ番号 → フレーム番号'],
        ['TLB', '最近の変換の CPU キャッシュ。ミスするとページテーブルをたどる'],
        ['ページフォールト', 'ページが未マップか RAM にない。カーネルが読み込む (メジャー) かマップする (マイナー)、または不正なアクセスを止める'],
        ['置き換え', 'FIFO (最も古い)、LRU (最も長く未使用、アクセスビットで近似)、最適 = 目安'],
        ['RSS と VSZ', 'RSS = 今 RAM に常駐している量、VSZ = 予約された仮想メモリ全体。上限や OOM が見るのは実際の使用量']
      ]
    },
    {
      h: '並行処理',
      rows: [
        ['競合状態', '結果がタイミングで変わる。読み込み・変更・書き込み (x += 1) は複数の操作'],
        ['ミューテックス', '保持者は同時に1つ。クリティカルセクションは短く、中で遅い I/O をしない'],
        ['デッドロック', '相互排他、保持しながら待つ、横取りなし、循環待ちがすべて同時に必要'],
        ['ロックの順序', 'ロックを全体で1つの順序 (例えば id 順) で取り、循環待ちを防ぐ'],
        ['Python', '標準の CPython には GIL がある。I/O 中心ならスレッド、CPU 中心ならプロセス']
      ]
    },
    {
      h: 'ファイルとストレージ',
      rows: [
        ['inode', 'ファイルのメタデータとブロック一覧。名前はディレクトリエントリにある'],
        ['ハードリンク / シンボリックリンク', 'ハードリンク: 同じ inode の別名。シンボリックリンク: パスを入れたファイル'],
        ['ページキャッシュ', 'write() はまず RAM に入る (ダーティページ)。カーネルが後で書き戻す'],
        ['fsync', 'ファイルのデータが安定したストレージに入るまで待つ。先にユーザー空間のバッファを flush する'],
        ['アトミックな保存', '一時ファイルに書いて fsync し、os.replace() で古いファイルの上に置き換える']
      ]
    },
    {
      h: '障害対応のための Linux ツール',
      rows: [
        ['ps / top', '状態列 R、S、D、Z。プロセスごとの CPU とメモリ'],
        ['/proc/<pid>/', '実行中プロセスの fd/ (開いたディスクリプタ)、status (メモリ)、limits (ulimit)'],
        ['lsof -p <pid>', 'プロセスが持っているファイルとソケット'],
        ['strace -p <pid>', 'システムコールのライブ追跡 (Linux)。プロセスがどこで待っているかが分かる'],
        ['cgroup files', 'cgroup v2 の memory.max、cpu.max、cpu.stat (nr_throttled、throttled_usec)'],
        ['終了コード', '128 + n = シグナル n で終了: 137 = SIGKILL (多くは OOM)、143 = SIGTERM']
      ]
    }
  ],
  project: {
    title: '小さな OS シミュレーターを作る: スケジューラ + ページャ',
    intro: 'ラウンドロビンでプロセスをスケジュールしながら、同時に LRU 置き換えでメモリページを管理する小さな Python プログラムを書きます。両方の動きを1つのログで見るのが、OS が CPU とメモリをどうやりくりするかを理解する一番の近道です。',
    steps: [
      '<b>プロセスをモデル化する。</b> 各プロセスは pid、必要な CPU ティック数、触れるページ (順番どおり) を持ちます。スターターコードから始めます。',
      '<b>スケジュールする。</b> タイムスライス 2 ティックのラウンドロビンを実装し、各ティックでどの pid が動き、それぞれがいつ終わったかをログに残します。',
      '<b>メモリを加える。</b> マシン全体に 4 フレームを与えます。スライスごとに実行中のプロセスが次のページに触れ、ページが RAM になければフォールトとして数えます。',
      '<b>ページを置き換える。</b> RAM が満杯なら、全プロセスを通して LRU で追い出します。(pid, page) で記録し、2つのプロセスのページ 0 を別のページとして扱います。',
      '<b>フォールトでブロックする。</b> ページフォールトは 3 ティックかかります。プロセスを待機に移して、その間は別のプロセスを動かし、終わったら実行可能に戻します。',
      '<b>報告する。</b> 平均待ち時間、フォールトの総数、CPU 使用率 (実行ティック ÷ 全ティック) を表示します。スライス 1 と 4 も試して比べます。'
    ],
    starter: [
      'from collections import deque, OrderedDict',
      '',
      'SLICE, FRAMES, FAULT_COST = 2, 4, 3',
      '# pid: (CPU ticks needed, pages touched in order)',
      'PROCS = {',
      '    1: (6, [0, 1, 0, 2]),',
      '    2: (4, [0, 0, 1]),',
      '    3: (3, [5, 6]),',
      '}',
      '',
      'ready = deque(PROCS)          # pids ready to run',
      'left = {p: PROCS[p][0] for p in PROCS}',
      'ram = OrderedDict()           # (pid, page) -> True, oldest first',
      'faults, tick, log = 0, 0, []',
      '',
      'def touch(pid, page):',
      '    """Return True on a page fault. TODO: LRU update and eviction."""',
      '    key = (pid, page)',
      '    if key in ram:',
      '        ram.move_to_end(key)     # now most recently used',
      '        return False',
      '    # TODO: evict the least recently used entry if RAM is full',
      '    ram[key] = True',
      '    return True',
      '',
      'while ready:',
      '    pid = ready.popleft()',
      '    run = min(SLICE, left[pid])',
      '    # TODO: touch the next page, handle faults (waiting), log ticks',
      '    tick += run; left[pid] -= run',
      '    if left[pid]:',
      '        ready.append(pid)',
      '    log.append((tick, pid))',
      'print(log, "faults:", faults)'
    ].join('\n'),
    done: [
      'ログがスライス 2 ティックのラウンドロビンの順序を示し、すべてのプロセスが終わる',
      '4 フレームのとき、RAM が持つ (pid, page) は常に 4 個以下',
      '最も長く使われていない項目が追い出されることを、既知の列に対する小さな assert で確認している',
      'フォールトしたプロセスが 3 ティック待つ間に、別のプロセスが動く',
      'プログラムが平均待ち時間、フォールトの総数、CPU 使用率を表示する'
    ],
    stretch: [
      'FIFO の置き換えを選べるようにし、同じ負荷でフォールト数を比べる。',
      '優先度か、CPU を多く使うプロセスを降格させる多段フィードバックキューを加える。',
      'スラッシングを検出する。全ティックの半分以上がフォールト待ちならば警告する。'
    ]
  }
};
