/* Python Deep Dive track: Intermediate lessons (level 'mid'): dataclasses, decorators and context managers, packaging.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state through one draw(a, k) per lesson, so jumping lands on the same
 * picture as playback. Every class and id starts with tpythondeep- (shared pieces in core.css, extras in intermediate.css).
 * All people, companies, packages and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'tpythondeep-';
  var TONES = 'gray blue green red amber purple';
  var kit = function (pre) {
    var all = [];
    var full = function (s) { return s.split(' ').filter(Boolean).map(function (x) { return P + pre + x; }).join(' '); };
    return {
      id: function (s) { return P + pre + s; },
      box: function (id, x, y, html, o) {
        o = o || {}; all.push(P + pre + id);
        return I(P + pre + id, x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
      },
      wire: function (id, d) { all.push(P + pre + id); return wire(P + pre + id, d, { cls: 'drawn hidden' }); },
      paint: function (a, shown) {
        var on = full(shown).split(' ').filter(Boolean);
        var off = all.filter(function (x) { return on.indexOf(x) < 0; });
        if (off.length) a.hide(off.join(' '));
        if (on.length) a.show(on.join(' '));
      },
      tone: function (a, s, t) { a.rm(full(s), TONES); if (t) a.add(full(s), t); },
      cls: function (a, s, c, on) { if (on) a.add(full(s), c); else a.rm(full(s), c); }
    };
  };
  var steps = function (draw, list) {
    return list.map(function (s, k) {
      return { line: s[0], say: s[1], wait: s[2] || 3400, run: function (a) { draw(a, k); } };
    });
  };
  var S = [];

  /* ======================= 4. Dataclasses ======================= */
  (function () {
    var L = kit('dc-');
    var ITEMS = [['tea-500', 1200, 2], ['mug-01', 2400, 1]];
    var TOTAL = ITEMS.reduce(function (s, i) { return s + i[1] * i[2]; }, 0);
    if (TOTAL !== 4800) throw new Error('py-dataclasses: data');
    var GEN = [['__init__(sku, price, qty=1)', 'blue'], ['__repr__  Item(sku=…, …)', 'purple'], ['__eq__  フィールドを比較', 'green'], ['frozen：__hash__、代入不可', 'amber']];
    var html = svg(L.wire('w0', 'M 250 80 L 286 40') + L.wire('w1', 'M 250 80 L 286 84') + L.wire('w2', 'M 250 80 L 286 128') + L.wire('w3', 'M 250 80 L 286 172')) +
      L.box('cls', 20, 14, '<div class="hd">@dataclass(frozen=True)</div><div class="tpythondeep-k">class Item:</div>' +
        '<div class="field"><i>sku</i><b>str</b></div><div class="field"><i>price</i><b>int</b></div><div class="field"><i>qty</i><b>int = 1</b></div>', { w: 228, cls: 'card blue tpythondeep-card' }) +
      GEN.map(function (g, i) { return L.box('g' + i, 290, 22 + i * 44, g[0], { w: 236, h: 36, cls: 'tpythondeep-row ' + g[1] }); }).join('') +
      L.box('gi', 546, 14, '<i># 生成されるもの（おおよそ）：</i>\ndef __init__(self, sku,\n             price, qty=1):\n    self.sku = sku\n    self.price = price\n    self.qty = qty', { w: 234, cls: 'tpythondeep-code blue' }) +
      L.box('ord', 20, 214, '<div class="hd">o = Order("A-1001")</div>' +
        '<div class="field" id="' + L.id('i0') + '"><i>tea-500</i><b>1200 × 2</b></div>' +
        '<div class="field" id="' + L.id('i1') + '"><i>mug-01</i><b>2400 × 1</b></div>' +
        '<div class="field"><i>o.total</i><b id="' + L.id('tot') + '">0</b></div>', { w: 270, cls: 'card green tpythondeep-card' }) +
      L.box('rep', 310, 214, '<span>repr(o.items[0])</span><span>Item(sku=\'tea-500\', price=1200, qty=2)</span>', { w: 470, h: 38, cls: 'tpythondeep-row purple' }) +
      L.box('eq', 310, 260, '<span>Item("mug-01", 2400) == Item("mug-01", 2400)</span><span>True</span>', { w: 470, h: 38, cls: 'tpythondeep-row green' }) +
      L.box('fz', 310, 306, '<span>o.items[0].price = 0</span><span>FrozenInstanceError</span>', { w: 470, h: 38, cls: 'tpythondeep-row red' }) +
      L.box('m0', 310, 214, '<div class="hd">普通のクラス：def __init__(self, items=[])</div><div class="tpythondeep-small">デフォルトのリストは<b>1 回だけ</b>作られ、すべての Order が共有：o1.items is o2.items → True。</div>', { w: 470, cls: 'card red tpythondeep-card' }) +
      L.box('m1', 310, 296, '<div class="hd">field(default_factory=list)</div><div class="tpythondeep-small">Order ごとに<b>新しい</b>リスト。データクラスは <code>= []</code> を ValueError で拒否します。</div>', { w: 470, cls: 'card green tpythondeep-card' }) +
      L.box('moral', 0, 395, '<span>フィールドを宣言し、退屈なメソッドは @dataclass に正しく書かせる</span>', { w: 800, cls: 'moral' });
    var draw = function (a, k) {
      var on = 'cls';
      if (k >= 1) on += ' g0 g1 g2 g3 w0 w1 w2 w3';
      if (k >= 2) on += ' gi';
      if (k >= 3) on += ' ord';
      if (k >= 4 && k <= 6) on += ' rep';
      if (k >= 5 && k <= 6) on += ' eq';
      if (k === 6) on += ' fz';
      if (k === 7) on += ' m0 m1';
      if (k >= 8) on += ' rep eq fz moral';
      L.paint(a, on);
      L.cls(a, 'g0', 'glow', k === 2); L.cls(a, 'g1', 'glow', k === 4); L.cls(a, 'g2', 'glow', k === 5); L.cls(a, 'g3', 'glow', k === 6);
      a.text(L.id('tot'), k >= 3 ? String(TOTAL) : '0');
      L.cls(a, 'cls', 'glow', k === 0);
    };
    S.push({
      level: 'mid', id: 'py-dataclasses', title: 'データクラス：定型コードを減らす', pillar: 'データモデル', file: 'order.py',
      tag: '<b>@dataclass</b> はクラスの注釈付きフィールドを読み、<b>__init__</b>、<b>__repr__</b>、<b>__eq__</b> を書いてくれます。<b>frozen=True</b> で値を安全に共有できます。',
      code: [
        'from dataclasses import dataclass, field',
        '',
        '@dataclass(frozen=True)',
        'class Item:',
        '    sku: str',
        '    price: int        # yen',
        '    qty: int = 1',
        '',
        '@dataclass',
        'class Order:',
        '    order_id: str',
        '    items: list[Item] = field(',
        '        default_factory=list)',
        '',
        '    @property',
        '    def total(self) -> int:',
        '        return sum(i.price * i.qty',
        '                   for i in self.items)',
        '',
        'o = Order("A-1001")',
        'o.items.append(Item("tea-500", 1200, 2))',
        'o.items.append(Item("mug-01", 2400))',
        'print(o.total)                # 4800',
        'Item("mug-01", 2400) == Item("mug-01", 2400)',
        '# True: compared field by field',
        'o.items[0].price = 0  # FrozenInstanceError',
        '# items: list[Item] = []  -> ValueError'
      ].join('\n'),
      html: html,
      steps: steps(draw, [
        [[2, 3, 4, 5, 6], 'データを持つだけのクラスにも <b>__init__</b>、読みやすい <b>repr</b>、<b>等価比較</b>が必要です。<b>@dataclass</b> ならフィールドと型を並べるだけです。', 3800],
        [[2], 'デコレータがその注釈付きフィールドを読み、メソッドを<b>生成</b>します。frozen=True はハッシュを追加し、変更を禁止します。', 3600],
        [[3, 4, 5, 6], '生成された <b>__init__</b> はフィールドを順に受け取り、デフォルトも保ちます。qty は渡さなければ 1 です。', 3400],
        [[19, 20, 21, 22, 14, 15, 16, 17], 'Order は Item を集めます。<b>total</b> プロパティはフィールドから 1,200 × 2 + 2,400 × 1 = <b>4,800</b> 円を計算するので、古くなることがありません。', 4000],
        [[20], '生成された <b>repr</b> はすべてのフィールドを表示します。ログもデバッガも無料で読みやすくなります。', 3200],
        [[23, 24], '生成された <b>__eq__</b> はフィールドごとに比べるので、同じ値の 2 つの Item は別のオブジェクトでも<b>等しく</b>なります。', 3600],
        [[2, 25], 'Item は <b>frozen</b> なので、価格を変えると <b>FrozenInstanceError</b> になります。frozen の値は dict のキーや set の要素にもできます。', 3800],
        [[11, 12, 26], 'よくあるバグ：[] のような<b>可変のデフォルト値</b>は 1 回だけ作られ、すべてのオブジェクトで共有されます。<b>default_factory=list</b> なら毎回新しいリストを作ります。', 4200],
        [[0, 8, 9], 'フィールドを入れれば正しいメソッドが出てくる。バグが隠れる場所も減ります。', 3400]
      ])
    });
  })();

  /* ======================= 5. Decorators and context managers ======================= */
  (function () {
    var L = kit('dec-');
    var TRY_MS = [100, 100, 80];
    var TOTAL_MS = TRY_MS.reduce(function (s, v) { return s + v; }, 0);
    if (TOTAL_MS !== 280 || TRY_MS.length !== 3) throw new Error('py-decorators-ctx: data');
    var html = svg(L.wire('w1', 'M 320 168 L 336 168')) +
      L.box('wrp', 20, 30, '<div class="region-l">inner() · @retry(times=3) が追加</div>', { w: 300, h: 180, cls: 'region' }) +
      L.box('fn', 60, 78, '<div class="hd">fetch(url)</div><div class="tpythondeep-small">元の関数</div>', { w: 220, cls: 'card blue tpythondeep-card' }) +
      L.box('lp', 36, 150, '<span>for n in 1..3</span><span id="' + L.id('lpv') + '">–</span>', { w: 268, h: 36, cls: 'tpythondeep-row amber' }) +
      TRY_MS.map(function (ms, i) {
        var ok = i === 2;
        return L.box('t' + i, 20, 226 + i * 44, '<span>試行 ' + (i + 1) + ' · ' + ms + ' ms</span><span>' + (ok ? '200 OK' : 'ConnectionError') + '</span>', { w: 300, h: 36, cls: 'tpythondeep-row ' + (ok ? 'green' : 'red') });
      }).join('') +
      L.box('nm', 340, 24, '<span>fetch.__name__</span><span id="' + L.id('nmv') + '">\'fetch\'</span>', { w: 430, h: 38, cls: 'tpythondeep-row purple' }) +
      L.box('wt', 340, 72, 'with timer("sync"):', { cls: 'label' }) +
      L.box('k0', 340, 92, '<span>開始：yield の前のコード</span><span>t0 = perf_counter()</span>', { w: 440, h: 38, cls: 'tpythondeep-row blue' }) +
      L.box('k1', 340, 138, '<span>本体：yield の位置</span><span id="' + L.id('k1v') + '">fetch(…)</span>', { w: 440, h: 38, cls: 'tpythondeep-row green' }) +
      L.box('k2', 340, 184, '<span>終了：finally ブロック</span><span>時間を表示</span>', { w: 440, h: 38, cls: 'tpythondeep-row amber' }) +
      L.box('res', 340, 234, '<span>出力</span><span>sync: ' + TOTAL_MS + ' ms</span>', { w: 440, h: 38, cls: 'tpythondeep-row gray' }) +
      L.box('nt', 340, 288, '–', { w: 440, cls: 'tpythondeep-note blue' }) +
      L.box('moral', 0, 395, '<span>デコレータは呼び出しを、コンテキストマネージャはブロックを包む。どちらも追加の処理を 1 か所にまとめる</span>', { w: 800, cls: 'moral' });
    var NOTE = {
      0: 'def の上の <code>@retry(times=3)</code> は <code>fetch = retry(3)(fetch)</code> の省略形です。名前はラッパーを指すようになります。',
      1: '呼び出し側はリトライを知りません。inner() が <b>ConnectionError</b> を捕まえてループします。',
      2: '3 回目が成功したので、inner() はすぐにその値を<b>返します</b>。',
      3: '3 回目も失敗していたら、引数なしの <code>raise</code> が最後のエラーを再送出します。失敗を隠してはいけません。',
      4: '<code>functools.wraps</code> がないと名前は <b>\'inner\'</b> になり、docstring も失われます。ログやツールが分かりにくくなります。',
      5: '<code>with</code> 文はブロックの開始時に <b>yield の前</b>のコードを実行します。',
      6: '本体は yield の位置で実行され、ブロックが終わると <b>finally</b> の部分が実行されます：100 + 100 + 80 = <b>280 ms</b>。',
      7: '本体で例外が起きても finally は<b>必ず実行</b>され、その後エラーが伝わります。ファイル、ロック、DB セッションも同じ仕組みで閉じられます。'
    };
    var draw = function (a, k) {
      var on = 'wrp fn';
      if (k >= 1) on += ' lp t0';
      if (k >= 2) on += ' t1 t2';
      if (k >= 4) on += ' nm';
      if (k >= 5) on += ' wt k0 w1';
      if (k >= 6) on += ' k1 k2 res';
      if (NOTE[k]) on += ' nt';
      if (k >= 8) on += ' moral';
      L.paint(a, on);
      a.text(L.id('lpv'), k === 1 ? 'n = 1 → リトライ' : k >= 2 ? 'n = 3 → return' : '–');
      a.text(L.id('nmv'), k === 4 ? '\'fetch\'（wraps あり）' : '\'fetch\'');
      a.text(L.id('k1v'), k === 7 ? '例外が発生' : 'fetch(…)');
      L.tone(a, 'k1', k === 7 ? 'red' : 'green');
      L.cls(a, 'k0', 'glow', k === 5); L.cls(a, 'k2', 'glow', k === 6 || k === 7);
      L.cls(a, 't2', 'glow', k === 2 || k === 3);
      L.cls(a, 'fn', 'glow', k === 0);
      if (NOTE[k]) a.text(L.id('nt'), NOTE[k]);
      L.tone(a, 'nt', k === 3 || k === 7 ? 'red' : k === 2 || k === 6 ? 'green' : k === 4 ? 'purple' : 'blue');
    };
    S.push({
      level: 'mid', id: 'py-decorators-ctx', title: 'デコレータとコンテキストマネージャ', pillar: 'パターン', file: 'retry.py',
      tag: '<b>デコレータ</b>は関数を包んでリトライなどの振る舞いを加えます。<b>コンテキストマネージャ</b>はブロックを包み、準備と後片付けが必ず行われるようにします。',
      code: [
        'import functools, time',
        'from contextlib import contextmanager',
        '',
        'def retry(times: int):',
        '    def wrap(fn):',
        '        @functools.wraps(fn)',
        '        def inner(*a, **kw):',
        '            for n in range(1, times + 1):',
        '                try:',
        '                    return fn(*a, **kw)',
        '                except ConnectionError:',
        '                    if n == times:',
        '                        raise',
        '        return inner',
        '    return wrap',
        '',
        '@retry(times=3)  # fetch = retry(3)(fetch)',
        'def fetch(url: str) -> str: ...',
        '',
        '@contextmanager',
        'def timer(label: str):',
        '    t0 = time.perf_counter()',
        '    try:',
        '        yield',
        '    finally:',
        '        dt = time.perf_counter() - t0',
        '        print(f"{label}: {dt*1000:.0f} ms")',
        '',
        'with timer("sync"):',
        '    fetch("https://api.example.com/stock")'
      ].join('\n'),
      html: html,
      steps: steps(draw, [
        [[16, 17], '<b>@</b> の行は関数の定義時に 1 回だけ実行されます。<b>fetch</b> を <b>retry(3)</b> が返すもの、つまり元の関数を包むラッパーに置き換えます。', 3800],
        [[6, 7, 8, 9, 10], '呼び出しはまず <b>inner()</b> に入ります。1 回目は <b>ConnectionError</b> を発生させ、inner() はそれを捕まえて再試行します。', 3600],
        [[7, 9], '2 回目も失敗し、3 回目が <b>200 OK</b> を返し、inner() はその結果を返します。呼び出し側に見えるのは値だけです。', 3600],
        [[11, 12], '最後の試行も失敗したら、引数なしの <b>raise</b> がエラーを渡します。リトライは失敗を遅らせるもので、隠すものではありません。', 3600],
        [[5], '<b>functools.wraps</b> は名前、docstring、シグネチャの情報をラッパーにコピーするので、ログやツールには <b>fetch</b> と表示されたままです。', 3600],
        [[19, 20, 21, 28], '次は<b>コンテキストマネージャ</b>。<b>with</b> ブロックに入ると timer() が <b>yield</b> まで実行され、時計が動き始めます。', 3600],
        [[22, 23, 24, 25, 26, 29], 'ブロックの本体は yield の位置で実行されます。終わると <b>finally</b> の部分が時間を表示します：3 回の試行で <b>280 ms</b>。', 3800],
        [[24, 25, 26], '本体で例外が起きても <b>finally</b> は実行されます。だからファイル、ロック、データベースのセッションは with を使います。後片付けを飛ばせません。', 4000],
        [[3, 19], '横断的な処理は 1 回だけ書き、1 行で適用する：@retry や with timer()。', 3400]
      ])
    });
  })();

  /* ======================= 6. Packaging with pyproject.toml ======================= */
  (function () {
    var L = kit('pk-');
    var VER = [1, 4, 0];
    var bump = function (v, part) { return part === 0 ? [v[0] + 1, 0, 0] : part === 1 ? [v[0], v[1] + 1, 0] : [v[0], v[1], v[2] + 1]; };
    var vs = function (v) { return v.join('.'); };
    if (vs(bump(VER, 2)) !== '1.4.1' || vs(bump(VER, 1)) !== '1.5.0' || vs(bump(VER, 0)) !== '2.0.0') throw new Error('py-packaging: data');
    var WHL = ['kanjikit', '1.4.0', 'py3', 'none', 'any'];
    if (WHL.join('-') + '.whl' !== 'kanjikit-1.4.0-py3-none-any.whl') throw new Error('py-packaging: wheel');
    var html =
      L.box('tree', 20, 14, '<i># src レイアウト</i>\nkanjikit/\n  pyproject.toml\n  src/kanjikit/\n    __init__.py\n    cli.py\n  tests/\n    test_cli.py', { w: 220, cls: 'tpythondeep-code gray' }) +
      L.box('venv', 20, 214, '<div class="hd">.venv/ · このプロジェクト専用</div>' +
        '<div class="field"><i>httpx</i><b>&gt;=0.27,&lt;1</b></div><div class="field" id="' + L.id('ed') + '"><i>kanjikit</i><b>編集可能 → src/</b></div>', { w: 220, cls: 'card green tpythondeep-card' }) +
      L.box('p0', 260, 14, '<div class="hd">[build-system]</div><div class="tpythondeep-small">パッケージをビルドするツール：ここでは <b>hatchling</b>。</div>', { w: 260, cls: 'card blue tpythondeep-card' }) +
      L.box('p1', 260, 100, '<div class="hd">[project]</div><div class="tpythondeep-small">名前、バージョン 1.4.0、Python ≥ 3.10、依存関係。</div>', { w: 260, cls: 'card purple tpythondeep-card' }) +
      L.box('p2', 260, 188, '<div class="hd">[project.scripts]</div><div class="tpythondeep-small">cli.main() を呼ぶ <b>kanjikit</b> コマンド。</div>', { w: 260, cls: 'card amber tpythondeep-card' }) +
      L.box('d0', 540, 14, '<div class="hd">ライブラリ：範囲</div><div class="tpythondeep-small">httpx&gt;=0.27,&lt;1 なら、ユーザーはほかのパッケージと組み合わせられます。</div>', { w: 240, cls: 'card blue tpythondeep-card' }) +
      L.box('d1', 540, 110, '<div class="hd">アプリケーション：ロックファイル</div><div class="tpythondeep-small">全パッケージの正確なバージョン（とハッシュ）。どのデプロイでも同じ組み合わせが入ります。</div>', { w: 240, cls: 'card green tpythondeep-card' }) +
      L.box('whl', 540, 14, '<div class="hd">python -m build → dist/</div>' +
        '<div class="tpythondeep-chips">' + WHL.map(function (p, i) { return '<span class="chip ' + ['blue', 'purple', 'green', 'amber', 'gray'][i] + '">' + p + '</span>'; }).join('') + '</div>' +
        '<div class="tpythondeep-small">名前 · バージョン · Python タグ · ABI · プラットフォーム → すぐインストールできる純 Python の <b>wheel</b>（.whl）。さらに <b>sdist</b>：kanjikit-1.4.0.tar.gz。</div>', { w: 240, cls: 'card gray tpythondeep-card' }) +
      L.box('ver', 260, 276, '<span class="tpythondeep-k">1.4.0 →</span> <span class="chip green">1.4.1 修正</span> <span class="chip amber">1.5.0 新機能</span> <span class="chip red">2.0.0 破壊的変更</span>', { w: 520, cls: 'tpythondeep-chips' }) +
      L.box('nt', 260, 322, '–', { w: 520, cls: 'tpythondeep-note blue' }) +
      L.box('moral', 0, 395, '<span>pyproject.toml 1 つでパッケージを記述し、venv とロックファイルでインストールを再現可能に</span>', { w: 800, cls: 'moral' });
    var NOTE = {
      0: '<b>src/</b> を使うと、テストはたまたま近くにあるフォルダではなく、<b>インストールされた</b>パッケージを import します。',
      1: '<code>python -m venv .venv</code>：プロジェクトごとに自分のパッケージを持つので、2 つのプロジェクトがバージョンで争うことはありません。',
      2: 'pip は [build-system] を読んでビルドバックエンドを取得します。ほかに setuptools、flit-core、pdm-backend などがあります。',
      3: '[project] テーブルは標準のメタデータ形式（PEP 621）で、現代のどのツールも理解します。',
      4: 'ライブラリは範囲を宣言し、アプリケーションはさらにロックファイル（たとえば uv.lock や、ハッシュ付きの requirements ファイル）をコミットします。',
      5: 'インストールすると、<code>kanjikit.cli:main</code> を呼ぶ <b>kanjikit</b> コマンドが PATH 上にできます。',
      6: '<code>pip install -e .</code> は<b>編集可能</b>モードでインストールします。src/ の変更はすぐ反映され、再インストールは不要です。',
      7: '両方のファイルをパッケージインデックスにアップロードします。ビルドが不要なので、pip は wheel を優先します。',
      8: 'セマンティックバージョニング：修正はパッチ、新機能はマイナー、古いコードが壊れうるときはメジャー。'
    };
    var draw = function (a, k) {
      var on = 'tree';
      if (k >= 1) on += ' venv';
      if (k >= 2) on += ' p0';
      if (k >= 3) on += ' p1';
      if (k === 4) on += ' d0 d1';
      if (k >= 5) on += ' p2';
      if (k >= 7) on += ' whl';
      if (k >= 8) on += ' ver';
      if (NOTE[k]) on += ' nt';
      if (k >= 9) on += ' moral';
      L.paint(a, on);
      L.cls(a, 'ed', 'dim', k < 6);
      L.cls(a, 'tree', 'glow', k === 0); L.cls(a, 'venv', 'glow', k === 1 || k === 6);
      L.cls(a, 'p0', 'glow', k === 2); L.cls(a, 'p1', 'glow', k === 3 || k === 4); L.cls(a, 'p2', 'glow', k === 5);
      if (NOTE[k]) a.text(L.id('nt'), NOTE[k]);
      L.tone(a, 'nt', k === 4 ? 'green' : k === 8 ? 'amber' : 'blue');
    };
    S.push({
      level: 'mid', id: 'py-packaging', title: 'pyproject.toml でパッケージング', pillar: 'パッケージング', file: 'pyproject.toml',
      tag: '現代の Python パッケージは 1 つの <b>pyproject.toml</b> で記述します：ビルド方法、メタデータ、依存関係です。<b>仮想環境</b>は各プロジェクトのパッケージを分けておきます。',
      code: [
        '# kanjikit/ (src layout)',
        '#   pyproject.toml',
        '#   src/kanjikit/__init__.py',
        '#   src/kanjikit/cli.py',
        '#   tests/test_cli.py',
        '[build-system]',
        'requires = ["hatchling"]',
        'build-backend = "hatchling.build"',
        '',
        '[project]',
        'name = "kanjikit"',
        'version = "1.4.0"',
        'requires-python = ">=3.10"',
        'dependencies = ["httpx>=0.27,<1"]',
        '',
        '[project.scripts]',
        'kanjikit = "kanjikit.cli:main"',
        '',
        '# python -m venv .venv',
        '# pip install -e .    # editable, for dev',
        '# python -m build     # sdist + wheel',
        '# -> dist/kanjikit-1.4.0-py3-none-any.whl',
        '# -> dist/kanjikit-1.4.0.tar.gz'
      ].join('\n'),
      html: html,
      steps: steps(draw, [
        [[0, 1, 2, 3, 4], 'まずは構成から。<b>src レイアウト</b>ではコードは src/kanjikit/ にあるので、テストはユーザーと同じくインストールされたパッケージを import することになります。', 3800],
        [[18], 'プロジェクトごとに<b>仮想環境</b>を作ります。パッケージは皆が共有するシステムの Python ではなく、.venv/ に入ります。', 3600],
        [[5, 6, 7], '<b>[build-system]</b> はビルドバックエンドを指定します。pip はそれをクリーンな一時環境にインストールし、パッケージのビルドを依頼します。', 3800],
        [[9, 10, 11, 12, 13], '<b>[project]</b> にはメタデータがあります：名前、バージョン、サポートする最も古い Python、実行時の<b>依存関係</b>です。', 3600],
        [[13], '<b>ライブラリ</b>は多くのプロジェクトに収まるよう範囲を指定します。<b>アプリケーション</b>はさらに正確なバージョンのロックファイルを持ち、毎回のデプロイを同一にします。', 4000],
        [[15, 16], '<b>[project.scripts]</b> は関数をコマンドにします。インストール後に <b>kanjikit</b> と打てば cli.main() が実行されます。', 3400],
        [[19], '開発中は <b>pip install -e .</b> で venv を src/ にリンクします。ファイルを編集すれば、変更はすぐ有効です。', 3400],
        [[20, 21, 22], '<b>python -m build</b> は 2 つのファイルを作ります：<b>wheel</b>（すぐインストールでき、ここではどのプラットフォームでも使える純 Python）と <b>sdist</b>（ソース）です。', 4000],
        [[11], 'リリースのたびにバージョンを上げます。<b>セマンティックバージョニング</b>は、アップグレードの危険度をユーザーに伝えます。', 3400],
        [[5, 9, 15], 'pyproject.toml に一度記述し、venv で分離し、デプロイ用に固定する。', 3400]
      ])
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'py-dataclasses': {
      facts: [['@dataclass', '注釈付きのクラスフィールドから __init__、__repr__、__eq__ を生成する'],
        ['frozen=True', 'インスタンスは作成後に変更できず、ハッシュ可能になる'],
        ['field(default_factory=…)', '新しいオブジェクトごとにファクトリを呼ぶ。デフォルトを list や dict にする安全な方法'],
        ['slots=True', 'Python 3.10+：__slots__ を使い、メモリが減り、未知の属性を拒否する']],
      pitfalls: ['オブジェクト間で共有される可変のデフォルト値（[] や {}）。データクラスは拒否するが、普通のクラスは拒否しない。',
        '実行時の型チェックを期待する：@dataclass は price が本当に int かを検証しない。',
        'リストを持つオブジェクトを frozen にする：中のリストは変更できてしまう。'],
      uses: ['業務コードの Money、Item、Address などの値オブジェクト。',
        'ばらばらの dict の代わりに層の間で受け渡す設定オブジェクトや結果。',
        '== できれいに比較できるテストデータ。'],
      interview: [{ q: 'データクラスより pydantic を選ぶのはどんなとき？', a: 'データが外部（JSON、フォーム、環境変数）から来て、実行時に検証と変換が必要なときです。データクラスは軽く標準ライブラリにあるので、プロセス内の信頼できるデータに最適です。' }]
    },
    'py-decorators-ctx': {
      facts: [['デコレータ', '関数を受け取り代わりの関数を返す呼び出し可能オブジェクト。上に @d を書くと f = d(f) の意味'],
        ['functools.wraps', '__name__、__doc__ などの属性を元の関数からラッパーにコピーする'],
        ['コンテキストマネージャ', '__enter__ と __exit__ を持ち、with 文で使われるオブジェクト'],
        ['@contextmanager', 'ジェネレータからコンテキストマネージャを作る：yield の前 = 開始時、finally = 終了時']],
      pitfalls: ['functools.wraps を忘れ、デコレートした関数がすべてログや文書で "inner" と表示される。',
        '決して成功しないエラー（不正な入力）をリトライしたり、決済のような冪等でない呼び出しをリトライしたりする。',
        'try/finally なしで @contextmanager を書き、本体で例外が起きると後片付けが飛ばされる。'],
      uses: ['リトライ、時間計測、キャッシュ（functools.cache）、権限チェックをデコレータで。',
        'ファイル、データベースのトランザクション、ロックを with で開く。',
        'テストで一時的に設定を変え、後で元に戻す。'],
      interview: [{ q: 'リトライのデコレータが POST リクエストで注意を要するのはなぜ？', a: 'クライアントがタイムアウトを見ても、サーバー側では POST が成功しているかもしれず、リトライで重複（注文 2 件、決済 2 回）ができてしまいます。冪等な呼び出しだけをリトライするか、サーバーが重複を見分けられる冪等性キーを送ります。' }]
    },
    'py-packaging': {
      facts: [['pyproject.toml', '標準の設定ファイル：[build-system]、[project] のメタデータ、ツールの設定'],
        ['Wheel', 'ビルド済みですぐインストールできるアーカイブ（.whl）。名前でどの Python とプラットフォームに合うかが分かる'],
        ['sdist', 'ソース配布物（.tar.gz）。インストーラが先にビルドする必要がある'],
        ['仮想環境', '独自の site-packages を持つフォルダ。プロジェクトごとに自分のバージョンを持てる']],
      pitfalls: ['システムの Python にパッケージを入れ、OS のツールやほかのプロジェクトを壊す。',
        'ライブラリの中で正確なバージョンを固定し、ほかのパッケージと一緒にインストールできなくする。',
        'ロックファイルなしでアプリケーションをデプロイし、依存関係の新しいリリースがテストされずに入ってくる。'],
      uses: ['社内のパッケージインデックスで、チーム間に社内ツールを共有する。',
        '[project.scripts] でコマンドラインツールを配布する。',
        'ロックファイルから再現可能な CI と Docker のビルドを作る。'],
      interview: [{ q: 'pyproject.toml の dependencies とロックファイルの違いは何ですか？', a: 'pyproject.toml はプロジェクトに必要なものを、たいてい互換性のある範囲で表します。ロックファイルは解決されテストされた正確なバージョン（多くはハッシュ付き）を記録するので、アプリケーションのどのインストールでも同じ組み合わせになります。' }]
    }
  });
})();
