/* Coding Interview Patterns track: cheat sheet + mini project (rendered by renderResource in player.js). */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: '手がかり → まず試すパターン',
      rows: [
        ['ソート済みの入力で、目標の和になるペアや 3 つ組', '両端からの 2 ポインタ（または相手を二分探索）'],
        ['連続区間、部分文字列、「直近 N 分間」', 'スライディングウィンドウ：右に広げ、左から縮める'],
        ['「これは見たことがある？」、個数、重複', 'ハッシュマップまたは set：平均 O(1) の検索'],
        ['最少ステップ、各ステップのコストが同じ', 'deque を使う BFS'],
        ['つながったグループ、塗りつぶし、閉路', '明示的なスタックを使う DFS（または BFS）'],
        ['上位 k 件、大きい順・近い順に k 個、k 本のリストのマージ', 'サイズ k のヒープ（heapq）'],
        ['方法の数、最小コスト、最大値', '動的計画法：状態、漸化式、初期値、順番'],
        ['まだうまくいく最小または最大の値', '単調なチェックで答えを二分探索']
      ]
    },
    {
      h: '入力サイズ → 目指す計算量',
      rows: [
        ['n ≤ 20', 'O(2ⁿ)：全部分集合を試す、バックトラッキング'],
        ['n ≤ 3,000', 'O(n²)：2 重ループで大丈夫'],
        ['n ≤ 1,000,000', 'O(n log n) か O(n)：ソート、ハッシュマップ、ウィンドウ、ヒープ'],
        ['n ≤ 10¹⁸', 'O(log n)：二分探索か公式'],
        ['Python の速さ', 'おおよそ 1 秒に 10⁷ 回の単純な処理と見積もる']
      ]
    },
    {
      h: 'Python の道具',
      rows: [
        ['collections.deque', 'append と popleft が O(1)：BFS のキュー、ウィンドウのログ'],
        ['heapq', 'リスト上の最小ヒープ：heappush、heappop、heapreplace、nlargest、nsmallest'],
        ['dict, set, Counter', 'ハッシュテーブル：検索、カウント、重複排除'],
        ['bisect', 'ソート済みリストの二分探索：bisect_left、bisect_right'],
        ['functools.cache', '再帰関数をメモ化する：トップダウン DP'],
        ['sorted(key=...)', 'O(n log n) のソート。開始時刻順、長さ順、点数順に並べる']
      ]
    },
    {
      h: '覚えておきたいコードの形',
      rows: [
        ['2 ポインタ', 'while lo &lt; hi：小さすぎ → lo += 1、大きすぎ → hi −= 1'],
        ['可変長ウィンドウ', 'for right：足す。条件が成り立つ間：記録し、左を外し、left += 1'],
        ['BFS', 'dist = {start: 0}、入れるときに印、ゴールまで popleft()'],
        ['DFS', 'stack = [start]、seen.add(start)、取り出して未訪問の隣を積む'],
        ['大きい順に上位 k 件', 'サイズ k まで push。その後 x &gt; heap[0] なら heapreplace'],
        ['答えの二分探索', 'while lo &lt; hi：mid が OK → hi = mid、そうでなければ lo = mid + 1']
      ]
    },
    {
      h: '面接の手順',
      rows: [
        ['確認（約 5 分）', '入力のサイズと順番、重複、空の入力、正確な出力'],
        ['例（約 5 分）', '例を 1 つ手で解き、期待する出力について合意する'],
        ['総当たり（約 5 分）', '考えとそのコストを述べる。たいていコードにはしない'],
        ['改善（約 10 分）', '繰り返し作業を見つけ、パターンと新しいコストを言う'],
        ['実装（約 15 分）', '分かりやすい名前、小さな補助関数、考えを声に出す'],
        ['テスト（約 5 分）', '例を実行し、次に空・1 件・重複・極端なケース']
      ]
    }
  ],
  project: {
    title: 'パターンジム：ストレステストで鍛える練習キット',
    intro: '強い候補者と同じやり方でパターンを練習するための、小さな Python キットを作ります：速い解法と、遅いけれど明らかに正しい解法を書き、ランダムなテストで比べます。食い違ったら最小の失敗入力を表示するので、面接官より先に自分のバグを見つけられます。',
    steps: [
      '<b>テスト用の土台を書く。</b><code>stress(fast, slow, gen, runs)</code> を完成させます：入力を生成し、両方の関数を実行し、最初の食い違いで止まって、入力と両方の出力を表示します。',
      '<b>パターン 1：2 ポインタ。</b><code>pair_sum_fast</code>（ソート済みリストでの 2 ポインタ）と <code>pair_sum_slow</code>（全ペア）を追加します。0〜12 個の乱数のソート済みリストを生成します。',
      '<b>パターン 2：スライディングウィンドウ。</b>合計が目標以上になる最短区間を、速い版（ウィンドウ）と遅い版（全区間）で追加します。まず正の数だけを生成し、次に負の数を試して速い版が失敗するのを確かめます。',
      '<b>パターン 3：ヒープ。</b>サイズ k のヒープと <code>sorted(xs, reverse=True)[:k]</code> を比べます。',
      '<b>パターン 4：DP。</b>DP による最少枚数と、小さな金額で全組み合わせを試す総当たりを比べます。',
      '<b>時間を測る。</b><code>time.perf_counter()</code> で n = 10、100、1,000 のときの速い版と遅い版を計測し、小さな表を表示します。遅い版が使い物にならなくなる点をメモします。',
      '<b>記録を付ける。</b>パターンごとに、メモファイルに 1 行書きます：「手がかり → パターン → コスト → ストレステストで見つかったバグ」。'
    ],
    starter: [
      'import random',
      'import time',
      '',
      'def stress(fast, slow, gen, runs=500):',
      '    """Compare fast and slow on random inputs; stop at the first mismatch."""',
      '    for i in range(runs):',
      '        args = gen()',
      '        a, b = fast(*args), slow(*args)',
      '        if a != b:',
      '            print("MISMATCH on run", i, "input:", args, "fast:", a, "slow:", b)',
      '            return False',
      '    print("ok:", runs, "random tests passed")',
      '    return True',
      '',
      'def pair_sum_slow(xs, target):',
      '    for i in range(len(xs)):',
      '        for j in range(i + 1, len(xs)):',
      '            if xs[i] + xs[j] == target:',
      '                return True',
      '    return False',
      '',
      'def pair_sum_fast(xs, target):',
      '    lo, hi = 0, len(xs) - 1',
      '    # TODO: two pointers on the sorted list',
      '    return False',
      '',
      'def gen_pair():',
      '    xs = sorted(random.randint(0, 20) for _ in range(random.randint(0, 12)))',
      '    return xs, random.randint(0, 40)',
      '',
      'stress(pair_sum_fast, pair_sum_slow, gen_pair)'
    ].join('\n'),
    done: [
      'stress() が 2 ポインタ、スライディングウィンドウ、ヒープ、DP について、それぞれ 500 回以上のランダムテストで "ok" を報告する。',
      '負の数を許すとスライディングウィンドウのチェックで食い違いが出て、メモにその理由が書いてある。',
      'n = 10、100、1,000 での速い版と遅い版の比較表がある。',
      'メモファイルに、パターンごとに「手がかり → パターン → コスト → 見つかったバグ」の行が 1 行ずつある。'
    ],
    stretch: [
      '失敗した入力を自動で縮める：食い違いが残る間、要素を 1 つずつ取り除く。',
      'ランダムなグリッドでの BFS を追加し、小さなグリッドで全経路を試す遅い探索と比べる。',
      '答えの二分探索を追加し、すべての候補値を順に調べる線形探索と比べる。'
    ]
  }
};
