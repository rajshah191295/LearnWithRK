/* Distributed Systems track: Real world lessons (level 'pro'): outbox and saga for orders, a retry-storm
 * incident, Tokyo-Osaka disaster recovery.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code` (found by text with at()).
 * Every step calls D(a, k), which paints the full end state of step k, so jumping lands on the same picture
 * as playback. Every class and id starts with tdistribute- (CSS: core.css shared + realworld.css).
 * People, companies and figures are fictional examples; latencies and lags are example values, not
 * measurements of any real provider. Numbers on stage come from the fixed data below; a check throws if
 * they drift. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'tdistribute-';
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var noteBox = function (id, x, y, w) { return I(id, x, y, '<span id="' + id + 't"></span>', { w: w, cls: P + 'note gray hidden' }); };
  var note = function (a, id, t, html) { a.show(id); tone(a, id, t); a.text(id + 't', html); };
  var comma = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var painter = function (all) {
    return function (a, shown) {
      var on = shown.filter(Boolean);
      var off = all.filter(function (id) { return on.indexOf(id) < 0; });
      if (off.length) a.hide(off);
      if (on.length) a.show(on);
    };
  };
  var finder = function (code) {
    return function () {
      var out = [];
      [].slice.call(arguments).forEach(function (t) {
        var i = code.findIndex(function (l) { return l.indexOf(t) >= 0; });
        if (i < 0) throw new Error('distributed-systems: no code line ' + t);
        out.push(i);
      });
      return out;
    };
  };
  var card = function (id, x, y, w, head, sub) {
    return I(id, x, y, '<div class="hd">' + head + '</div>' + (sub ? '<div class="' + P + 'sub">' + sub + '</div>' : '') +
      '<div class="' + P + 'val" id="' + id + 'v">–</div>', { w: w, cls: 'card gray ' + P + 'node hidden' });
  };
  var S = [];

  /* ======================= 10. Orders: outbox and saga ======================= */
  var OS_AMT = 4800, OS_AGE = 60;
  if (OS_AMT !== 4800 || OS_AGE !== 60) throw new Error('ds-outbox-saga: data');
  var osCode = [
    '# Hanamaru Market · place an order safely',
    'def place_order(db, order):',
    '    with db.transaction():                  # one local transaction',
    '        db.insert("orders", order, status="PENDING")',
    '        db.insert("outbox", event_id=new_id(),',
    '                  type="OrderPlaced", payload=order)',
    '',
    'def relay(db, broker):                      # runs every second',
    '    for ev in db.select("outbox", sent=False, limit=100):',
    '        broker.publish(ev)                  # may repeat after a crash',
    '        db.update("outbox", ev.event_id, sent=True)',
    '',
    'SAGA = [("reserve_stock", "release_stock"),',
    '        ("charge_card",   "refund_card"),',
    '        ("create_label",  "cancel_label")]',
    '',
    'def run_saga(order):',
    '    done = []',
    '    for step, undo in SAGA:',
    '        if not call(step, order):           # e.g. card declined',
    '            for u in reversed(done): call(u, order)',
    '            return "CANCELLED"',
    '        done.append(undo)',
    '    return "CONFIRMED"'
  ];
  var osAt = finder(osCode);
  var osIds = ['or', 'db', 'rl', 'bk', 'inv', 'pay', 'shp'].map(function (s) { return P + 'os-' + s; });
  var osWires = range(6).map(function (i) { return P + 'os-w' + (i + 1); });
  var osAll = osWires.concat([P + 'os-n', P + 'os-ops', P + 'os-moral']).concat(osIds);
  var osPaint = painter(osAll);
  var osD = function (a, k) {
    var sh = [P + 'os-or', P + 'os-db', P + 'os-bk'];
    var v = { or: '注文 #5001 · 保留中', db: 'orders: #5001', rl: '待機中', bk: '稼働中', inv: '在庫 12', pay: '–', shp: '–' };
    var t = { or: 'blue', db: 'blue', rl: 'gray', bk: 'gray', inv: 'gray', pay: 'gray', shp: 'gray' };
    if (k === 0) { v.bk = 'OrderPlaced #5001'; t.bk = 'green'; }
    if (k === 1) { v.bk = '<b>停止中</b>: 発行に失敗'; t.bk = 'red'; v.inv = '#5001 を知らない'; t.inv = 'red'; t.or = 'red'; }
    if (k >= 2) { v.db = 'orders: #5001<br>outbox: evt-77（未送信）'; t.db = 'green'; sh.push(P + 'os-rl'); }
    if (k === 2) { v.bk = '停止'; t.bk = 'red'; }
    if (k === 3) { v.db = 'orders: #5001<br>outbox: evt-77（送信済み）'; v.rl = 'evt-77 を発行'; t.rl = 'green'; v.bk = 'evt-77'; t.bk = 'green'; }
    if (k === 4) { v.db = 'orders: #5001<br>outbox: evt-77（未送信！）'; v.rl = 'クラッシュ、evt-77 を再発行'; t.rl = 'amber'; v.bk = 'evt-77, evt-77'; t.bk = 'amber'; v.inv = 'evt-77 は既出: スキップ'; t.inv = 'green'; }
    if (k >= 5) { v.db = 'orders: #5001<br>outbox: evt-77（送信済み）'; v.rl = '待機中'; v.bk = 'サーガのイベント'; t.bk = 'gray'; }
    if (k >= 5) sh.push(P + 'os-inv', P + 'os-pay', P + 'os-shp');
    if (k === 4) sh.push(P + 'os-inv');
    if (k === 1) sh.push(P + 'os-inv');
    if (k === 5 || k === 7) { v.inv = '1 個確保（在庫 11）'; t.inv = 'green'; v.pay = '請求済み ¥' + comma(OS_AMT); t.pay = 'green'; v.shp = 'ラベル作成済み'; t.shp = 'green'; v.or = '注文 #5001 · 確定'; t.or = 'green'; }
    if (k === 6 || k >= 8) { v.inv = '1 個戻した（在庫 12）'; t.inv = 'amber'; v.pay = 'カード拒否'; t.pay = 'red'; v.shp = '未着手'; t.shp = 'gray'; v.or = '注文 #5001 · キャンセル'; t.or = 'amber'; }
    if (k === 8) sh.push(P + 'os-ops');
    ['or', 'db', 'rl', 'bk', 'inv', 'pay', 'shp'].forEach(function (s) { a.text(P + 'os-' + s + 'v', v[s]); tone(a, P + 'os-' + s, t[s]); });
    var nt = [
      ['blue', 'Hanamaru Market の年末セール。注文サービスは注文を<b>保存</b>し、他のサービスに<b>伝える</b>必要があります。2 つのシステムへの 2 つの書き込みです。'],
      ['red', '注文は保存されたものの、ブローカーが落ちていて発行に失敗します。在庫は確保されず、誰も気づきません。これが<b>二重書き込み問題</b>です。'],
      ['green', '<b>アウトボックスパターン</b>: 注文とイベントを、1 つのローカルトランザクションで<b>同じデータベース</b>に書きます。両方保存されるか、どちらもされないかです。'],
      ['green', '<b>リレー</b>が未送信のアウトボックス行を読み、ブローカーが動いているときに発行して、送信済みにします。何も失われません。'],
      ['amber', '発行と記録の間でリレーがクラッシュすると、もう一度発行します。コンシューマーは<b>イベント ID で重複を除く</b>ので、繰り返しても害はありません。'],
      ['green', '次は<b>サーガ</b>です。各サービスの中で行うローカルなステップの連鎖です。在庫を確保し、次の額を請求します: ¥' + comma(OS_AMT) + '、そしてラベルを作成します。注文確定です。'],
      ['amber', 'カードが拒否されます。サーガは完了したステップの<b>補償処理</b>を逆順に実行します。在庫を戻し、注文をキャンセルします。発送も請求もありません。'],
      ['purple', 'サービスをまたぐ 1 つの大きなトランザクションにしないのはなぜでしょうか。各サービスは自分のデータベースを持ち、注文ごとにネットワーク越しにロックを持つのは遅くて壊れやすいからです。サーガは代わりに短い<b>中間状態</b>（保留中）を受け入れます。'],
      null
    ];
    if (k <= 7) { sh.push(P + 'os-n'); note(a, P + 'os-n', nt[k][0], nt[k][1]); }
    sh.push(osWires[0]);
    if (k >= 2) sh.push(osWires[1], osWires[2]);
    if (sh.indexOf(P + 'os-inv') >= 0) sh.push(osWires[3]);
    if (k >= 5) sh.push(osWires[4], osWires[5]);
    if (k >= 9) sh.push(P + 'os-moral');
    osPaint(a, sh);
  };
  S.push({
    level: 'pro', id: 'ds-outbox-saga', title: '注文: アウトボックスとサーガ', pillar: '実務', file: 'orders.py',
    tag: 'アウトボックスで保存と発行を<b>一緒に</b>行い、複数サービスの処理は補償付きのローカルなステップからなる<b>サーガ</b>で実行します。',
    code: osCode.join('\n'),
    html: svg(wire(P + 'os-w1', 'M 105 108 L 105 140', { cls: 'drawn hidden' }) + wire(P + 'os-w2', 'M 196 196 L 226 196', { cls: 'drawn hidden' }) +
        wire(P + 'os-w3', 'M 366 180 L 396 130', { cls: 'drawn hidden' }) + wire(P + 'os-w4', 'M 546 110 L 586 70', { cls: 'drawn hidden' }) +
        wire(P + 'os-w5', 'M 546 120 L 586 170', { cls: 'drawn hidden' }) + wire(P + 'os-w6', 'M 546 130 L 586 270', { cls: 'drawn hidden' })) +
      card(P + 'os-or', 20, 30, 196, '注文サービス') +
      card(P + 'os-db', 20, 144, 176, '注文 DB') +
      card(P + 'os-rl', 230, 160, 136, 'リレー') +
      card(P + 'os-bk', 400, 80, 146, 'ブローカー') +
      card(P + 'os-inv', 590, 30, 192, '在庫') +
      card(P + 'os-pay', 590, 134, 192, '決済') +
      card(P + 'os-shp', 590, 238, 192, '配送') +
      noteBox(P + 'os-n', 20, 300, 550) +
      I(P + 'os-ops', 20, 270, '<div class="hd">本番での運用</div><div class="' + P + 'sub">最も古い未送信のアウトボックス行が次より古くなったら通知: <b>' + OS_AGE + ' s</b></div>' +
        '<div class="' + P + 'sub">失敗したサーガのステップはデッドレターへ。注文ページには保留中を正直に表示</div><div class="' + P + 'sub">送信済みのアウトボックス行は数日後に削除</div>', { w: 550, cls: 'card purple ' + P + 'node hidden' }) +
      moral(P + 'os-moral', '保存と発行は 1 つのトランザクションで。取り消しはロックではなく補償で'),
    steps: [
      { line: osAt('def place_order'), say: 'Hanamaru Market の注文サービスは注文 #5001 を保存し、在庫・決済・配送が動けるよう <b>OrderPlaced</b> を知らせます。', run: function (a) { osD(a, 0); }, wait: 3400 },
      { line: osAt('def place_order'), say: '保存と発行は別々の 2 つのシステムです。1 つ目が成功した後で 2 つ目が失敗すると、注文は存在するのに<b>誰もそれを知りません</b>。', run: function (a) { osD(a, 1); a.flash(P + 'os-bk', 'shake'); }, wait: 3800 },
      { line: osAt('with db.transaction', 'db.insert("orders"', 'db.insert("outbox"'), say: '<b>アウトボックス</b>による解決: 注文と<b>同じトランザクション</b>で、イベントをアウトボックステーブルに挿入します。ブローカーが落ちていても、イベントは安全に待ちます。', run: function (a) { osD(a, 2); }, wait: 3800 },
      { line: osAt('def relay', 'broker.publish(ev)', 'db.update("outbox"'), say: '小さな<b>リレー</b>が未送信の行を発行し、送信済みにします。ブローカーが戻ればイベントは送られます。', run: function (a) { osD(a, 3); a.send(P + 'os-rl', P + 'os-bk', 'evt-77', 'ok'); }, wait: 3400 },
      { line: osAt('may repeat after a crash'), say: 'リレーは <b>at-least-once</b> 配信です。クラッシュ後に evt-77 をもう一度送るかもしれません。在庫サービスはイベント ID を覚えていて、繰り返しを飛ばします。', run: function (a) { osD(a, 4); }, wait: 3800 },
      { line: osAt('SAGA = [', 'def run_saga', 'done.append(undo)'), say: 'その後、注文は<b>サーガ</b>として進みます。各サービスが自分のローカルなステップを行い、次のイベントを出します。3 つとも成功: 注文確定です。', run: function (a) { osD(a, 5); a.send(P + 'os-bk', P + 'os-inv', '1', ''); a.send(P + 'os-bk', P + 'os-pay', '2', ''); a.send(P + 'os-bk', P + 'os-shp', '3', ''); }, wait: 3800 },
      { line: osAt('if not call(step', 'for u in reversed(done)', 'return "CANCELLED"'), say: '今度はカードが<b>拒否</b>されます。サーガはすでに起きたことを逆順に取り消します。在庫を戻し、次に注文をキャンセルします。', run: function (a) { osD(a, 6); a.flash(P + 'os-pay', 'shake'); }, wait: 4000 },
      { line: osAt('status="PENDING"'), say: 'サービスをまたぐ分散ロックも 2 フェーズコミットもありません。代償は目に見える<b>中間状態</b>なので、UI は保留中を正直に表示します。', run: function (a) { osD(a, 7); }, wait: 4000 },
      { line: osAt('def relay'), say: '本番では、<b>最も古い未送信アウトボックス行の経過時間</b>を監視します。60 秒を超えたら、リレーかブローカーが止まっています。担当者を呼びます。', run: function (a) { osD(a, 8); }, wait: 3600 },
      { line: osAt('return "CONFIRMED"'), say: '「保存して伝える」にはアウトボックス、「複数サービスで 1 つの業務処理」にはサーガ。どちらも繰り返しと故障を前提にしています。', run: function (a) { osD(a, 9); }, wait: 3600 }
    ]
  });

  /* ======================= 11. Incident: the retry storm ======================= */
  var RS_BASE = 1000, RS_CAP = 1500, RS_RET = 3, RS_BUD = 0.10;
  var RS_ONE = RS_BASE * (1 + RS_RET), RS_TWO = RS_BASE * Math.pow(1 + RS_RET, 2), RS_AFTER = Math.round(RS_BASE * (1 + RS_BUD));
  var RS_MIN = ['19:58', '19:59', '20:00', '20:01', '20:02', '20:03', '20:04', '20:05', '20:06'];
  var RS_RPS = [1000, 1000, 1900, 4000, 4000, 4000, 1100, 1000, 1000];
  var RS_MAX = 4000;
  if (RS_ONE !== 4000 || RS_TWO !== 16000 || RS_AFTER !== 1100 || Math.round(100 * RS_BASE / RS_CAP) !== 67 ||
    Math.round(100 * RS_ONE / RS_CAP) !== 267 || Math.max.apply(null, RS_RPS) !== RS_MAX || RS_RPS[6] !== RS_AFTER) throw new Error('ds-retry-storm: data');
  var rsCode = [
    '# Yamabiko Travel · postmortem maths for the 20:00 sale',
    'BASE, CAPACITY = 1000, 1500     # requests/s reaching inventory',
    'RETRIES = 3                     # per layer, no backoff (before)',
    '',
    'per_layer = 1 + RETRIES         # one try + three retries',
    'print(BASE * per_layer)         # 4000: the API retries alone',
    'print(BASE * per_layer ** 2)    # 16000: the app AND the API retry',
    '',
    'BUDGET = 0.10                   # retries ≤ 10% of requests (after)',
    'print(BASE * (1 + BUDGET))      # 1100: below capacity',
    '',
    'class Breaker:',
    '    def __init__(self):',
    '        self.state, self.fails, self.calls = "closed", 0, 0',
    '    def allow(self):',
    '        return self.state != "open"     # open: fail fast, no call',
    '    def record(self, ok):',
    '        self.calls += 1; self.fails += (not ok)',
    '        if self.calls >= 20 and self.fails / self.calls > 0.5:',
    '            self.state = "open"         # try half-open after 30 s'
  ];
  var rsAt = finder(rsCode);
  var rsCol = RS_MIN.map(function (m, i) { return P + 'rs-c' + i; });
  var rsSvc = ['app', 'api', 'inv', 'db'].map(function (s) { return P + 'rs-' + s; });
  var rsWires = [P + 'rs-w1', P + 'rs-w2', P + 'rs-w3'];
  var rsAll = rsWires.concat([P + 'rs-cap', P + 'rs-n', P + 'rs-pm', P + 'rs-moral', P + 'rs-ch']).concat(rsCol, rsSvc);
  var rsPaint = painter(rsAll);
  var rsD = function (a, k) {
    var sh = rsSvc.concat([P + 'rs-ch', P + 'rs-cap'], rsWires);
    var nCol = [2, 3, 4, 4, 6, 6, 7, 9, 9, 9][k];
    var v = { app: '再試行なし', api: '再試行 3 回', inv: '1,000 req/s · 67%', db: '80 ms' };
    var t = { app: 'blue', api: 'blue', inv: 'green', db: 'green' };
    if (k === 0) v.api = '再試行 3 回、バックオフなし';
    if (k === 1) { v.db = '2,500 ms: 遅い'; t.db = 'red'; v.inv = 'タイムアウト発生'; t.inv = 'amber'; }
    if (k === 2) { v.db = '遅い'; t.db = 'red'; v.inv = comma(RS_ONE) + ' req/s · 267%'; t.inv = 'red'; v.api = '再試行 3 回 → ×4'; t.api = 'red'; }
    if (k === 3) { v.db = '遅い'; t.db = 'red'; v.inv = '最大 ' + comma(RS_TWO) + ' req/s'; t.inv = 'red'; v.api = '×4'; t.api = 'red'; v.app = '再試行 3 回 → ×4'; t.app = 'red'; }
    if (k === 4) { v.db = '80 ms: 回復'; t.db = 'green'; v.inv = comma(RS_ONE) + ' req/s · まだ停止中'; t.inv = 'red'; v.api = '×4'; t.api = 'red'; v.app = '×4'; t.app = 'red'; }
    if (k >= 5) { v.app = '再試行なし'; v.api = 'バックオフ + ジッター'; t.api = 'green'; }
    if (k >= 6) v.api = '予算 10%';
    if (k >= 7) { v.api = '予算 10% · ブレーカー'; v.inv = comma(RS_AFTER) + ' req/s · 73%'; t.inv = 'green'; }
    if (k === 5 || k === 6) { v.inv = comma(RS_ONE) + ' req/s → 減少中'; t.inv = 'amber'; }
    if (k === 6) { v.inv = '最大 ' + comma(RS_AFTER) + ' req/s'; t.inv = 'green'; }
    ['app', 'api', 'inv', 'db'].forEach(function (s) { a.text(P + 'rs-' + s + 'v', v[s]); tone(a, P + 'rs-' + s, t[s]); });
    RS_RPS.forEach(function (r, i) {
      var id = rsCol[i];
      if (i < nCol) {
        sh.push(id);
        a.css(id + 'c', 'height', Math.round(100 * r / RS_MAX) + '%');
        tone(a, id, r > RS_CAP ? 'red' : 'green');
      }
    });
    var nt = [
      ['blue', 'Yamabiko Travel、19:58。在庫サービスは 1,000 req/s を受け、1,500 まで処理できます。API は失敗した呼び出しを、バックオフなしですぐに 3 回再試行します。'],
      ['amber', '20:00: セールのメールが届き、在庫データベースが 80 ms から 2,500 ms に遅くなります。呼び出しが<b>タイムアウト</b>し始めます。'],
      ['red', 'タイムアウトはすべて、さらに 3 回再試行されます。在庫サービスには最大 <b>4 × 1,000 = 4,000 req/s</b>、能力の 267% が届き、健全な呼び出しまで失敗します。'],
      ['red', 'モバイルアプリ<b>も</b> 3 回再試行します。2 つの層の再試行は掛け算になります: 4 × 4 = <b>16 倍</b>、最大 16,000 req/s。'],
      ['red', '20:02: データベースは回復したのに、在庫サービスは落ちたままです。再試行だけで過負荷が続いています: <b>メタステーブル障害</b>です。自然には治りません。'],
      ['green', '対策 1: 再試行は<b>1 つの層だけ</b>（API）で、指数バックオフとジッター付きで行います。アプリは再試行せず「もう一度お試しください」と表示します。'],
      ['green', '対策 2: <b>再試行予算</b>。再試行で増やせるトラフィックは最大 10% です: 1,000 × 1.1 = 1,100 req/s で、悪い 1 分間でも能力を下回ります。'],
      ['green', '対策 3: 最近の呼び出しの半分以上が失敗したら<b>サーキットブレーカー</b>が呼び出しを止め、在庫サービスは 503 + Retry-After で<b>負荷を落とします</b>。グラフは 20:04 に平らになります。'],
      null
    ];
    if (k <= 7) { sh.push(P + 'rs-n'); note(a, P + 'rs-n', nt[k][0], nt[k][1]); }
    if (k === 8) sh.push(P + 'rs-pm');
    if (k >= 9) sh.push(P + 'rs-moral');
    rsPaint(a, sh);
  };
  S.push({
    level: 'pro', id: 'ds-retry-storm', title: 'インシデント: 再試行の嵐', pillar: '実務', file: 'postmortem.py',
    tag: '上限のない再試行は、遅いデータベースを、それより長く続く障害に変えます。<b>再試行予算</b>、<b>バックオフ</b>、<b>サーキットブレーカー</b>が嵐を止めます。',
    code: rsCode.join('\n'),
    html: svg(wire(P + 'rs-w1', 'M 180 60 L 202 60', { cls: 'drawn hidden' }) + wire(P + 'rs-w2', 'M 372 60 L 394 60', { cls: 'drawn hidden' }) + wire(P + 'rs-w3', 'M 584 60 L 606 60', { cls: 'drawn hidden' })) +
      card(P + 'rs-app', 20, 20, 160, 'モバイルアプリ') +
      card(P + 'rs-api', 206, 20, 166, 'API') +
      card(P + 'rs-inv', 398, 20, 186, '在庫') +
      card(P + 'rs-db', 610, 20, 170, '在庫 DB') +
      I(P + 'rs-ch', 20, 130, '<span class="' + P + 'lbl">在庫サービスに届く req/s · 能力の線 1,500</span>', { w: 500, h: 20, cls: 'hidden' }) +
      rsCol.map(function (id, i) {
        return I(id, 30 + i * 54, 160, '<div class="' + P + 'colwrap" style="position:relative;height:160px"><i class="' + P + 'col" id="' + id + 'c"></i></div><div class="' + P + 'axis">' + RS_MIN[i] + '</div>', { w: 40, cls: 'green hidden' });
      }).join('') +
      I(P + 'rs-cap', 24, 160 + Math.round(160 * (1 - RS_CAP / RS_MAX)), '', { w: 494, h: 0, cls: 'hidden', style: 'border-top:2px dashed var(--amber)' }) +
      noteBox(P + 'rs-n', 540, 130, 242) +
      I(P + 'rs-pm', 540, 130, '<div class="hd">非難しないポストモーテム</div><div class="' + P + 'sub">影響: 20:00–20:04、予約が失敗</div>' +
        '<div class="' + P + 'sub">原因: 2 層での再試行、予算なし</div><div class="' + P + 'sub">対応（担当、期日）: クライアントライブラリに再試行予算、在庫呼び出しにブレーカー、遅いデータベースでの負荷試験</div>', { w: 242, cls: 'card purple ' + P + 'node hidden' }) +
      moral(P + 'rs-moral', '再試行は 1 つの層で、予算内で。望みがなければ素早く失敗する'),
    steps: [
      { line: rsAt('BASE, CAPACITY', 'RETRIES = 3'), say: '20:00 のタイムセール前の Yamabiko Travel: 在庫サービスは能力の 67% で動き、API は失敗をすべてすぐに 3 回再試行します。', run: function (a) { rsD(a, 0); }, wait: 3600 },
      { line: rsAt('RETRIES = 3'), say: 'セールが始まり、在庫データベースが遅くなります。リクエストが<b>タイムアウト</b>し始めます。', run: function (a) { rsD(a, 1); a.flash(rsSvc[3], 'shake'); }, wait: 3200 },
      { line: rsAt('per_layer =', 'print(BASE * per_layer)'), say: 'タイムアウトのたびに呼び出しが 3 回増えます。在庫サービスの負荷は <b>4,000 req/s</b> に跳ね上がって能力をはるかに超え、すべてが失敗し始めます。', run: function (a) { rsD(a, 2); }, wait: 3600 },
      { line: rsAt('print(BASE * per_layer ** 2)'), say: 'アプリも再試行するので、層ごとに<b>掛け算</b>になります。最悪の場合、ユーザーの操作 1 回につき 16 回の呼び出しです。', run: function (a) { rsD(a, 3); }, wait: 3400 },
      { line: rsAt('print(BASE * per_layer)'), say: '20:02 にデータベースは回復しますが、在庫サービスは落ちたままです。嵐が自分自身を養っています: <b>メタステーブル障害</b>です。', run: function (a) { rsD(a, 4); }, wait: 3800 },
      { line: rsAt('RETRIES = 3'), say: '1 つ目の対策: 再試行は<b>1 つの層</b>だけに置き、指数バックオフとジッターを付けます。', run: function (a) { rsD(a, 5); }, wait: 3200 },
      { line: rsAt('BUDGET = 0.10', 'print(BASE * (1 + BUDGET))'), say: '2 つ目の対策: <b>再試行予算</b>で再試行を通常の呼び出しの 10% に抑えるので、最悪でも 1,100 req/s です。', run: function (a) { rsD(a, 6); }, wait: 3600 },
      { line: rsAt('class Breaker', 'return self.state != "open"', 'self.state = "open"'), say: '3 つ目の対策: ほとんどの呼び出しが失敗したら<b>サーキットブレーカー</b>が素早く失敗させ、サーバーは明確な 503 で<b>負荷を落とします</b>。システムは数分で回復します。', run: function (a) { rsD(a, 7); }, wait: 4000 },
      { line: rsAt('# Yamabiko Travel'), say: 'チームは<b>非難しないポストモーテム</b>を書きます。時系列、影響、原因、担当と期日付きの対応項目。誰かを責めることはしません。', run: function (a) { rsD(a, 8); }, wait: 3800 },
      { line: rsAt('BUDGET = 0.10'), say: '再試行は用量のある薬です。多すぎたり、あちこちで使いすぎたりすると、それ自体が障害になります。', run: function (a) { rsD(a, 9); }, wait: 3600 }
    ]
  });

  /* ======================= 12. Tokyo-Osaka disaster recovery ======================= */
  var DR_PEAK = 400, DR_LOCAL = 3, DR_RTT = 10, DR_LAG = 1, DR_BUDGET = 50, DR_RTO = 15, DR_LINK = 30;
  var DR_RISK = DR_PEAK * DR_LAG, DR_SYNC = DR_LOCAL + DR_RTT;
  if (DR_RISK !== 400 || DR_SYNC !== 13 || !(DR_SYNC <= DR_BUDGET) || DR_RTO !== 15) throw new Error('ds-tokyo-osaka: data');
  var drCode = [
    '# Sakura Points · Tokyo primary, Osaka standby (example figures)',
    'PEAK_WRITES = 400        # writes per second at peak',
    'LOCAL_MS = 3             # commit inside Tokyo',
    'RTT_MS = 10              # Tokyo ⇄ Osaka round trip (example)',
    'LAG_S = 1.0              # typical async replication lag (example)',
    'BUDGET_MS = 50           # write latency the app can afford',
    '',
    'async_at_risk = PEAK_WRITES * LAG_S       # 400 writes',
    'sync_latency = LOCAL_MS + RTT_MS          # 13 ms, RPO = 0',
    'print(async_at_risk, sync_latency, sync_latency <= BUDGET_MS)',
    '',
    'def on_osaka_link_down(seconds_down):',
    '    if seconds_down > 30:                  # agreed with the business',
    '        switch_to_async()',
    '        page_on_call("RPO > 0 until the link is back")',
    '',
    'HOME = {"user-1001": "tokyo", "user-1002": "osaka"}   # option C',
    'def region_for(user):',
    '    return HOME[user]        # each user writes in one region only'
  ];
  var drAt = finder(drCode);
  var drIds = ['tk', 'os', 'tapp', 'tdb', 'odb', 'oapp', 'rep', 'tst', 'ost'].map(function (s) { return P + 'dr-' + s; });
  var drAll = [P + 'dr-n', P + 'dr-tb', P + 'dr-rec', P + 'dr-moral', P + 'dr-w'].concat(drIds);
  var drPaint = painter(drAll);
  var drD = function (a, k) {
    var sh = [];
    var v = { tapp: '稼働中', tdb: 'プライマリ', odb: '–', oapp: 'スタンバイ', tst: '全ユーザー', ost: '空' };
    var t = { tapp: 'blue', tdb: 'blue', odb: 'gray', oapp: 'gray', tk: 'blue', os: 'gray' };
    var rep = '';
    if (k <= 5) sh = sh.concat(drIds);
    if (k === 0) { v.odb = '未構築'; sh.splice(sh.indexOf(P + 'dr-rep'), 1); }
    if (k === 1) { v.odb = 'レプリカ'; t.odb = 'amber'; rep = '非同期 · 遅れ ≈ 1 秒'; v.tst = 'コミット 3 ms'; v.ost = 'ピーク時 ≈ 400 書き込み遅れ'; }
    if (k === 2) { v.tapp = '停止'; v.tdb = '停止'; t.tapp = 'red'; t.tdb = 'red'; t.tk = 'red'; v.odb = '昇格: プライマリ'; t.odb = 'green'; v.oapp = '稼働中'; t.oapp = 'green'; t.os = 'green'; rep = '回線断'; v.tst = '地震の訓練'; v.ost = '15 分で復旧（訓練）'; }
    if (k === 3) { v.odb = 'レプリカ · 同期済み'; t.odb = 'green'; rep = '同期 · +10 ms'; v.tst = 'コミット 3 + 10 = 13 ms'; v.ost = '確定済みの書き込みすべて'; t.tdb = 'green'; }
    if (k === 4) { v.odb = '到達不能'; t.odb = 'red'; rep = '回線断 30 秒'; v.tst = '書き込み待ち… その後非同期へ'; v.ost = '当面 RPO > 0'; t.tdb = 'amber'; }
    if (k === 5) { v.tapp = '稼働中'; v.tdb = '東京のユーザーのプライマリ'; v.odb = '大阪のユーザーのプライマリ'; t.odb = 'blue'; v.oapp = '稼働中'; t.oapp = 'blue'; t.os = 'blue'; rep = '双方向に非同期'; v.tst = 'ホーム: 東京のユーザー'; v.ost = 'ホーム: 大阪のユーザー'; }
    ['tapp', 'tdb', 'odb', 'oapp', 'tst', 'ost'].forEach(function (s) { a.text(P + 'dr-' + s + 'v', v[s]); });
    ['tapp', 'tdb', 'odb', 'oapp', 'tk', 'os'].forEach(function (s) { tone(a, P + 'dr-' + s, t[s]); });
    a.text(P + 'dr-rep', rep);
    tone(a, P + 'dr-rep', k === 2 || k === 4 ? 'red' : k === 3 ? 'green' : 'amber');
    if (k >= 1 && k <= 5) sh.push(P + 'dr-w');
    if (k === 6) sh.push(P + 'dr-tb');
    if (k === 7) sh.push(P + 'dr-rec');
    var nt = [
      ['blue', 'Sakura Points はすべてを<b>東京</b>で動かしています。取締役会が大地震への計画を求めます。まずシステムごとに 2 つの数字を合意します: <b>RPO</b>（どれだけデータを失ってよいか）と <b>RTO</b>（どれだけ止まってよいか）。'],
      ['amber', '案 A: 大阪に<b>非同期</b>のコピー。書き込みは速いまま（3 ms）ですが、コピーは約 1 秒遅れます。毎秒 400 書き込みなら、約 <b>400 件の確定済み書き込み</b>を失いえます。'],
      ['green', 'フェイルオーバー訓練: 東京が「失われた」とします。チームは大阪を昇格させ、トラフィックを移します。訓練で測った RTO は約 <b>15 分</b>。机上だけでなく、定期的に訓練します。'],
      ['green', '案 B: 大阪へ<b>同期</b>。各コミットは往復 1 回を待ちます: 3 + 10 = <b>13 ms</b> で、50 ms の予算内です。確定済みの書き込みについて RPO は 0 です。'],
      ['red', '同期のリスク: 東京–大阪の回線が切れると、書き込みが待たされます。事前にルールを合意します: 30 秒後に非同期へ切り替えてオンコールを呼び、直るまで RPO &gt; 0 を受け入れます。'],
      ['blue', '案 C: <b>アクティブ・アクティブ</b>。各ユーザーにホームリージョンがあり、そこでだけ書き込むので競合が起きません。両リージョンがトラフィックを処理しますが、コストと複雑さは最大です。'],
      ['purple', 'ビジネス側が気にすること、つまりデータ損失・書き込み速度・手間で案を比べます。'],
      ['green', '推奨: お金が関わる<b>ポイント台帳</b>は同期（B）、カタログと検索は非同期（A）、四半期ごとに訓練、手順書は日本語と英語で。'],
      ['purple', '日本での注意点: 両リージョンとも国内なので、データは国内にとどまります。金融機関は <b>FISC</b> の安全対策基準に従うことが多いので、公式の情報源を確認してください。大阪は一部ではなく<b>ピーク全体</b>に耐えられる規模にします。']
    ];
    if (k <= 8) { sh.push(P + 'dr-n'); note(a, P + 'dr-n', nt[k][0], nt[k][1]); }
    if (k >= 9) sh.push(P + 'dr-moral');
    drPaint(a, sh);
  };
  var DR_ROWS = [
    ['A · 非同期', '≈ 1 秒（≈ 400 書き込み）', '3 ms', '低'],
    ['B · 同期', '0', DR_SYNC + ' ms', '中: 回線のリスク'],
    ['C · アクティブ・アクティブ', '片方のリージョンのユーザーで ≈ 1 秒', '3 ms', '高']
  ];
  S.push({
    level: 'pro', id: 'ds-tokyo-osaka', title: '東京–大阪の災害復旧', pillar: '実務', file: 'dr_plan.py',
    tag: '2 つ目のリージョンは「東京が失われたら？」を数字に変えます: <b>RPO</b>、<b>RTO</b>、書き込みの遅延。非同期・同期・アクティブ・アクティブは、それらを異なる形でトレードします。',
    code: drCode.join('\n'),
    html: svg(wire(P + 'dr-w', 'M 332 112 L 468 112', { cls: 'drawn hidden' })) +
      I(P + 'dr-tk', 20, 30, '<span class="' + P + 'lbl">東京リージョン</span>', { w: 320, h: 200, cls: P + 'qbox blue hidden', style: 'padding:6px 10px;border-color:color-mix(in srgb, var(--c) 60%, transparent)' }) +
      I(P + 'dr-os', 460, 30, '<span class="' + P + 'lbl">大阪リージョン</span>', { w: 320, h: 200, cls: P + 'qbox gray hidden', style: 'padding:6px 10px;border-color:color-mix(in srgb, var(--c) 60%, transparent)' }) +
      card(P + 'dr-tapp', 34, 62, 136, 'アプリ') +
      card(P + 'dr-tdb', 184, 62, 144, 'データベース') +
      card(P + 'dr-odb', 474, 62, 144, 'データベース') +
      card(P + 'dr-oapp', 632, 62, 136, 'アプリ') +
      I(P + 'dr-tst', 34, 176, '<span class="' + P + 'val" id="' + P + 'dr-tstv">–</span>', { w: 294, cls: 'hidden' }) +
      I(P + 'dr-ost', 474, 176, '<span class="' + P + 'val" id="' + P + 'dr-ostv">–</span>', { w: 294, cls: 'hidden' }) +
      I(P + 'dr-rep', 340, 124, '', { w: 120, cls: P + 'box amber hidden', style: 'font-size:11px' }) +
      noteBox(P + 'dr-n', 20, 250, 760) +
      I(P + 'dr-tb', 20, 30, '<table><thead><tr><th>案</th><th>RPO（データ損失）</th><th class="r">書き込み遅延</th><th>複雑さ</th></tr></thead><tbody>' +
        DR_ROWS.map(function (r) { return '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td><td class="r">' + r[2] + '</td><td>' + r[3] + '</td></tr>'; }).join('') +
        '</tbody></table><div class="' + P + 'sub" style="margin-top:6px">RTO はどの案でも自動化と訓練しだい。数字はすべて例です</div>', { w: 760, cls: P + 'tbl hidden' }) +
      I(P + 'dr-rec', 20, 30, '<div class="hd">取締役会への計画</div>' +
        '<div class="' + P + 'sub"><b>ポイント台帳</b>: 案 B、RPO 0、RTO 目標 30 分</div>' +
        '<div class="' + P + 'sub"><b>カタログ・検索</b>: 案 A、RPO 約 1 秒、RTO 目標 1 時間</div>' +
        '<div class="' + P + 'sub"><b>四半期ごと</b>: フェイルオーバー訓練を行い、測った RTO を報告</div>' +
        '<div class="' + P + 'sub"><b>回線断のルール</b>: 30 秒後に非同期 + オンコール呼び出し（ビジネス側が承認）</div>', { w: 760, cls: 'card green ' + P + 'node hidden' }) +
      moral(P + 'dr-moral', 'まず RPO と RTO を合意し、システムごとに非同期・同期・アクティブ・アクティブを選ぶ'),
    steps: [
      { line: drAt('# Sakura Points'), say: 'Sakura Points はポイントアプリを 1 つのリージョンで動かしています。大地震でリージョンが止まりうるので、取締役会は<b>災害復旧</b>の計画を求めています。', run: function (a) { drD(a, 0); }, wait: 3800 },
      { line: drAt('LAG_S =', 'async_at_risk ='), say: '最も安い案は、大阪の<b>非同期レプリカ</b>です。書き込みの遅延は増えませんが、東京が突然失われると最後の 1 秒分の書き込みを失います。', run: function (a) { drD(a, 1); }, wait: 4000 },
      { line: drAt('LAG_S ='), say: '<b>フェイルオーバー訓練</b>は希望を数字に変えます。大阪を昇格させ、トラフィックを移し、時間を測ります。ここでは約 15 分かかります。', run: function (a) { drD(a, 2); a.flash(P + 'dr-os'); }, wait: 3800 },
      { line: drAt('RTT_MS =', 'sync_latency =', 'print(async_at_risk'), say: '<b>同期</b>レプリケーションでは、各コミットが大阪も待ちます。3 ms ではなく 13 ms ですが、50 ms の予算に十分収まり、RPO はゼロになります。', run: function (a) { drD(a, 3); }, wait: 4000 },
      { line: drAt('def on_osaka_link_down', 'switch_to_async()', 'page_on_call'), say: 'しかし回線が切れると、同期の書き込みは完了できません。代替策はインシデントの<b>前に</b>決め、ビジネス側の承認をもらっておきます。', run: function (a) { drD(a, 4); a.flash(P + 'dr-rep', 'shake'); }, wait: 4000 },
      { line: drAt('HOME =', 'def region_for', 'return HOME[user]'), say: '案 C は<b>両リージョン</b>を同時に動かします。各ユーザーはホームリージョンでだけ書き込むので、書き込みの競合が起きません。', run: function (a) { drD(a, 5); }, wait: 3800 },
      { line: drAt('print(async_at_risk'), say: '案を並べて比べます。失いうるデータ量、書き込みの遅さ、運用の難しさです。', run: function (a) { drD(a, 6); }, wait: 3800 },
      { line: drAt('BUDGET_MS ='), say: 'すべてに 1 つのルールではなく、<b>システムごと</b>に選びます。お金の台帳には同期、作り直せるデータには非同期です。', run: function (a) { drD(a, 7); }, wait: 4000 },
      { line: drAt('# Sakura Points'), say: '日本では、両リージョンを国内に置くとデータに関する問題に対応しやすくなります。規制業種の企業は業界のガイドラインを確認します。そしてスタンバイは<b>全負荷</b>に耐えなければなりません。', run: function (a) { drD(a, 8); }, wait: 4000 },
      { line: drAt('async_at_risk =', 'sync_latency ='), say: '災害復旧は、RPO・RTO・遅延で表すビジネス上の判断です。訓練で測りましょう。', run: function (a) { drD(a, 9); }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ds-outbox-saga': {
      facts: [['二重書き込み', '共有トランザクションなしに 2 つのシステムへ書くこと。一方が失敗しうる'], ['アウトボックス', 'データと同じトランザクションで書き、後で発行するイベントのテーブル'],
        ['サーガ', '業務処理を、それぞれ補償ステップを持つローカルなステップに分けたもの'], ['補償', '以前のステップを意味的に取り消すステップ（返金、在庫の戻し）'],
        ['オーケストレーションとコレオグラフィー', '中央のコーディネーターがサーガを動かすか、各サービスが互いのイベントに反応するか']],
      pitfalls: ['データベースのコミット前にイベントを発行し、ロールバックされた注文にコンシューマーが反応してしまうこと。', '冪等でない補償処理で、再試行すると 2 回返金してしまうこと。', 'サーガの途中の保留状態が他のユーザーにも見えることを忘れること。'],
      uses: ['在庫・決済・配送サービスにまたがる EC の注文処理。', '旅行予約: キャンセル手順付きの航空券・ホテル・レンタカー。', 'アウトボックステーブルをブローカーへ流す変更データキャプチャ（CDC）ツール。'],
      interview: [{ q: 'アウトボックスパターンは何のためのものですか？', a: 'データベースの更新とイベントの発行を確実に行うためです。両方を 1 つのローカルトランザクションで書き、その後リレーがアウトボックスの行を少なくとも 1 回発行します。' },
        { q: 'サーガはどうやってロールバックしますか？', a: 'トランザクションのようにはロールバックできません。すでに成功したステップに対して、たいてい逆順に補償アクションを実行します。' }]
    },
    'ds-retry-storm': {
      facts: [['再試行の増幅', '再試行する層ごとに負荷が掛け算になる: 層ごとに (1 + 再試行回数)'], ['再試行予算', '通常のトラフィックに対する割合で決めた再試行の上限。例: 10%'],
        ['サーキットブレーカー', '失敗している依存先への呼び出しをしばらく止める（closed → open → half-open）'], ['ロードシェディング', '残りを守るため、一部のリクエストを素早く拒否する（503）'],
        ['メタステーブル障害', '元の原因がなくなった後も、自分自身で続いてしまう障害']],
      pitfalls: ['気づかないうちにすべての層（アプリ、ゲートウェイ、サービス、クライアントライブラリ）で再試行すること。', '過負荷の最中に、バックオフもジッターもなく再試行すること。', 'システムを直す代わりに、個人を名指しするポストモーテムを書くこと。'],
      uses: ['再試行予算とバックオフを組み込んだクライアントライブラリ。', 'サーキットブレーカー機能を持つサービスメッシュやゲートウェイ。', '大きなセールの前に、遅い依存先を注入する負荷試験。'],
      interview: [{ q: 'サービスに 1,000 req/s が来て、2 つの層がそれぞれ 3 回再試行します。最悪の場合は？', a: '(1 + 3) の 2 乗 = トラフィックの 16 倍、16,000 req/s です。再試行は 1 つの層で、予算付きで行います。' },
        { q: 'サーキットブレーカーは何をしますか？', a: '多くの失敗の後に開いて呼び出しを即座に失敗させ、依存先に回復の時間を与えます。その後、閉じる前に少数のテスト呼び出しを通します（half-open）。' }]
    },
    'ds-tokyo-osaka': {
      facts: [['RPO', '目標復旧時点: 失ってよい直近のデータ量'], ['RTO', '目標復旧時間: 止まっていてよい時間'],
        ['フェイルオーバー', 'サービスをスタンバイ側に移すこと'], ['アクティブ・アクティブ', '複数のリージョンが同時にトラフィックを処理する'], ['BCP', '事業継続計画: 災害時も事業を続けるための計画']],
      pitfalls: ['プライマリより小さく、ピーク全体を受けられないスタンバイ。', 'フェイルオーバーを一度も試さず、本当の RTO が分からないこと。', '回線断のときのルールを合意しないまま同期レプリケーションを使うこと。'],
      uses: ['東京をプライマリ、大阪をスタンバイにした決済・ポイント・銀行アプリ。', 'BCP の一環として地震に備える日本企業。', '書き込みをローカルに保つため、ユーザーごとにホームリージョンを決めるグローバルサービス。'],
      interview: [{ q: 'RPO と RTO を例を使って説明してください。', a: 'RPO 0 は確定済みの書き込みを 1 件も失ってはいけないこと、RTO 30 分は 30 分以内にサービスを戻すことです。これらが同期か非同期かの選択と、必要な自動化の量を決めます。' },
        { q: 'リージョン間で常に同期レプリケーションを使わないのはなぜですか？', a: 'すべての書き込みが遠いリージョンを待ち、回線が切れると書き込みが止まりうるからです。お金の台帳のようなデータには向き、作り直せるデータは非同期でかまいません。' }]
    }
  });
})();
