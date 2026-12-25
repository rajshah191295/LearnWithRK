/* Distributed Systems track: Intermediate lessons (level 'mid'): queues and at-least-once delivery,
 * leader-follower replication, partitioning with hashing.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code` (found by text with at()).
 * Every step calls D(a, k), which paints the full end state of step k, so jumping lands on the same picture
 * as playback. Every class and id starts with tdistribute- (CSS: core.css shared + intermediate.css).
 * People, companies and figures are fictional examples. Numbers on stage come from the fixed data below;
 * a check throws if they drift. */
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
  var S = [];

  /* ======================= 4. Queues and at-least-once delivery ======================= */
  var Q_IN = 120, Q_PER = 50, Q_VIS = 30, Q_MAX = 3, Q_MIN = 10;
  var Q_GROW = Q_IN - 2 * Q_PER, Q_BACK = Q_GROW * Q_MIN * 60, Q_DRAIN = 4 * Q_PER - Q_IN, Q_SEC = Q_BACK / Q_DRAIN;
  if (Q_GROW !== 20 || Q_BACK !== 12000 || Q_DRAIN !== 80 || Q_SEC !== 150) throw new Error('ds-queues: data');
  var qCode = [
    '# Hanami Mart · order events through a queue',
    'VISIBILITY = 30     # seconds a received message stays hidden',
    'MAX_RECEIVES = 3    # then move it to the dead-letter queue',
    '',
    'def worker(queue, dlq, done_ids):',
    '    while True:',
    '        msg = queue.receive(visibility=VISIBILITY)',
    '        if msg.id in done_ids:          # seen before: skip',
    '            queue.ack(msg); continue',
    '        if msg.receive_count > MAX_RECEIVES:',
    '            dlq.send(msg); queue.ack(msg); continue',
    '        handle(msg.body)                # may crash before ack!',
    '        done_ids.add(msg.id)',
    '        queue.ack(msg)                  # delete it for good',
    '',
    'IN_RATE, PER_WORKER = 120, 50          # messages per second',
    'growth = IN_RATE - 2 * PER_WORKER      # +20/s with 2 workers',
    'print(growth * 600)                    # 12000 after 10 minutes',
    'drain = 4 * PER_WORKER - IN_RATE       # 80/s with 4 workers',
    'print(12000 / drain)                   # 150.0 seconds'
  ];
  var qAt = finder(qCode);
  var qMsg = range(6).map(function (i) { return P + 'q-m' + i; });
  var qCon = range(4).map(function (i) { return P + 'q-c' + i; });
  var qAll = [P + 'q-w1', P + 'q-w2', P + 'q-pr', P + 'q-qb', P + 'q-dlq', P + 'q-n', P + 'q-rate', P + 'q-moral'].concat(qMsg, qCon);
  var qPaint = painter(qAll);
  var Q_SLOT = function (i) { return [222 + i * 50, 92]; };
  var Q_AT_C = function (c) { return [510, 46 + c * 76]; };
  var qD = function (a, k) {
    var shown = [P + 'q-w1', P + 'q-w2', P + 'q-pr', P + 'q-qb'];
    var nCon = k >= 7 && k <= 8 ? 4 : 2;
    if (k === 8) nCon = 2;
    for (var c = 0; c < nCon; c++) shown.push(qCon[c]);
    var ctext = ['待機中', '待機中', '待機中', '待機中'], ctone = ['blue', 'blue', 'blue', 'blue'];
    /* message state: [slot or consumer or 'dlq' or 'gone', label, tone] */
    var ms = qMsg.map(function (id, i) { return ['q', 'm' + (i + 1), 'blue']; });
    if (k === 1) { ms[0] = ['c0', 'm1', 'amber']; ctext[0] = 'm1 を処理中（30 秒間非表示）'; }
    if (k >= 2) { ms[0] = ['gone']; }
    if (k === 2) ctext[0] = 'm1 完了 · ack → 削除';
    if (k === 3) { ms[1] = ['c1', 'm2', 'amber']; ctext[1] = 'ack の前にクラッシュ'; ctone[1] = 'red'; }
    if (k === 4) { ms[1] = ['c0', 'm2', 'amber']; ctext[0] = 'm2 再び（2 回目の配信）'; ctext[1] = '再起動済み'; }
    if (k >= 5) ms[1] = ['gone'];
    if (k === 5) { ms[2] = ['dlq', 'm3', 'red']; ctext[0] = 'm3 が 3 回失敗'; ctone[0] = 'amber'; }
    if (k >= 6) ms[2] = ['dlq', 'm3', 'red'];
    if (k === 6 || k === 7) {
      ms = ms.map(function (m, i) { return i === 2 ? m : ['q', '…', 'amber']; });
      for (var c2 = 0; c2 < nCon; c2++) { ctext[c2] = '50 msg/s'; ctone[c2] = 'green'; }
    }
    if (k === 8) {
      var keys = ['A1', 'B1', null, 'A2', 'B2', 'A3'];
      ms = ms.map(function (m, i) { return i === 2 ? m : ['q', keys[i], keys[i].charAt(0) === 'A' ? 'purple' : 'green']; });
      ctext[0] = 'キー A: A1 → A2 → A3'; ctone[0] = 'purple';
      ctext[1] = 'キー B: B1 → B2'; ctone[1] = 'green';
    }
    if (k >= 9) ms = ms.map(function (m, i) { return i === 2 ? m : ['gone']; });
    var qPos = 0;
    ms.forEach(function (m, i) {
      var id = qMsg[i];
      if (m[0] === 'gone') return;
      shown.push(id);
      a.text(id, m[1]); tone(a, id, m[2]);
      var xy = m[0] === 'q' ? Q_SLOT(qPos++) : m[0] === 'dlq' ? [222, 212] : Q_AT_C(+m[0].charAt(1));
      a.move(id, xy[0], xy[1]);
    });
    qCon.forEach(function (id, c) {
      a.text(id + 'v', ctext[c]); tone(a, id, ctone[c]);
      if (ctone[c] === 'red') a.add(id, P + 'down'); else a.rm(id, P + 'down');
    });
    if (k >= 5) shown.push(P + 'q-dlq');
    if (k === 6 || k === 7) {
      shown.push(P + 'q-rate');
      a.text(P + 'q-ratev', k === 6
        ? '入 <b>120/s</b> · 出 2 × 50 = <b>100/s</b><br>滞留は <b>+20/s</b> で増加 → 10 分後 <b>' + comma(Q_BACK) + '</b>'
        : '入 <b>120/s</b> · 出 4 × 50 = <b>200/s</b><br>滞留は <b>80/s</b> で減少 → 空になるまで <b>' + Q_SEC + ' s</b>');
      tone(a, P + 'q-rate', k === 6 ? 'red' : 'green');
      a.text(P + 'q-qbv', '滞留: ' + comma(k === 6 ? Q_BACK : Q_BACK) + ' 件');
    } else a.text(P + 'q-qbv', 'キュー');
    if (k <= 5 || k === 8) shown.push(P + 'q-n');
    if (k === 0) note(a, P + 'q-n', 'blue', '注文サービスは注文イベントを<b>キュー</b>に入れて先へ進みます。ワーカーは準備ができたときに取り出すので、遅いワーカーが注文処理を遅らせることはありません。');
    if (k === 1) note(a, P + 'q-n', 'amber', '受信しても削除は<b>されません</b>。worker-1 が処理する間、m1 は 30 秒間（可視性タイムアウト）隠れるだけです。');
    if (k === 2) note(a, P + 'q-n', 'green', '完了: worker-1 が <b>ack</b> を送り、そこで初めて m1 が削除されます。');
    if (k === 3) note(a, P + 'q-n', 'red', 'worker-2 は m2 を取り、ack の前にクラッシュします。処理を終えたかもしれないし、終えていないかもしれません。');
    if (k === 4) note(a, P + 'q-n', 'amber', '30 秒後 m2 は再び見えるようになり、worker-1 が受け取ります。<b>at-least-once</b>（少なくとも 1 回）配信です。処理が 2 回走りうるので、ワーカーは <b>done_ids</b> にある ID を飛ばします。');
    if (k === 5) note(a, P + 'q-n', 'red', 'm3 は<b>ポイズンメッセージ</b>で、毎回失敗します。3 回受信された後は<b>デッドレターキュー</b>に移り、人間が調べます。そのため残りを妨げることはありません。');
    if (k === 8) note(a, P + 'q-n', 'purple', 'ワーカーが複数だと順序は保たれません。顧客ごとの順序が大事なら<b>キー</b>（ここでは A、B）を使い、各キーを 1 つのグループが順番に処理します。FIFO グループやパーティションです。');
    if (k >= 9) shown.push(P + 'q-moral');
    qPaint(a, shown);
  };
  S.push({
    level: 'mid', id: 'ds-queues', title: 'キューと at-least-once 配信', pillar: 'メッセージング', file: 'queue.py',
    tag: 'キューはプロデューサーとワーカーを<b>切り離します</b>。メッセージは<b>2 回以上</b>届きうるので、ワーカーは冪等でなければならず、<b>滞留</b>を監視します。',
    code: qCode.join('\n'),
    html: svg(wire(P + 'q-w1', 'M 162 110 L 196 110', { cls: 'drawn hidden' }) + wire(P + 'q-w2', 'M 506 110 L 556 110', { cls: 'drawn hidden' })) +
      I(P + 'q-pr', 20, 60, '<div class="hd">注文受付</div><div class="' + P + 'sub">プロデューサー</div><div class="' + P + 'val">120 msg/s</div>', { w: 142, cls: 'card blue ' + P + 'node hidden' }) +
      I(P + 'q-qb', 200, 50, '<span class="' + P + 'lbl" id="' + P + 'q-qbv">キュー</span>', { w: 306, h: 96, cls: P + 'qbox hidden', style: 'padding:6px 10px' }) +
      I(P + 'q-dlq', 200, 180, '<span class="' + P + 'lbl">デッドレターキュー</span>', { w: 306, h: 76, cls: P + 'qbox hidden', style: 'padding:6px 10px;border-color:var(--red)' }) +
      qMsg.map(function (id, i) { var xy = Q_SLOT(i); return I(id, xy[0], xy[1], 'm' + (i + 1), { cls: P + 'msg blue hidden' }); }).join('') +
      qCon.map(function (id, c) {
        return I(id, 560, 32 + c * 76, '<div class="hd">worker-' + (c + 1) + '</div><div class="' + P + 'val" id="' + id + 'v">待機中</div>', { w: 222, cls: 'card blue ' + P + 'node hidden' });
      }).join('') +
      noteBox(P + 'q-n', 20, 290, 520) +
      I(P + 'q-rate', 20, 280, '<div class="hd">滞留の計算</div><div class="' + P + 'val" id="' + P + 'q-ratev">–</div>', { w: 520, cls: 'card gray ' + P + 'node hidden' }) +
      moral(P + 'q-moral', '処理後に ack、ワーカーは冪等に、滞留を監視'),
    steps: [
      { line: qAt('# Hanami Mart'), say: '注文受付は毎秒 120 件の<b>注文イベント</b>をキューに送ります。ワーカーは自分のペースで取り出します。', run: function (a) { qD(a, 0); }, wait: 3400 },
      { line: qAt('VISIBILITY =', 'msg = queue.receive'), say: 'worker-1 が m1 を受信します。メッセージは削除されず、可視性タイムアウトの 30 秒間<b>隠れます</b>。', run: function (a) { qD(a, 1); }, wait: 3400 },
      { line: qAt('handle(msg.body)', 'queue.ack(msg)                  #'), say: '処理が終わるとワーカーは <b>ack</b> を送り、キューは m1 を完全に削除します。', run: function (a) { qD(a, 2); }, wait: 3000 },
      { line: qAt('may crash before ack'), say: 'worker-2 は m2 を取り、ack できる前に<b>クラッシュ</b>します。キューには処理が行われたかどうか分かりません。', run: function (a) { qD(a, 3); a.flash(qCon[1], 'shake'); }, wait: 3400 },
      { line: qAt('if msg.id in done_ids', 'queue.ack(msg); continue', 'done_ids.add'), say: 'タイムアウトが切れて m2 が戻ってきます。これが <b>at-least-once</b> 配信です。失われはしないが、ときどき繰り返されるので、ワーカーはまず <b>done_ids</b> を確認します。', run: function (a) { qD(a, 4); }, wait: 4000 },
      { line: qAt('MAX_RECEIVES = 3', 'if msg.receive_count', 'dlq.send'), say: '毎回失敗するメッセージは永遠にループします。3 回受信された後は<b>デッドレターキュー</b>に移され、アラートが上がります。', run: function (a) { qD(a, 5); a.flash(qMsg[2]); }, wait: 3600 },
      { line: qAt('IN_RATE', 'growth =', 'print(growth'), say: 'セール中、毎秒 120 件届きますが、2 台のワーカーは 100 件しか処理できません。<b>滞留</b>は毎秒 20 件増え、10 分後には 12,000 件になります。', run: function (a) { qD(a, 6); }, wait: 3800 },
      { line: qAt('drain =', 'print(12000'), say: 'ワーカーを 2 台追加: 出 200、入 120 なので、滞留は毎秒 80 件減り、<b>150 秒</b>でなくなります。CPU ではなく、滞留とメッセージの古さでスケールします。', run: function (a) { qD(a, 7); a.flash(qCon.slice(2)); }, wait: 3800 },
      { line: qAt('def worker'), say: 'ワーカーが多いと順序が失われます。各メッセージに<b>キー</b>（顧客 ID や注文 ID）を付け、各キーを 1 台のワーカーが順番に処理するようにします。', run: function (a) { qD(a, 8); }, wait: 3800 },
      { line: qAt('queue.ack(msg)                  #'), say: 'キューは落ち着いたプロデューサーと伸縮自在なワーカーをもたらします。その代わり、重複を想定し、滞留を監視します。', run: function (a) { qD(a, 9); }, wait: 3400 }
    ]
  });

  /* ======================= 5. Leader-follower replication ======================= */
  var RP_LOCAL = 2, RP_ACK = { f1: 3, f2: 30 };
  var RP_ASYNC = RP_LOCAL, RP_SEMI = RP_LOCAL + Math.min(RP_ACK.f1, RP_ACK.f2), RP_SYNC = RP_LOCAL + Math.max(RP_ACK.f1, RP_ACK.f2);
  var RP_POS = { leader: 103, f1: 102, f2: 98 };
  if (RP_ASYNC !== 2 || RP_SEMI !== 5 || RP_SYNC !== 32 || RP_POS.leader - RP_POS.f2 !== 5) throw new Error('ds-replication: data');
  var pCode = [
    '# Hanami Mart · one leader, two followers',
    'LOCAL_MS = 2                  # leader writes to its own disk',
    'ACK_MS = {"f1": 3, "f2": 30}  # follower round trip (f2 far away)',
    '',
    'def commit_latency(mode):',
    '    if mode == "async":       # confirm at once, ship later',
    '        return LOCAL_MS',
    '    if mode == "semi-sync":   # wait for the fastest follower',
    '        return LOCAL_MS + min(ACK_MS.values())',
    '    return LOCAL_MS + max(ACK_MS.values())   # sync: wait for all',
    '',
    'for m in ("async", "semi-sync", "sync"):',
    '    print(m, commit_latency(m))    # 2, 5, 32 ms',
    '',
    'pos = {"leader": 103, "f1": 102, "f2": 98}',
    'def can_read_own_write(node, my_write_pos):',
    '    return pos[node] >= my_write_pos   # else ask the leader'
  ];
  var pAt = finder(pCode);
  var pAll = [P + 'p-cl', P + 'p-ld', P + 'p-f1', P + 'p-f2', P + 'p-w0', P + 'p-w1', P + 'p-w2', P + 'p-n', P + 'p-lat', P + 'p-moral'];
  var pPaint = painter(pAll);
  var pNode = function (a, id, pos, extra, t, down) {
    a.text(id + 'v', 'ログ … ' + pos + (extra ? ' · ' + extra : ''));
    tone(a, id, t);
    if (down) a.add(id, P + 'down'); else a.rm(id, P + 'down');
  };
  var pD = function (a, k) {
    var shown = [P + 'p-cl', P + 'p-ld', P + 'p-f1', P + 'p-f2', P + 'p-w0', P + 'p-w1', P + 'p-w2'];
    var L = 101, F1 = k === 0 ? 100 : 101, F2 = k === 0 ? 100 : 101, ex = ['', '', ''], tn = ['purple', 'blue', 'blue'], down = [false, false, false];
    var cl = k === 0 ? '書き込み: bio = "hi"' : k === 2 ? '読み取り → フォロワー' : 'ユーザー Mei';
    if (k >= 3) { L = RP_POS.leader; F1 = RP_POS.f1; F2 = RP_POS.f2; ex[2] = '遅れ 5'; tn[2] = 'amber'; }
    if (k === 4) { cl = '103 を書き、f2 から読む: <b>古い bio！</b>'; tn[2] = 'red'; }
    if (k === 5) { F1 = 103; F2 = 103; ex = ['', 'ack 3 ms', 'ack 30 ms']; tn = ['purple', 'green', 'green']; }
    if (k === 6) { F1 = 103; F2 = 98; ex = ['', 'ack 3 ms', '後で']; tn = ['purple', 'green', 'amber']; }
    if (k === 7) { ex = ['停止', '昇格', '']; tn = ['red', 'purple', 'amber']; down[0] = true; cl = '書き込み 103 は確定済みだった…'; }
    if (k >= 8) { F1 = 103; ex = ['停止', '昇格', '']; tn = ['red', 'purple', 'amber']; down[0] = true; cl = '書き込み 103 は無事'; }
    pNode(a, P + 'p-ld', L, ex[0], tn[0], down[0]);
    pNode(a, P + 'p-f1', F1, ex[1], tn[1], down[1]);
    pNode(a, P + 'p-f2', F2, ex[2], tn[2], down[2]);
    a.text(P + 'p-ldh', k >= 7 ? '旧リーダー' : 'リーダー');
    a.text(P + 'p-f1h', k >= 7 ? 'f1 → 新リーダー' : 'フォロワー f1');
    a.text(P + 'p-clv', cl);
    tone(a, P + 'p-cl', k === 4 || k === 7 ? 'red' : k >= 8 ? 'green' : 'blue');
    if (k >= 5 && k <= 6) {
      shown.push(P + 'p-lat');
      a.text(P + 'p-latv', k === 5 ? '<b>同期</b>: 2 + max(3, 30) = <b>' + RP_SYNC + ' ms</b>/書き込み。f2 が落ちると書き込みが止まる。'
        : '<b>準同期</b>: 2 + min(3, 30) = <b>' + RP_SEMI + ' ms</b>。OK の前に各書き込みが 2 台にある。');
      tone(a, P + 'p-lat', k === 5 ? 'amber' : 'green');
    } else shown.push(P + 'p-n');
    if (k === 0) note(a, P + 'p-n', 'blue', 'すべての<b>書き込み</b>は 1 つのノード、リーダーに行きます。リーダーは各変更をエントリー 101 としてログに追加します。');
    if (k === 1) note(a, P + 'p-n', 'blue', 'リーダーはログを流し、フォロワーは<b>同じエントリーを同じ順序で</b>適用するので、全コピーが同じになります。');
    if (k === 2) note(a, P + 'p-n', 'green', '<b>読み取り</b>はどのコピーにも行けるので、読み取りトラフィックは 3 台に分散します。');
    if (k === 3) note(a, P + 'p-n', 'amber', '<b>非同期</b>: リーダーは自分の書き込み後（2 ms）に OK を返し、後で送ります。f2 は忙しく、<b>5 エントリー遅れ</b>ています。');
    if (k === 4) note(a, P + 'p-n', 'red', 'Mei が bio を保存（103）し、f2（98）から再読み込みすると、変更が消えています。対策: <b>自分の書き込み</b>はリーダーか、103 に追いついたフォロワーから読みます。');
    if (k === 7) note(a, P + 'p-n', 'red', 'リーダーが停止します。最も新しい f1（102）が昇格しますが、エントリー 103 はすでに Mei に確定と伝えてあり、<b>失われます</b>。');
    if (k >= 8) note(a, P + 'p-n', 'green', '準同期なら f1 はすでに 103 を持っていたので、確定済みのものは失われません。また、古いリーダーが戻っても書き込みを受け付けないよう<b>フェンシング</b>します。');
    if (k >= 9) shown.push(P + 'p-moral');
    pPaint(a, shown);
  };
  var pCard = function (id, x, y, head, w) {
    return I(id, x, y, '<div class="hd" id="' + id + 'h">' + head + '</div><div class="' + P + 'val" id="' + id + 'v">–</div>', { w: w || 210, cls: 'card blue ' + P + 'node hidden' });
  };
  S.push({
    level: 'mid', id: 'ds-replication', title: 'リーダー・フォロワー型レプリケーション', pillar: 'レプリケーション', file: 'replica.py',
    tag: '1 つのリーダーが書き込みを受け、ログをフォロワーに送ります。<b>非同期</b>は速いが遅れてデータを失いうる。<b>同期</b>は安全だが遅くなります。',
    code: pCode.join('\n'),
    html: svg(wire(P + 'p-w0', 'M 182 190 L 236 190', { cls: 'drawn hidden' }) + wire(P + 'p-w1', 'M 450 170 L 556 90', { cls: 'drawn hidden' }) +
        wire(P + 'p-w2', 'M 450 210 L 556 278', { cls: 'drawn hidden' })) +
      I(P + 'p-cl', 20, 150, '<div class="hd">アプリ</div><div class="' + P + 'val" id="' + P + 'p-clv">–</div>', { w: 162, cls: 'card blue ' + P + 'node hidden' }) +
      pCard(P + 'p-ld', 240, 150, 'リーダー') +
      pCard(P + 'p-f1', 560, 50, 'フォロワー f1', 222) +
      pCard(P + 'p-f2', 560, 240, 'フォロワー f2', 222) +
      noteBox(P + 'p-n', 20, 290, 520) +
      I(P + 'p-lat', 20, 290, '<div class="hd">コミットの遅延</div><div class="' + P + 'val" id="' + P + 'p-latv">–</div>', { w: 520, cls: 'card gray ' + P + 'node hidden' }) +
      moral(P + 'p-moral', 'OK と言う前に、いくつのコピーの確認を待つかを選ぶ'),
    steps: [
      { line: pAt('# Hanami Mart'), say: 'Hanami Mart はデータベースのコピーを 3 つ持っています。1 つのノード、<b>リーダー</b>がすべての書き込みを受け付け、ログに記録します。', run: function (a) { pD(a, 0); }, wait: 3400 },
      { line: pAt('# Hanami Mart'), say: 'フォロワーはリーダーのログを<b>順番に</b>再生します。同じ出発点、同じ変更、同じ順序なら、同じデータになります。', run: function (a) { pD(a, 1); a.send(P + 'p-ld', P + 'p-f1', '101', ''); a.send(P + 'p-ld', P + 'p-f2', '101', ''); }, wait: 3200 },
      { line: pAt('# Hanami Mart'), say: '読み取りはフォロワーでも処理できます。これが書き込み側に触れずに<b>読み取りをスケール</b>させる主な方法です。', run: function (a) { pD(a, 2); }, wait: 3000 },
      { line: pAt('if mode == "async"', 'return LOCAL_MS'), say: '<b>非同期</b>モードでは、リーダーは自分のディスク書き込み後わずか 2 ms で確定を返します。忙しいフォロワーは遅れることがあります: <b>レプリケーション遅延</b>です。', run: function (a) { pD(a, 3); }, wait: 3600 },
      { line: pAt('pos = {', 'def can_read_own_write', 'return pos[node]'), say: '遅延はユーザーを困らせます。Mei は保存し、遅れたフォロワーから再読み込みして古い値を見ます。彼女自身の読み取りは、その書き込みを持つコピーに回します。', run: function (a) { pD(a, 4); a.flash(P + 'p-f2', 'shake'); }, wait: 4000 },
      { line: pAt('return LOCAL_MS + max'), say: '<b>同期</b>モードでは、リーダーはすべてのフォロワーを待ちます。遅れはありませんが、書き込みごとに 32 ms かかり、フォロワーが 1 台死ぬと全書き込みが止まります。', run: function (a) { pD(a, 5); }, wait: 3600 },
      { line: pAt('if mode == "semi-sync"', 'return LOCAL_MS + min'), say: 'よくある中間案が<b>準同期</b>です。最も速いフォロワーだけを待ちます。5 ms で、確定した書き込みはすべて 2 台にあります。', run: function (a) { pD(a, 6); }, wait: 3600 },
      { line: pAt('pos = {'), say: 'ここでリーダーがクラッシュします。純粋な非同期では、昇格したフォロワーにはエントリー 103 がありません。ユーザーには成功と伝えた書き込みです。', run: function (a) { pD(a, 7); a.flash(P + 'p-ld', 'shake'); }, wait: 3800 },
      { line: pAt('return LOCAL_MS + min'), say: 'フェイルオーバーでは最も新しいフォロワーを昇格させます。準同期なら確定済みの書き込みをすべて持っています。古いリーダーは<b>フェンシング</b>で締め出します。', run: function (a) { pD(a, 8); }, wait: 3800 },
      { line: pAt('for m in'), say: '非同期・準同期・同期は、書き込みの速さとフェイルオーバーで失いうるデータ量をトレードします。', run: function (a) { pD(a, 9); }, wait: 3400 }
    ]
  });

  /* ======================= 6. Partitioning with hashing ======================= */
  var H_KEYS = ['aki', 'ben', 'chie', 'dan', 'emi', 'fumi', 'gen', 'hana', 'iku', 'jun', 'kai', 'ren'];
  var H_H = [5, 12, 23, 31, 38, 47, 55, 63, 70, 78, 86, 94];
  var H_OLD = [30, 60, 90], H_NEW = [30, 45, 60, 90];
  var ring = function (h, pts) { for (var i = 0; i < pts.length; i++) if (pts[i] >= h) return pts[i]; return pts[0]; };
  var H_M3 = H_H.map(function (h) { return h % 3; }), H_M4 = H_H.map(function (h) { return h % 4; });
  var H_R3 = H_H.map(function (h) { return ring(h, H_OLD); }), H_R4 = H_H.map(function (h) { return ring(h, H_NEW); });
  var H_MMOVE = H_H.filter(function (h, i) { return H_M3[i] !== H_M4[i]; }).length;
  var H_RMOVE = H_H.filter(function (h, i) { return H_R3[i] !== H_R4[i]; }).length;
  if (H_MMOVE !== 9 || H_RMOVE !== 2 || H_R4[3] !== 45 || H_R4[4] !== 45 || H_R3[11] !== 30) throw new Error('ds-sharding: data');
  var H_NODE = { 30: ['n1', 'blue'], 45: ['n4', 'amber'], 60: ['n2', 'green'], 90: ['n3', 'purple'] };
  var H_SH = ['blue', 'green', 'purple', 'amber'];
  var H_CX = 600, H_CY = 172, H_R = 118;
  var hxy = function (h, r) { var t = h / 100 * 2 * Math.PI; return [H_CX + r * Math.sin(t), H_CY - r * Math.cos(t)]; };
  var hCode = [
    '# Komorebi Chat · which shard holds a user?',
    'KEYS = {"aki": 5, "ben": 12, "chie": 23, "dan": 31,',
    '        "emi": 38, "fumi": 47, "gen": 55, "hana": 63,',
    '        "iku": 70, "jun": 78, "kai": 86, "ren": 94}',
    '# values = hash(user) on a 0-99 scale, kept small to read',
    '',
    'def by_mod(h, n):',
    '    return h % n',
    'moved = [k for k, h in KEYS.items() if by_mod(h, 3) != by_mod(h, 4)]',
    'print(len(moved))       # 9 of 12 move when 3 → 4 shards',
    '',
    'import bisect',
    'def by_ring(h, points):  # sorted node positions on the ring',
    '    i = bisect.bisect_left(points, h)',
    '    return points[i % len(points)]   # next node clockwise',
    'old, new = [30, 60, 90], [30, 45, 60, 90]',
    'moved = [k for k, h in KEYS.items()',
    '         if by_ring(h, old) != by_ring(h, new)]',
    'print(len(moved))       # 2 of 12: only dan and emi'
  ];
  var hAt = finder(hCode);
  var hKd = H_H.map(function (h, i) { return P + 'h-k' + i; });
  var hNd = [30, 45, 60, 90].map(function (p) { return P + 'h-n' + p; });
  var hAll = [P + 'h-tb', P + 'h-ring', P + 'h-n', P + 'h-moral'].concat(hKd, hNd);
  var hPaint = painter(hAll);
  var hCell = function (i, c) { return P + 'h-t' + i + c; };
  var hD = function (a, k) {
    var shown = [P + 'h-tb'];
    a.text(P + 'h-th3', k >= 3 ? 'リング 3' : 'mod 3');
    a.text(P + 'h-th4', k >= 3 ? 'リング 4' : 'mod 4');
    H_H.forEach(function (h, i) {
      var c3 = '', c4 = '', mv = false;
      if (k >= 1 && k < 3) c3 = 'シャード ' + H_M3[i];
      if (k === 2) { c4 = 'シャード ' + H_M4[i]; mv = H_M3[i] !== H_M4[i]; }
      if (k >= 4) c3 = H_NODE[H_R3[i]][0];
      if (k >= 5) { c4 = H_NODE[H_R4[i]][0]; mv = H_R3[i] !== H_R4[i]; }
      a.text(hCell(i, 3), c3); a.text(hCell(i, 4), c4);
      if (mv) a.add(hCell(i, 4), P + 'mv'); else a.rm(hCell(i, 4), P + 'mv');
      if (mv) a.add(P + 'h-r' + i, P + 'bad'); else a.rm(P + 'h-r' + i, P + 'bad');
      if (k === 7 && i === 7) a.add(P + 'h-r' + i, P + 'bad');
    });
    if (k >= 3) {
      shown.push(P + 'h-ring');
      hKd.forEach(function (id, i) {
        shown.push(id);
        var t = k < 4 ? 'gray' : H_NODE[k >= 5 ? H_R4[i] : H_R3[i]][1];
        if (k === 7) t = i === 7 ? 'red' : 'gray';
        tone(a, id, t);
      });
      shown.push(hNd[0], hNd[2], hNd[3]);
      if (k >= 5) shown.push(hNd[1]);
    }
    var nt = [
      ['blue', 'Komorebi Chat はユーザーが多すぎて 1 つのデータベースに収まりません。ユーザーキーのハッシュで<b>シャード</b>に分け、各マシンが一部を持ちます。'],
      ['blue', '単純なルール: シャード = ハッシュ <b>mod 3</b>。各キーはシャード 0、1、2 のどれかに入り、負荷が分散します。'],
      ['red', '4 つ目のシャードを足すとルールは mod 4 になり、<b>' + H_MMOVE + ' / 12 個</b>のキー（75%）のシャードが変わります。データの 75% を移すのは大仕事です。'],
      ['blue', '<b>コンシステントハッシュ</b>は、ノードとキーを同じリング（0–99）に置きます。ノード n1、n2、n3 は 30、60、90 にあります。'],
      ['green', '各キーは<b>時計回りで次のノード</b>に属します。31–60 は n2 へ、ren（94）は一周して n1 へ行きます。'],
      ['amber', 'n4 を 45 に追加: 動くのは 31 から 45 のキーだけで、<b>' + H_RMOVE + ' / 12 個</b>（dan と emi）です。それ以外はそのままです。'],
      ['purple', '弧の長さは不均等で、n1 がリングの 40% を持っています。実際のシステムでは各サーバーに多数の<b>仮想ノード</b>（たとえば 100 点）を与え、負荷を均します。'],
      ['red', '<b>ホットキー</b>にはどんなハッシュも勝てません。hana が全読み取りの 40% を集める有名人なら、彼女のシャードは溶けてしまいます。データをキャッシュするか、キーを分割します（hana#0 … hana#9）。']
    ];
    if (k <= 7) { shown.push(P + 'h-n'); note(a, P + 'h-n', nt[k][0], nt[k][1]); }
    if (k >= 8) shown.push(P + 'h-moral');
    hPaint(a, shown);
  };
  S.push({
    level: 'mid', id: 'ds-sharding', title: 'ハッシュによるパーティショニング', pillar: 'パーティショニング', file: 'shard.py',
    tag: 'キーのハッシュでデータを分けます。<b>hash mod N</b> は N が変わるとほとんどのキーが動きますが、<b>コンシステントハッシュのリング</b>なら動くのはごく一部です。',
    code: hCode.join('\n'),
    html: I(P + 'h-tb', 20, 14, '<table><thead><tr><th>ユーザー</th><th class="r">ハッシュ</th><th id="' + P + 'h-th3">mod 3</th><th id="' + P + 'h-th4">mod 4</th></tr></thead><tbody>' +
        H_KEYS.map(function (n, i) {
          return '<tr id="' + P + 'h-r' + i + '"><td>' + n + '</td><td class="r">' + H_H[i] + '</td><td id="' + hCell(i, 3) + '"></td><td id="' + hCell(i, 4) + '"></td></tr>';
        }).join('') + '</tbody></table>', { w: 300, cls: P + 'tbl hidden' }) +
      I(P + 'h-ring', H_CX - H_R, H_CY - H_R, '', { w: 2 * H_R, h: 2 * H_R, cls: P + 'ringd hidden' }) +
      hKd.map(function (id, i) { var xy = hxy(H_H[i], H_R); return I(id, Math.round(xy[0] - 12), Math.round(xy[1] - 12), String(H_H[i]), { cls: P + 'kd gray hidden' }); }).join('') +
      [30, 45, 60, 90].map(function (p, i) { var xy = hxy(p, H_R - 46); return I(hNd[i], Math.round(xy[0]), Math.round(xy[1]), H_NODE[p][0] + ' · ' + p, { cls: P + 'nd ' + H_NODE[p][1] + ' hidden' }); }).join('') +
      noteBox(P + 'h-n', 340, 318, 440) +
      moral(P + 'h-moral', 'ハッシュでデータを分散し、リングで拡張時の移動を小さく'),
    steps: [
      { line: hAt('KEYS = {', '# values = hash'), say: '12 人のユーザーが、それぞれキーの<b>ハッシュ</b>を持っています。ハッシュは似た名前もばらばらにするので、データは均等に分散します。', run: function (a) { hD(a, 0); }, wait: 3200 },
      { line: hAt('def by_mod', 'return h % n'), say: '最も単純な配置は <b>hash mod N</b> です。シャードが 3 つなら、aki（5）はシャード 2、ben（12）はシャード 0 に行きます。', run: function (a) { hD(a, 1); }, wait: 3400 },
      { line: hAt('moved = [k for k, h in KEYS.items() if', 'print(len(moved))       # 9'), say: '拡張すると崩れます。シャードを 3 から 4 にすると、<b>12 個中 9 個のキー</b>の答えが変わり、そのデータをすべて移す必要があります。', run: function (a) { hD(a, 2); }, wait: 3600 },
      { line: hAt('import bisect', 'def by_ring'), say: '<b>コンシステントハッシュのリング</b>は、ノードとキーの両方を 0–99 の 1 つの円に対応させます。', run: function (a) { hD(a, 3); }, wait: 3200 },
      { line: hAt('i = bisect.bisect_left', 'return points[i % len'), say: 'キーは、自分の位置以降で時計回りに最初に出会うノードに属し、99 を越えると先頭に戻ります。', run: function (a) { hD(a, 4); }, wait: 3600 },
      { line: hAt('old, new =', 'if by_ring(h, old)', 'print(len(moved))       # 2'), say: 'ノード n4 を 45 に追加します。所有者が変わるのは 31 から 45 のキーだけで、<b>12 個中 2 個</b>です。他のノードはデータをそのまま持ちます。', run: function (a) { hD(a, 5); a.flash(hNd[1]); }, wait: 3800 },
      { line: hAt('old, new ='), say: '3 点だけだと弧が不均等になります。各サーバーにリング上の<b>仮想ノード</b>を多数与えると、データも負荷も均されます。', run: function (a) { hD(a, 6); }, wait: 3600 },
      { line: hAt('KEYS = {'), say: '<b>ホットキー</b>はハッシュでは直りません。とても人気のある 1 人のユーザーが 1 つのシャードを過負荷にしうるので、キャッシュするかサブキーに分割します。', run: function (a) { hD(a, 7); a.flash(hKd[7], 'shake'); }, wait: 3800 },
      { line: hAt('def by_ring'), say: 'ハッシュでデータを分散し、リングで拡張を安く。ホットキーには別の対策が要ります。', run: function (a) { hD(a, 8); }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ds-queues': {
      facts: [['at-least-once（少なくとも 1 回）', 'すべてのメッセージが届き、一部は 2 回以上届く'], ['可視性タイムアウト', '受信したメッセージが、再配信可能になるまで隠れている時間'],
        ['Ack', 'ワーカーがメッセージの処理完了をキューに伝え、削除できるようにする'], ['デッドレターキュー', '失敗が多すぎたメッセージが送られる場所'],
        ['滞留 / ラグ', '待っているメッセージ。入出力のレートと合わせれば、いつ追いつくかが分かる']],
      pitfalls: ['処理が終わる前に ack すること。その後クラッシュするとメッセージが失われます。', '処理時間より短い可視性タイムアウトにして、2 台目のワーカーが同じメッセージを始めてしまうこと。', '本当の指標である滞留の古さが増え続けているのに、CPU でワーカーをスケールすること。', '実際には at-least-once と冪等性しかないのに、ビジネス側に「exactly once」を約束すること。'],
      uses: ['注文確定後の注文・メール・請求書の処理。', 'データベースがあふれないよう、トラフィックのピークを平らにする。', '複数のサービスへのイベントのファンアウト（1 つのトピック、多数の購読者）。'],
      interview: [{ q: 'at-least-once のキューから「exactly once」の処理を得るには？', a: 'キューからは得られません。ハンドラーを冪等にします。処理済みのメッセージ ID を（または自然キーを使って）処理と同じトランザクションで記録し、繰り返しを飛ばします。' },
        { q: 'プロデューサーは 120 msg/s を送り、ワーカー 1 台は 50 を処理します。ワーカーは何台必要ですか？', a: '追いつくには最低 3 台（150/s）、滞留を減らすにはもっと必要です。4 台なら 12,000 件の滞留が 80/s で 150 秒で消えます。' }]
    },
    'ds-replication': {
      facts: [['リーダー（プライマリ）', '書き込みを受け付ける唯一のノード'], ['フォロワー（レプリカ）', 'リーダーのログを順番に適用し、読み取りを処理できる'],
        ['レプリケーション遅延', 'フォロワーがリーダーからどれだけ遅れているか'], ['準同期', '書き込みを確定する前に少なくとも 1 台のフォロワーを待つ'],
        ['フェンシング', 'フェイルオーバー後に古いリーダーが書き込みを受け付けないようにすること']],
      pitfalls: ['書き込み直後にフォロワーから読み、ユーザーに古いデータを見せること。', 'お金のデータに純粋な非同期を使い、フェイルオーバーで確定済みの書き込みを失うこと。', '古いリーダーをフェンシングしなかったために、リーダーが同時に 2 つできること（スプリットブレイン）。'],
      uses: ['読み取りをスケールするための、Web アプリの後ろのリードレプリカ。', '素早いフェイルオーバーのための、別ゾーンのスタンバイ。', 'レポートがメインのデータベースを遅くしないよう、レプリカから分析にデータを流す。'],
      interview: [{ q: 'read-your-writes 一貫性とは何で、どう実現しますか？', a: 'ユーザーが常に自分の変更を見られることです。短い間そのユーザーの読み取りをリーダーに回すか、ログ位置がそのユーザーの最後の書き込み以上のフォロワーに回します。' },
        { q: '同期と非同期のレプリケーションの違いは？', a: '同期は確定前にフォロワーを待つので、フェイルオーバーでデータを失いませんが、遅く、フォロワーが落ちると止まります。非同期はすぐ確定するので速いですが、直近の書き込みを失うことがあります。' }]
    },
    'ds-sharding': {
      facts: [['シャード（パーティション）', '1 つのノードやグループが持つデータの一部'], ['パーティションキー', 'ハッシュでシャードを決めるフィールド'],
        ['コンシステントハッシュ', 'ノードとキーをリングに置く。ノードを足しても動くキーは約 1/N'], ['仮想ノード', '均等に分散させるための、サーバーごとの多数のリング上の点'],
        ['ホットキー', '他よりはるかに多いトラフィックを受ける 1 つのキー']],
      pitfalls: ['値の種類が少ないパーティションキー（国、ステータス）を選び、一部のシャードにデータが集中すること。', 'キーがアクセスパターンに合わず、毎回すべてのシャードに問い合わせるクエリ（スキャッター・ギャザー）。', 'hash mod N を使い、あとで N を増やす必要が出ること。'],
      uses: ['キーバリューストアやワイドカラムストアは、キーをハッシュリングに分散します。', 'チャットや SNS のアプリは、ユーザー ID や会話 ID でシャーディングします。', 'キャッシュはコンシステントハッシュで多数のキャッシュサーバーにキーを分散します。'],
      interview: [{ q: 'hash mod N を使わないのはなぜですか？', a: 'N を変えるとほとんどのキーの配置が変わる（ここでは 12 個中 9 個）ので、クラスタを広げるとデータの大半を移すことになります。コンシステントハッシュのリングなら、動くのは 1 つの弧のキーだけです。' },
        { q: 'ホットキーはどう扱いますか？', a: '読み手の近くにキャッシュする、そのシャードにリードレプリカを足す、またはサブキーに分割して読み取り時にまとめます。' }]
    }
  });
})();
