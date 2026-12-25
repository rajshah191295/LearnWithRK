/* Software Testing track: Intermediate lessons (level 'mid'): fixtures, test doubles, the test pyramid with
 * database integration tests, and what coverage means.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step calls one render(a, k) that paints the full end state of step k. Numbers come from fixed data
 * with a check that throws if it drifts. Every class and id starts with tst-m- (CSS: intermediate.css + core.css).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, id, t) { a.rm(id, TONES); if (t) a.add(id, t); };
  var vis = function (a, all, on) {
    var off = all.filter(function (id) { return on.indexOf(id) < 0; });
    if (off.length) a.hide(off);
    if (on.length) a.show(on);
  };
  var F = function (s) {
    var args = arguments;
    return s.replace(/\{(\d)\}/g, function (m, i) { return args[+i + 1]; });
  };
  var comma = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var yen = function (n) { return '¥' + comma(n); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var note = function (id, x, y, w) { return I(id, x, y, '<span id="' + id + 't"></span>', { w: w, cls: 'tst-note hidden' }); };
  var setNote = function (a, id, t, html) { tone(a, id, t); a.text(id + 't', html); };
  var st = function (render, k, line, say, wait) {
    return { line: line, say: say, run: function (a) { render(a, k); }, wait: wait || 3400 };
  };
  var drawOnly = function (a, all, on) {
    var off = all.filter(function (id) { return on.indexOf(id) < 0; });
    if (off.length) a.rm(off, 'drawn');
    if (on.length) a.draw(on);
  };

  var S = [];

  /* ======================= 1. Fixtures ======================= */
  var FX_BAL = 10000, FX_DEP = 500, FX_WD = 2000;
  var FX_N = 40, FX_LOAD = 2;                   /* tests that need the rates table, seconds to load it once */
  var FX_FN = FX_N * FX_LOAD, FX_SES = FX_LOAD;
  if (FX_BAL + FX_DEP !== 10500 || FX_BAL - FX_WD !== 8000 || FX_FN !== 80 || FX_FN - FX_SES !== 78) throw new Error('fixtures: data');
  var FX_T = [['test_deposit_adds', 'account'], ['test_withdraw_logs', 'account, ledger'], ['test_fx_convert', 'rates']];
  var FX_F = [['account', 'function スコープ · テストごとに新しく', 'blue'], ['ledger', 'yield · 後片付けでファイルを閉じる', 'purple'], ['rates', 'session スコープ · 1 回だけ作る', 'amber']];
  /* wires: fixture index -> test index */
  var FX_W = [[0, 0], [0, 1], [1, 1], [2, 2]];
  var fxT = range(3).map(function (i) { return 'tst-m-f-t' + i; });
  var fxF = range(3).map(function (i) { return 'tst-m-f-f' + i; });
  var fxW = FX_W.map(function (w, i) { return 'tst-m-f-w' + i; });
  var FX_ALL = fxT.concat(fxF, ['tst-m-f-tl', 'tst-m-f-n', 'tst-m-f-moral']);

  var fxRender = function (a, k) {
    var on = fxT.concat(['tst-m-f-n']);
    var nf = k === 0 ? 0 : k <= 2 ? 1 : k <= 4 ? 2 : 3;
    on = on.concat(fxF.slice(0, nf));
    if (k >= 2) on.push('tst-m-f-tl');
    if (k >= 8) on.push('tst-m-f-moral');
    vis(a, FX_ALL, on);
    drawOnly(a, fxW, fxW.filter(function (id, i) { return FX_W[i][0] < nf; }));
    fxT.forEach(function (id, i) {
      var uses = FX_W.some(function (w) { return w[1] === i && w[0] < nf; });
      a.text(id + 's', k === 0 ? '準備のコピー: 4 行' : uses ? '引数名でフィクスチャーを受け取る' : '準備のコピー: 4 行');
      tone(a, id, k === 0 || !uses ? 'red' : 'green');
    });
    fxF.forEach(function (id, i) {
      if ((k === 1 && i === 0) || (k === 3 && i === 1) || (k === 5 && i === 2) || (k === 6 && i === 2)) a.add(id, 'glow'); else a.rm(id, 'glow');
      tone(a, id, k === 6 && i === 2 ? 'red' : FX_F[i][2]);
    });
    var tl = {
      2: ['blue', F('<b>test_deposit_adds</b>: 新しい口座 {0} → 入金 {1} → {2} · 破棄<br><b>test_withdraw_logs</b>: 新しい口座 {0} → 出金 {3} → {4}', yen(FX_BAL), yen(FX_DEP), yen(FX_BAL + FX_DEP), yen(FX_WD), yen(FX_BAL - FX_WD))],
      3: ['purple', 'tmp_path に ledger.csv を開く → <b>yield</b> f → テスト実行 → フィクスチャーに戻る → <b>f.close()</b>（テストが失敗しても）'],
      4: ['purple', '組み込みフィクスチャー: <b>tmp_path</b> 新しいフォルダー · <b>monkeypatch</b> 環境変数や属性を設定し、後で元に戻す · <b>capsys</b> 出力を読む'],
      5: ['amber', F('function スコープ: テスト {0} 件 × {1} 秒 = <b>{2} 秒</b><br>session スコープ: 1 回だけ作る = <b>{3} 秒</b> · {4} 秒の節約', FX_N, FX_LOAD, FX_FN, FX_SES, FX_FN - FX_SES)],
      6: ['red', 'test_a が共有オブジェクトに <code>rates["USD"] = 0</code> を設定 → test_fx_convert が失敗。ただし test_a の後に走ったときだけ'],
      7: ['blue', 'tests/conftest.py → account, ledger, rates<br>tests/test_account.py · tests/test_fx.py はインポートなしで使える'],
      8: ['blue', 'tests/conftest.py → account, ledger, rates<br>tests/test_account.py · tests/test_fx.py はインポートなしで使える']
    };
    if (tl[k]) { tone(a, 'tst-m-f-tl', tl[k][0]); a.text('tst-m-f-tlt', tl[k][1]); }
    var notes = [
      ['red', 'Kumo Bank の 3 つのテストは、どれも同じ行で始まります。口座を作り、ファイルを開き、レートを読み込む。コピーした準備はだんだんずれていき、各テストが何についてのものかを隠します。'],
      ['blue', '<b>フィクスチャー</b>は <code>@pytest.fixture</code> をつけた関数です。テストは引数として名前を書くだけで求め、pytest が作って渡してくれます。'],
      ['green', '既定では、フィクスチャーは<b>テストごとに新しく</b>作られます。あるテストの入金が別のテストの残高に漏れることはありません。'],
      ['purple', '<code>yield</code> の後のコードは<b>後片付け（ティアダウン）</b>です。成功でも失敗でも、テストが終わると実行されます。フィクスチャーは <code>tmp_path</code> のような他のフィクスチャーも使えます。'],
      ['purple', 'pytest には便利なフィクスチャーが付属しています。<code>tmp_path</code> は各テストに専用の空フォルダーを渡すので、ファイルのテストがぶつかりません。'],
      ['amber', F('遅いフィクスチャーは <code>scope="session"</code> で共有できます。実行全体で 1 回だけ作ります。ここでは <b>{0} 秒</b>節約できます。', FX_FN - FX_SES)],
      ['red', '共有の代償: テストが共有オブジェクトを変えると、後のテストにその変更が見えます。結果が<b>テストの順番</b>に左右されるようになります。共有するのは読み取り専用のものだけにしましょう。'],
      ['blue', '共有のフィクスチャーは <code>conftest.py</code> に置きます。pytest は、そのフォルダー以下のすべてのテストファイルのために、インポートなしで見つけてくれます。'],
      ['blue', 'フィクスチャーは Arrange を短く名前つきに保ち、各テストにきれいな状況を与え、後片付けもします。']
    ];
    setNote(a, 'tst-m-f-n', notes[k][0], notes[k][1]);
  };

  S.push({
    level: 'mid', id: 'fixtures', title: 'フィクスチャー: 準備の共有', pillar: 'pytest', file: 'conftest.py',
    tag: 'pytest の<b>フィクスチャー</b>は、テストに必要なものを作り、後で片付けます。テストは引数名でフィクスチャーを求め、<b>スコープ</b>が作り直す頻度を決めます。',
    code: [
      '# conftest.py · Kumo Bank',
      'import pytest',
      '',
      '@pytest.fixture',
      'def account():',
      '    return Account("Aoi", balance=10_000)',
      '',
      '@pytest.fixture',
      'def ledger(tmp_path):',
      '    f = open(tmp_path / "ledger.csv", "w")',
      '    yield f        # the test runs here',
      '    f.close()      # teardown',
      '',
      '@pytest.fixture(scope="session")',
      'def rates():',
      '    return load_rates()   # slow: 2 s',
      '',
      '# test_account.py',
      'def test_deposit_adds(account):',
      '    account.deposit(500)',
      '    assert account.balance == 10_500',
      '',
      'def test_withdraw_logs(account, ledger):',
      '    account.withdraw(2_000, log=ledger)',
      '    assert account.balance == 8_000'
    ].join('\n'),
    html: svg(FX_W.map(function (w, i) {
      var fy = 20 + w[0] * 76 + 30, ty = 20 + w[1] * 76 + 30;
      return wire(fxW[i], 'M 470 ' + fy + ' C 420 ' + fy + ', 370 ' + ty + ', 332 ' + ty);
    }).join('')) +
      FX_T.map(function (t, i) {
        return I(fxT[i], 20, 20 + i * 76, '<div class="tst-m">' + t[0] + '(' + t[1] + ')</div><div class="tst-sm" id="' + fxT[i] + 's"></div>', { w: 310, h: 64, cls: 'tst-box hidden' });
      }).join('') +
      FX_F.map(function (f, i) {
        return I(fxF[i], 470, 20 + i * 76, '<div class="hd">@fixture ' + f[0] + '</div><div class="tst-sm">' + f[1] + '</div>', { w: 310, h: 64, cls: 'tst-box ' + f[2] + ' hidden' });
      }).join('') +
      I('tst-m-f-tl', 20, 244, '<span id="tst-m-f-tlt"></span>', { w: 760, cls: 'tst-box hidden' }) +
      note('tst-m-f-n', 20, 318, 760) +
      moral('tst-m-f-moral', 'フィクスチャー: 名前つきの準備、テストごとにきれいな状況、自動の後片付け'),
    steps: [
      st(fxRender, 0, [17, 18, 22], 'すべてのテストにコピーした準備は長く、だんだんずれ、<b>そのテストが何についてのものか</b>を隠します。'),
      st(fxRender, 1, [3, 4, 5, 18], '<b>フィクスチャー</b>は準備を 1 か所で作ります。テストは<b>引数</b>として名前を書くだけで受け取ります。'),
      st(fxRender, 2, [18, 19, 20, 22, 23, 24], '各テストは<b>新しい</b>口座を受け取るので、テスト同士が影響し合いません。'),
      st(fxRender, 3, [7, 8, 9, 10, 11], '<b>yield</b> を使うと、その後のコードが後片付けになります。テストが失敗してもファイルは閉じられます。'),
      st(fxRender, 4, [8, 9], 'pytest には <b>tmp_path</b>、<b>monkeypatch</b>、<b>capsys</b> などの組み込みフィクスチャーがあります。'),
      st(fxRender, 5, [13, 14, 15], '<b>scope="session"</b> は遅いフィクスチャーを、テストごとではなく実行全体で 1 回だけ作ります。'),
      st(fxRender, 6, [13], '共有のフィクスチャーは<b>読み取り専用</b>に保ちます。さもないとテスト結果が順番に左右されます。'),
      st(fxRender, 7, [0], '<b>conftest.py</b> は、同じフォルダーのすべてのテストファイルでインポートなしにフィクスチャーを使えるようにします。'),
      st(fxRender, 8, [3, 7, 13], 'フィクスチャーは長いコピーの準備を、<b>短く名前のついた</b>部品に変えます。', 3800)
    ]
  });

  /* ======================= 2. Mocks, fakes and stubs ======================= */
  var TD_ID = 7, TD_TOTAL = 3200, TD_DAY = '2026-04-01';
  var TD_DEP = [
    ['データベース', '本物: サーバーが必要で遅い', 'フェイク: メモリ上の dict'],
    ['メールサーバー', '本物: 本当にメールを送る', 'モック: 呼び出しを記録'],
    ['時計', '本物: 実行ごとに答えが変わる', 'スタブ: 常に ' + TD_DAY],
    ['決済 API', '本物: カードに課金する', 'パッチ: "ok" を返す']
  ];
  var TD_POS = [[20, 20], [580, 20], [20, 212], [580, 212]];
  var TD_KINDS = ['dummy', 'stub', 'spy', 'mock', 'fake'];
  var tdD = range(4).map(function (i) { return 'tst-m-d-d' + i; });
  var tdW = range(4).map(function (i) { return 'tst-m-d-w' + i; });
  var tdK = TD_KINDS.map(function (k, i) { return 'tst-m-d-k' + i; });
  var TD_ALL = tdD.concat(['tst-m-d-svc', 'tst-m-d-kinds', 'tst-m-d-n', 'tst-m-d-moral']);
  if (TD_KINDS.length !== 5 || TD_DEP.length !== tdD.length || TD_ID * 0 + TD_TOTAL !== 3200) throw new Error('test-doubles: data');

  var tdRender = function (a, k) {
    var on = tdD.concat(['tst-m-d-svc', 'tst-m-d-n']);
    if (k >= 1) on.push('tst-m-d-kinds');
    if (k >= 8) on.push('tst-m-d-moral');
    vis(a, TD_ALL, on);
    a.draw(tdW);
    /* which dependency is a double at step k: 0 none; stub clock at 2; fake db at 3; mock mail at 4; payment patched at 6 */
    var dbl = [k >= 3, k >= 4, k >= 2, k >= 6];
    tdD.forEach(function (id, i) {
      a.text(id + 's', dbl[i] ? TD_DEP[i][2] : TD_DEP[i][1]);
      tone(a, id, dbl[i] ? 'green' : k === 0 ? 'red' : 'gray');
      var hot = (k === 2 && i === 2) || (k === 3 && i === 0) || ((k === 4 || k === 5) && i === 1) || (k === 6 && i === 3) || (k === 7 && i === 1);
      if (hot) a.add(id, 'glow'); else a.rm(id, 'glow');
    });
    if (k === 7) { tone(a, 'tst-m-d-d1', 'red'); a.text('tst-m-d-d1s', '本物の send() は引数が 3 つ必要に。モックは何でも受け付ける'); }
    if (k === 6) a.text('tst-m-d-d3s', 'patch("shop.orders.charge") ✓ · patch("shop.payments.charge") ✗（場所が違う）');
    var cur = { 2: 1, 3: 4, 4: 3, 5: 2 };
    tdK.forEach(function (id, i) {
      tone(a, id, cur[k] === i || (k === 5 && i === 0) ? 'green' : 'gray');
    });
    a.text('tst-m-d-svct', k === 0 ? 'place(order) は外部システム 4 つに触れる' :
      k >= 4 && k !== 7 ? F('place(注文 {0}) → {1} を保存 · {2} にメール 1 通', TD_ID, yen(TD_TOTAL), TD_DAY) : 'テスト中の place(order)');
    tone(a, 'tst-m-d-svc', k === 7 ? 'red' : 'blue');
    var notes = [
      ['red', 'Hanabi Retail の <code>OrderService</code> は、データベース、メールサーバー、時計、決済 API とやり取りします。本物を使う単体テストは遅く、不安定で、本物のメールまで送ります。'],
      ['blue', '<b>テストダブル</b>は本物の依存先の代役です。映画のスタントダブルのようなものです。よく使う種類は 5 つあり、それぞれ役目が違います。'],
      ['green', F('<b>スタブ</b>は決まった答えを返します。時計は常に {0} と答えるので、日付のテストは毎日同じ結果になります。', TD_DAY)],
      ['green', '<b>フェイク</b>は小さな動く実装です。dict で作ったメモリ上のリポジトリ。保存してから取得すると本当に動き、サーバーは不要です。'],
      ['green', F('<b>モック</b>は呼ばれ方を記録するので、テストは送られたメッセージを確かめられます: <code>mailer.send.assert_called_once_with("order-{0}", "{1}")</code>。', TD_ID, TD_DAY)],
      ['green', '<b>スパイ</b>は本物の処理をしながら呼び出しを記録します（<code>Mock(wraps=real)</code>）。<b>ダミー</b>はテストで使わない引数を埋めるためだけにあります。'],
      ['amber', '<code>patch</code> は、テスト対象のコードが<b>名前を探す場所</b>でその名前を置き換えます。<code>shop/orders.py</code> が <code>from shop.payments import charge</code> としているなら、<code>shop.orders.charge</code> をパッチします。'],
      ['red', 'モックのしすぎ: メールライブラリが変わり、本物の呼び出しには引数が 3 つ必要になりましたが、緩いモックは何でも受け付けます。テストは成功し、本番は失敗します。<code>autospec=True</code> を使い、結合テストもいくつか残しましょう。'],
      ['blue', '遅いもの、ランダムなもの、自分で制御できないものを置き換えます。状態にはフェイクやスタブ、外に出す命令にはモックを選び、ダブルは正直に保ちましょう。']
    ];
    setNote(a, 'tst-m-d-n', notes[k][0], notes[k][1]);
  };

  S.push({
    level: 'mid', id: 'test-doubles', title: 'モック、フェイク、スタブ', pillar: '分離', file: 'test_orders.py',
    tag: '<b>テストダブル</b>は、遅い依存先や外部の依存先の代役です。スタブは答え、フェイクはメモリ上で動き、モックは呼び出しを記録します。モックが多すぎると、テストは真実を語らなくなります。',
    code: [
      '# Hanabi Retail · order service tests',
      'from unittest.mock import Mock, patch',
      '',
      'class FakeRepo:                # fake',
      '    def __init__(self):',
      '        self.rows = {}',
      '    def save(self, o):',
      '        self.rows[o.id] = o',
      '    def get(self, i):',
      '        return self.rows[i]',
      '',
      'def test_place_saves_and_mails():',
      '    repo, mailer = FakeRepo(), Mock()',
      '    svc = OrderService(',
      '        repo, mailer,',
      '        clock=lambda: "2026-04-01")  # stub',
      '    svc.place(Order(id=7, total=3200))',
      '    assert repo.get(7).total == 3200',
      '    mailer.send.assert_called_once_with(',
      '        "order-7", "2026-04-01")',
      '',
      '@patch("shop.orders.charge",',
      '       autospec=True)',
      'def test_declined_card(charge):',
      '    charge.return_value = "declined"'
    ].join('\n'),
    html: svg(TD_POS.map(function (p, i) {
      var x1 = p[0] === 20 ? 220 : 580, y1 = p[1] + 40, x2 = p[0] === 20 ? 300 : 500, y2 = p[1] < 100 ? 140 : 180;
      return wire(tdW[i], 'M ' + x2 + ' ' + y2 + ' L ' + x1 + ' ' + y1, { cls: 'dashed', marker: 'none' });
    }).join('')) +
      TD_DEP.map(function (d, i) {
        return I(tdD[i], TD_POS[i][0], TD_POS[i][1], '<div class="hd">' + d[0] + '</div><div class="tst-sm" id="' + tdD[i] + 's"></div>', { w: 200, h: 80, cls: 'tst-box hidden' });
      }).join('') +
      I('tst-m-d-svc', 300, 120, '<div class="hd">OrderService</div><div class="tst-sm" id="tst-m-d-svct"></div>', { w: 200, h: 80, cls: 'tst-box blue hidden' }) +
      I('tst-m-d-kinds', 240, 20, '<div class="tst-chips" style="justify-content:center">' + TD_KINDS.map(function (n, i) {
        return '<span class="tst-chip" id="' + tdK[i] + '">' + n + '</span>';
      }).join('') + '</div>', { w: 320, cls: 'hidden' }) +
      note('tst-m-d-n', 20, 304, 760) +
      moral('tst-m-d-moral', '遅いものと外部のものを代役に。ダブルは正直に保つ'),
    steps: [
      st(tdRender, 0, [11], '注文サービスは<b>4 つの外部システム</b>に依存しています。本物を使うと、単体テストは遅く、不安定で、危険になります。'),
      st(tdRender, 1, [1], '<b>テストダブル</b>は本物の依存先の代役です。種類は 5 つ: ダミー、スタブ、スパイ、モック、フェイク。'),
      st(tdRender, 2, [15], '<b>スタブ</b>は決まった答えを返します。いつも同じ日を指す時計のように。'),
      st(tdRender, 3, [3, 4, 5, 6, 7, 8, 9], '<b>フェイク</b>は軽くて動く実装です。dict に保存するリポジトリです。'),
      st(tdRender, 4, [12, 16, 17, 18, 19], '<b>モック</b>は呼び出しを記録するので、メールがちょうど 1 通送られたことをテストで確かめられます。'),
      st(tdRender, 5, [12], '<b>スパイ</b>は本物のオブジェクトへの呼び出しを記録し、<b>ダミー</b>は使わない引数を埋めるだけです。'),
      st(tdRender, 6, [21, 22, 23, 24], '名前は定義した場所ではなく、テスト対象のコードが<b>探す場所</b>で <b>patch</b> します。'),
      st(tdRender, 7, [18, 19, 22], 'モックは<b>うそをつく</b>ことがあります。本物の API が変わっても、緩いモックは成功し続けます。autospec と結合テストを使いましょう。'),
      st(tdRender, 8, [3, 12, 15], 'ダブルは<b>遅いもの、ランダムなもの、制御できないもの</b>にだけ使います。', 3800)
    ]
  });

  /* ======================= 3. Test pyramid + database tests ======================= */
  /* layer: name, tests, seconds per test */
  var PY_L = [['単体', 1200, 0.005], ['結合', 150, 0.2], ['E2E', 20, 9]];
  var PY_CONE = [100, 60, 300];                 /* the ice-cream cone: same layers, other counts */
  var PY_SEC = PY_L.map(function (l) { return Math.round(l[1] * l[2]); });
  var PY_TOT = PY_SEC.reduce(function (s, v) { return s + v; }, 0);
  var PY_CSEC = PY_CONE.map(function (n, i) { return Math.round(n * PY_L[i][2]); });
  var PY_CTOT = PY_CSEC.reduce(function (s, v) { return s + v; }, 0);
  var PY_ROWS = [[7, 3200], [8, 1500]];
  var PY_SUM = PY_ROWS.reduce(function (s, r) { return s + r[1]; }, 0);
  if (PY_SEC.join() !== '6,30,180' || PY_TOT !== 216 || PY_CSEC.join() !== '1,12,2700' || PY_CTOT !== 2713 || PY_SUM !== 4700) throw new Error('pyramid-integration: data');
  var PY_W = [440, 300, 160], PY_CX = 250;      /* bottom (unit) is widest */
  var PY_Y = [196, 128, 60];
  var pyL = range(3).map(function (i) { return 'tst-m-p-l' + i; });
  var PY_ALL = pyL.concat(['tst-m-p-tot', 'tst-m-p-db', 'tst-m-p-n', 'tst-m-p-moral']);
  var PY_TONE = ['green', 'blue', 'purple'];
  var mins = function (s) { return s >= 120 ? F('{0} 分', (s / 60).toFixed(1)) : F('{0} s', s); };

  var pyRender = function (a, k) {
    var on = ['tst-m-p-n'];
    var nl = k === 0 ? 3 : k <= 3 ? k : 3;
    on = on.concat(pyL.slice(0, nl));
    if (k >= 4 && k <= 5) on.push('tst-m-p-tot');
    if (k >= 6) on.push('tst-m-p-db');
    if (k >= 9) on.push('tst-m-p-moral');
    vis(a, PY_ALL, on);
    var cone = k === 5;
    pyL.forEach(function (id, i) {
      var w = cone ? PY_W[2 - i] : PY_W[i];
      a.css(id, 'width', w + 'px');
      a.move(id, PY_CX - w / 2, PY_Y[i]);
      var n = cone ? PY_CONE[i] : PY_L[i][1], s = cone ? PY_CSEC[i] : PY_SEC[i];
      a.text(id + 'v', k === 0 ? '' : F('テスト {0} 件 · {1}', comma(n), mins(s)));
      tone(a, id, cone && i === 2 ? 'red' : PY_TONE[i]);
      if (k >= 6 && i !== 1) a.add(id, 'dim'); else a.rm(id, 'dim');
      if ((k >= 1 && k <= 3 && i === k - 1) || (k >= 6 && i === 1)) a.add(id, 'glow'); else a.rm(id, 'glow');
    });
    a.text('tst-m-p-tott', cone ? F('合計 <b>{0}</b> · 遅く、不安定で、フィードバックも遅い', mins(PY_CTOT)) : F('合計 <b>{0}</b> · ほとんどの確認は速い', mins(PY_TOT)));
    tone(a, 'tst-m-p-tot', cone ? 'red' : 'green');
    /* database panel: rows visible at 6, cleared at 7 */
    PY_ROWS.forEach(function (r, i) { if (k === 6) a.show('tst-m-p-r' + i); else a.hide('tst-m-p-r' + i); });
    a.text('tst-m-p-dbs', k === 6 ? F('repo.total_sales() → <b>{0}</b> ✓', PY_SUM) : k === 7 ? '次のテスト: まっさらな空のデータベース' : 'ここでは SQLite · 本番は PostgreSQL');
    tone(a, 'tst-m-p-db', k === 8 ? 'amber' : 'blue');
    var notes = [
      ['blue', '<b>テストピラミッド</b>: 下には小さなテストがたくさん、上には大きなテストが少し。各層は、ほかの層では確かめられないことを確かめます。'],
      ['green', F('<b>単体</b>テスト: {0} 件、1 件 {1} 秒、合計 {2} 秒。ロジックを単独で確かめます。', comma(PY_L[0][1]), PY_L[0][2], PY_SEC[0])],
      ['blue', F('<b>結合</b>テストは、コードが本物の部品と一緒に動くことを確かめます。本物のデータベースに対する SQL、ファイル、キュー。{0} 件、{1} 秒。', PY_L[1][1], PY_SEC[1])],
      ['purple', F('<b>E2E</b> テストは、ユーザーのようにシステム全体を操作します。わずか {0} 件ですが {1} かかります。遅いので、主要な流れだけにします。', PY_L[2][1], mins(PY_SEC[2]))],
      ['green', F('スイート全体は {0} で終わります。ほとんどの失敗は速い層で、変更の数秒後に現れます。', mins(PY_TOT))],
      ['red', F('<b>アイスクリームコーン</b>: E2E テストばかりで単体テストが少ない形です。スイートは {0} かかり、ランダムな理由で壊れ、誰もプッシュ前に実行しません。', mins(PY_CTOT))],
      ['blue', F('真ん中の層に寄ってみます。この結合テストは、メモリ上の SQLite データベースで<b>本物の SQL</b>を実行します。注文を 2 件保存し、合計は {0}。', yen(PY_SUM))],
      ['blue', '<code>db</code> フィクスチャーは<b>テストごとに新しいデータベース</b>を作り、後で閉じます。大きなサーバー型データベースでは、各テストをトランザクションで包んでロールバックする方法がよく使われます。'],
      ['amber', 'SQLite は本番のデータベースではありません。型、JSON 関数、ロックの仕組みが違います。同じテストを<b>本物のエンジン</b>でも実行しましょう。たとえば CI のコンテナで動かす PostgreSQL です。'],
      ['blue', '速いテストをたくさん、結合テストをいくらか、E2E を少し。そして本物のデータベースを使い、テストの間で片付ける結合テスト。']
    ];
    setNote(a, 'tst-m-p-n', notes[k][0], notes[k][1]);
  };

  S.push({
    level: 'mid', id: 'pyramid-integration', title: 'テストピラミッドとデータベースのテスト', pillar: '戦略', file: 'test_repo.py',
    tag: '<b>速い単体テストをたくさん</b>、結合テストはそれより少なく、E2E テストは少しだけ。結合テストは、コードが<b>本物のデータベース</b>と本当に動くことを、テストごとに片付けながら証明します。',
    code: [
      '# suite: 1200 unit · 150 integ · 20 e2e',
      '# integration test · real SQL in memory',
      'import sqlite3, pytest',
      'from shop.repo import OrderRepo',
      '',
      '@pytest.fixture',
      'def db():',
      '    con = sqlite3.connect(":memory:")',
      '    con.execute("CREATE TABLE orders"',
      '        "(id INTEGER PRIMARY KEY,"',
      '        " total INTEGER)")',
      '    yield con',
      '    con.close()   # fresh DB per test',
      '',
      'def test_repo_round_trip(db):',
      '    repo = OrderRepo(db)',
      '    repo.save(7, 3200)',
      '    repo.save(8, 1500)',
      '    assert repo.total_sales() == 4700',
      '',
      '# CI: same tests on PostgreSQL',
      '# in a container (service / compose)'
    ].join('\n'),
    html:
      PY_L.map(function (l, i) {
        return I(pyL[i], PY_CX - PY_W[i] / 2, PY_Y[i], '<span>' + l[0] + '</span><b id="' + pyL[i] + 'v"></b>', { w: PY_W[i], h: 58, cls: 'tst-m-layer ' + PY_TONE[i] + ' hidden' });
      }).join('') +
      I('tst-m-p-tot', 30, 268, '<span id="tst-m-p-tott"></span>', { w: 440, cls: 'tst-box hidden' }) +
      I('tst-m-p-db', 500, 20, '<div class="hd">orders · sqlite3 :memory:</div><table class="tst-m-db"><tr><th>id</th><th>total</th></tr>' +
        PY_ROWS.map(function (r, i) { return '<tr id="tst-m-p-r' + i + '" class="item hidden" style="position:static"><td>' + r[0] + '</td><td>' + r[1] + '</td></tr>'; }).join('') +
        '</table><div class="tst-sm" id="tst-m-p-dbs" style="margin-top:8px"></div>', { w: 280, cls: 'tst-box blue hidden' }) +
      note('tst-m-p-n', 20, 316, 760) +
      moral('tst-m-p-moral', '速いテストをたくさん、結合をいくらか、E2E を少し'),
    steps: [
      st(pyRender, 0, [0], '<b>テストピラミッド</b>: 下に小さなテストがたくさん、上に大きなテストが少し。'),
      st(pyRender, 1, [0], '<b>単体</b>テストが土台です。数千件あり、1 件数ミリ秒です。'),
      st(pyRender, 2, [0], '<b>結合</b>テストは、データベースのような本物の部品と一緒にコードを確かめます。'),
      st(pyRender, 3, [0], '<b>E2E</b> テストはユーザーのようにシステム全体を動かします。強力ですが遅いので、少なくします。'),
      st(pyRender, 4, [0], 'スイート全体は <b>4 分</b>以内に終わり、ほとんどの問題は数秒で見つかります。'),
      st(pyRender, 5, [0], '逆さにすると<b>アイスクリームコーン</b>になります。誰も待てない 45 分のスイートです。'),
      st(pyRender, 6, [14, 15, 16, 17, 18], '<b>結合テスト</b>は本物の SQL を実行します。注文を 2 件保存し、合計を読み戻すと 4,700。'),
      st(pyRender, 7, [5, 6, 7, 11, 12], 'フィクスチャーが各テストに<b>新しいデータベース</b>を渡すので、テストは互いの行を見ません。'),
      st(pyRender, 8, [20, 21], '<b>本番との一致</b>のため、同じテストを本物のエンジン（例: PostgreSQL）でも CI のコンテナで実行します。'),
      st(pyRender, 9, [0], 'スイートをピラミッドの形にし、結合テストは<b>本物できれい</b>に。', 3800)
    ]
  });

  /* ======================= 4. Coverage ======================= */
  var CV_SRC = ['def shipping(total, member):', '    fee = 500', '    if total >= 5000 or member:', '        fee = 0', '    return fee'];
  var CV_RUN = [[0, 1, 2, 3, 4], [0, 1, 2, 4]];                 /* lines run by test 1 (6000) and test 2 (1000) */
  var CV_BR = [['T'], ['F']];
  var CV_SHIP = function (total, member) { return total >= 5000 || member ? 0 : 500; };
  var CV_BUG = function (total, member) { return total > 5000 || member ? 0 : 500; };
  var cvLines = function (n) {
    var s = {}; CV_RUN.slice(0, n).forEach(function (r) { r.forEach(function (l) { s[l] = 1; }); }); return Object.keys(s).length;
  };
  var cvBr = function (n) {
    var s = {}; CV_BR.slice(0, n).forEach(function (r) { r.forEach(function (b) { s[b] = 1; }); }); return Object.keys(s).length;
  };
  if (cvLines(1) !== 5 || cvBr(1) !== 1 || cvLines(2) !== 5 || cvBr(2) !== 2 || CV_SHIP(6000, false) !== 0 || CV_SHIP(1000, false) !== 500 ||
    CV_BUG(6000, false) !== 0 || CV_BUG(1000, false) !== 500 || CV_SHIP(5000, false) !== 0 || CV_BUG(5000, false) !== 500 ||
    CV_SHIP(100, true) !== 0) throw new Error('coverage: data');
  var CV_T = [['test_big_order_ships_free', 'shipping(6000, False) == 0'], ['test_small_order_pays', 'shipping(1000, False) · assert なし！']];
  var cvL = range(CV_SRC.length).map(function (i) { return 'tst-m-c-s' + i; });
  var CV_ALL = ['tst-m-c-src', 'tst-m-c-t0', 'tst-m-c-t1', 'tst-m-c-rep', 'tst-m-c-n', 'tst-m-c-moral'];
  var pc = function (n, d) { return Math.round(100 * n / d) + '%'; };

  var cvRender = function (a, k) {
    var nt = k === 0 ? 0 : k <= 2 ? 1 : 2;
    var on = ['tst-m-c-src', 'tst-m-c-n'];
    if (nt >= 1) on.push('tst-m-c-t0', 'tst-m-c-rep');
    if (nt >= 2) on.push('tst-m-c-t1');
    if (k >= 8) on.push('tst-m-c-moral');
    vis(a, CV_ALL, on);
    var ran = {}; CV_RUN.slice(0, nt).forEach(function (r) { r.forEach(function (l) { ran[l] = 1; }); });
    cvL.forEach(function (id, i) {
      a.rm(id + 'g', 'on half');
      if (ran[i]) a.add(id + 'g', i === 2 && k >= 2 && cvBr(nt) < 2 ? 'half' : 'on');
      a.rm(id, 'hot');
    });
    if (k === 5) a.add('tst-m-c-s2', 'hot');
    if (k === 6) a.add('tst-m-c-s2', 'hot');
    if (k === 4) a.add('tst-m-c-s4', 'hot');
    a.text('tst-m-c-s2c', k === 5 ? '    if total > 5000 or member:' : CV_SRC[2]);
    var lineP = pc(cvLines(nt), CV_SRC.length), brP = pc(cvBr(nt), 2);
    a.text('tst-m-c-rl', lineP);
    a.text('tst-m-c-rb', k >= 2 ? brP : '–');
    a.css('tst-m-c-rlb', 'width', nt ? lineP : '0%');
    a.css('tst-m-c-rbb', 'width', k >= 2 ? brP : '0%');
    badgeT(a, 'tst-m-c-t0s', true);
    badgeT(a, 'tst-m-c-t1s', true);
    tone(a, 'tst-m-c-t1', k === 4 ? 'red' : 'green');
    tone(a, 'tst-m-c-rep', k >= 4 && k <= 6 ? 'red' : 'green');
    a.text('tst-m-c-rept', k === 4 ? 'return fee が return 0 になってもまだ 100%' : k === 5 ? 'still 100% with > instead of >=' :
      k === 6 ? 'まだ 100%: member=True は一度も試していない' : k >= 7 ? '実行されなかったものを示すが、確かめたかは示さない' : '');
    var notes = [
      ['blue', '<b>カバレッジ</b>ツール（coverage.py、または pytest-cov の <code>--cov</code>）は、テスト中にどの行が実行されたかを記録します。ここに小さな送料の関数があります。'],
      ['green', F('大口の注文のテスト 1 件で<b>すべての行</b>が実行されます。行カバレッジ {0}。これで関数は完全にテストされたと言えるでしょうか？', pc(cvLines(1), CV_SRC.length))],
      ['amber', F('<code>--cov-branch</code> を足します。<code>if</code> は常に真でした。分岐カバレッジは <b>{0}</b>。「無料でない」経路は一度も実行されていません。', pc(cvBr(1), 2))],
      ['green', '小口の注文の 2 つ目のテストが、もう一方の分岐を通ります。レポートは<b>行 100%、分岐 100%</b>になりました。'],
      ['red', 'しかし <code>test_small_order_pays</code> には <b>assert がありません</b>。カバレッジが数えるのは<b>実行された</b>コードで、<b>確かめた</b>コードではありません。送料が間違っていても成功します。'],
      ['red', F('<code>&gt;=</code> を <code>&gt;</code> に変えると、ちょうど {0} の注文で送料 {1} がかかります。境界を誰もテストしていないので、すべてのテストが成功し、カバレッジも 100% のままです。', yen(5000), yen(CV_BUG(5000, false)))],
      ['red', '分岐カバレッジが数えるのは <code>if</code> の 2 つの結果で、中の各条件ではありません。<code>member=True</code> は一度も試されておらず、レポートからはわかりません。'],
      ['amber', 'だからカバレッジは逆向きに読みます。<b>カバーされていない行は確実に未テスト</b>です。穴を見つけるのに使い、妥当な下限（多くのチームは約 80%）を決め、新しいコードでは<b>差分カバレッジ</b>を確かめましょう。'],
      ['blue', 'カバレッジは実行されなかったものを示します。コードが正しいことを示すのは、境界を含む正しいケースへのアサーションだけです。']
    ];
    setNote(a, 'tst-m-c-n', notes[k][0], notes[k][1]);
  };
  var badgeT = function (a, id, pass) { a.text(id, pass ? 'PASSED' : 'FAILED'); tone(a, id, pass ? 'green' : 'red'); };

  S.push({
    level: 'mid', id: 'coverage', title: 'カバレッジ: わかること、わからないこと', pillar: '指標', file: 'test_shipping.py',
    tag: '<b>カバレッジ</b>は、テスト中にどのコードが実行されたかを教えますが、確かめたかどうかは教えません。<b>未テストのコード</b>を見つけるのに使い、品質の証明には決して使わないでください。',
    code: [
      '# shop/shipping.py · Hanabi Retail',
      'def shipping(total, member):',
      '    fee = 500',
      '    if total >= 5000 or member:',
      '        fee = 0',
      '    return fee',
      '',
      '# tests/test_shipping.py',
      'def test_big_order_ships_free():',
      '    assert shipping(6000, False) == 0',
      '',
      'def test_small_order_pays():',
      '    shipping(1000, False)   # no assert!',
      '',
      '# $ pytest --cov=shop --cov-branch',
      '# Name             Stmts Miss Branch Cover',
      '# shop/shipping.py     5    0      2  100%',
      '',
      '# missing: total == 5000, member=True'
    ].join('\n'),
    html:
      I('tst-m-c-src', 20, 20, '<div class="hd">shop/shipping.py</div>' + CV_SRC.map(function (l, i) {
        return '<div class="tst-m-code" id="' + cvL[i] + '"><span class="tst-m-gut" id="' + cvL[i] + 'g"></span><span id="' + cvL[i] + 'c">' + l + '</span></div>';
      }).join(''), { w: 380, cls: 'tst-box hidden' }) +
      CV_T.map(function (t, i) {
        return I('tst-m-c-t' + i, 420, 20 + i * 70, '<div class="tst-row" style="margin:0"><span>' + t[0] + '</span><b class="tst-st" id="tst-m-c-t' + i + 's"></b></div><div class="tst-sm">' + t[1] + '</div>', { w: 360, cls: 'tst-box green hidden' });
      }).join('') +
      I('tst-m-c-rep', 20, 196, '<div class="hd">カバレッジレポート</div>' +
        '<div class="tst-m">行 <b id="tst-m-c-rl"></b></div><span class="tst-bar"><i id="tst-m-c-rlb"></i></span>' +
        '<div class="tst-m" style="margin-top:6px">分岐 <b id="tst-m-c-rb"></b></div><span class="tst-bar"><i id="tst-m-c-rbb"></i></span>' +
        '<div class="tst-sm" id="tst-m-c-rept" style="margin-top:4px"></div>', { w: 380, cls: 'tst-box hidden' }) +
      note('tst-m-c-n', 420, 160, 360) +
      moral('tst-m-c-moral', 'カバレッジは未テストのコードを見つけるが、テスト済みであることは証明できない'),
    steps: [
      st(cvRender, 0, [1, 2, 3, 4, 5], '<b>カバレッジ</b>は、テスト中にコードのどの行が実行されたかを記録します。'),
      st(cvRender, 1, [8, 9], '1 件のテストで<b>すべての行</b>が実行されます。もう行カバレッジ 100% です。'),
      st(cvRender, 2, [3, 14], '<b>分岐カバレッジ</b>は、各 <code>if</code> の両方の出口も確かめます。通ったのは片方だけ: 50%。'),
      st(cvRender, 3, [11, 12, 15, 16], '2 件目のテストがもう一方の分岐を通ります: <b>行も分岐も 100%</b>。'),
      st(cvRender, 4, [11, 12], 'でもそのテストには <b>assert がありません</b>。実行されたコードは、確かめたコードではありません。'),
      st(cvRender, 5, [3, 18], '境界のバグ（<b>&gt;=</b> の代わりに <b>&gt;</b>）は、カバレッジ 100% でもすべてのテストを通ります。'),
      st(cvRender, 6, [3, 18], '<b>member</b> の条件は一度も真になっておらず、分岐カバレッジにはそれが見えません。'),
      st(cvRender, 7, [14, 15, 16], 'カバレッジは<b>穴を見つける</b>ために使います。プロジェクトの下限と、新しいコードの差分カバレッジです。'),
      st(cvRender, 8, [9, 18], 'カバレッジは<b>実行されなかったもの</b>を示します。<b>正しさ</b>を示すのはよいアサーションです。', 3800)
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'fixtures': {
      facts: [
        ['@pytest.fixture', '関数に印をつけ、その return（または yield）の値をテストが引数名で受け取れるようにします。'],
        ['yield fixture', 'yield の前のコードが準備、後のコードが後片付け。後片付けはテストが失敗しても実行されます。'],
        ['scope', 'function（既定）、class、module、package、session: フィクスチャーを作り直す頻度。'],
        ['conftest.py', 'ここにあるフィクスチャーは、そのフォルダーとサブフォルダーのすべてのテストからインポートなしで見えます。'],
        ['組み込み', 'tmp_path、monkeypatch、capsys、caplog、request は pytest が提供します。'],
        ['autouse=True', '名前を書かなくても、スコープ内のすべてのテストにフィクスチャーを適用します。控えめに使いましょう。']
      ],
      pitfalls: [
        'テストが変更する session スコープのフィクスチャー。結果がテストの順番に左右されます。',
        'フィクスチャーの深い連鎖で、テストが本当は何を準備しているのかが見えなくなること。',
        'グローバルな状態を変えて、読む人を驚かせる autouse フィクスチャー。',
        '後片付けを yield の後ではなく return の後に書き、決して実行されないこと。'
      ],
      uses: [
        'session スコープのデータベースコンテナと、テストごとにロールバックする function スコープのトランザクション。',
        'API キーのような環境変数を 1 つのテストでだけ設定する monkeypatch。',
        'ファイルを書くテストには tmp_path を使い、実行同士がぶつからないようにする。'
      ],
      interview: [
        { q: 'scope="session" はいつ使いますか？', a: '読み込んだ参照テーブルや起動したコンテナのような、高価で読み取り専用の資源に使います。テストが変更するものは function スコープのままにするか、テストごとにリセットします。' },
        { q: 'フィクスチャーで後片付けを確実に行うには？', a: 'yield を使い、yield の後に後片付けを書きます（または request.addfinalizer）。pytest はテストの後、成功でも失敗でもそれを実行します。' }
      ]
    },
    'test-doubles': {
      facts: [
        ['ダミー', '引数を埋めるためだけに渡され、使われません。'],
        ['スタブ', 'テスト中の呼び出しに、決まった答えを返します。'],
        ['スパイ', '本物または一部の処理をしながら、呼び出しを記録します。'],
        ['モック', '呼び出しを記録し、期待したやり取りがあったかをテストで確かめられるようにします。'],
        ['フェイク', '動くが単純化した実装。例: メモリ上のリポジトリ。'],
        ['autospec', 'create_autospec / patch(autospec=True) は、本物のシグネチャーなら拒否する呼び出しをモックにも拒否させます。']
      ],
      pitfalls: [
        'テスト対象のコードが名前を探す場所ではなく、定義された場所でパッチすること。',
        '自分のものではない型を autospec なしでモックし、API の変更に気づかないこと。',
        '内部の呼び出しをすべてアサートし、無害なリファクタリングでテストが壊れること。',
        'モックしすぎて、テストがモック同士の会話しか確かめていないこと。'
      ],
      uses: [
        '日付のロジックのために、スタブの時計（または freezegun のようなライブラリ）で時間を止める。',
        'サービス層を速くテストするフェイクのリポジトリと、本物のための少数の結合テスト。',
        'メール、イベント、決済の呼び出しがちょうど 1 回行われたかを確かめるモック。'
      ],
      interview: [
        { q: 'モックとフェイク、どちらが好みですか？', a: '状態（リポジトリ、キャッシュ）にはフェイクを使うと、テストが振る舞いについてのものになり、リファクタリングにも耐えます。メール送信のような戻り値のない外への命令なら、呼び出しが起きたかを確かめるのはモックが簡単です。' },
        { q: 'patch("payments.charge") がうまく効かないことがあるのはなぜですか？', a: 'テスト対象のモジュールが from ... import で関数を自分の名前空間に取り込んでいるからです。名前を探す場所、たとえば "shop.orders.charge" をパッチする必要があります。' }
      ]
    },
    'pyramid-integration': {
      facts: [
        ['テストピラミッド', '単体テストを多く、結合テストをそれより少なく、E2E テストを少し（Mike Cohn が広めた考え方）。'],
        ['結合テスト', '本物の依存先（データベース、ファイルシステム、キュー、別のモジュール）と一緒にコードが動くかを確かめます。'],
        ['E2E テスト', 'デプロイ済みのシステム全体を、UI や公開 API から操作します。'],
        ['アイスクリームコーン', 'アンチパターン: 遅い E2E テストと手動テストばかりで、単体テストが少ない形。'],
        ['テスト用コンテナ', 'テスト用に本物のデータベースエンジンをコンテナで起動します。例: Testcontainers や CI のサービスコンテナ。']
      ],
      pitfalls: [
        '本番が PostgreSQL や MySQL なのに、SQL を SQLite だけでテストすること。',
        '1 つのデータベースを共有し、次のテストに行を残してしまう結合テスト。',
        'すべての業務ルールを、速い単体テストではなく E2E で再テストすること。',
        'ピラミッドを厳密な比率として扱うこと。コストと速さの目安であって、ノルマではありません。'
      ],
      uses: [
        'CI でコンテナのデータベースに対して実行する、リポジトリとマイグレーションのテスト。',
        'デプロイのたびに実行する、少数の E2E スモークテスト。'
      ],
      interview: [
        { q: 'なぜすべてを E2E でテストしないのですか？ 一番現実に近いのに。', a: 'E2E テストは遅く、不安定で、失敗の内容もあいまいです。下の層の速いテストはほとんどのバグを数秒で見つけ、原因を指し示します。E2E は主要なユーザーの流れのために残します。' },
        { q: 'データベースの結合テストはどう分離しますか？', a: '各テストをきれいな状態から始めます。新しいメモリ上のデータベース、最後にロールバックするテストごとのトランザクション、またはテスト間でのテーブルの全削除です。別のテストの行に頼ってはいけません。' }
      ]
    },
    'coverage': {
      facts: [
        ['行（ステートメント）カバレッジ', 'テスト中に少なくとも 1 回実行された文の割合。'],
        ['分岐カバレッジ', '通りうる分岐（例: if の両方の結果）のうち、実際に通った割合。pytest-cov では --cov-branch。'],
        ['coverage.py / pytest-cov', 'Python の標準的なツール。pytest --cov=pkg --cov-report=term-missing で実行されなかった行を一覧できます。'],
        ['差分カバレッジ', 'プルリクエストで変更した行だけのカバレッジ。例: diff-cover ツール。'],
        ['グッドハートの法則', '指標が目標になると、よい指標ではなくなる。カバレッジのノルマにも当てはまります。']
      ],
      pitfalls: [
        'カバレッジは上げるが何も確かめない、アサーションのないテスト。',
        '危険な境界は未テストのまま、ささいなゲッターのテストで 100% を追いかけること。',
        '分岐カバレッジ 100% を「すべての条件をテストした」と読むこと。複合条件には未テストの部分が隠れていることがあります。',
        'レガシーコードに厳しいカバレッジの関門を設け、小さな修正をすべて止めてしまうこと。'
      ],
      uses: [
        'コードレビューで term-missing のレポートを使い、未テストのエラー経路を見つける。',
        'プロジェクト全体の下限（例: 80%）と、新しいコードへのより高い基準。'
      ],
      interview: [
        { q: 'プロジェクトのカバレッジは 95% です。十分にテストされていますか？', a: '必ずしもそうとは言えません。カバレッジが示すのは実行されたコードで、結果が確かめられたことや、境界やエラーのケースが試されたことではありません。アサーションの質、境界のテスト、可能ならミューテーションテストを見ます。' },
        { q: 'カバレッジは実際には何の役に立ちますか？', a: 'どのテストもまったく触れていないコードを見つけること、そして新しい変更がテストなしで入ってこないようにすること（差分カバレッジ）です。' }
      ]
    }
  });
})();
