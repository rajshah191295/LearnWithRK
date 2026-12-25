/* Python Deep Dive track: cheat sheet + mini project (rendered by renderResource in player.js).
 * All companies and figures are fictional examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: '反復',
      rows: [
        ['イテラブルとイテレータ', 'イテラブルはイテレータを作る（__iter__）、イテレータは 1 回だけ歩く（__next__）'],
        ['for ループ', 'iter() を 1 回、その後 StopIteration まで next()'],
        ['ジェネレータ関数', 'yield を含む。呼ぶと一時停止したジェネレータが返り、まだ何も実行されない'],
        ['ジェネレータ式', '<code>(x * 2 for x in data)</code>：遅延評価で、値を 1 つずつ'],
        ['itertools', 'islice、chain、groupby、batched（3.12+）：遅延評価の部品']
      ]
    },
    {
      h: '型付け',
      rows: [
        ['ヒント', '<code>def f(price: int) -&gt; int</code>。実行時には強制されない'],
        ['Optional', '<code>int | None</code>（3.10+）。<code>if x is not None</code> で絞り込む'],
        ['チェッカー', 'mypy、pyright：エディタと CI で実行する'],
        ['Protocol', '構造的な型：正しいメソッドを持つものなら何でも適合し、継承は不要'],
        ['ジェネリクス', '<code>def first[T](xs: list[T]) -&gt; T</code>（3.12+）または <code>T = TypeVar("T")</code>'],
        ['Any を避ける', 'Any はチェックを切る。object、TypeVar、正確な型を優先する']
      ]
    },
    {
      h: 'データとパターン',
      rows: [
        ['@dataclass', '注釈付きフィールドから __init__、__repr__、__eq__ を生成する'],
        ['frozen=True', '不変でハッシュ可能。変更は dataclasses.replace() で'],
        ['default_factory', '<code>field(default_factory=list)</code>：オブジェクトごとに新しいリスト'],
        ['デコレータ', 'def の上の <code>@d</code> は <code>f = d(f)</code> の意味。functools.wraps を使う'],
        ['コンテキストマネージャ', '<code>with</code> は準備と確実な後片付けを行う。@contextmanager + try/finally']
      ]
    },
    {
      h: 'パッケージング',
      rows: [
        ['pyproject.toml', '[build-system] はバックエンド、[project] はメタデータと依存関係、[project.scripts] はコマンド'],
        ['venv', '<code>python -m venv .venv</code>：プロジェクトごとのパッケージ'],
        ['編集可能インストール', '開発用の <code>pip install -e .</code>'],
        ['ビルド', '<code>python -m build</code> → wheel（.whl）+ sdist（.tar.gz）'],
        ['バージョン', 'ライブラリは範囲。アプリケーションは範囲 + ロックファイル。SemVer：major.minor.patch']
      ]
    },
    {
      h: '非同期とパフォーマンス',
      rows: [
        ['await', 'タスクを一時停止し、イベントループにほかのタスクを実行させる'],
        ['gather / TaskGroup', 'awaitable を並行に実行。合計 ≈ 一番遅いもの'],
        ['ブロックするコード', 'CPU 処理やブロックする呼び出しはループを止める：run_in_executor や to_thread を使う'],
        ['Semaphore(n)', 'ブロック内は最大 n タスク：パートナーのレート制限を守る'],
        ['まずプロファイル', 'cProfile + pstats を累積時間で並べる。細かい選択には timeit'],
        ['所属判定', '<code>x in set</code> や dict はほぼ一定時間、<code>x in list</code> は走査']
      ]
    },
    {
      h: '仕事の現場で',
      rows: [
        ['二乗のにおい', 'データ 2× → 時間 4×：ループの中のリスト所属判定や繰り返し作業を探す'],
        ['期限のアラート', 'バッチが失敗した後ではなく、時間枠の 80% に達した時点で警告する'],
        ['429 への対応', '指数バックオフ + ジッター、Retry-After に従い、リトライに上限を設ける'],
        ['段階的型付け', '新しいモジュールは strict、境界から先に、エラー数に CI のラチェット'],
        ['インシデント報告', '時系列、根本原因、再発防止策（日本では「再発防止策」）']
      ]
    }
  ],
  project: {
    title: '型付き・非同期の在庫同期ツール',
    intro: 'CSV から SKU を読み、（偽の）パートナー API からレート制限内で在庫数を取得し、レポートを表示する小さなコマンドラインツールを作ります。その過程で、ジェネレータ、データクラス、型ヒント、リトライのデコレータ、asyncio、パッケージングを、すべて標準ライブラリで使います。',
    steps: [
      '<b>データをモデル化する。</b>frozen なデータクラス <code>Stock(sku: str, qty: int, warehouse: str)</code> を書きます。',
      '<b>遅延して読む。</b>空行とヘッダーを飛ばして CSV から SKU を生成するジェネレータ <code>read_skus(path)</code> を書きます。',
      '<b>パートナーの偽物を作る。</b>0.2 s sleep し、ときどき <code>ConnectionError</code> を発生させる <code>async def fetch(sku) -&gt; Stock</code> を書きます（シード付きの random.Random を使います）。',
      '<b>リトライ。</b>指数バックオフ（0.1、0.2、0.4 s）と functools.wraps を使う async の <code>@retry(times=3)</code> デコレータを書きます。',
      '<b>制限を守る。</b>すべての fetch を <code>asyncio.gather</code> で実行しますが、同時に 5 件を超えないようにします（asyncio.Semaphore）。',
      '<b>レポート。</b>SKU 数、失敗数、合計数量、在庫の少ない SKU 3 件を表示します。',
      '<b>型をチェックする。</b>あらゆる場所にヒントを付け、mypy（または pyright）をエラーなしで通します。',
      '<b>パッケージにする。</b>[project.scripts] に <code>stocksync</code> コマンドを持つ pyproject.toml を追加し、<code>pip install -e .</code> でインストールします。'
    ],
    starter: [
      '# stocksync.py: starter (standard library only)',
      'import asyncio, csv, random',
      'from dataclasses import dataclass',
      'from typing import Iterator',
      '',
      'RNG = random.Random(42)',
      'LIMIT = 5',
      '',
      '@dataclass(frozen=True)',
      'class Stock:',
      '    sku: str',
      '    qty: int',
      '    warehouse: str = "chiba-1"',
      '',
      'def read_skus(path: str) -> Iterator[str]:',
      '    with open(path, newline="") as f:',
      '        for row in csv.DictReader(f):',
      '            if row.get("sku"):',
      '                yield row["sku"].strip()',
      '',
      'async def fetch(sku: str) -> Stock:',
      '    await asyncio.sleep(0.2)',
      '    if RNG.random() < 0.2:',
      '        raise ConnectionError(sku)',
      '    return Stock(sku, RNG.randrange(0, 50))',
      '',
      'async def main(path: str) -> None:',
      '    skus = list(read_skus(path))',
      '    # TODO: retry, Semaphore(LIMIT), gather, report',
      '    print(len(skus), "SKUs")',
      '',
      'if __name__ == "__main__":',
      '    asyncio.run(main("skus.csv"))'
    ].join('\n'),
    done: [
      '100 SKU の CSV でツールを実行すると、20 秒ではなく約 4 秒で終わる（同時に 5 件 × 0.2 s、加えてリトライ）。',
      '処理中の fetch が 5 件を超えることはない（カウンタをログに出して証明する）。',
      '3 回失敗した SKU は失敗として一覧に出し、それでも実行は最後まで終わる。',
      'mypy がエラーを報告せず、<code>pip install -e .</code> の後に <code>stocksync</code> がコマンドとして動く。'
    ],
    stretch: [
      'gather を asyncio.TaskGroup に置き換え、実行全体に asyncio.timeout() を加える。',
      '100,000 件の偽 SKU でレポート部分を cProfile でプロファイルし、二乗のコードを取り除く。',
      'Notifier Protocol を書き、偽のメールやチャットの notifier で要約を送る。'
    ]
  }
};
