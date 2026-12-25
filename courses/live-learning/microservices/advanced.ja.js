/* Microservices & Event-driven Architecture track: Advanced lessons (level 'adv').
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Uses the shared kit window.MSV from core.js; every lesson has one render(a, k) that paints the full
 * picture of step k, so jumping lands on the same picture as playback. Packets are decoration only.
 * Numbers on stage come from fixed data; a check throws if they drift.
 * Every class and id starts with msv- (CSS: core.css + advanced.css).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire, K = window.MSV;
  var S = [];
  var yen = function (n) { return '¥' + K.comma(n); };

  /* ======================= 7. Sagas and compensation ======================= */
  (function () {
    var PRICE = 4800;
    var PLAN = [['注文を作成', '注文をキャンセル'], ['請求 ' + yen(PRICE), '返金 ' + yen(PRICE)], ['在庫を確保', '在庫を解放']];
    /* simulate: step 3 fails, undo the done steps in reverse */
    var charged = 0, undone = [], doneU = [];
    PLAN.forEach(function (p, i) {
      if (undone.length || doneU === null) return;
      if (i === 2) { for (var j = doneU.length - 1; j >= 0; j--) { undone.push(doneU[j]); if (j === 1) charged -= PRICE; } doneU = null; return; }
      if (i === 1) charged += PRICE;
      doneU.push(p[1]);
    });
    if (charged !== 0 || undone.join('|') !== [PLAN[1][1], PLAN[0][1]].join('|') || PLAN[1][1].indexOf('4,800') < 0) throw new Error('saga: data');
    var SX = [40, 300, 560], SN = ['orders', 'payments', 'stock'], ST = ['blue', 'green', 'amber'];
    var svcs = K.ids('msv-sg-s', 3), logs = K.ids('msv-sg-l', 3);
    var W_ORC = ['msv-sg-w0', 'msv-sg-w1', 'msv-sg-w2'], W_CHO = ['msv-sg-c0', 'msv-sg-c1', 'msv-sg-c2'];
    var ALL = ['msv-sg-lbl', 'msv-sg-o', 'msv-sg-n', 'msv-sg-ro', 'msv-sg-lh', 'msv-sg-moral', 'msv-sg-e0', 'msv-sg-e1', 'msv-sg-e2'].concat(svcs, logs);
    var paint = K.painter(ALL);
    /* per step: sub-text of each service, tone of each service, log marks */
    var SUB = [
      ['orders_db', 'payments_db', 'stock_db'],
      ['orders_db', 'payments_db', 'stock_db'],
      ['注文 A-3001 · PENDING', 'payments_db', 'stock_db'],
      ['注文 A-3001 · PENDING', '請求済み ' + yen(PRICE), 'stock_db'],
      ['注文 A-3001 · PENDING', '請求済み ' + yen(PRICE), '茶器セット: 在庫 0 ✗'],
      ['注文 A-3001 · PENDING', '返金済み ' + yen(PRICE), '確保なし'],
      ['注文 A-3001 · CANCELLED', '返金済み ' + yen(PRICE), '確保なし'],
      ['イベントに反応', 'イベントに反応', 'イベントに反応'],
      ['注文 A-3001 · CANCELLED', '返金済み ' + yen(PRICE), '確保なし']
    ];
    var TN = [
      ['gray', 'gray', 'gray'], ['gray', 'gray', 'gray'], ['blue', 'gray', 'gray'], ['blue', 'green', 'gray'], ['blue', 'green', 'red'],
      ['blue', 'amber', 'red'], ['amber', 'amber', 'red'], ST, ['amber', 'amber', 'red']];
    var MARK = [['', '', ''], ['', '', ''], ['✓', '', ''], ['✓', '✓', ''], ['✓', '✓', '✗'], ['✓', '↩', '✗'], ['↩', '↩', '✗'], ['', '', ''], ['↩', '↩', '✗']];
    var render = function (a, k) {
      var on = ['msv-sg-lbl'].concat(svcs);
      if (k !== 7) on.push('msv-sg-o');
      if (k >= 1 && k !== 7) on = on.concat(logs, ['msv-sg-lh']);
      if (k >= 1) on.push('msv-sg-n');
      if (k === 7) on.push('msv-sg-e0', 'msv-sg-e1', 'msv-sg-e2');
      if (k >= 3 && k !== 7) on.push('msv-sg-ro');
      if (k === 8) on.push('msv-sg-moral');
      paint(a, on);
      var wOn = [];
      if (k >= 2 && k <= 6) for (var i = 0; i < 3; i++) if (MARK[k][i]) wOn.push(W_ORC[i]);
      K.wires(a, W_ORC.concat(W_CHO), k === 7 ? W_CHO : wOn);
      svcs.forEach(function (id, i) { a.text(id + '-s', SUB[k][i]); K.tone(a, id, TN[k][i]); });
      logs.forEach(function (id, i) {
        var m = MARK[k][i];
        a.text(id, '<b>' + (m || '·') + '</b> ' + (i + 1) + '. ' + PLAN[i][0] + ' <i>取り消し: ' + PLAN[i][1] + '</i>');
        K.tone(a, id, m === '✓' ? 'green' : m === '✗' ? 'red' : m === '↩' ? 'amber' : 'gray');
      });
      var ch = k >= 3 && k <= 4 ? PRICE : 0;
      a.text('msv-sg-ro', '<i>顧客から引き落とした金額</i><b id="msv-sg-ro-v">' + yen(ch) + '</b>');
      K.tone(a, 'msv-sg-ro', ch ? 'amber' : 'green');
      a.text('msv-sg-o-s', k >= 5 && k <= 6 || k === 8 ? '補償中 ↩' : k === 4 ? 'ステップ 3 が失敗' : '計画を実行');
      K.tone(a, 'msv-sg-o', k >= 4 && k !== 7 ? 'red' : 'purple');
      var NOTE = ['',
        'サガは<b>ローカルトランザクションの連続</b>です。各ステップには、そのビジネス上の効果を取り消す<b>補償</b>ステップがあります。',
        'オーケストレーターが orders に A-3001 の作成を指示します。注文はまだ確定ではなく <b>PENDING</b> として保存されます。',
        'payments が ' + yen(PRICE) + ' を請求し、自分のデータベースでコミットします。',
        '茶器セットの在庫がありません。ステップ 3 が<b>失敗</b>します。ステップ 1 と 2 はコミット済みで、ロールバックは届きません。',
        'そこでオーケストレーターは補償を<b>逆順</b>に実行します。まず返金するのは ' + yen(PRICE) + '.',
        '次に注文をキャンセルします。顧客には「キャンセル・返金済み」と表示されます。引き落とし額: ' + yen(charged) + '.',
        'もう一つの方式が<b>コレオグラフィー</b>です。調整役はおらず、各サービスが前のサービスのイベントに反応します。2〜3 ステップなら簡単ですが、多いと追いにくくなります。',
        'サガは一つの大きなトランザクションの代わりに、取り消せるステップを使います。実行より先に取り消しを設計しましょう。'];
      if (k >= 1) K.say(a, 'msv-sg-n', ['', 'purple', 'blue', 'green', 'red', 'amber', 'amber', 'purple', 'green'][k], NOTE[k]);
    };
    S.push({
      level: 'adv', id: 'saga-pattern', title: 'サガと補償', pillar: '整合性', file: 'saga.py',
      tag: '3 つのサービスのデータベースにまたがるトランザクションはありません。<b>サガ</b>はローカルなステップを一つずつ実行し、どれかが失敗したら<b>補償</b>ステップを逆順に実行します。',
      code: [
        'PRICE = 4800',
        'STEPS = [("create_order", "cancel_order"),      # (do, undo)',
        '         ("charge_payment", "refund_payment"),',
        '         ("reserve_stock", "release_stock")]',
        'stock = {"tea-set": 0}',
        'charged = 0',
        'def run(action):',
        '    global charged',
        '    if action == "charge_payment": charged += PRICE',
        '    if action == "refund_payment": charged -= PRICE',
        '    if action == "reserve_stock" and stock["tea-set"] == 0:',
        '        raise RuntimeError("out of stock")',
        'undo_stack = []',
        'try:',
        '    for do, undo in STEPS:',
        '        run(do)',
        '        undo_stack.append(undo)            # committed: remember the undo',
        'except RuntimeError as e:',
        '    for undo in reversed(undo_stack):      # compensate in reverse',
        '        run(undo)',
        '    print("saga failed:", e, list(reversed(undo_stack)))',
        'print("charged:", charged)                 # 0'
      ].join('\n'),
      html: svg(
        SX.map(function (x, i) { return wire('msv-sg-w' + i, 'M 400 118 L ' + (x + 100) + ' 168'); }).join('') +
        wire('msv-sg-c0', 'M 240 200 L 300 200', { cls: 'msv-async' }) + wire('msv-sg-c1', 'M 500 200 L 560 200', { cls: 'msv-async' }) +
        wire('msv-sg-c2', 'M 660 166 C 600 100, 200 100, 140 166', { cls: 'msv-async' })
      ) +
        K.label('msv-sg-lbl', 20, 12, 'Kaede Crafts · 注文 <b>A-3001</b> · 茶器セット 1 点 · ' + yen(PRICE)) +
        I('msv-sg-o', 300, 48, '<div class="msv-t">オーケストレーター</div><div class="msv-s" id="msv-sg-o-s"></div>', { w: 200, cls: 'card msv-svc purple hidden' }) +
        SN.map(function (n, i) { return K.svc('msv-sg-s' + i, SX[i], 170, 200, n, '', ST[i], 64); }).join('') +
        K.chip('msv-sg-e0', 214, 138, 'OrderCreated', 'purple') + K.chip('msv-sg-e1', 474, 138, 'PaymentTaken', 'purple') +
        K.chip('msv-sg-e2', 340, 92, 'StockFailed → 取り消し', 'red') +
        K.label('msv-sg-lh', 20, 254, 'サガのログ') +
        logs.map(function (l, i) { return I(l, 20, 274 + i * 34, '', { w: 400, cls: 'msv-msg gray hidden' }); }).join('') +
        K.note('msv-sg-n', 440, 254, 340) +
        I('msv-sg-ro', 440, 340, '', { w: 340, cls: 'msv-ro hidden' }) +
        K.moral('msv-sg-moral', '実行を作る前に、すべてのステップの取り消しを設計する'),
      steps: K.steps(render, [
        [[0, 1, 2, 3], '注文 A-3001 の処理は 3 つのサービスにまたがり、それぞれが<b>自分のデータベース</b>を持ちます。3 つすべてを覆う単一のトランザクションはありません。'],
        [[1, 2, 3, 12], '<b>サガ</b>は計画をステップとして書き、各ステップに<b>取り消し</b>を持たせます。オーケストレーターが実行し、完了したものを記録します。'],
        [[14, 15, 16], 'ステップ 1: 注文を <b>PENDING</b> で作成してコミットします。', function (a) { a.send('msv-sg-o', 'msv-sg-s0', '作成'); }],
        [[6, 7, 8], 'ステップ 2: ' + yen(PRICE) + ' を請求してコミットします。お金は実際に引き落とされます。', function (a) { a.send('msv-sg-o', 'msv-sg-s1', '請求'); }],
        [[4, 10, 11], 'ステップ 3: 在庫を確保 — <b>在庫切れ</b>です。それまでのコミットはロールバックできません。', function (a) { a.send('msv-sg-o', 'msv-sg-s2', '確保'); a.flash('msv-sg-s2', 'shake'); }],
        [[17, 18, 19, 9], '<b>逆順</b>に補償します。まず支払いを返金します。', function (a) { a.send('msv-sg-o', 'msv-sg-s1', '返金', 'bad'); }],
        [[19, 20, 21], '次に注文をキャンセルします。すべての効果が取り消されました。引き落とし額 ' + yen(charged) + '.', function (a) { a.send('msv-sg-o', 'msv-sg-s0', 'キャンセル', 'bad'); }],
        [[2], '<b>コレオグラフィー</b>: OrderCreated → payments、PaymentTaken → stock、StockFailed → 戻る。調整役はいませんが、流れが複数のサービスに散らばります。'],
        [[0], 'サガはロールバックではありません。それぞれ取り消せるビジネスステップの集まりです。', null, 4000]
      ])
    });
  })();

  /* ======================= 8. Transactional outbox ======================= */
  (function () {
    var IDS = ['A-2001', 'A-2002'];
    /* relay run 1 crashes after publishing the first row, run 2 publishes all unsent rows */
    var sent = [false, false], broker = [];
    var relay = function (crash) { for (var i = 0; i < 2; i++) if (!sent[i]) { broker.push('ev-' + IDS[i]); if (crash) return; sent[i] = true; } };
    relay(true); relay(false);
    var uniq = broker.filter(function (v, i, arr) { return arr.indexOf(v) === i; });
    if (broker.join() !== 'ev-A-2001,ev-A-2001,ev-A-2002' || uniq.length !== 2) throw new Error('outbox: data');
    var ALL = ['msv-ob-lbl', 'msv-ob-s', 'msv-ob-db', 'msv-ob-t1', 'msv-ob-t2', 'msv-ob-r', 'msv-ob-b', 'msv-ob-x', 'msv-ob-n', 'msv-ob-tx', 'msv-ob-moral',
      'msv-ob-o0', 'msv-ob-o1', 'msv-ob-x0', 'msv-ob-x1', 'msv-ob-e0', 'msv-ob-e1', 'msv-ob-e2', 'msv-ob-cdc'];
    var WIRES = ['msv-ob-w0', 'msv-ob-w1', 'msv-ob-w2', 'msv-ob-w3'];
    var paint = K.painter(ALL);
    var render = function (a, k) {
      var on = ['msv-ob-lbl', 'msv-ob-s', 'msv-ob-db', 'msv-ob-t1', 'msv-ob-b'];
      var ob = k >= 3;
      if (k >= 1) on.push('msv-ob-n');
      if (k === 1 || k === 2) on.push('msv-ob-x', 'msv-ob-o0');
      if (k === 2) on.splice(on.indexOf('msv-ob-o0'), 1);
      if (k === 2) on.push('msv-ob-e0');
      if (ob) on.push('msv-ob-t2', 'msv-ob-o0', 'msv-ob-x0');
      if (ob && k !== 3) on.push('msv-ob-o1', 'msv-ob-x1');
      if (k === 3) on.push('msv-ob-tx');
      if (k >= 4 && k !== 7) on.push('msv-ob-r');
      if (k === 7) on.push('msv-ob-cdc');
      if (k >= 4) on.push('msv-ob-e0');
      if (k >= 6) on.push('msv-ob-e1', 'msv-ob-e2');
      if (k === 5) on.push('msv-ob-e1');
      if (k === 8) on.push('msv-ob-moral');
      paint(a, on);
      K.wires(a, WIRES, k === 0 || k === 1 || k === 2 ? ['msv-ob-w0', 'msv-ob-w1'] : k === 3 ? ['msv-ob-w0'] : k === 7 ? ['msv-ob-w0', 'msv-ob-w3'] : ['msv-ob-w0', 'msv-ob-w2', 'msv-ob-w3']);
      a.rm('msv-ob-w1', 'msv-hot');
      if (k === 1 || k === 2) a.add('msv-ob-w1', 'msv-hot');
      /* outbox rows */
      var st = [null, null, null, ['new', ''], ['new', 'new'], ['sent', 'new'], ['new', 'new'], ['sent', 'sent'], ['sent', 'sent']][k];
      if (k === 6) st = ['new', 'new'];
      [0, 1].forEach(function (i) {
        var s = st ? st[i] : '';
        a.text('msv-ob-x' + i, 'ev-' + IDS[i] + ' · ' + (s === 'sent' ? '送信済み ✓' : 'unsent'));
        K.tone(a, 'msv-ob-x' + i, s === 'sent' ? 'green' : 'amber');
      });
      /* events on the broker */
      var ev = [['ev-A-2001', 'green'], ['ev-A-2001(再送)', 'amber'], ['ev-A-2002', 'green']];
      if (k === 2) ev[0] = ['ev-A-2001 · 注文なし!', 'red'];
      if (k === 5) ev[1] = ['ev-A-2002', 'green'];
      ev.forEach(function (e, i) { a.text('msv-ob-e' + i, e[0]); K.tone(a, 'msv-ob-e' + i, e[1]); });
      a.text('msv-ob-o0', 'A-2001' + (k === 2 ? '' : ''));
      K.tone(a, 'msv-ob-o0', 'blue');
      a.text('msv-ob-x', k === 1 ? '✗ 発行前にクラッシュ' : '✗ コミット失敗');
      a.text('msv-ob-r-s', k === 6 ? '発行後にクラッシュ、再実行' : '未送信の行をポーリング');
      K.tone(a, 'msv-ob-r', k === 6 ? 'amber' : 'purple');
      var NOTE = ['',
        '保存してから発行? 注文はコミットされた後、プロセスが<b>クラッシュ</b>します。イベントは送られず、stock と mail は A-2001 を知りません。',
        '発行してから保存? イベントは出ていった後、データベースのコミットが<b>失敗</b>します。他のサービスは存在しない注文に基づいて動きます。',
        'アウトボックス: 注文<b>と</b>アウトボックス行を<b>一つのローカルトランザクション</b>で書き込みます。両方保存されるか、どちらも保存されないかです。',
        '別の<b>リレー</b>が未送信のアウトボックス行を読み、ブローカーに発行します。',
        'ブローカーが受け付けたら、リレーはその行を<b>送信済み</b>にします。',
        '発行後、印を付ける前にリレーがクラッシュすると、その行を<b>もう一度</b>発行します: ' + broker.length + ' 件のメッセージ、 ' + uniq.length + ' 件がユニーク。コンシューマーはイベント ID で重複を除きます。',
        'ポーリングの代わりに、<b>変更データキャプチャ</b>(CDC)でデータベースの変更ログから新しいアウトボックス行を読むこともできます(Debezium はオープンソースのツールの一つ)。',
        'アウトボックスは、食い違いうる 2 つの書き込みを、1 回の書き込みと確実で繰り返せるコピーに変えます。'];
      if (k >= 1) K.say(a, 'msv-ob-n', ['', 'red', 'red', 'blue', 'purple', 'green', 'amber', 'purple', 'green'][k], NOTE[k]);
    };
    S.push({
      level: 'adv', id: 'transactional-outbox', title: 'トランザクショナル・アウトボックス', pillar: '整合性', file: 'outbox.py',
      tag: 'データベースへの書き込みとブローカーへの発行は、食い違いうる<b>2 つの書き込み</b>です。<b>アウトボックス</b>はデータと同じトランザクションでイベントを保存し、後から発行します。',
      code: [
        'import copy',
        'from contextlib import contextmanager',
        'db = {"orders": [], "outbox": []}',
        '@contextmanager',
        'def transaction(db):                 # all-or-nothing, like a real database',
        '    snapshot = copy.deepcopy(db)',
        '    try:',
        '        yield',
        '    except Exception:',
        '        db.clear(); db.update(snapshot); raise',
        'def place_order(oid):',
        '    with transaction(db):            # ONE local transaction',
        '        db["orders"].append(oid)',
        '        db["outbox"].append({"id": "ev-" + oid, "sent": False})',
        'broker = []',
        'def relay(crash_before_mark=False):',
        '    for row in db["outbox"]:',
        '        if not row["sent"]:',
        '            broker.append(row["id"])  # publish',
        '            if crash_before_mark: return',
        '            row["sent"] = True',
        'place_order("A-2001"); place_order("A-2002")',
        'relay(crash_before_mark=True); relay()',
        'print(broker)            # [\'ev-A-2001\', \'ev-A-2001\', \'ev-A-2002\']',
        'print(len(set(broker)))  # 2 unique: consumers must dedupe'
      ].join('\n'),
      html: svg(
        wire('msv-ob-w0', 'M 180 110 L 236 110') + wire('msv-ob-w1', 'M 120 140 C 120 250, 560 250, 600 150') +
        wire('msv-ob-w2', 'M 420 240 L 420 262') + wire('msv-ob-w3', 'M 520 296 C 560 296, 580 200, 600 160')
      ) +
        K.label('msv-ob-lbl', 20, 4, 'orders サービス · 注文を保存 + <b>OrderPlaced</b> を発行') +
        K.svc('msv-ob-s', 20, 80, 160, 'orders', 'サービス', 'blue', 64) +
        I('msv-ob-db', 240, 38, '<span>orders_db</span>', { w: 330, h: 202, cls: 'msv-reg gray hidden' }) +
        I('msv-ob-t1', 256, 64, '<span>orders</span>', { w: 130, h: 160, cls: 'msv-rail blue hidden' }) +
        I('msv-ob-t2', 400, 64, '<span>outbox</span>', { w: 156, h: 160, cls: 'msv-rail amber hidden' }) +
        I('msv-ob-o0', 268, 76, 'A-2001', { cls: 'msv-msg blue hidden' }) +
        I('msv-ob-o1', 268, 112, 'A-2002', { cls: 'msv-msg blue hidden' }) +
        I('msv-ob-x0', 408, 76, '', { cls: 'msv-msg amber hidden' }) +
        I('msv-ob-x1', 408, 112, '', { cls: 'msv-msg amber hidden' }) +
        I('msv-ob-tx', 256, 186, '一つのトランザクション: 両方の行か、どちらもなし', { w: 300, cls: 'msv-msg blue msv-solid hidden' }) +
        I('msv-ob-x', 20, 160, '', { cls: 'msv-msg red msv-solid hidden' }) +
        K.svc('msv-ob-r', 340, 264, 180, 'relay', '', 'purple', 64) +
        I('msv-ob-cdc', 340, 264, '<div class="msv-t">CDC</div><div class="msv-s">変更ログを読む</div>', { w: 180, h: 64, cls: 'card msv-svc purple hidden' }) +
        I('msv-ob-b', 600, 44, '<span>ブローカー</span>', { w: 180, h: 196, cls: 'msv-rail purple hidden' }) +
        [0, 1, 2].map(function (i) { return I('msv-ob-e' + i, 612, 64 + i * 40, '', { cls: 'msv-msg green hidden' }); }).join('') +
        K.note('msv-ob-n', 20, 300, 300) +
        K.moral('msv-ob-moral', '2 つのシステムに書いて祈るのではなく、1 回書いてからリレーする'),
      steps: K.steps(render, [
        [[2], '注文が入ると、サービスはそれを<b>保存</b>し、OrderPlaced を<b>発行</b>しなければなりません。2 つの別々のシステムです。'],
        [[12], '保存してから発行: 途中でクラッシュすると、保存された注文に<b>イベントがない</b>状態になります。', function (a) { a.flash('msv-ob-x', 'shake'); }],
        [[18], '発行してから保存: コミットが失敗すると、<b>存在しない</b>注文のイベントが残ります。', function (a) { a.flash('msv-ob-e0', 'shake'); }],
        [[3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13], '解決策: 同じデータベースに<b>アウトボックステーブル</b>を置きます。注文行とイベント行は<b>一緒に</b>コミットされます。', function (a) { a.flash('msv-ob-tx'); }],
        [[14, 15, 16, 17, 18], '<b>リレー</b>プロセスが未送信の行を拾い、発行します。', function (a) { a.send('msv-ob-r', 'msv-ob-b', 'ev-A-2001'); }],
        [[20], 'ブローカーがメッセージを受け付けたら、行は<b>送信済み</b>になります。'],
        [[19, 21, 22, 23, 24], '発行と印付けの間でクラッシュすると<b>再発行</b>になります。アウトボックスは at-least-once なので、コンシューマーは冪等である必要があります。', function (a) { a.flash('msv-ob-e1'); }],
        [[16], 'ポーリングでも動きますが、<b>CDC</b> はデータベースのログを追うので余分なクエリが不要です。'],
        [[11], 'アトミックな書き込み 1 回と、繰り返すかもしれないリレー。分散トランザクションなしで確実なイベントを得られます。', null, 4000]
      ])
    });
  })();

  /* ======================= 9. Timeouts, retries and circuit breakers ======================= */
  (function () {
    var RPS = 1000, RETRIES = 3, BASE = 0.1, CAP = 2.0, THRESH = 5, COOL = 30;
    var BACK = K.range(RETRIES).map(function (n) { return Math.min(CAP, BASE * Math.pow(2, n)); });
    var LOAD = RPS * (1 + RETRIES);
    /* request outcomes: payments is failing for r1..r8, recovered from r9 */
    var REQ = 10, T = [0, 1, 2, 3, 4, 10, 20, 35, 37, 40];
    var healthy = function (i) { return i >= 7; };
    var state = 'CLOSED', fails = 0, opened = null, out = [], states = [];
    T.forEach(function (t, i) {
      if (state === 'OPEN') {
        if (t - opened < COOL) { out.push('fast'); states.push(state); return; }
        state = 'HALF';
      }
      if (!healthy(i)) {
        fails++;
        if (state === 'HALF' || fails >= THRESH) { state = 'OPEN'; opened = t; }
        out.push('fail');
      } else { out.push(state === 'HALF' ? 'trial' : 'ok'); state = 'CLOSED'; fails = 0; }
      states.push(state);
    });
    if (BACK.map(function (b) { return b.toFixed(1); }).join() !== '0.1,0.2,0.4' || LOAD !== 4000 ||
      out.join() !== 'fail,fail,fail,fail,fail,fast,fast,trial,ok,ok' || states[4] !== 'OPEN' || states[7] !== 'CLOSED') throw new Error('breaker: data');
    var reqs = K.ids('msv-cb-r', REQ), stn = ['msv-cb-st0', 'msv-cb-st1', 'msv-cb-st2'];
    var WIRES = ['msv-cb-w0', 'msv-cb-w1', 'msv-cb-w2', 'msv-cb-w3'];
    var ALL = ['msv-cb-lbl', 'msv-cb-c', 'msv-cb-p', 'msv-cb-n', 'msv-cb-ro', 'msv-cb-bo', 'msv-cb-tl', 'msv-cb-fb', 'msv-cb-moral'].concat(reqs, stn);
    var paint = K.painter(ALL);
    var OUTT = { fail: 'red', fast: 'gray', trial: 'amber', ok: 'green' };
    var render = function (a, k) {
      var on = ['msv-cb-lbl', 'msv-cb-c', 'msv-cb-p'];
      if (k >= 1) on.push('msv-cb-n');
      if (k <= 3 && k >= 0) on.push('msv-cb-ro');
      if (k === 2) on.push('msv-cb-bo');
      if (k >= 4) on = on.concat(stn, ['msv-cb-tl']);
      var nreq = [0, 0, 0, 0, 5, 7, 8, 10, 10][k];
      on = on.concat(reqs.slice(0, nreq));
      if (k === 5) on.push('msv-cb-fb');
      if (k === 8) on.push('msv-cb-moral');
      paint(a, on);
      K.wires(a, WIRES, k >= 4 ? WIRES : []);
      reqs.forEach(function (id, i) {
        a.text(id, 'r' + (i + 1) + ' <small>t=' + T[i] + 's</small> ' + out[i]);
        K.tone(a, id, OUTT[out[i]]);
      });
      var cur = k < 4 ? -1 : k === 4 ? 1 : k === 5 ? 1 : k === 6 ? 2 : 0;
      stn.forEach(function (id, i) { K.tone(a, id, i === cur ? ['green', 'red', 'amber'][i] : 'gray'); a.rm(id, 'glow'); if (i === cur) a.add(id, 'glow'); });
      a.text('msv-cb-p-s', k === 0 ? '遅い: 応答まで 30 秒' : k >= 7 ? '回復' : '障害中');
      K.tone(a, 'msv-cb-p', k >= 7 ? 'green' : 'red');
      var ro = [['タイムアウトなしで待つ呼び出し元', '200 スレッドが停止', 'red'], ['呼び出しごとのタイムアウト', '0.8 秒で諦める', 'amber'],
        ['バックオフ上限(秒)+ ジッター', BACK.map(function (b) { return b.toFixed(1); }).join(' · '), 'blue'],
        ['payments への負荷 · リトライ ' + RETRIES + ' 回', K.comma(RPS) + ' → ' + K.comma(LOAD) + ' req/s', 'red']][Math.min(k, 3)];
      a.text('msv-cb-ro', '<i>' + ro[0] + '</i><b id="msv-cb-ro-v">' + ro[1] + '</b>');
      K.tone(a, 'msv-cb-ro', ro[2]);
      var NOTE = ['',
        '最初の防御は<b>タイムアウト</b>です。永遠に待つ代わりに、決めた時間で諦めてスレッドを解放します。',
        '一時的な失敗は<b>指数バックオフ</b>(上限' + BACK.map(function (b) { return b.toFixed(1); }).join(', ') + ' 秒)とランダムな<b>ジッター</b>でリトライし、数千のクライアントが同じ瞬間にリトライしないようにします。',
        'しかしリトライは<b>負荷を増やします</b>。リトライ ' + RETRIES + ' 回なら、 ' + K.comma(RPS) + ' req/s が、すでに弱っているサービスへの ' + K.comma(LOAD) + ' req/s になりえます。',
        '<b>サーキットブレーカー</b>は失敗を数えます。連続 ' + THRESH + ' 回失敗すると<b>開き</b>ます。',
        'OPEN の間、呼び出しは<b>即座に失敗</b>します。期間は ' + COOL + ' 秒で、その間 payments には触れません。呼び出し元はフォールバックを表示します。',
        'クールダウン後、ブレーカーは <b>HALF-OPEN</b> になり、試行の呼び出しを 1 つだけ通します。',
        '試行が成功したので、ブレーカーは<b>閉じ</b>、トラフィックが再び流れます。失敗していれば、さらに次の時間だけ開きます: ' + COOL + ' 秒。',
        'タイムアウトはスレッドを解放し、バックオフはリトライを分散させ、ブレーカーは弱ったサービスに回復の余地を与えます。'];
      if (k >= 1) K.say(a, 'msv-cb-n', ['', 'amber', 'blue', 'red', 'red', 'gray', 'amber', 'green', 'green'][k], NOTE[k]);
    };
    var SX = [300, 460, 620];
    S.push({
      level: 'adv', id: 'circuit-breaker', title: 'タイムアウト、リトライ、サーキットブレーカー', pillar: 'レジリエンス', file: 'breaker.py',
      tag: '遅い依存先は呼び出し元を道連れにします。<b>タイムアウト</b>、<b>ジッター付きバックオフ</b>、<b>サーキットブレーカー</b>で、弱った一つのサービスが他を巻き込むのを防ぎます。',
      code: [
        'BASE, CAP = 0.1, 2.0',
        'caps = [min(CAP, BASE * 2 ** n) for n in range(3)]',
        'print(caps)          # [0.1, 0.2, 0.4]; sleep random.uniform(0, cap)',
        'print(1000 * (1 + 3))  # 4000 req/s if every call retries 3 times',
        'class Breaker:',
        '    def __init__(self, threshold=5, cooldown=30):',
        '        self.threshold, self.cooldown = threshold, cooldown',
        '        self.state, self.fails, self.opened = "CLOSED", 0, None',
        '    def call(self, fn, now):',
        '        if self.state == "OPEN":',
        '            if now - self.opened < self.cooldown:',
        '                return "fast"                    # fail fast, no call',
        '            self.state = "HALF_OPEN"             # let one trial through',
        '        try:',
        '            fn()',
        '        except Exception:',
        '            self.fails += 1',
        '            if self.state == "HALF_OPEN" or self.fails >= self.threshold:',
        '                self.state, self.opened = "OPEN", now',
        '            return "fail"',
        '        trial = self.state == "HALF_OPEN"',
        '        self.state, self.fails = "CLOSED", 0',
        '        return "trial" if trial else "ok"'
      ].join('\n'),
      html: svg(
        wire('msv-cb-w0', 'M 180 110 L 296 110') + wire('msv-cb-w1', 'M 430 110 L 456 110') + wire('msv-cb-w2', 'M 590 110 L 616 110') +
        wire('msv-cb-w3', 'M 685 140 C 640 190, 420 190, 368 140', { cls: 'msv-ok' })
      ) +
        K.label('msv-cb-lbl', 20, 12, 'checkout → payments · ピーク時 ' + K.comma(RPS) + ' req/s') +
        K.svc('msv-cb-c', 20, 80, 160, 'checkout', '呼び出し側', 'blue', 64) +
        K.svc('msv-cb-p', 620, 210, 160, 'payments', '', 'red', 64) +
        ['CLOSED', 'OPEN', 'HALF-OPEN'].map(function (s, i) {
          return I('msv-cb-st' + i, SX[i], 84, '<div class="msv-t">' + s + '</div>', { w: 130, h: 52, cls: 'card msv-svc gray hidden' });
        }).join('') +
        K.label('msv-cb-tl', 20, 210, 'ブレーカーを通るリクエスト') +
        reqs.map(function (r, i) { return I(r, 20 + (i % 5) * 118, 232 + Math.floor(i / 5) * 34, '', { cls: 'msv-msg gray hidden' }); }).join('') +
        I('msv-cb-ro', 220, 80, '', { w: 300, cls: 'msv-ro hidden' }) +
        I('msv-cb-bo', 220, 150, '<span class="msv-seg blue" style="display:inline-block;width:24px"></span> <span class="msv-seg blue" style="display:inline-block;width:48px"></span> <span class="msv-seg blue" style="display:inline-block;width:96px"></span>', { w: 300, cls: 'hidden' }) +
        I('msv-cb-fb', 20, 160, 'フォールバック:「支払い処理中 — メールでお知らせします」', { cls: 'msv-msg gray hidden' }) +
        K.note('msv-cb-n', 20, 310, 560) +
        K.moral('msv-cb-moral', 'すぐ失敗し、間隔を空け、弱ったサービスに回復の余地を与える'),
      steps: K.steps(render, [
        [[0], 'payments が遅くなります。checkout は制限なしに待ち、すぐに <b>200 スレッド</b>が止まります。checkout も落ちたのと同じです。'],
        [[13, 14], 'すべてのリモート呼び出しに<b>タイムアウト</b>を設定します(ここでは例として 0.8 秒)。遅い応答は、すぐ処理できるエラーに変わります。'],
        [[0, 1, 2], '安全な(冪等な)呼び出しだけを、<b>指数バックオフ</b>と<b>ジッター</b>付きでリトライします。'],
        [[3], '無制限のリトライは<b>リトライストーム</b>です: ' + K.comma(RPS) + ' req/s が、苦しんでいるサービスへの ' + K.comma(LOAD) + ' req/s に変わります。', function (a) { a.flash('msv-cb-ro', 'shake'); }],
        [[4, 5, 6, 7, 15, 16, 17, 18, 19], '<b>サーキットブレーカー</b>が呼び出しを包みます。5 回連続で失敗すると<b>開き</b>ます。', function (a) { a.flash('msv-cb-st1'); }],
        [[9, 10, 11], 'OPEN: 呼び出しは payments に届かず<b>即座に失敗</b>し、checkout はフォールバックを表示します。', function (a) { a.flash('msv-cb-fb'); }],
        [[12], 'クールダウン ' + COOL + ' 秒後、ブレーカーは <b>HALF-OPEN</b> になり、試行の呼び出しを 1 つだけ通します。', function (a) { a.flash('msv-cb-st2'); }],
        [[20, 21, 22], '試行が成功したので<b>閉じ</b>、通常の呼び出しが再開します。', function (a) { a.flash('msv-cb-st0'); }],
        [[8], 'タイムアウト、ジッター付きバックオフ、ブレーカーで、一つの障害が広がるのを防ぎます。', null, 4000]
      ])
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'saga-pattern': {
      facts: [
        ['サガ', 'ローカルトランザクションの連続で、それぞれに補償アクションがある'],
        ['補償', '以前のステップを取り消すビジネスアクション(返金、キャンセル、解放)— データベースのロールバックではない'],
        ['オーケストレーション', '調整役が各サービスに次の作業を指示し、サガの状態を追跡する'],
        ['コレオグラフィー', '各サービスがイベントを聞き、自分の次のステップを決める。調整役はいない'],
        ['2 フェーズコミット(2PC)', '複数のデータベースにまたがる 1 トランザクションのためのプロトコル。ブロックし結合を強めるため、マイクロサービス間ではほとんど使われない']
      ],
      pitfalls: [
        '本当には取り消せない補償: 送信済みのメールは削除できず、フォローのメールが必要です。',
        '他のサービスから途中の状態(PENDING)が見えることを忘れる。UI とルールをそれに合わせて設計しましょう。',
        '冪等でないステップ: オーケストレーターはリトライするので、各ステップと各補償は繰り返しても安全でなければなりません。',
        '誰も追跡できない長いコレオグラフィーの連鎖。流れが大きくなったらオーケストレーションに切り替えましょう。'
      ],
      uses: [
        'EC の注文 → 支払い → 在庫 → 配送の流れ。',
        '航空券・ホテル・レンタカーを予約し、一つでも失敗したら解放する旅行予約。'
      ],
      interview: [
        { q: 'オーケストレーションかコレオグラフィーか?', a: 'コレオグラフィーは少ないステップならシンプルで疎結合です。オーケストレーションは流れを一か所にまとめるので、長いサガや分岐するサガを理解・監視・変更しやすくなります。中核の業務フローにはオーケストレーションを使うチームが多いです。' },
        { q: 'なぜ分散トランザクションを使わないのですか?', a: '2 フェーズコミットは待つ間サービスをまたいでリソースをロックし、全参加者の対応が必要で、全員が互いの可用性に依存します。サガは独立性と引き換えに一時的な不整合を受け入れます。' }
      ]
    },
    'transactional-outbox': {
      facts: [
        ['デュアルライト', '共有トランザクションなしで 2 つのシステム(データベースとブローカー)に書き込むこと。食い違うことがある'],
        ['アウトボックステーブル', 'サービス自身のデータベースにあるテーブル。データと同じトランザクションでイベントを保存する'],
        ['リレー', '未送信のアウトボックス行を発行し、送信済みにするプロセス'],
        ['CDC', '変更データキャプチャ: データベースのログからコミット済みの変更を読む(例: Debezium)']
      ],
      pitfalls: [
        'データベーストランザクションの中で発行する: その後コミットが失敗しても、イベントはもう出ています。',
        'リレーに exactly-once を期待する: 2 回発行することがあるので、コンシューマーは重複を除く必要があります。',
        'アウトボックスを増え続けるままにする: 送信済みの行は削除かアーカイブしましょう。',
        '調整なしに複数のリレーを動かし、イベントの順序が入れ替わったり増えたりする。'
      ],
      uses: [
        'データを変え、他に知らせる必要があるあらゆるサービス: 注文、支払い、ユーザー登録。',
        'サガの発行側。各ステップのイベントが失われないようにする。'
      ],
      interview: [
        { q: 'アウトボックスパターンはどんな問題を解決しますか?', a: 'デュアルライト問題です。データの保存とイベントの発行は、一部だけ失敗しうる 2 つの操作です。同じローカルトランザクションでイベントをアウトボックステーブルに書けばアトミックになり、その後リレーが発行します。' },
        { q: 'アウトボックスはコンシューマーに何を保証しますか?', a: 'at-least-once 配信です。コミットされたイベントは必ずいずれ発行されますが、複数回になることもあります。コンシューマーは冪等性で対処します。' }
      ]
    },
    'circuit-breaker': {
      facts: [
        ['タイムアウト', 'リモート呼び出しを失敗とみなすまでに待つ最長時間'],
        ['指数バックオフ', '失敗するたびに待ち時間を延ばす(0.1、0.2、0.4 秒 …)、上限あり'],
        ['ジッター', 'クライアントが同時にリトライしないよう、待ち時間に加えるランダムさ'],
        ['サーキットブレーカー', '失敗が続くと CLOSED → OPEN、即座に失敗、HALF-OPEN で試行、成功すれば CLOSED'],
        ['バルクヘッド', '依存先ごとにプール(スレッド、接続)を分け、一つがすべてを使い切れないようにする']
      ],
      pitfalls: [
        'タイムアウトがまったくない、または数十秒のデフォルト: スレッドが積み上がり、呼び出し元も落ちます。',
        'すべての層でリトライする: 3 層それぞれで 3 回リトライすると、1 リクエストが数十回の呼び出しになりえます。',
        '冪等でない呼び出し(請求)を冪等キーなしでリトライする。',
        'フォールバックのないブレーカー: 開いている間ユーザーに何を見せるか決めておきましょう。'
      ],
      uses: [
        '決済ゲートウェイ、配送 API などの外部サービスへの呼び出し。',
        'これらのポリシーを一貫して加えるサービスメッシュやクライアントライブラリ(例: Java の Resilience4j)。'
      ],
      interview: [
        { q: 'なぜバックオフにジッターを加えるのですか?', a: 'ジッターがないと、同じ瞬間に失敗した多くのクライアントが同じ瞬間にリトライし、サービスに波のように押し寄せます。ランダムなジッターがリトライを分散させます。' },
        { q: 'サーキットブレーカーの HALF-OPEN とは何ですか?', a: 'OPEN の期間の後、ブレーカーは限られた数の試行呼び出しを通します。成功すれば閉じ、失敗すれば再び開くので、まだ弱っているサービスにトラフィックが殺到しません。' }
      ]
    }
  });
})();
