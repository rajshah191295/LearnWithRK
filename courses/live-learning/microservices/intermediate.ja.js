/* Microservices & Event-driven Architecture track: Intermediate lessons (level 'mid').
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Uses the shared kit window.MSV from core.js; every lesson has one render(a, k) that paints the full
 * picture of step k, so jumping lands on the same picture as playback. Packets are decoration only.
 * Numbers on stage come from fixed data; a check throws if they drift.
 * Every class and id starts with msv- (CSS: core.css + intermediate.css).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire, K = window.MSV;
  var S = [];

  /* ======================= 4. Queues, acks and dead letters ======================= */
  (function () {
    var M = ['m1', 'm2', 'm3', 'm4', 'm5', 'm6'];
    var POISON = 3, MAX = 3;
    /* simulate exactly what the code panel does */
    var q = M.slice(), att = {}, done = [], dlq = [];
    while (q.length) {
      var m = q.shift();
      att[m] = (att[m] || 0) + 1;
      if (m !== M[POISON]) done.push(m);
      else if (att[m] >= MAX) dlq.push(m);
      else q.push(m);
    }
    if (done.join() !== 'm1,m2,m3,m5,m6' || dlq.join() !== 'm4' || att.m4 !== 3) throw new Error('queues: data');
    var RX = 200, RY = 96, SLOT = 52;
    var WK = [[640, 56], [640, 150]];
    /* place of every message per step: ['q', slot] | ['w', worker] | ['d', doneIndex] | ['x'] (dead-letter queue)
       and its label (attempts) and tone */
    var PLAN = [
      [['q', 0], ['q', 1], ['q', 2], ['q', 3], ['q', 4], ['q', 5]],
      [['w', 0], ['w', 1], ['q', 0], ['q', 1], ['q', 2], ['q', 3]],
      [['d', 0], ['d', 1], ['w', 0], ['w', 1], ['q', 0], ['q', 1]],
      [['d', 0], ['d', 1], ['d', 2], ['q', 2], ['q', 0], ['q', 1]],
      [['d', 0], ['d', 1], ['d', 2], ['w', 0], ['d', 3], ['d', 4]],
      [['d', 0], ['d', 1], ['d', 2], ['x'], ['d', 3], ['d', 4]],
      [['d', 0], ['d', 1], ['d', 2], ['x'], ['d', 3], ['d', 4]],
      [['d', 0], ['d', 1], ['d', 2], ['x'], ['d', 3], ['d', 4]],
      [['d', 0], ['d', 1], ['d', 2], ['x'], ['d', 3], ['d', 4]]
    ];
    var M4LBL = ['m4', 'm4', 'm4 · try 1', 'm4 · retry', 'm4 · try 2 ✗', 'm4 · try 3 ✗', 'm4 · try 3 ✗', 'm4 · try 3 ✗', 'm4 · try 3 ✗'];
    var msgs = K.ids('msv-qu-m', 6);
    var ALL = ['msv-qu-lbl', 'msv-qu-dn', 'msv-qu-p', 'msv-qu-q', 'msv-qu-w0', 'msv-qu-w1', 'msv-qu-dl', 'msv-qu-x', 'msv-qu-n', 'msv-qu-r1', 'msv-qu-r2', 'msv-qu-r3', 'msv-qu-al', 'msv-qu-moral'].concat(msgs);
    var paint = K.painter(ALL);
    var pos = function (p) {
      if (p[0] === 'q') return [RX + 14 + p[1] * SLOT, RY + 12];
      if (p[0] === 'w') return [548, WK[p[1]][1] + 22];
      if (p[0] === 'd') return [520 + p[1] * 52, 274];
      return [RX + 14, 286];
    };
    var render = function (a, k) {
      var on = ['msv-qu-lbl', 'msv-qu-dn', 'msv-qu-p', 'msv-qu-q', 'msv-qu-w0', 'msv-qu-w1', 'msv-qu-dl', 'msv-qu-x'].concat(msgs);
      if (k >= 1) on.push('msv-qu-n');
      if (k === 6) on.push('msv-qu-al');
      if (k >= 7) on.push('msv-qu-r1', 'msv-qu-r2', 'msv-qu-r3');
      if (k === 8) on.push('msv-qu-moral');
      paint(a, on);
      PLAN[k].forEach(function (p, i) {
        var xy = pos(p), id = msgs[i];
        a.move(id, xy[0], xy[1]);
        var t = p[0] === 'd' ? 'green' : p[0] === 'x' ? 'red' : p[0] === 'w' ? 'blue' : 'gray';
        if (i === POISON && (k === 3)) t = 'amber';
        if (i === POISON && k === 4) t = 'red';
        K.tone(a, id, t);
        a.text(id, i === POISON ? M4LBL[k] : M[i]);
      });
      var busy = [[], [0, 1], [2, 3], [], [3], [], [], [], []][k];
      [0, 1].forEach(function (w) {
        var mi = PLAN[k].map(function (p) { return p[0] === 'w' && p[1] === w; }).indexOf(true);
        a.text('msv-qu-w' + w + '-s', mi < 0 ? '待機中' : '処理中: ' + M[mi]);
        K.tone(a, 'msv-qu-w' + w, mi < 0 ? 'gray' : 'blue');
      });
      if (busy.indexOf(POISON) >= 0 && k === 4) K.tone(a, 'msv-qu-w0', 'red');
      K.tone(a, 'msv-qu-dl', k >= 5 ? 'red' : 'gray');
      var NOTE = ['',
        '2 つのワーカーがメッセージを<b>取り合います</b>。受け取ったメッセージは、処理中は他から<b>見えなく</b>なります。',
        'ワーカーは処理を終えると <b>ack</b> を送り、そこで初めてメッセージが削除されます。m1 と m2 は完了です。',
        'm4 は不正なデータで例外を出します。ack がないので、<b>可視性タイムアウト</b>の後に再び見えるようになり、リトライを待ちます。',
        'm4 は不正なデータで例外を出します。ack がないので、<b>可視性タイムアウト</b>の後に再び見えるようになりリトライを待ちます。',
        '<b>' + MAX + ' 回試行</b>した後、m4 は作業を妨げないよう<b>デッドレターキュー</b>(DLQ)に移されます。',
        'DLQ が空でないとアラームが鳴ります。担当者がエラーを読み、データを直し、メッセージを<b>再投入</b>します。',
        'キューは<b>バッファ</b>でもあります。注文の急増は列に並んで待ち、ワーカーを増やせば早く捌けます。',
        'リトライは一時的な失敗を、DLQ は見込みのないものを受け止めます — そしてどのハンドラーも 2 回実行して安全でなければなりません。'];
      if (k >= 1) K.say(a, 'msv-qu-n', ['', 'blue', 'green', 'amber', 'amber', 'red', 'red', 'blue', 'green'][k], NOTE[k]);
      K.val(a, 'msv-qu-r1', 'green', String(done.length));
      K.val(a, 'msv-qu-r2', 'red', String(dlq.length));
      K.val(a, 'msv-qu-r3', 'amber', String(att.m4));
    };
    S.push({
      level: 'mid', id: 'queues-and-retries', title: 'キュー、ack、デッドレター', pillar: 'メッセージング', file: 'worker.py',
      tag: '<b>キュー</b>はワーカーが取るまで仕事を保持します。メッセージは <b>ack</b> の後にだけ削除され、失敗したものはリトライに戻り、見込みのないものは<b>デッドレターキュー</b>へ行きます。',
      code: [
        'from collections import deque',
        'queue = deque(["m1", "m2", "m3", "m4", "m5", "m6"])',
        'MAX_ATTEMPTS = 3',
        'attempts, done, dlq = {}, [], []',
        'def handle(msg):',
        '    if msg == "m4":                 # bad data: fails every time',
        '        raise ValueError("no such product")',
        'while queue:',
        '    msg = queue.popleft()           # receive: now invisible to others',
        '    attempts[msg] = attempts.get(msg, 0) + 1',
        '    try:',
        '        handle(msg)',
        '        done.append(msg)            # ack: delete from the queue',
        '    except ValueError:',
        '        if attempts[msg] >= MAX_ATTEMPTS:',
        '            dlq.append(msg)         # park it for a person',
        '        else:',
        '            queue.append(msg)       # visible again after the timeout',
        'print(done)                 # [\'m1\', \'m2\', \'m3\', \'m5\', \'m6\']',
        'print(dlq, attempts["m4"])  # [\'m4\'] 3'
      ].join('\n'),
      html: svg(wire('msv-qu-x', 'M 170 116 L 196 116')) +
        K.label('msv-qu-lbl', 20, 14, 'Sakura Market · 注文ジョブ · <b>ワーカー 2 つ</b>') +
        K.svc('msv-qu-p', 20, 86, 150, 'orders', 'プロデューサー', 'blue') +
        I('msv-qu-q', RX, RY, '<span>キュー · ジョブ</span>', { w: 330, h: 44, cls: 'msv-rail purple hidden' }) +
        K.svc('msv-qu-w0', WK[0][0], WK[0][1], 140, 'ワーカー A', '待機中', 'gray', 70) +
        K.svc('msv-qu-w1', WK[1][0], WK[1][1], 140, 'ワーカー B', '待機中', 'gray', 70) +
        K.label('msv-qu-dn', 520, 250, '完了 · ack 済みで削除') +
        I('msv-qu-dl', RX, 276, '<span>デッドレターキュー</span>', { w: 260, h: 44, cls: 'msv-rail gray hidden' }) +
        M.map(function (m, i) { return I('msv-qu-m' + i, RX + 14 + i * SLOT, RY + 12, m, { cls: 'msv-msg gray hidden' }); }).join('') +
        I('msv-qu-al', 480, 330, '🔔 アラーム · DLQ の件数 = 1', { cls: 'msv-msg red msv-solid hidden' }) +
        K.note('msv-qu-n', 20, 162, 390) +
        K.ro('msv-qu-r1', 480, 330, 90, '完了') +
        K.ro('msv-qu-r2', 585, 330, 90, 'DLQ 内') +
        K.ro('msv-qu-r3', 690, 330, 90, 'm4 の試行') +
        K.moral('msv-qu-moral', '処理の後に ack、一時的な失敗はリトライ、毒メッセージは退避'),
      steps: K.steps(render, [
        [[1], 'orders サービスは 6 つのジョブを<b>キュー</b>に置いて先へ進みます。誰かが処理するのを待ちません。', function (a) { a.send('msv-qu-p', 'msv-qu-q', 'ジョブ'); }],
        [[7, 8, 9], '2 つのワーカーが 1 つずつメッセージを取ります。取られている間は<b>見えない</b>ので、他の誰も同じ仕事をしません。'],
        [[11, 12], '終わったら? ワーカーが <b>ack</b> を送り、キューはメッセージを削除します。次にワーカーは m3 と m4 を取ります。', function (a) { a.send('msv-qu-w0', 'msv-qu-q', 'ack', 'ok'); }],
        [[4, 5, 6, 13, 16, 17], 'm4 が例外を出します。ack がないので、メッセージは<b>可視性タイムアウト</b>の後に再び現れ、リトライを待ちます。', function (a) { a.flash('msv-qu-m3', 'shake'); }],
        [[9, 11], 'm5 と m6 は完了、m4 はまた失敗します。ワーカーがクラッシュしても同じに見えます。キューに分かるのは「まだ ack がない」ことだけです。'],
        [[14, 15], '<b>' + MAX + ' 回試行</b>した後、キューは諦めて m4 を<b>デッドレターキュー</b>に移します。', function (a) { a.flash('msv-qu-m3'); }],
        [[15], 'DLQ は人のための受信箱です。件数にアラームを付け、エラーを読み、原因を直してから、メッセージを<b>再投入</b>します。', function (a) { a.flash('msv-qu-al'); }],
        [[18, 19], '結果: ' + done.length + ' 件のジョブが完了、 ' + dlq.length + ' 件が ' + att.m4 + ' 回の試行の後に退避、何も失われていません。'],
        [[0], 'ack は処理が終わってから。数回リトライし、それでもだめなら人のために退避させる。', null, 4000]
      ])
    });
  })();

  /* ======================= 5. Duplicates and idempotency ======================= */
  (function () {
    var START = 1000;
    var EV = [['e-101', 48], ['e-102', 30], ['e-102', 30]];
    var naive = START, safe = START, seen = {};
    var naiveTrail = [], safeTrail = [];
    EV.forEach(function (e) {
      naive += e[1]; naiveTrail.push(naive);
      if (!seen[e[0]]) { seen[e[0]] = 1; safe += e[1]; safeTrail.push('applied'); } else safeTrail.push('skip');
    });
    if (naive !== 1108 || safe !== 1078 || naiveTrail.join() !== '1048,1078,1108' || safeTrail.join() !== 'applied,applied,skip') throw new Error('idempotency: data');
    var evs = K.ids('msv-id-e', 3), rows = K.ids('msv-id-r', 2);
    var ALL = ['msv-id-lbl', 'msv-id-bk', 'msv-id-c', 'msv-id-db', 'msv-id-bal', 'msv-id-tbl', 'msv-id-n', 'msv-id-ack', 'msv-id-x', 'msv-id-s1', 'msv-id-s2', 'msv-id-moral'].concat(evs, rows);
    var paint = K.painter(ALL);
    var EX = function (i) { return 40; }, EY = function (i) { return 92 + i * 44; };
    var render = function (a, k) {
      var on = ['msv-id-lbl', 'msv-id-bk', 'msv-id-c', 'msv-id-db', 'msv-id-bal'];
      /* which events exist / where they are: 'b' broker, 'c' consumed */
      var st = [
        ['b', 'b', ''], ['c', 'b', ''], ['c', 'c', ''], ['c', 'c', 'b'], ['c', 'c', 'c'],
        ['b', 'b', 'b'], ['c', 'c', 'c'], ['c', 'c', 'c'], ['c', 'c', 'c']][k];
      st.forEach(function (s, i) { if (s) on.push(evs[i]); });
      if (k >= 1) on.push('msv-id-n');
      if (k === 2) on.push('msv-id-ack', 'msv-id-x');
      if (k >= 5) on.push('msv-id-tbl');
      if (k >= 6) on = on.concat(rows);
      if (k === 7) on.push('msv-id-s1', 'msv-id-s2');
      if (k === 8) on.push('msv-id-moral');
      paint(a, on);
      K.wires(a, 'msv-id-ack', k === 2 ? 'msv-id-ack' : '');
      st.forEach(function (s, i) {
        a.move(evs[i], s === 'c' ? 260 : EX(i), s === 'c' ? 146 + i * 36 : EY(i));
        var t = 'purple';
        if (s === 'c') t = (k >= 6 && i === 2) || (k === 4 && false) ? 'gray' : 'green';
        if (k === 4 && i === 2) t = 'red';
        if (k >= 6 && i === 2) t = 'gray';
        K.tone(a, evs[i], t);
        a.text(evs[i], EV[i][0] + ' · +' + EV[i][1] + (i === 2 && k >= 3 ? ' (再送)' : '') + (k >= 6 && s === 'c' ? (safeTrail[i] === 'skip' ? ' · スキップ' : ' · 適用') : ''));
      });
      /* balance */
      var bal = [START, naiveTrail[0], naiveTrail[1], naiveTrail[1], naiveTrail[2], START, safe, safe, safe][k];
      var bt = k === 4 ? 'red' : k >= 6 ? 'green' : 'gray';
      a.text('msv-id-bal', '<i>rin のポイント</i><b id="msv-id-bal-v">' + K.comma(bal) + (k === 4 ? ' ✗' : k >= 6 ? ' ✓' : '') + '</b>');
      K.tone(a, 'msv-id-bal', bt);
      a.text('msv-id-c-s', k >= 5 ? '処理済み ID を確認' : 'ポイント加算');
      K.tone(a, 'msv-id-c', k === 4 ? 'red' : k >= 5 ? 'green' : 'blue');
      var NOTE = ['',
        'e-101 が届きます: +48 ポイント、残高 1,048。コンシューマーは ack します。',
        'e-102 が届きます: +30 ポイント、残高 1,078。しかし <b>ack がネットワーク上で失われ</b>ます。',
        'ブローカーは ack を受け取っていないので、<b>e-102 をもう一度配信</b>します。多くのブローカーが約束するのは exactly-once ではなく <b>at-least-once</b> です。',
        '素朴なコンシューマーはもう一度 30 を足します: <b>1,108</b>。Rin はただでポイントを得ました。決済サービスなら<b>二重請求</b>です。',
        '対策: 残高と同じデータベースに、イベント ID をキーとした <b>processed_events</b> テーブルを持ちます。',
        '再生: e-101 適用、e-102 適用、e-102 のコピーは<b>スキップ</b>。残高 1,078 ✓。',
        'ID の記録と変更の適用は<b>一つのトランザクション</b>で。そして、本来繰り返しても安全な変更を選びましょう。',
        'at-least-once 配信 + 冪等なコンシューマー = 効果はちょうど 1 回。'];
      if (k >= 1) K.say(a, 'msv-id-n', ['', 'green', 'amber', 'amber', 'red', 'blue', 'green', 'blue', 'green'][k], NOTE[k]);
    };
    S.push({
      level: 'mid', id: 'idempotent-consumers', title: '重複と冪等性', pillar: '信頼性', file: 'loyalty.py',
      tag: 'ブローカーは<b>少なくとも 1 回</b>配信するので、同じイベントが 2 回届くことがあります。<b>冪等な</b>コンシューマーは処理済みのものを覚えているので、重複しても何も変わりません。',
      code: [
        'balance = {"rin": 1000}',
        'processed = set()            # lives in the same database as balance',
        'EVENTS = [{"id": "e-101", "user": "rin", "points": 48},',
        '          {"id": "e-102", "user": "rin", "points": 30},',
        '          {"id": "e-102", "user": "rin", "points": 30}]  # redelivered',
        'def naive(e):',
        '    balance[e["user"]] += e["points"]',
        'def idempotent(e):',
        '    if e["id"] in processed:',
        '        return "skip"',
        '    # one transaction: record the id AND apply the change',
        '    processed.add(e["id"])',
        '    balance[e["user"]] += e["points"]',
        '    return "applied"',
        'for e in EVENTS:',
        '    naive(e)',
        'print(balance)               # {\'rin\': 1108}  wrong',
        'balance = {"rin": 1000}',
        'for e in EVENTS:',
        '    print(e["id"], idempotent(e))',
        'print(balance)               # {\'rin\': 1078}'
      ].join('\n'),
      html: svg(wire('msv-id-ack', 'M 258 112 C 236 118, 228 150, 212 160', { cls: 'msv-hot' })) +
        K.label('msv-id-lbl', 20, 14, 'ポイントサービス · <b>OrderPlaced</b> を購読 · ポイントを加算') +
        I('msv-id-bk', 20, 56, '<span>ブローカー</span>', { w: 190, h: 150, cls: 'msv-rail purple hidden' }) +
        EV.map(function (e, i) { return I('msv-id-e' + i, EX(i), EY(i), e[0], { cls: 'msv-msg purple hidden' }); }).join('') +
        K.svc('msv-id-c', 260, 60, 170, 'loyalty', 'ポイント加算', 'blue', 70) +
        I('msv-id-x', 96, 216, '✗ ack 消失', { cls: 'msv-msg red msv-solid hidden' }) +
        K.db('msv-id-db', 480, 56, 300, '▤ loyalty_db', 'gray') +
        I('msv-id-bal', 480, 96, '', { w: 300, cls: 'msv-ro hidden' }) +
        I('msv-id-tbl', 480, 166, '<span>processed_events</span>', { w: 300, h: 96, cls: 'msv-rail gray hidden' }) +
        rows.map(function (r, i) { return I(r, 496, 182 + i * 36, ['e-101', 'e-102'][i], { cls: 'msv-msg green hidden' }); }).join('') +
        K.note('msv-id-n', 20, 300, 440) +
        I('msv-id-s1', 480, 290, 'status = "PAID" · 繰り返しても安全', { cls: 'msv-msg green hidden' }) +
        I('msv-id-s2', 480, 330, 'points += 30 · 繰り返すと危険', { cls: 'msv-msg red hidden' }) +
        K.moral('msv-id-moral', '重複を前提に、すべてのハンドラーを 2 回実行しても安全にする'),
      steps: K.steps(render, [
        [[0, 2, 3], 'ポイントサービスは各 <b>OrderPlaced</b> イベントをポイントに変えます。Rin の残高は 1,000 から始まります。'],
        [[5, 6], 'e-101 が届きます: +48。コンシューマーは ack します。', function (a) { a.send('msv-id-bk', 'msv-id-c', 'e-101'); }],
        [[6], 'e-102 が届きます: +30 → 1,078。ブローカーへの ack が<b>失われ</b>ます。', function (a) { a.send('msv-id-c', 'msv-id-bk', 'ack', 'bad'); }],
        [[4], 'ack がないので、ブローカーは <b>e-102 をもう一度配信</b>します。at-least-once 配信ではこれが普通です。', function (a) { a.flash('msv-id-e2'); }],
        [[14, 15, 16], '素朴なコンシューマーはポイントをもう一度足します: <b>1,108</b>。誤りで、お金なら二重請求です。', function (a) { a.flash('msv-id-bal', 'shake'); }],
        [[1, 7, 8, 9], 'コンシューマーを<b>冪等</b>にします。処理したイベント ID を、それが変えるデータの隣に保存します。'],
        [[17, 18, 19, 20], '3 つすべてを再生: 適用、適用、<b>スキップ</b>。残高 1,078 — 正しい値です。'],
        [[10, 11, 12], 'ID と変更は<b>一つのトランザクション</b>で書きます。できるなら「加算」より「設定」を選びます。'],
        [[13], '重複は起きます。冪等なハンドラーなら無害になります。', null, 4000]
      ])
    });
  })();

  /* ======================= 6. Topics, partitions and ordering ======================= */
  (function () {
    var P = 3;
    var hash = function (key) { var s = 0; for (var i = 0; i < key.length; i++) s += key.charCodeAt(i); return s % P; };
    var EV = [['A-1', 'created'], ['B-2', 'created'], ['A-1', 'paid'], ['C-3', 'created'], ['B-2', 'paid'], ['A-1', 'shipped']];
    var log = [[], [], []], place = [];
    EV.forEach(function (e, i) { var p = hash(e[0]); place.push([p, log[p].length]); log[p].push(i); });
    var COMMIT = [1, 1, 0];
    var lag = log.map(function (l, p) { return l.length - COMMIT[p]; });
    if (hash('A-1') !== 0 || hash('C-3') !== 1 || hash('B-2') !== 2 || lag.join() !== '2,0,2' ||
      log.map(function (l) { return l.length; }).join() !== '3,1,2') throw new Error('partitions: data');
    var KT = { 'A-1': 'blue', 'B-2': 'amber', 'C-3': 'green' };
    var RX = 196, RY = function (p) { return 80 + p * 78; }, CW = 104;
    var evs = K.ids('msv-pt-e', 6), rails = K.ids('msv-pt-p', 3), cons = K.ids('msv-pt-c', 4), offs = K.ids('msv-pt-o', 3);
    var keys = K.ids('msv-pt-k', 3);
    var WIRES = K.ids('msv-pt-w', 3).concat(['msv-pt-w3']);
    var ALL = ['msv-pt-lbl', 'msv-pt-prod', 'msv-pt-n', 'msv-pt-an', 'msv-pt-moral'].concat(evs, rails, cons, offs, keys);
    var paint = K.painter(ALL);
    var render = function (a, k) {
      var on = ['msv-pt-lbl', 'msv-pt-prod'].concat(rails);
      if (k === 1) on = on.concat(keys);
      if (k >= 2) on = on.concat(evs);
      if (k >= 4) on = on.concat(cons.slice(0, 3));
      if (k >= 5) on = on.concat(offs);
      if (k === 6) on.push('msv-pt-an');
      if (k === 7) on.push('msv-pt-c3');
      if (k >= 1) on.push('msv-pt-n');
      if (k === 8) on.push('msv-pt-moral');
      paint(a, on);
      K.wires(a, WIRES, k >= 4 ? WIRES.slice(0, 3) : []);
      evs.forEach(function (id, i) {
        var pl = place[i];
        a.move(id, RX + 14 + pl[1] * CW, RY(pl[0]) + 9);
        K.tone(a, id, KT[EV[i][0]]);
        var dim = (k === 3 && EV[i][0] !== 'A-1') || (k >= 5 && k <= 6 && pl[1] < COMMIT[pl[0]]);
        a.rm(id, 'dim glow');
        if (dim) a.add(id, 'dim');
        if (k === 3 && EV[i][0] === 'A-1') a.add(id, 'glow');
      });
      offs.forEach(function (id, p) {
        a.move(id, RX + 8 + COMMIT[p] * CW, RY(p) + 44);
        a.text(id, '▲ 次 ' + COMMIT[p] + ' · ラグ ' + lag[p]);
        K.tone(a, id, lag[p] ? 'amber' : 'green');
      });
      cons.forEach(function (id, c) { K.tone(a, id, c === 3 ? 'gray' : 'blue'); a.text(id + '-s', c === 3 ? '待機中: 空きパーティションなし' : '担当パーティション ' + c); });
      var NOTE = ['',
        '各イベントには<b>キー</b>(注文 ID)があります。パーティション = hash(key) % ' + P + '。同じキーは必ず同じパーティションに入ります。',
        'イベントは起きた順に<b>追記</b>されます。読んでも移動や削除はされません。',
        '一つのパーティションの中では順序が保たれます: A-1 は <b>created → paid → shipped</b>。パーティションをまたぐ全体の順序はありません。',
        '<b>コンシューマーグループ</b>は仕事を分担します。各パーティションはグループ内のちょうど 1 つのコンシューマーが読みます。',
        '各コンシューマーは<b>オフセットをコミット</b>します(どこから続けるか)。ラグ = まだ読まれていないイベント: ' + lag.join(' / ') + '.',
        'ログは保持されるので、<b>analytics</b> のような新しいグループはオフセット 0 から始めてすべてを再生できます。',
        '4 つ目のコンシューマーには<b>パーティションがなく</b>待機します。並列度はパーティション数が上限です。',
        '必要な順序に合わせてキーを、必要な並列度に合わせてパーティション数を選びましょう。'];
      if (k >= 1) K.say(a, 'msv-pt-n', ['', 'blue', 'blue', 'green', 'blue', 'amber', 'purple', 'gray', 'green'][k], NOTE[k]);
    };
    S.push({
      level: 'mid', id: 'partitions-ordering', title: 'トピック、パーティション、順序', pillar: 'ストリーミング', file: 'topic.py',
      tag: 'イベントログは<b>トピック</b>を<b>パーティション</b>に分けます。キーがパーティションを決め、順序は<b>キーごと</b>に保たれ、コンシューマーグループは各パーティションを 1 つのコンシューマーで読みます。',
      code: [
        'P = 3                                # partitions in topic "orders"',
        'def partition(key):                  # toy hash; real clients use e.g. murmur2',
        '    return sum(map(ord, key)) % P',
        'EVENTS = [("A-1", "created"), ("B-2", "created"), ("A-1", "paid"),',
        '          ("C-3", "created"), ("B-2", "paid"), ("A-1", "shipped")]',
        'log = {p: [] for p in range(P)}',
        'for key, what in EVENTS:',
        '    log[partition(key)].append((key, what))  # append-only',
        'for p in range(P):',
        '    print(p, log[p])',
        '# consumer group: one consumer per partition',
        'committed = {0: 1, 1: 1, 2: 0}       # next offset to read',
        'lag = {p: len(log[p]) - committed[p] for p in range(P)}',
        'print(lag)                           # {0: 2, 1: 0, 2: 2}'
      ].join('\n'),
      html: svg(K.range(4).map(function (c) {
        var y = c < 3 ? RY(c) + 22 : RY(2) + 22;
        return wire('msv-pt-w' + c, 'M 542 ' + y + ' L 586 ' + y);
      }).join('')) +
        K.label('msv-pt-lbl', 20, 14, 'トピック <b>orders</b> · ' + P + ' パーティション · キー = 注文 ID') +
        K.svc('msv-pt-prod', 20, 140, 150, 'orders', 'プロデューサー', 'blue') +
        rails.map(function (r, p) { return I(r, RX, RY(p), '<span>パーティション ' + p + '</span>', { w: 346, h: 44, cls: 'msv-rail purple hidden' }); }).join('') +
        ['A-1', 'C-3', 'B-2'].map(function (key, p) { return I('msv-pt-k' + p, RX + 120, RY(p) + 9, key + ' → パーティション ' + p, { cls: 'msv-msg ' + KT[key] + ' hidden' }); }).join('') +
        EV.map(function (e, i) { return I('msv-pt-e' + i, RX + 14, RY(0) + 9, e[0] + ' ' + e[1], { cls: 'msv-msg gray hidden' }); }).join('') +
        offs.map(function (o) { return I(o, RX, 0, '', { cls: 'msv-w hidden' }); }).join('') +
        cons.map(function (c, i) { return K.svc(c, 590, i < 3 ? RY(i) - 4 : RY(2) + 72, 190, 'コンシューマー ' + (i + 1), '', 'blue'); }).join('') +
        I('msv-pt-an', 20, 230, '<div class="msv-t">analytics</div><div class="msv-s">新しいグループ · オフセット 0 から</div>', { w: 160, cls: 'card msv-svc purple hidden' }) +
        K.note('msv-pt-n', 20, 322, 520) +
        K.moral('msv-pt-moral', 'キーが順序を決め、パーティション数が並列度を決める'),
      steps: K.steps(render, [
        [[0], 'イベントログ(Kafka 型)のトピックは<b>パーティション</b>に分かれます。別々のマシンに置ける、追記専用のログです。'],
        [[1, 2], 'プロデューサーはイベントの<b>キー</b>からパーティションを選びます。同じキーなら、いつも同じパーティションです。'],
        [[3, 4, 5, 6, 7, 8, 9], '6 つのイベントが時間順に追記されます。それぞれパーティション内の次の<b>オフセット</b>を得ます。', function (a) { a.send('msv-pt-prod', 'msv-pt-p0', 'A-1'); a.later(300, function () { a.send('msv-pt-prod', 'msv-pt-p2', 'B-2'); }); }],
        [[7], '順序はパーティションの<b>中で</b>保証されるので、A-1 のイベントはすべて順番に読まれます。だからキーが大事なのです。'],
        [[10], '<b>コンシューマーグループ</b>はパーティションをメンバーで分けます。3 つのコンシューマーが 1 つずつ担当します。'],
        [[11, 12, 13], '各コンシューマーは次に読むオフセットをコミットします。パーティションごとの<b>ラグ</b>: ' + lag.join(', ') + ' — 重要な健全性の指標です。'],
        [[5], '読んでも削除されません。保持期間内なら、新しいグループはトピックを最初から<b>再生</b>できます。', function (a) { a.flash('msv-pt-an'); }],
        [[0, 10], '4 つ目のコンシューマーを足しても待機するだけです。グループ内ではパーティション 1 つにつきコンシューマーは最大 1 つ。', function (a) { a.flash('msv-pt-c3'); }],
        [[1], '必要な順序に合わせてキーを、必要な並列度に合わせてパーティション数を選びます。', null, 4000]
      ])
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'queues-and-retries': {
      facts: [
        ['競合コンシューマー', '複数のワーカーが一つのキューを読み、各メッセージはそのうち一つに届く'],
        ['ack', 'ワーカーが成功を確認する。そこで初めてメッセージが削除される'],
        ['可視性タイムアウト', '受け取ったメッセージが、再配信されるまで隠れている時間'],
        ['デッドレターキュー', '失敗が多すぎたメッセージの行き先。人が調べて再投入する']
      ],
      pitfalls: [
        '処理が終わる前に ack する: クラッシュするとメッセージは永遠に失われます。',
        '実際の処理時間より短い可視性タイムアウト: 2 つ目のワーカーが同じジョブを拾います。',
        '永遠にリトライする: 一つの毒メッセージが失敗し続けワーカーを浪費します。上限と DLQ を設けましょう。',
        '誰も見ていない DLQ。件数にアラームを付けましょう。'
      ],
      uses: [
        'メール送信、画像のリサイズ、請求書の作成 — ユーザーのリクエストの後でよい仕事。',
        'トラフィックの急増(セールやキャンペーン)を吸収し、バックエンドが一定のペースで動けるようにする。'
      ],
      interview: [
        { q: 'なぜキューは同じメッセージを 2 回配信することがあるのですか?', a: 'ワーカーがクラッシュしたり、タイムアウトしたり、ack が失われたりすると、キューは処理が終わったか分からないので、メッセージを再び見えるようにします。これが at-least-once 配信で、コンシューマーは冪等でなければなりません。' },
        { q: 'デッドレターキューは何のためにありますか?', a: '決めた回数失敗し続けるメッセージを本流から外し、ワーカーを妨げたり浪費したりしないようにするため、そして人が調べ、直し、再投入できるようにするためです。' }
      ]
    },
    'idempotent-consumers': {
      facts: [
        ['at-least-once', 'すべてのメッセージは配信されるが、2 回以上届くものもある'],
        ['冪等', '2 回行っても 1 回行ったのと同じ効果になる'],
        ['重複排除テーブル', '処理済みのメッセージ ID を保存し、変更を適用する前に確認する'],
        ['冪等キー', 'リトライを見分けられるよう、クライアントがリクエストに付ける一意の ID(決済 API で一般的)']
      ],
      pitfalls: [
        '処理済み ID と変更を別々のトランザクションで保存する: 間でクラッシュすると、変更なしのスキップや二重の変更が起きます。',
        'タイムスタンプやペイロードを ID にする: 別のイベントが同じに見えることがあります。一意のイベント ID を使いましょう。',
        '処理済み ID を計画なしに永遠に保持する: 少なくとも再配信が起こりうる期間は保持しましょう。'
      ],
      uses: [
        '支払いとポイント: リトライで二重に請求・付与してはいけません。',
        '外部サービスからの Webhook。タイムアウト時にリトライされるのが一般的です。'
      ],
      interview: [
        { q: 'コンシューマーを冪等にするにはどうしますか?', a: '各メッセージに一意の ID を付け、処理済み ID を変更と同じデータベーストランザクションで保存し、見たことのある ID はスキップします。可能なら「status を PAID に設定」や upsert のような、本来冪等な書き込みを使います。' },
        { q: 'exactly-once 配信は可能ですか?', a: 'ネットワーク越しでは、一般にメッセージがちょうど 1 回届くことを保証できません。at-least-once で配信し、冪等な処理で効果をちょうど 1 回にします(自分の範囲内で exactly-once を提供する基盤もあります)。' }
      ]
    },
    'partitions-ordering': {
      facts: [
        ['トピック', '名前の付いたイベントの流れ。例:「orders」'],
        ['パーティション', '順序付きで追記専用のトピックの一部。並列処理の単位'],
        ['オフセット', 'パーティション内のイベントの位置。コンシューマーは次に読むオフセットをコミットする'],
        ['コンシューマーラグ', '最新オフセット − コミット済みオフセット: コンシューマーがどれだけ遅れているか']
      ],
      pitfalls: [
        'パーティションをまたぐ全体の順序を期待する: 順序は一つのパーティションの中でだけ保たれます。',
        '悪いキー: 非常に忙しい一つのキー(「ホットな」顧客)が一つのパーティションを過負荷にし、他は暇になります。',
        '後からパーティションを増やすと hash(key) % P が変わり、キーが別のパーティションに移って、切り替え中はキーごとの順序が崩れることがあります。',
        'パーティションより多いコンシューマー: 余ったものは待機するだけです。'
      ],
      uses: [
        '注文 ID をキーにした注文・支払いイベント。各注文の流れが順番に処理されます。',
        '同じイベントを複数のチーム(検索、分析、通知)に、それぞれ別のコンシューマーグループとして届ける。'
      ],
      interview: [
        { q: '一つの注文のイベントを順番どおりに保つには?', a: '注文 ID をキーにすれば、そのイベントはすべて同じパーティションに入り順序が保たれます。グループ内ではパーティションごとに 1 つのコンシューマーが順番に処理します。' },
        { q: 'コンシューマーラグから何が分かりますか?', a: '読まれずに待っているイベントの数です。ラグが増えるのはコンシューマーがプロデューサーより遅いということ: コンシューマーを(パーティション数まで)増やす、処理を速くする、止まったコンシューマーを調べる、のいずれかです。' }
      ]
    }
  });
})();
