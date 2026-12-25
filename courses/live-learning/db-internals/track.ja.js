/* Database Internals track: cheat sheet + mini project (rendered by renderResource in player.js).
 * People, companies and figures are fictional examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'ストレージとメモリ',
      rows: [
        ['ページ', 'ディスク I/O の固定サイズの単位: PostgreSQL では 8 KB、MySQL InnoDB ではデフォルトで 16 KB'],
        ['スロット付きページ', '前方のスロットが後ろから格納された行を指す。空き領域は真ん中'],
        ['行 ID', 'ページ番号 + スロット番号（PostgreSQL では ctid）。インデックスはこれを指す'],
        ['バッファプール', 'メモリにキャッシュしたページ。最も長く使われていないものを追い出し、ダーティページは書き戻す'],
        ['ヒット率', 'メモリから返したページ要求 ÷ すべてのページ要求'],
        ['1 ページあたりの行数', '(ページサイズ − ヘッダー) ÷ (行サイズ + スロット) を切り捨て']
      ]
    },
    {
      h: 'インデックス',
      rows: [
        ['B-tree', 'ページでできたソート済みの平衡木。非常に大きなテーブルでも 3〜4 段'],
        ['ページ分割', '満杯のページが 2 つに分割され、区切りキーが上へ移る。ツリーはルートで成長する'],
        ['複合インデックス', '最初の列でソートし、次に次の列。シークできるのは左端のプレフィックスだけ'],
        ['列の順序', '等価条件の列を先に、範囲条件の列を最後に'],
        ['カバリングインデックス', 'クエリに必要なすべての列を持つ（INCLUDE）: インデックスオンリースキャン'],
        ['インデックスのコスト', 'INSERT、キーの UPDATE、DELETE のたびに追加の作業、さらに容量']
      ]
    },
    {
      h: 'クエリとプランナー',
      rows: [
        ['Seq Scan', 'すべてのページを順に読む。多くの行が一致するときに最適'],
        ['Index Scan', 'インデックスをたどり、行を 1 つずつ取ってくる。一致する行が少ないときに最適'],
        ['統計情報', '行数、値の種類数、よく出る値、ヒストグラム。ANALYZE で更新'],
        ['EXPLAIN ANALYZE', 'クエリを実行し、手順ごとの見積もり行数と実際の行数、時間を表示する'],
        ['悪いプランの手がかり', '見積もり行数が実際の行数と大きく違う: まず統計情報を確認'],
        ['PostgreSQL のデフォルトのコスト', 'seq_page_cost 1.0 · random_page_cost 4.0 · cpu_tuple_cost 0.01']
      ]
    },
    {
      h: 'トランザクションと並行性',
      rows: [
        ['WAL / REDO ログ', 'ページがディスクに届く前に変更をログに書き、クラッシュ後に再生する'],
        ['コミット', 'コミットレコードがログに fsync されたときに永続化される'],
        ['MVCC', '更新は新しいバージョンを作る。読み手は自分のスナップショットが許すバージョンを見る'],
        ['VACUUM', '開いているどのスナップショットからも見えない不要バージョンを取り除く（PostgreSQL）'],
        ['更新の消失', '2 つの読み取り・変更・書き込みが互いを上書きする: qty = qty − 1 か FOR UPDATE を使う'],
        ['ライトスキュー', '2 つのトランザクションが複数の行にまたがるルールを破る: SERIALIZABLE + 40001 で再試行'],
        ['デッドロック', '待ち合うトランザクションの循環。1 つが中断される（40P01）: 決まった順にロックし、再試行する']
      ]
    },
    {
      h: 'エンジン、レプリケーション、運用',
      rows: [
        ['LSM ツリー', 'memtable → ソート済みで不変の SSTable → コンパクション。書き込みが速い'],
        ['ブルームフィルタ', 'キーについて「あるかも」か「絶対にない」と答えるので、ファイルを飛ばせる'],
        ['同期レプリカ', 'コミットがこれを待つ: フェイルオーバーでもデータ損失なし、コミットは遅くなる'],
        ['非同期レプリカ', 'コミットは待たない: 速いが、フェイルオーバーでは遅延分を失う'],
        ['RPO / RTO', '失ってよいデータ / 止まってよい時間。訓練で証明する'],
        ['障害対応の習慣', '測る、上位クエリを見つける、プランを読む、安全に直す、障害報告書を書く']
      ]
    }
  ],
  project: {
    title: '小さなクラッシュ安全なキーバリューストアを作る',
    intro: '素の Python で小さなストレージエンジンを書きます。すべての書き込みは最初に先行書き込みログへ行き、データはメモリ上のソート済みの構造に置き、再起動するとログから状態を作り直します。永続性、リカバリ、チェックポイントが実際に動くのを確かめられます。',
    steps: [
      '<b>すべての書き込みをログに残す。</b> <code>put</code> と <code>delete</code> では、メモリ上の dict を変える前に <code>wal.log</code> に JSON を 1 行追記し、<code>os.fsync</code> を呼びます。',
      '<b>起動時にリカバリする。</b> ストアを開くときにログを 1 行ずつ読んで各レコードを再生し、dict を最後にコミットされた状態に一致させます。',
      '<b>トランザクションを追加する。</b> <code>begin()</code>、<code>commit()</code>、<code>rollback()</code> に対応します。変更をためておき、1 つの COMMIT レコードとともに書き、リカバリでは COMMIT のあるトランザクションだけを適用します。',
      '<b>チェックポイント。</b> dict 全体を <code>data.json</code> に書き（一時ファイルに書いてからリネーム）、新しい空のログを始めます。リカバリではスナップショットを読み込み、短いログを再生します。',
      '<b>範囲読み取り。</b> <code>bisect</code> でキーをソートしたまま保ち、dict 全体をソートせずに <code>scan(lo, hi)</code> がキーを順に返せるようにします。',
      '<b>クラッシュテスト。</b> <code>os._exit</code> でランダムなタイミングにプロセスを強制終了し、再起動のたびに、コミット済みのキーが失われていないこと、未コミットのキーが現れていないことを確かめるスクリプトを書きます。'
    ],
    starter: [
      'import json, os, bisect',
      '',
      'class TinyKV:',
      '    def __init__(self, folder):',
      '        self.folder = folder',
      '        self.data, self.keys = {}, []',
      '        os.makedirs(folder, exist_ok=True)',
      '        self.log_path = os.path.join(folder, "wal.log")',
      '        self._recover()',
      '        self.log = open(self.log_path, "a", encoding="utf-8")',
      '',
      '    def _append(self, record):',
      '        self.log.write(json.dumps(record) + "\\n")',
      '        self.log.flush()',
      '        os.fsync(self.log.fileno())      # durable before we answer',
      '',
      '    def _apply(self, op, key, value=None):',
      '        if op == "put":',
      '            if key not in self.data:',
      '                bisect.insort(self.keys, key)',
      '            self.data[key] = value',
      '        elif op == "del" and key in self.data:',
      '            del self.data[key]',
      '            self.keys.remove(key)',
      '',
      '    def put(self, key, value):',
      '        self._append({"op": "put", "key": key, "value": value})',
      '        self._apply("put", key, value)',
      '',
      '    def get(self, key):',
      '        return self.data.get(key)',
      '',
      '    def _recover(self):',
      '        if not os.path.exists(self.log_path):',
      '            return',
      '        with open(self.log_path, encoding="utf-8") as f:',
      '            for line in f:',
      '                r = json.loads(line)',
      '                self._apply(r["op"], r["key"], r.get("value"))',
      '',
      'kv = TinyKV("tinykv_data")',
      'kv.put("order:72", {"total": 2300})',
      'print(kv.get("order:72"))   # still there after a restart'
    ].join('\n'),
    done: [
      'プログラムを再起動しても、再起動前に書いた値がすべて残っている',
      'COMMIT レコードのないトランザクションはクラッシュ後に無視される',
      'チェックポイントの後はログが短く、リカバリしても同じデータになる',
      'scan(lo, hi) がソート順にキーを返す',
      'クラッシュテストでランダムな強制終了を 100 回行っても、コミット済みのキーが失われない'
    ],
    stretch: [
      'メモリ上の dict を LSM ツリーにする: memtable をソート済みファイルにフラッシュし、バックグラウンドのコンパクションでマージする。',
      'ファイルごとに簡単なブルームフィルターを付け、ファイルの読み取りを何回節約できるか数える。',
      'ログを 2 つ目のプロセスに送り、読み取り専用レプリカとして再生させ、その遅延を測る。'
    ]
  }
};
