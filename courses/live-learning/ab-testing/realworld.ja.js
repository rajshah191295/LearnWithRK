/* Experimentation & A/B Testing track: Real world lessons (level 'pro').
 * Interference and switchback tests · the decision meeting (interval vs bar, ramp, Japan timing) · why wins do not add up.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code` (found by text with match()).
 * Every step paints its full end state (vis() + state()), so jumping lands on the same picture as playback.
 * Every class and id starts with abx- (shared CSS: core.css, intermediate.css; this level: realworld.css).
 * People, companies and figures are fictional examples (Komorebi, Hayate Delivery, Tsubame Travel are invented). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var pc = function (v, d) { return (100 * v).toFixed(d === undefined ? 1 : d) + '%'; };
  var comma = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  /* match(lines, text...) -> indexes of the code lines that contain each text (code is never translated) */
  var match = function (lines) {
    var out = [];
    for (var i = 1; i < arguments.length; i++) {
      var k = -1;
      for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[i]) >= 0) { k = j; break; }
      if (k < 0) throw new Error('abx: code line not found: ' + arguments[i]);
      out.push(k);
    }
    return out;
  };
  /* spec: [from, to, ids] with `to` exclusive -> ids visible at step k */
  var vis = function (k, spec) {
    var on = [];
    spec.forEach(function (s) { if (k >= s[0] && k < s[1]) on = on.concat(Array.isArray(s[2]) ? s[2] : s[2].split(' ')); });
    return on;
  };
  var allOf = function (spec) {
    var all = [];
    spec.forEach(function (s) { (Array.isArray(s[2]) ? s[2] : s[2].split(' ')).forEach(function (id) { if (all.indexOf(id) < 0) all.push(id); }); });
    return all;
  };
  var steps = function (o) {
    var all = allOf(o.spec);
    return o.says.map(function (say, k) {
      return {
        line: o.lines[k], say: say, wait: (o.waits && o.waits[k]) || 3600,
        run: function (a) {
          var on = vis(k, o.spec);
          var off = all.filter(function (id) { return on.indexOf(id) < 0; });
          if (off.length) a.hide(off);
          if (on.length) a.show(on);
          if (o.state) o.state(a, k);
        }
      };
    });
  };
  /* vertical bars: items = [[caption, tone], ...]; bar k has ids pre+k+'f' (fill) and pre+k+'v' (value) */
  var vbars = function (pre, items, h) {
    return '<div class="abx-vbs" style="height:' + h + 'px">' + items.map(function (it, k) {
      return '<div class="abx-vb ' + it[1] + '"><b class="abx-vv" id="' + pre + k + 'v">–</b>' +
        '<span class="abx-vt"><i id="' + pre + k + 'f"></i></span><small class="abx-vc">' + it[0] + '</small></div>';
    }).join('') + '</div>';
  };
  var bar = function (a, id, frac, txt) {
    a.css(id + 'f', 'height', (100 * Math.max(0, Math.min(1, frac))).toFixed(1) + '%');
    a.text(id + 'v', txt);
  };

  var wire = LL.wire;
  var hrow = function (id, x, y, w, label, t) {
    return I(id, x, y, '<span class="abx-hn">' + label + '</span><span class="abx-ht"><i id="' + id + 'f"></i></span><b class="abx-hv" id="' + id + 'v">–</b>',
      { w: w, h: 38, cls: 'abx-row ' + t + ' hidden' });
  };
  var hset = function (a, id, frac, txt) {
    a.css(id + 'f', 'width', (100 * Math.max(0, Math.min(1, frac))).toFixed(1) + '%');
    a.text(id + 'v', txt);
  };
  var row = function (id, x, y, w, key, label, val, t) {
    return I(id, x, y, '<span class="abx-hk">' + key + '</span><span class="abx-hl">' + label + '</span><b class="abx-hv"' + (val[0] === '#' ? ' id="' + val.slice(1) + '">–' : '>' + val) + '</b>', { w: w, cls: 'abx-row ' + t + ' hidden' });
  };

  var S = [];

  /* ======================= 1. Interference in a marketplace ======================= */
  var I_BEFORE = 2000, I_T = 1090, I_C = 970, I_ON = 103, I_OFF = 100;
  var I_NAIVE = I_T / I_C - 1, I_TOTAL = (I_T + I_C) / I_BEFORE - 1, I_SW = I_ON / I_OFF - 1;
  var I_SLOTS = [1, 0, 0, 1, 1, 0, 1, 0, 1, 1, 0, 0];   /* one example random schedule, 10:00-22:00 */
  if (pc(I_NAIVE) !== '12.4%' || pc(I_TOTAL) !== '3.0%' || pc(I_SW) !== '3.0%' ||
    I_SLOTS.filter(function (s) { return s; }).length !== 6) throw new Error('marketplace-interference: data');
  var iSlots = I_SLOTS.map(function (s, i) { return 'abx-i-s' + i; });
  var I_CODE = [
    '# Hayate Delivery · Osaka · one shared courier pool · example data',
    'BEFORE = 2_000                    # orders a day, whole city',
    'T, C = 1_090, 970                 # user-level test, 50/50, ¥300 coupon',
    'naive = T / C - 1                 # +12.4%',
    'total = (T + C) / BEFORE - 1      # +3.0%: the city grew only 3%',
    '# control lost orders: couriers were busy with treatment orders',
    'ETA_C_BEFORE, ETA_C_DURING = 32, 38   # minutes',
    '# switchback: the whole city flips coupon on/off by 1-hour slot',
    'SLOTS = [1, 0, 0, 1, 1, 0, 1, 0, 1, 1, 0, 0]   # random schedule',
    'ON, OFF = 103, 100                # orders per hour, average',
    'switch = ON / OFF - 1             # +3.0%',
    '# drop the first 15 minutes of each slot: carry-over'
  ];
  S.push({
    level: 'pro', id: 'marketplace-interference', title: 'マーケットプレイスでの干渉', pillar: '設計', file: 'switchback.py',
    tag: '処置と対照のユーザーが配達員・在庫・ドライバーを共有すると、処置が対照から奪い、ユーザー単位のテストは効果を<b>大きく見せ</b>ます。代わりに<b>時間帯</b>や<b>地域</b>でランダム化します。',
    code: I_CODE.join('\n'),
    html: svg(wire('abx-i-wt', 'M 162 52 L 210 110', { cls: 'drawn hidden' }) + wire('abx-i-wc', 'M 162 172 L 210 140', { cls: 'drawn hidden' })) +
      I('abx-i-t', 20, 22, '<div class="hd">処置</div><div class="abx-small">¥300クーポン</div>', { w: 140, cls: 'card green hidden' }) +
      I('abx-i-c', 20, 142, '<div class="hd">対照</div><div class="abx-small">クーポンなし</div>', { w: 140, cls: 'card gray hidden' }) +
      I('abx-i-pool', 212, 66, '<div class="hd">配達員</div><div class="abx-small">市全体で1つのプール</div><div class="field"><i>対照の待ち</i><b id="abx-i-eta">32分</b></div>', { w: 178, cls: 'card blue hidden' }) +
      hrow('abx-i-ht', 20, 236, 370, '処置', 'green') +
      hrow('abx-i-hc', 20, 280, 370, '対照', 'gray') +
      I('abx-i-hl', 20, 324, 'ユーザー単位テスト中の1日の注文', { cls: 'label hidden' }) +
      row('abx-i-naive', 410, 12, 352, 'ユーザー', '処置 ÷ 対照 − 1', '+12.4%', 'amber') +
      row('abx-i-tot', 410, 56, 370, '市全体', '全注文 対 以前', '+3.0%', 'blue') +
      I('abx-i-sutva', 410, 108, '処置の注文が配達員を取り、対照は長く待たされて注文が減りました。ある単位の処置が別の単位の結果を変えた：<b>干渉</b>です。', { w: 370, cls: 'abx-note red hidden' }) +
      I('abx-i-swl', 410, 108, 'スイッチバック · 市全体、1時間ごと', { cls: 'label hidden' }) +
      I('abx-i-sw', 410, 130, iSlots.map(function (id, i) { return '<i class="abx-cell" id="' + id + '">' + (10 + i) + '</i>'; }).join(''), { w: 370, h: 30, cls: 'abx-slots hidden' }) +
      row('abx-i-swr', 410, 172, 370, '切替', 'オン ÷ オフ − 1', '+3.0%', 'green') +
      I('abx-i-cost', 410, 224, '<b>コスト：</b>時間帯は数十しかなくノイズが増えます。切り替え直前の注文がこぼれるので、各時間帯の最初の15分を捨てます。', { w: 370, cls: 'abx-note amber hidden' }) +
      I('abx-i-geo', 410, 224, '<b>ほかの設計：</b>地域が供給を共有しないなら<b>地域</b>でランダム化（地域テスト）。ソーシャル製品なら友達のグループで。', { w: 370, cls: 'abx-note purple hidden' }) +
      moral('abx-i-moral', 398, 'ユーザーが資源を共有する単位でランダム化する'),
    steps: steps({
      spec: [
        [0, 10, 'abx-i-t abx-i-c abx-i-pool abx-i-wt abx-i-wc'], [1, 10, 'abx-i-ht abx-i-hc abx-i-hl abx-i-naive'], [2, 10, 'abx-i-tot'], [3, 5, 'abx-i-sutva'],
        [5, 10, ['abx-i-swl', 'abx-i-sw'].concat(iSlots)], [6, 10, 'abx-i-swr'], [7, 8, 'abx-i-cost'], [8, 9, 'abx-i-geo'], [9, 10, 'abx-i-moral']
      ],
      lines: [match(I_CODE, '# Hayate', 'BEFORE ='), match(I_CODE, 'T, C =', 'naive ='), match(I_CODE, 'total ='), match(I_CODE, '# control lost', 'ETA_C'), match(I_CODE, '# control lost'),
        match(I_CODE, '# switchback', 'SLOTS ='), match(I_CODE, 'ON, OFF', 'switch ='), match(I_CODE, '# drop the first'), match(I_CODE, '# switchback'), match(I_CODE, 'switch =')],
      says: [
        '大阪の架空のフードデリバリーアプリ、Hayate Deliveryが<b>¥300クーポン</b>を試します。顧客の半分がもらいます。市内のすべての注文が<b>1つの配達員プール</b>を使います。',
        'ユーザー単位の結果：処置は1日<b>1,090</b>件、対照は<b>970</b>件。<b>+12.4%</b>です。チームは市全体へのリリースを準備します。',
        'でも市全体では1日2,000件から2,060件、わずか<b>+3.0%</b>です。クーポンが本当に12%加えたなら、残りはどこへ消えたのでしょう？',
        'クーポンの注文で配達員は手いっぱいでした。対照の顧客は配達時間が<b>32分から38分</b>に延び、あきらめた人もいます。対照が<b>悪化</b>し、それが差を膨らませています。',
        'テストは、あるユーザーの群が別のユーザーの結果を変えないことを前提にしています。共有プールはそれを壊します。対照群はもう「クーポンのない世界」ではありません。',
        '<b>スイッチバック</b>テストはユーザーではなく時間をランダム化します：1時間ごとに、ランダムな予定で市全体のクーポンをオンかオフにします。',
        'オンの時間帯は平均1時間<b>103</b>件、オフは<b>100</b>件：<b>+3.0%</b>で、市全体の数字と同じです。計画に使うのはこの数字です。',
        '代償：数十の時間帯は何千人ものユーザーよりずっと少ない単位なので、結果のノイズが増えます。切り替え直前の注文がこぼれるので、各時間帯の最初の数分を捨てます。',
        'ほかの設計も同じ考え方です：地域が配達員を共有しないなら<b>地域</b>で、ソーシャルアプリなら友達のグループでランダム化します。',
        'ユーザーが資源を共有する単位でランダム化しましょう。さもないと、対照群が処置の代償を払うことになります。'
      ],
      waits: [3800, 3600, 3800, 4200, 4000, 3800, 3600, 4200, 3600, 3400],
      state: function (a, k) {
        hset(a, 'abx-i-ht', I_T / 1200, comma(I_T));
        hset(a, 'abx-i-hc', I_C / 1200, comma(I_C));
        a.text('abx-i-eta', k >= 3 ? '38分' : '32分');
        tone(a, 'abx-i-pool', k >= 3 ? 'red' : 'blue');
        I_SLOTS.forEach(function (s, i) { tone(a, iSlots[i], s ? 'green' : 'gray'); a.rm(iSlots[i], 'abx-on'); if (s) a.add(iSlots[i], 'abx-on'); });
        a.rm('abx-i-hc abx-i-naive abx-i-tot', 'glow');
        if (k === 2) a.add('abx-i-tot', 'glow');
        if (k === 3) { a.add('abx-i-hc', 'glow'); if (!a.instant) a.send('abx-i-t', 'abx-i-pool', '¥300', 'ok'); }
      }
    })
  });

  /* ======================= 2. The decision meeting ======================= */
  var D_PT = 1.2, D_LO = 0.1, D_HI = 2.3, D_BAR = 0.5;   /* revenue per visitor, % lift, 95% CI; bar = lift that pays for the change */
  var D_ZONE = D_LO > D_BAR ? 'ship' : D_LO > 0 ? 'ship-small' : D_HI > 0 ? 'unclear' : 'kill';
  if (D_ZONE !== 'ship-small' || Math.abs((D_LO + D_HI) / 2 - D_PT) > 1e-9) throw new Error('ship-decision: data');
  var dx = function (v) { return 40 + (v + 1) * 82; };   /* -1% .. +3% across 328 px */
  var D_CODE = [
    '# Tsubame Travel · new checkout · 3 weeks · example data',
    'RPV = {"lift": 1.2, "ci": (0.1, 2.3)}         # % revenue per visitor',
    'CONV = {"lift": 0.9, "ci": (-0.2, 2.0)}       # % bookings',
    'PAY_ERR = {"lift": 0.02, "ci": (-0.01, 0.05)}  # points, guardrail',
    'BAR = 0.5            # % lift that pays for building and running it',
    'lo, hi = RPV["ci"]',
    'if lo > BAR:   zone = "ship"',
    'elif lo > 0:   zone = "ship small, watch"      # <- here',
    'elif hi > 0:   zone = "no evidence yet"',
    'else:          zone = "kill"',
    'RAMP = [10, 50, 100]  # % of traffic; roll back if PAY_ERR > +0.05',
    '# hold the ramp during Golden Week; compare with normal weeks'
  ];
  var dZones = [
    ['abx-d-z0', 'リリース', '区間全体が基準より上', 'green'],
    ['abx-d-z1', '小さく出す', '0より上だが基準にかかる', 'blue'],
    ['abx-d-z2', '不明', '区間が0にかかる', 'amber'],
    ['abx-d-z3', '中止', '区間全体が0より下', 'red']
  ];
  var dZoneIds = dZones.map(function (z) { return z[0]; });
  S.push({
    level: 'pro', id: 'ship-decision', title: '判断会議：リリース・改善・中止', pillar: '判断', file: 'decision.py',
    tag: '<b>区間</b>をゼロ<b>と</b>変更の元が取れる上昇率の両方と比べ、ガードレールを確かめ、<b>段階的なロールアウト</b>と書面のメモでリリースします。',
    code: D_CODE.join('\n'),
    html: svg(wire('abx-d-ax', 'M 40 250 L 368 250', { marker: 'none', cls: 'drawn hidden' }) +
        wire('abx-d-zero', 'M ' + dx(0) + ' 196 L ' + dx(0) + ' 250', { marker: 'none', cls: 'drawn dashed hidden' }) +
        wire('abx-d-bar', 'M ' + dx(D_BAR) + ' 196 L ' + dx(D_BAR) + ' 250', { marker: 'none', cls: 'abx-barline drawn hidden' })) +
      row('abx-d-r0', 20, 12, 370, '主要', '訪問者あたり売上', '+1.2% [0.1, 2.3]', 'green') +
      row('abx-d-r1', 20, 56, 370, '副次', '予約', '+0.9% [−0.2, 2.0]', 'blue') +
      row('abx-d-r2', 20, 100, 370, 'ガード', '決済エラー (pts)', '+0.02 [−0.01, 0.05]', 'amber') +
      row('abx-d-r3', 20, 144, 370, 'ガード', '表示時間 p95', '+40 ms', 'gray') +
      I('abx-d-ci', dx(D_LO), 216, '', { w: dx(D_HI) - dx(D_LO), h: 12, cls: 'abx-cibar blue hidden' }) +
      I('abx-d-pt', dx(D_PT) - 8, 214, '', { w: 16, h: 16, cls: 'abx-cipt hidden' }) +
      I('abx-d-bl', dx(D_BAR) + 4, 194, '基準 +0.5%', { cls: 'label hidden' }) +
      [-1, 0, 1, 2, 3].map(function (v, i) { return I('abx-d-t' + i, dx(v) - 20, 258, (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v) + '%', { w: 40, cls: 'abx-tick hidden' }); }).join('') +
      I('abx-d-gw', 20, 290, '<b>日本の時期：</b>ゴールデンウィーク（4月下旬〜5月上旬）は旅行の予約を変えます。その間は拡大を止め、ふだんの週と比べて判断します。', { w: 370, cls: 'abx-note purple hidden' }) +
      dZones.map(function (z, i) { return row(z[0], 410, 12 + i * 44, i ? 370 : 352, z[1], z[2], '', z[3]); }).join('') +
      I('abx-d-ramp', 410, 196, '<div class="hd">切り戻しルール付きの段階展開</div><div class="abx-chips"><span class="chip blue">10% · 3日</span><span class="abx-arw">→</span>' +
        '<span class="chip blue">50% · 1週間</span><span class="abx-arw">→</span><span class="chip green">100%</span></div>' +
        '<div class="abx-small">決済エラーが<b>+0.05 pts</b>を超えて増えたら、すぐに切り戻します。</div>', { w: 370, cls: 'card blue hidden' }) +
      I('abx-d-memo', 410, 12, '<div class="hd">判断メモ · 1ページ</div>' +
        '<div class="abx-small"><b>判断：</b>段階展開でリリース</div><div class="abx-small"><b>根拠：</b>RPV +1.2%（0.1〜2.3）</div>' +
        '<div class="abx-small"><b>リスク：</b>決済エラー、展開中に監視</div><div class="abx-small"><b>次：</b>リピーター向けの短いフォームを試す</div>', { w: 352, cls: 'card purple hidden' }) +
      moral('abx-d-moral', 398, '区間で決め、切り戻し付きで広げ、書き残す'),
    steps: steps({
      spec: [
        [0, 9, 'abx-d-r0 abx-d-r1 abx-d-r2 abx-d-r3'], [1, 9, ['abx-d-ax', 'abx-d-zero', 'abx-d-bar', 'abx-d-ci', 'abx-d-pt', 'abx-d-bl', 'abx-d-t0', 'abx-d-t1', 'abx-d-t2', 'abx-d-t3', 'abx-d-t4']],
        [2, 7, dZoneIds], [5, 7, 'abx-d-ramp'], [6, 9, 'abx-d-gw'], [7, 9, 'abx-d-memo'], [8, 9, 'abx-d-moral']
      ],
      lines: [match(D_CODE, 'RPV =', 'CONV =', 'PAY_ERR ='), match(D_CODE, 'BAR =', 'lo, hi'), match(D_CODE, 'if lo > BAR', 'elif lo > 0', 'elif hi > 0', 'else:'), match(D_CODE, 'elif lo > 0'),
        match(D_CODE, 'PAY_ERR ='), match(D_CODE, 'RAMP ='), match(D_CODE, '# hold the ramp'), match(D_CODE, 'elif lo > 0', 'RAMP ='), match(D_CODE, 'elif lo > 0')],
      says: [
        '架空の予約サイトTsubame Travelが、新しい購入画面を3週間テストしました。スコアカード：訪問者あたり売上<b>+1.2%</b>、区間は0.1%〜2.3%。',
        '主要指標の区間を、2つの印のある線に置きます：<b>ゼロ</b>と<b>基準</b>、つまり新しい購入画面を作って運用する元が取れる+0.5%の上昇です。',
        'テスト前に合意したシンプルな判断表：区間がゼロと基準に対してどこにあるかで、リリース・小さく出す・不明・中止が決まります。',
        'ここでは区間全体がゼロより上ですが、基準にかかっています：<b>小さく出して見守る</b>。たぶん価値はあるが、確かではありません。',
        '次はガードレール。決済エラー：+0.02ポイント、区間は−0.01〜+0.05。はっきりした害はありませんが、本当に増えている可能性も残ります。',
        'だから<b>段階展開</b>でリリースします：トラフィックの10%で3日、50%で1週間、その後100%。決済エラーが0.05ポイントを超えて増えたら、書面のルールですぐ切り戻します。',
        '日本の時期：<b>ゴールデンウィーク</b>（4月下旬〜5月上旬）は旅行の予約の仕方を変えます。その間は拡大を止め、ふだんの週と比べて数字を判断します。',
        '1ページのメモを書きます：判断、区間付きの根拠、監視するリスク、次のテスト。数か月後、誰も理由を推測しなくて済みます。',
        '良い判断は、区間をビジネスの基準と比べ、ガードレールを守り、切り戻しルール付きで広げ、書き残されています。'
      ],
      waits: [3800, 4000, 3800, 3600, 3800, 4200, 4200, 4000, 3600],
      state: function (a, k) {
        a.rm(dZoneIds.concat(['abx-d-r2', 'abx-d-ci']), 'glow');
        dZoneIds.forEach(function (id) { a.rm(id, 'dim'); });
        if (k >= 3) { a.add('abx-d-z1', 'glow'); ['abx-d-z0', 'abx-d-z2', 'abx-d-z3'].forEach(function (id) { a.add(id, 'dim'); }); }
        if (k === 1) a.add('abx-d-ci', 'glow');
        if (k === 4) a.add('abx-d-r2', 'glow');
      }
    })
  });

  /* ======================= 3. Why wins do not add up ======================= */
  var G_WINS = [2.1, 1.8, 1.5, 1.4, 1.3, 1.3, 1.2, 1.2, 1.1, 1.1];
  var G_SUM = G_WINS.reduce(function (s, v) { return s + v; }, 0);
  var G_HOLD = 4100, G_REST = 4350, G_REAL = G_REST / G_HOLD - 1;
  var G_RERUN = [[2.1, 1.2], [1.8, 0.9], [1.5, 0.8]];
  if (G_SUM.toFixed(1) !== '14.0' || pc(G_REAL) !== '6.1%') throw new Error('winners-curse: data');
  var GS = 17;   /* px per percentage point */
  var gSegs = G_WINS.map(function (v, i) { return 'abx-g-w' + i; });
  var gTop = []; G_WINS.reduce(function (y, v, i) { gTop[i] = y - v * GS; return y - v * GS; }, 330);
  var G_CODE = [
    '# Komorebi · 10 launches in six months, each a significant win',
    'WINS = [2.1, 1.8, 1.5, 1.4, 1.3, 1.3, 1.2, 1.2, 1.1, 1.1]   # % lift',
    'print(round(sum(WINS), 1))      # 14.0 -> the slide says +14%',
    '# 5% of users kept on January\'s site all along: a global holdout',
    'HOLDOUT, EVERYONE = 4_100, 4_350   # yen revenue per user',
    'print(f"{EVERYONE / HOLDOUT - 1:.1%}")   # 6.1%: the real total',
    'RERUN = [(2.1, 1.2), (1.8, 0.9), (1.5, 0.8)]   # first test, re-test',
    '# why: winner\'s curse, novelty, overlap, dilution',
    '# plan with the holdout number, re-test big surprises'
  ];
  var gWhy = [
    ['abx-g-y0', '1', '勝者の呪い：出した勝ちは平均的に運が良かった', 'red'],
    ['abx-g-y1', '2', '新奇効果：初期の上昇は薄れる', 'amber'],
    ['abx-g-y2', '3', '重複：同じ問題への2つの対策', 'purple'],
    ['abx-g-y3', '4', '希釈：購入画面の上昇はサイト全体では小さい', 'blue']
  ];
  S.push({
    level: 'pro', id: 'winners-curse', title: '勝ちが足し算にならない理由', pillar: 'インパクト', file: 'holdout.py',
    tag: '「+1.4%」の勝ちが10個あっても、+14%になることはまずありません。選ばれた勝ちは膨らみ、効果は薄れて重なり、一部のユーザーでの上昇は<b>薄まり</b>ます。長期の<b>ホールドアウト</b>が本当の合計を測ります。',
    code: G_CODE.join('\n'),
    html:
      I('abx-g-rl', 20, 10, '<span class="region-l">合計の上昇率、6か月</span>', { w: 370, h: 362, cls: 'region hidden' }) +
      gSegs.map(function (id, i) { return I(id, 70, gTop[i], '', { w: 90, h: G_WINS[i] * GS - 2, cls: 'abx-seg ' + (i % 2 ? 'blue' : 'purple') + ' hidden' }); }).join('') +
      I('abx-g-sv', 60, gTop[9] - 26, '+14.0%', { w: 110, cls: 'abx-colv abx-big hidden' }) +
      I('abx-g-sl', 50, 338, '10個のテスト結果の合計', { w: 130, cls: 'abx-tick hidden' }) +
      I('abx-g-hb', 230, 330 - 6.1 * GS, '', { w: 90, h: 6.1 * GS, cls: 'abx-seg green hidden' }) +
      I('abx-g-hv', 220, 330 - 6.1 * GS - 26, '+6.1%', { w: 110, cls: 'abx-colv abx-big hidden' }) +
      I('abx-g-hl', 210, 338, 'ホールドアウトとの比較', { w: 130, cls: 'abx-tick hidden' }) +
      gWhy.map(function (y, i) { return row(y[0], 410, 12 + i * 48, i ? 370 : 352, y[1], y[2], '', y[3]); }).join('') +
      I('abx-g-rr', 410, 210, '<div class="hd">上位3つの再テスト</div>' + G_RERUN.map(function (r) {
        return '<div class="field"><i>初回 +' + r[0].toFixed(1) + '%</i><b>再テスト +' + r[1].toFixed(1) + '%</b></div>';
      }).join(''), { w: 370, cls: 'card red hidden' }) +
      I('abx-g-dil', 410, 210, '購入画面まで来る30%のユーザーでの+2.0%は、サイト全体では約<b>+0.6%</b>です。いつもサイト全体のインパクトに換算します。', { w: 370, cls: 'abx-note blue hidden' }) +
      I('abx-g-act', 410, 210, '<div class="hd">やること</div><div class="abx-small">✓ 小さな長期ホールドアウトを残す（ここでは5%）</div>' +
        '<div class="abx-small">✓ 意外な勝ちは、賭ける前に再テスト</div><div class="abx-small">✓ サイト全体の、薄めたインパクトを報告</div>' +
        '<div class="abx-small">✓ ホールドアウトの数字で計画する</div>', { w: 370, cls: 'card green hidden' }) +
      moral('abx-g-moral', 398, 'スライドの合計ではなく、ホールドアウトで計画する'),
    steps: steps({
      spec: [
        [0, 10, ['abx-g-rl', 'abx-g-sv', 'abx-g-sl'].concat(gSegs)], [1, 10, 'abx-g-hb abx-g-hv abx-g-hl'], [2, 10, 'abx-g-y0'], [2, 4, 'abx-g-rr'],
        [4, 10, 'abx-g-y1'], [5, 10, 'abx-g-y2'], [6, 10, 'abx-g-y3'], [6, 7, 'abx-g-dil'], [7, 10, 'abx-g-act'], [9, 10, 'abx-g-moral']
      ],
      lines: [match(G_CODE, 'WINS =', 'print(round'), match(G_CODE, '# 5% of users', 'HOLDOUT,', 'print(f"'), match(G_CODE, 'RERUN ='), match(G_CODE, 'RERUN ='),
        match(G_CODE, '# why:'), match(G_CODE, '# why:'), match(G_CODE, '# why:'), match(G_CODE, '# plan with'), match(G_CODE, 'HOLDOUT,'), match(G_CODE, '# plan with')],
      says: [
        'Komorebiは6か月で<b>10個の勝ちテスト</b>をリリースしました。どれも有意で、上昇率を足すと<b>+14.0%</b>。計画のスライドにはそう書いてあります。',
        'でもユーザーの5%はずっと1月のサイトに残されていました：<b>グローバルホールドアウト</b>です。1人あたり売上はほかの全員が¥4,350、ホールドアウトが¥4,100。本当の合計は<b>+6.1%</b>です。',
        '理由1、<b>勝者の呪い</b>。どの推定値にもノイズがあります。推定値が基準を超えたときだけリリースするので、リリースした推定値は平均的に高すぎます。',
        '上位3つを再テストすると、それがわかります：+2.1%は+1.2%に、+1.8%は+0.9%に、+1.5%は+0.8%になりました。本当の勝ちですが、最初に見えたより小さいのです。',
        '理由2、<b>新奇効果</b>：最初の数週間で測った上昇の一部は、その後薄れました。',
        '理由3、<b>重複</b>：2つのテストが同じ購入画面での離脱を別々の方法で直しました。最初の対策が得の大半を取り、2つ目の上乗せはわずかです。',
        '理由4、<b>希釈</b>：購入画面まで来る30%のユーザーでの+2.0%は、サイト全体では約+0.6%です。生の上昇率を足すと、違う母集団を混ぜることになります。',
        'だから小さな長期ホールドアウトを残し、意外な勝ちは再テストし、サイト全体のインパクトを報告し、計画にはホールドアウトの数字を使います。',
        'ホールドアウトにはコストがあります：その5%は何か月も改善を受けられません。小さく保ち、半年ごとくらいに入れ替えます。正直な合計にはその価値があります。',
        '勝ちは単純に足し算になりません。すべてを合わせて本当は何をしたかを、ホールドアウトが教えてくれます。'
      ],
      waits: [3800, 4200, 4000, 4000, 3200, 3800, 4000, 3800, 3800, 3400],
      state: function (a, k) {
        a.rm(gSegs.slice(0, 3), 'glow');
        if (k === 3) a.add(gSegs.slice(0, 3), 'glow');
        if (k === 1) a.flash('abx-g-hb');
      }
    })
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'marketplace-interference': {
      facts: [['干渉', 'ある単位の処置が別の単位の結果を変える（共有の供給、ネットワーク効果）'],
        ['SUTVA', '安定した単位処置値の仮定：干渉がなく、各処置は1つの版だけ'],
        ['スイッチバックテスト', '市場全体の時間帯をランダム化する。ランダムな予定でオンとオフが入れ替わる'],
        ['持ち越し', 'ある時間帯の効果が次にこぼれること。慣らし期間で対処する'],
        ['地域 / クラスターテスト', '資源を共有しない地域やグループをランダム化する']],
      pitfalls: ['供給を共有する両面マーケットプレイスで、ユーザー単位のテストを信じる。',
        '持ち越しが支配するほど短い時間帯、または単位が少なすぎるほど長い時間帯。',
        '時間帯ごとの需要と重なる、固定のオン/オフのパターン。',
        'スイッチバックのデータを、注文1件ずつが独立した単位であるかのように分析する。'],
      uses: ['配車や配達の会社は、価格や配車の変更にスイッチバックを使う。',
        '小売企業は、地域ごとの価格や広告に地域テストを行う。',
        'ソーシャル製品は、つながったユーザーのクラスターをランダム化する。'],
      interview: [{ q: '配達のマーケットプレイスで、ユーザー単位のテストがクーポンの効果を大きく見せるのはなぜですか？', a: '処置の注文が共有の配達員プールを使うので、対照の顧客は配達時間が延びて注文が減ります。対照が処置によって押し下げられ、差が市場全体の本当の効果より広がります。' },
        { q: 'スイッチバック設計のトレードオフは？', a: '時間帯の中では群の間の干渉がなくなりますが、単位がずっと少ないので分散が大きくなります。時間帯の間の持ち越しには慣らし期間が要り、予定はランダム化して時刻と曜日で均等にする必要があります。' }]
    },
    'ship-decision': {
      facts: [['実務上の基準', '変更を作り、運用し、保守する元が取れる最小の上昇'],
        ['判断表', '区間の位置（0と基準に対して）を リリース / 改善 / 中止 に対応させる合意済みの表'],
        ['段階的な展開', 'ガードレールを見ながら、露出を段階的に増やす（例：10% → 50% → 100%）'],
        ['切り戻しルール', '変更を自動で、またはすぐに元に戻す、事前に書いたしきい値'],
        ['判断メモ', '判断、区間付きの根拠、リスク、監視、次の一手を1ページに']],
      pitfalls: ['効果が元を取れないほど小さいのに、「有意」だけでリリースする。',
        '区間が「不明」と言っているのに、点推定が小さいからと変更を中止する。',
        '切り戻しルールなしで、一気に100%まで広げる。',
        '祝日など特別な時期に集めた結果を、ふだんの週のように判断する。'],
      uses: ['標準の判断表を使う毎週の実験レビュー。',
        'トラフィックを段階的に広げ、アラートで切り戻すフィーチャーフラグのツール。',
        '新しいメンバーが検索できる判断メモのアーカイブ。'],
      interview: [{ q: '上昇率の区間が+0.1%〜+2.3%で、変更の元を取るには+0.5%必要です。何を勧めますか？', a: '効果はほぼ確実にプラスですが、基準を下回るかもしれません。運用が安く簡単に戻せるなら、段階展開とガードレール付きでリリースします。高くつくなら、長く走らせるか改善して区間を狭めます。' },
        { q: 'テストが成功した後、なぜ段階的に広げるのですか？', a: 'テストでは、まれな障害や負荷の影響、全面展開で違う振る舞いをするセグメントを見逃すことがあります。段階展開で影響範囲を限り、切り戻しルールで監視を素早い判断に変えます。' }]
    },
    'winners-curse': {
      facts: [['勝者の呪い', '有意だったから選ばれた効果は、平均的に上に偏る'],
        ['グローバルホールドアウト', '多くのリリースにわたり、古い体験に残すユーザーの小さな割合'],
        ['希釈', 'サイト全体のインパクト = 対象ユーザーでの上昇 × 対象ユーザーの割合（およそ）'],
        ['追試', '意外な効果や非常に大きな効果を確かめるため、テストをやり直すこと'],
        ['縮小推定', '予測の前に、ノイズの多い推定値を典型的な効果の大きさへ引き寄せること']],
      pitfalls: ['リリースしたテストの上昇率を足して、年間のインパクトにする。',
        '検出力の足りないテストの点推定から売上を予測する。',
        'ホールドアウトを何年も放置し、もう製品を反映しなくなる。',
        '違う母集団で測った上昇率を、薄めずに混ぜる。'],
      uses: ['プロダクト組織は、長期ホールドアウトから年間のインパクトを報告する。',
        '大きく意外な勝ちは、大きな投資の前に確認テストを受ける。',
        '計画チームは、テストに基づく予測に割引をかける。'],
      interview: [{ q: 'リリースした10個のテストがそれぞれ約+1.4%でした。合計が+14%を大きく下回りうるのはなぜ？', a: '選択が有意な推定値を膨らませ（勝者の呪い）、初期の上昇は薄れ、変更は重なったり影響し合ったりし、一部で測った上昇はサイト全体に薄める必要があります。長期ホールドアウトなら合わせた効果を直接測れます。' },
        { q: 'グローバルホールドアウトのコストは？', a: 'そのユーザーはホールドアウトの期間中すべての改善を受けられず、売上と体験の本当のコストになります。だから小さく（数%）保ち、定期的に入れ替えます。' }]
    }
  });
})();
