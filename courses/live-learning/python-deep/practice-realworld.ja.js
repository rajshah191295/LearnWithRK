/* Python Deep Dive track: "Check yourself" quiz and "Try it" task for the Real world lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * All companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'py-batch-incident': {
    quiz: [
      { q: '20 万人の会員で 20 分かかるジョブがあり、計算量は二乗です。80 万人ではおよそ何分？', o: ['80 分', '160 分', '320 分', '40 分'], a: 2,
        why: 'O(n²) の仕事でデータが 4× なら時間は 4² = 16×：20 × 16 = 320 分です。' },
      { q: 'ポイントバッチで二乗のコストを生んだ行は？', o: ['grant(m, purchases[m.id])', 'if m.id in done（done はリスト）', 'for m in members', 'done.append(m.id)'], a: 1,
        why: 'リストの所属判定は保存済みの id をすべて走査します。全会員のループの中では、仕事の合計が n² で増えます。' },
      { q: '時間枠は 01:00–06:00 で、アラートは 80% で鳴ります。ジョブがまだ動いていたら何時に鳴る？', o: ['05:00', '04:00', '05:48', '06:00'], a: 0,
        why: '時間枠は 300 分で、その 80% は 01:00 から 240 分後、つまり 05:00 です。対応する時間が 1 時間残ります。' },
      { q: 'キャンペーンの前に問題を見つけられた再発防止策はどれ？', o: ['毎晩サーバーを再起動する', 'ログの行を増やす', 'ジョブを早めに実行する', '本番と同じ規模のデータでバッチをテストする'], a: 3,
        why: '二乗のコードは小さなサンプルでは問題なく見えます。実際の（または見込みの）規模でテストすれば、実行時間の曲線が早く分かります。' }
    ],
    tryit: {
      task: '<b>二乗の増え方を見抜こう。</b>リスト版と set 版の重複除去を n = 2,000、4,000、8,000 件の id で計測し、n が倍になるたびに時間が何倍になるかを表示します。',
      hint: 'n を倍にして時間がほぼ 4 倍なら、そのコードは二乗です。ほぼ 2 倍なら線形です。',
      solution: [
        'import time',
        '',
        'def with_list(ids):',
        '    done = []',
        '    for x in ids:',
        '        if x not in done:',
        '            done.append(x)',
        '',
        'def with_set(ids):',
        '    done = set()',
        '    for x in ids:',
        '        if x not in done:',
        '            done.add(x)',
        '',
        'for f in (with_list, with_set):',
        '    prev = None',
        '    for n in (2000, 4000, 8000):',
        '        t0 = time.perf_counter()',
        '        f(list(range(n)))',
        '        t = time.perf_counter() - t0',
        '        grow = f"x{t / prev:.1f}" if prev else ""',
        '        print(f.__name__, n, grow)',
        '        prev = t'
      ].join('\n'),
      lang: 'python'
    }
  },

  'py-rate-limit-client': {
    quiz: [
      { q: '1,200 件のリクエストが各 0.4 s かかり、パートナーは同時に 5 件まで許します。最良の場合の合計時間は？', o: ['480 s', '240 s', '96 s', '48 s'], a: 2,
        why: '1,200 ÷ 5 = 0.4 s を 240 回 = 96 s。1 件ずつなら 480 s です。' },
      { q: 'HTTP ステータス 429 の意味は？', o: ['Too Many Requests：レート制限に達した', 'リソースが見つからない', 'サーバーがクラッシュした', 'ログインの期限が切れた'], a: 0,
        why: '429 はクライアントにペースを落とすよう求めます。多くの場合、Retry-After ヘッダーが待つべき時間を示します。' },
      { q: '基準 0.5 s で倍々にすると、リトライ 1、2、3 回目の待ち時間は？', o: ['0.5 s, 0.5 s, 0.5 s', '0.5 s, 1.5 s, 4.5 s', '1 s, 2 s, 3 s', '0.5 s, 1 s, 2 s'], a: 3,
        why: '0.5 × 2⁰、0.5 × 2¹、0.5 × 2² = 0.5、1、2 秒で、合計 3.5 s です。' },
      { q: 'リトライの sleep の前にセマフォを解放するのはなぜ？', o: ['中で sleep するとエラーになる', '待っているだけのリクエストが 5 つの枠の 1 つをふさがないように', 'リクエストを速くするため', 'Retry-After がそれを求めるから'], a: 1,
        why: '待っているだけのタスクは枠を持つべきではありません。レッスンでは async with LIMIT がリクエスト自体だけを囲んでいます。' }
    ],
    tryit: {
      task: '<b>制限をシミュレートしよう。</b>本物の API なしで、0.2 s の偽リクエスト 20 件を <code>asyncio.Semaphore(5)</code> に通し、同時に処理中だった最大数を記録します。5 を超えてはいけません。',
      hint: 'カウンタを持ちます：セマフォに入ったら 1 足し、出る前に 1 引き、最大値を覚えておきます。',
      solution: [
        'import asyncio',
        '',
        'LIMIT = asyncio.Semaphore(5)',
        'now = peak = 0',
        '',
        'async def fake_request(i: int) -> int:',
        '    global now, peak',
        '    async with LIMIT:',
        '        now += 1',
        '        peak = max(peak, now)',
        '        await asyncio.sleep(0.2)',
        '        now -= 1',
        '    return i',
        '',
        'async def main():',
        '    await asyncio.gather(*(fake_request(i)',
        '                           for i in range(20)))',
        '',
        'asyncio.run(main())',
        'print("peak in flight:", peak)   # 5'
      ].join('\n'),
      lang: 'python'
    }
  },

  'py-gradual-typing': {
    quiz: [
      { q: 'デフォルト設定の mypy は、注釈のない関数の本体をどう扱う？', o: ['厳しくチェックする', 'すべての行をエラーとして報告する', '中のチェックをスキップする', '実行を拒否する'], a: 2,
        why: 'デフォルトでは mypy は注釈のない関数の中をチェックしません。check_untyped_defs で有効になります。だからレガシーコードでの最初の実行は穏やかなのです。' },
      { q: 'CI での型付けの「ラチェット」とは？', o: ['エラー数が決して増えてはいけないというルール', 'ヒントを自動で追加するツール', 'mypy を金曜日だけ実行すること', 'ヒントのないコードを削除すること'], a: 0,
        why: 'CI は現在の数を保存し、増えたら失敗にします。古いエラーを少しずつ直しながら、どの変更も品質を保つか改善します。' },
      { q: 'レガシーシステムで、チームが最初に型を付けるべき場所は？', o: ['小さな非公開のヘルパー関数', 'テストファイル', 'コメントと docstring', '境界：データベースの行、API のペイロード、設定'], a: 3,
        why: '境界は、間違った形のデータや None が入り込む場所です。そこに型を付けると、すべての呼び出し側がチェックできるようになります。' },
      { q: 'エラーが 1,240 から 160 に減りました。減少率は？', o: ['約 77%', '約 87.1%', '約 92%', '約 13%'], a: 1,
        why: '(1,240 − 160) ÷ 1,240 = 1,080 ÷ 1,240 ≈ 0.871 なので、エラーは 87.1% 減りました。' }
    ],
    tryit: {
      task: '<b>ラチェットを書こう。</b>mypy の実行で得たエラー数と保存済みのベースラインを受け取り、数が増えていれば終了コード 1 で終了し、減っていればベースラインを下げます。',
      hint: 'ベースラインは小さなテキストファイルに保存します。比べて分かりやすいメッセージを表示し、CI のジョブを失敗させるには sys.exit(1) を使います。',
      solution: [
        'import sys',
        'from pathlib import Path',
        '',
        'BASE = Path("mypy-baseline.txt")',
        '',
        'def ratchet(count: int) -> None:',
        '    base = int(BASE.read_text()) if BASE.exists() else count',
        '    if count > base:',
        '        print(f"mypy errors rose: {base} -> {count}")',
        '        sys.exit(1)',
        '    BASE.write_text(str(count))',
        '    print(f"ok: {count} errors (baseline {base})")',
        '',
        'ratchet(int(sys.argv[1]))  # e.g. python ratchet.py 710'
      ].join('\n'),
      lang: 'python'
    }
  }
});
