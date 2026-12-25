/* Growth & Product Analytics track: Foundations lessons (level 'core').
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step calls one paint(a, k) that sets the whole picture for step k, so jumping lands on the
 * same picture as playback. Every class and id starts with tgrowthanal- (CSS: core.css).
 * This file also defines window.TGRA, the small stage toolkit the other level files reuse.
 * People, companies and figures are fictional examples (TabiLog is an invented travel-planning app). */
(function () {
  'use strict';
  var I = LL.item, PFX = 'tgrowthanal-';
  var TONES = 'gray blue green red amber purple';
  var list = function (v) { return typeof v === 'string' ? v.split(/\s+/).filter(Boolean) : (v || []); };

  /* one lesson = one id namespace; L.only(a, shown) shows exactly the listed items (and draws listed wires) */
  function lesson(key) {
    var pre = PFX + key + '-', items = [], wires = [];
    var full = function (v) { return list(v).map(function (s) { return pre + s; }); };
    var L = {
      pre: pre,
      id: function (s) { return pre + s; },
      I: function (s, x, y, html, o) { items.push(s); return I(pre + s, x, y, html, o); },
      W: function (s, d, cls) { wires.push(s); return LL.wire(pre + s, d, { cls: 'hidden ' + (cls || ''), marker: 'none' }); },
      A: function (s, d, cls) { wires.push(s); return LL.wire(pre + s, d, { cls: 'hidden ' + (cls || '') }); },
      only: function (a, shown) {
        var on = list(shown);
        var offI = items.filter(function (s) { return on.indexOf(s) < 0; });
        var onI = items.filter(function (s) { return on.indexOf(s) >= 0; });
        var offW = wires.filter(function (s) { return on.indexOf(s) < 0; });
        var onW = wires.filter(function (s) { return on.indexOf(s) >= 0; });
        if (offI.length) a.hide(full(offI));
        if (onI.length) a.show(full(onI));
        if (offW.length) { a.rm(full(offW), 'drawn'); a.add(full(offW), 'hidden'); }
        if (onW.length) { a.rm(full(onW), 'hidden'); a.add(full(onW), 'drawn'); }
      },
      t: function (a, s, html) { a.text(full(s), html); },
      tone: function (a, s, t) { a.rm(full(s), TONES); if (t) a.add(full(s), t); },
      on: function (a, s, cls, yes) { if (yes) a.add(full(s), cls); else a.rm(full(s), cls); },
      css: function (a, s, p, v) { a.css(full(s), p, v); },
      flash: function (a, s) { a.flash(full(s)); },
      move: function (a, s, x, y) { a.move(full(s), x, y); }
    };
    return L;
  }

  /* steps from [line, say, wait] rows; every step paints its full end state */
  function steps(rows, paint) {
    return rows.map(function (r, k) {
      return { line: r[0], say: r[1], wait: r[2] || 3600, run: function (a) { paint(a, k); } };
    });
  }

  var comma = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var pct = function (v, d) { return (100 * v).toFixed(d || 0) + '%'; };
  var frac = function (v) { return (100 * Math.max(0, Math.min(1, v))).toFixed(2) + '%'; };
  var yen = function (v) { return '¥' + comma(v); };

  /* building blocks (all hidden until painted) */
  var cell = function (w, html, cls, id) {
    return '<span class="' + PFX + 'c' + (cls ? ' ' + cls : '') + '"' + (id ? ' id="' + id + '"' : '') + ' style="width:' + w + 'px">' + html + '</span>';
  };
  var row = function (L, s, x, y, w, cells, tone, h) {
    return L.I(s, x, y, cells, { w: w, h: h || 28, cls: PFX + 'row ' + (tone || '') + ' hidden' });
  };
  var head = function (L, s, x, y, w, cells) {
    return L.I(s, x, y, cells, { w: w, h: 20, cls: PFX + 'row ' + PFX + 'head hidden' });
  };
  /* label · track · value; fill id = <s>-f, value id = <s>-v */
  var bar = function (L, s, x, y, w, label, tone, o) {
    o = o || {};
    return L.I(s, x, y, '<b class="' + PFX + 'bl" style="width:' + (o.lw != null ? o.lw : 110) + 'px">' + label + '</b>' +
      '<span class="' + PFX + 'bt"><i id="' + L.id(s) + '-f"></i></span><b class="' + PFX + 'bv" id="' + L.id(s) + '-v" style="min-width:' + (o.vw != null ? o.vw : 56) + 'px">–</b>',
      { w: w, h: o.h || 30, cls: PFX + 'bar ' + (tone || 'blue') + ' hidden' });
  };
  var setBar = function (a, L, s, v, text) { a.css(L.id(s) + '-f', 'width', frac(v)); a.text(L.id(s) + '-v', text); };
  /* dashed note; text id = <s>-t */
  var note = function (L, s, x, y, w, tone, h) {
    return L.I(s, x, y, '<span id="' + L.id(s) + '-t">–</span>', { w: w, h: h, cls: PFX + 'note ' + (tone || 'gray') + ' hidden' });
  };
  var setNote = function (a, L, s, tone, html) { L.tone(a, s, tone); L.t(a, s + '-t', html); };
  /* a metric tile: small label, big value (value id = <s>-v) */
  var kpi = function (L, s, x, y, w, label, tone, h) {
    return L.I(s, x, y, '<i>' + label + '</i><b id="' + L.id(s) + '-v">–</b>', { w: w, h: h || 64, cls: PFX + 'kpi ' + (tone || 'blue') + ' hidden' });
  };
  var label = function (L, s, x, y, html, w) { return L.I(s, x, y, html, { w: w, cls: 'label hidden' }); };
  var moral = function (L, s, text, y) { return L.I(s, 0, y || 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var dot = function (L, s, x, y, tone) { return L.I(s, x - 7, y - 7, '', { w: 14, h: 14, cls: PFX + 'dot ' + (tone || 'blue') + ' hidden' }); };

  window.TGRA = {
    lesson: lesson, steps: steps, comma: comma, pct: pct, frac: frac, yen: yen, cell: cell, row: row, head: head,
    bar: bar, setBar: setBar, note: note, setNote: setNote, kpi: kpi, label: label, moral: moral, dot: dot, TONES: TONES
  };

  var S = [];

  /* ======================= 1. Events ======================= */
  (function () {
    var L = lesson('ev');
    /* user, event, time (JST), shown properties */
    var EV = [
      ['u1', 'app_opened', '09:02', ''],
      ['u1', 'trip_created', '09:05', 'city: Kyoto'],
      ['u2', 'app_opened', '09:40', ''],
      ['u3', 'app_opened', '10:15', ''],
      ['u3', 'trip_created', '10:21', 'city: Osaka'],
      ['u3', 'friend_invited', '10:30', 'via: link'],
      ['u1', 'app_opened', '18:12', ''],
      ['u4', 'app_opened', '20:47', '']
    ];
    var NAMES = ['app_opened', 'trip_created', 'friend_invited'];
    var users = [];
    EV.forEach(function (e) { if (users.indexOf(e[0]) < 0) users.push(e[0]); });
    var COUNT = NAMES.map(function (n) { return EV.filter(function (e) { return e[1] === n; }).length; });
    var creators = [];
    EV.forEach(function (e) { if (e[1] === 'trip_created' && creators.indexOf(e[0]) < 0) creators.push(e[0]); });
    if (EV.length !== 8 || users.length !== 4 || COUNT.join() !== '5,2,1' || creators.length / users.length !== 0.5) throw new Error('ga-events: data');
    var W = [46, 132, 58, 176];
    var rows = EV.map(function (e, i) { return 'r' + i; });
    var PROPS = [1, 4, 5], U1 = [0, 1, 6];

    S.push({
      level: 'core', id: 'ga-events', title: 'イベント：分析の原材料', pillar: 'トラッキング', file: 'events.py',
      tag: 'プロダクト分析は<b>イベント</b>から始まります。行動 1 つにつき 1 行、誰が何をいつしたか。すべての指標は<b>その行への問い</b>です。',
      code: [
        '# TabiLog · raw events, one row per action',
        'EVENTS = [  # user, event, time (JST), props',
        '  ("u1", "app_opened",     "09:02", {}),',
        '  ("u1", "trip_created",   "09:05", {"city": "Kyoto"}),',
        '  ("u2", "app_opened",     "09:40", {}),',
        '  ("u3", "app_opened",     "10:15", {}),',
        '  ("u3", "trip_created",   "10:21", {"city": "Osaka"}),',
        '  ("u3", "friend_invited", "10:30", {"via": "link"}),',
        '  ("u1", "app_opened",     "18:12", {}),',
        '  ("u4", "app_opened",     "20:47", {}),',
        ']',
        'users = {u for u, *_ in EVENTS}',
        'print(len(EVENTS), len(users))      # 8 4',
        'counts = {}',
        'for _, name, *_ in EVENTS:',
        '    counts[name] = counts.get(name, 0) + 1',
        'print(counts)  # app_opened 5, trip_created 2, friend_invited 1',
        'creators = {u for u, n, *_ in EVENTS if n == "trip_created"}',
        'print(len(creators) / len(users))   # 0.5'
      ].join('\n'),
      html:
        label(L, 'cap', 20, 10, 'TabiLog · 1 日分の<b>生イベント</b>') +
        head(L, 'hd', 20, 38, 470, cell(W[0], 'ユーザー') + cell(W[1], 'イベント') + cell(W[2], '時刻') + cell(W[3], 'プロパティ')) +
        EV.map(function (e, i) {
          return row(L, 'r' + i, 20, 62 + i * 32, 470, cell(W[0], '<b>' + e[0] + '</b>', 'm') + cell(W[1], e[1], 'm') + cell(W[2], e[2], 'm') +
            cell(W[3], e[3] ? '<span class="' + PFX + 'prop">' + e[3] + '</span>' : '<small>—</small>', 'm'), 'gray');
        }).join('') +
        note(L, 'n', 20, 330, 470, 'amber') +
        kpi(L, 'ke', 510, 38, 128, 'イベント（行）', 'gray') +
        kpi(L, 'ku', 652, 38, 128, 'アクティブユーザー', 'blue') +
        label(L, 'bl', 510, 114, 'イベント名別') +
        NAMES.map(function (n, i) { return bar(L, 'b' + i, 510, 136 + i * 34, 270, n, ['blue', 'green', 'purple'][i], { lw: 112, vw: 24 }); }).join('') +
        note(L, 'm', 510, 248, 270, 'green') +
        moral(L, 'moral', 'イベントは事実、指標はそれに向ける問い'),
      steps: steps([
        [[1, 2], '<b>イベント</b>は 1 行です。<b>誰が</b>、<b>何を</b>、<b>いつ</b>したか。ここではユーザー u1 が 09:02 に TabiLog アプリを開きました。'],
        [[2, 3, 4, 5, 6, 7, 8, 9], '大事な行動はすべて 1 行になります。TabiLog の 1 日分で、数人から <b>8 件のイベント</b>が集まりました。'],
        [[3, 6, 7], '<b>プロパティ</b>は文脈を加えます。旅行の行き先の都市や、招待の送り方などです。あとでデータを切り分けられます。'],
        [[11, 12], '行を数えると <b>8 イベント</b>。異なる人を数えると <b>4 アクティブユーザー</b>。この 2 つは分けて考えます。'],
        [[2, 3, 8], 'u1 は 3 回行動しましたが、デイリーアクティブユーザーとしては <b>1</b> 人です。活動指標はタップではなく人を数えます。'],
        [[13, 14, 15, 16], 'イベント名でまとめると行動が見えます。アプリ起動 <b>5</b>、旅行作成 <b>2</b>、友だち招待 <b>1</b>。'],
        [[17, 18], '指標はイベントへの問いです。アクティブユーザー <b>4 人中 2 人</b>が旅行を作成したので、率は <b>50%</b>。'],
        [[3], 'イベント名は過去形の <b>object_action</b>、たとえば <b>trip_created</b> にします。「Click Button 2」のような名前はボタンが移動した日に壊れます。'],
        [[0], 'まずきれいなイベントを集めます。このトラックのファネルも、継続率曲線も、ノーススターも、こうした行から作ります。', 3400]
      ], function (a, k) {
        var on = ['cap', 'hd', 'r0'];
        if (k >= 1) on = on.concat(rows);
        if (k >= 3) on.push('ke', 'ku');
        if (k === 2 || k === 4) on.push('n');
        if (k >= 5) on.push('bl', 'b0', 'b1', 'b2');
        if (k >= 6) on.push('m');
        if (k === 8) on.push('moral');
        L.only(a, on);
        rows.forEach(function (r, i) {
          L.on(a, r, PFX + 'hot', (k === 2 && PROPS.indexOf(i) >= 0) || (k === 4 && U1.indexOf(i) >= 0));
          L.tone(a, r, k === 0 && i === 0 ? 'blue' : 'gray');
        });
        L.t(a, 'ke-v', k >= 3 ? '8' : '–');
        L.t(a, 'ku-v', k >= 3 ? '4' : '–');
        NAMES.forEach(function (n, i) { setBar(a, L, 'b' + i, k >= 5 ? COUNT[i] / 5 : 0, k >= 5 ? String(COUNT[i]) : '–'); });
        if (k === 2) setNote(a, L, 'n', 'amber', 'プロパティはイベントと一緒に送ります：<b>city</b>、<b>via</b>、プラン、プラットフォーム、アプリのバージョン。');
        if (k === 4) setNote(a, L, 'n', 'blue', 'u1：3 行 → アクティブユーザー <b>1</b> 人。8 行 → <b>4</b> 人。');
        if (k === 6) setNote(a, L, 'm', 'green', '旅行を作成：<b>2 / 4</b> 人 = <b>50%</b>');
        if (k >= 7) setNote(a, L, 'm', 'purple', '✓ <b>trip_created</b>、<b>friend_invited</b><br>✗ 「Click Button 2」、「tripCreate」、「NewTrip」');
        if (k === 1) L.flash(a, 'r7');
        if (k === 3) L.flash(a, 'ke ku');
        if (k === 6) L.flash(a, 'm');
      })
    });
  })();

  /* ======================= 2. Funnels ======================= */
  (function () {
    var L = lesson('fn');
    var F = [['visited_lp', 2000], ['signed_up', 640], ['trip_created', 320], ['friend_invited', 96]];
    var RATE = [1, 2, 3].map(function (i) { return F[i][1] / F[i - 1][1]; });
    var LOST = [1, 2, 3].map(function (i) { return F[i - 1][1] - F[i][1]; });
    var endOf = function (r) { return Math.round(2000 * r[0] * r[1] * r[2]); };
    var A = [2000, 800, 400, 120], B = [2000, 640, 320, 120];
    if (RATE.map(function (r) { return pct(r); }).join() !== '32%,50%,30%' || pct(96 / 2000, 1) !== '4.8%' || LOST.join() !== '1360,320,224' ||
      endOf(RATE) !== 96 || endOf([0.40, 0.50, 0.30]) !== A[3] || endOf([0.32, 0.50, 0.375]) !== B[3] || A[3] / 96 !== 1.25) throw new Error('ga-funnel: data');
    var TONE = ['gray', 'blue', 'green', 'purple'];
    var Y = [44, 114, 184, 254];

    S.push({
      level: 'core', id: 'ga-funnel', title: 'ファネル：ユーザーが離脱する場所', pillar: 'コンバージョン', file: 'funnel.py',
      tag: '<b>ファネル</b>は価値に向かうステップを進むユーザーを追います。<b>ステップ率</b>、<b>全体の率</b>、<b>失った人数</b>を読み、安くて大きなレバーを選びます。',
      code: [
        '# TabiLog sign-up funnel · last 30 days',
        'FUNNEL = [("visited_lp", 2000), ("signed_up", 640),',
        '          ("trip_created", 320), ("friend_invited", 96)]',
        'for (a, na), (b, nb) in zip(FUNNEL, FUNNEL[1:]):',
        '    print(f"{a} -> {b}: {nb / na:.0%}")   # 32% 50% 30%',
        'print(f"overall: {96 / 2000:.1%}")        # 4.8%',
        'lost = [na - nb for (_, na), (_, nb) in zip(FUNNEL, FUNNEL[1:])]',
        'print(lost)                               # [1360, 320, 224]',
        'def end_count(rates, top=2000):',
        '    n = top',
        '    for r in rates:',
        '        n *= r',
        '    return round(n)',
        'print(end_count([0.32, 0.50, 0.30]))      # 96',
        'print(end_count([0.40, 0.50, 0.30]))      # 120 (+25%)',
        'print(end_count([0.32, 0.50, 0.375]))     # 120 (+25%)'
      ].join('\n'),
      html:
        label(L, 'cap', 20, 12, 'TabiLog · 同じユーザーを段階ごとに · 直近 30 日') +
        F.map(function (f, i) { return bar(L, 'b' + i, 20, Y[i], 580, f[0], TONE[i], { lw: 122, vw: 64, h: 40 }); }).join('') +
        [0, 1, 2].map(function (i) {
          return L.I('c' + i, 620, Y[i] + 44, '<b id="' + L.id('c' + i) + '-r">–</b><small id="' + L.id('c' + i) + '-l"></small>', { w: 160, h: 24, cls: PFX + 'conv gray hidden' });
        }).join('') +
        kpi(L, 'ov', 620, 254, 160, '全体', 'blue', 60) +
        note(L, 'n', 20, 322, 760, 'amber') +
        moral(L, 'moral', 'すべてのステップを測り、安くて大きなレバーを直す'),
      steps: steps([
        [[1, 2], '<b>ファネル</b>は同じユーザーが価値へのステップを進む様子を追います。2,000 人がランディングページを訪れ、640 人が登録、320 人が旅行を作成、96 人が友だちを招待しました。'],
        [[3, 4], '<b>ステップ転換率</b>は各ステップを 1 つ前で割った値です。<b>32%</b>、<b>50%</b>、<b>30%</b>。'],
        [[5], '<b>全体の転換率</b>は最後 ÷ 最初。2,000 人中 96 人で <b>4.8%</b> です。'],
        [[6, 7], '次に各ステップで失った人数を数えます。<b>1,360</b> 人が登録前に離れます。人数では最大の漏れです。'],
        [[3, 4], '最も低い<b>率</b>は招待ステップの 30% です。最大の漏れと最低の率は別の問いなので、両方を見ます。'],
        [[8, 9, 10, 11, 12, 14], '登録率が 32% から <b>40%</b> に上がったら？ 後のステップの率は変わらないので、最後は <b>120</b> 件の招待になります。+25% です。'],
        [[15], '招待ステップを 30% から <b>37.5%</b> に上げても <b>120</b> になります。どのステップでも同じ相対的な改善なら、最後の結果は同じです。'],
        [[13, 14, 15], 'だからステップは<b>コストと確信度</b>で選びます。どの改善が一番安く、うまくいきそうか。一番悪く見える棒で選ぶのではありません。'],
        [[0], 'ファネルが正直なのは、同じユーザーを、順番どおりに、期間内で数えるときだけです。やり方は SQL のレッスンで見ます。', 3400]
      ], function (a, k) {
        var on = ['cap', 'b0', 'b1', 'b2', 'b3'];
        if (k >= 1) on.push('c0', 'c1', 'c2');
        if (k >= 2) on.push('ov');
        if (k >= 3) on.push('n');
        if (k === 8) on.push('moral');
        L.only(a, on);
        var cur = k === 5 ? A : k === 6 ? B : F.map(function (f) { return f[1]; });
        F.forEach(function (f, i) { setBar(a, L, 'b' + i, cur[i] / 2000, comma(cur[i])); });
        L.on(a, 'b1', PFX + 'hot', k === 5);
        L.on(a, 'b3', PFX + 'hot', k === 5 || k === 6);
        var rates = k === 5 ? ['40%', '50%', '30%'] : k === 6 ? ['32%', '50%', '37.5%'] : ['32%', '50%', '30%'];
        [0, 1, 2].forEach(function (i) {
          L.t(a, 'c' + i + '-r', '↓ ' + rates[i]);
          L.t(a, 'c' + i + '-l', k >= 3 && k <= 4 ? '−' + comma(LOST[i]) : '');
          L.tone(a, 'c' + i, (k === 3 && i === 0) || (k === 4 && i === 2) || (k === 5 && i === 0) || (k === 6 && i === 2) ? 'amber' : 'gray');
        });
        L.t(a, 'ov-v', k >= 5 && k <= 6 ? '6.0%' : '4.8%');
        if (k === 3) setNote(a, L, 'n', 'amber', '失った人数：登録前に <b>1,360</b> · 最初の旅行前に <b>320</b> · 招待前に <b>224</b>');
        if (k === 4) setNote(a, L, 'n', 'amber', '人数で最大の漏れ：<b>訪問 → 登録</b>。最低の率：<b>旅行 → 招待</b>（30%）。');
        if (k === 5) setNote(a, L, 'n', 'green', '登録 32% → <b>40%</b>：2,000 → 800 → 400 → 招待 <b>120</b>（+25%）');
        if (k === 6) setNote(a, L, 'n', 'green', '招待 30% → <b>37.5%</b>：2,000 → 640 → 320 → 招待 <b>120</b>（+25%）');
        if (k >= 7) setNote(a, L, 'n', 'blue', 'どちらでも最後は +25%。問うべきは、どちらの変更が<b>安い</b>か、どちらがうまくいくと<b>確信</b>できるかです。');
        if (k === 2) L.flash(a, 'ov');
        if (k === 5) L.flash(a, 'b3');
      })
    });
  })();

  /* ======================= 3. Retention curves ======================= */
  (function () {
    var L = lesson('rt');
    var DAYS = [0, 1, 7, 14, 30, 60];
    var ACT = [1000, 420, 260, 210, 180, 170];
    var OTH = [1000, 380, 150, 70, 30, 10];
    var CUR = ACT.map(function (v) { return v / 1000; }), OC = OTH.map(function (v) { return v / 1000; });
    var DROP = CUR.slice(1).map(function (v, i) { return Math.round(100 * (CUR[i] - v)); });
    if (DROP.join() !== '58,16,5,3,1' || OC[5] !== 0.01 || CUR.map(function (v) { return pct(v); }).join() !== '100%,42%,26%,21%,18%,17%') throw new Error('ga-retention: data');
    var X0 = 80, YB = 320, CW = 420, CH = 270;
    var px = function (i) { return X0 + i * CW / 5; };
    var py = function (v) { return Math.round(YB - v * CH); };
    var path = function (c, n) { return c.slice(0, n).map(function (v, i) { return (i ? 'L ' : 'M ') + px(i) + ' ' + py(v); }).join(' '); };

    S.push({
      level: 'core', id: 'ga-retention', title: '継続率曲線', pillar: 'リテンション', file: 'retention.py',
      tag: '1 つの<b>コホート</b>を時間とともに追い、まだアクティブな割合を描きます。曲線が<b>平らになる</b>なら、価値を感じ続ける中心ユーザーがいます。',
      code: [
        '# TabiLog · users who signed up in week 1 (n = 1000)',
        '# active = opened a trip plan that day',
        'DAYS   = [0, 1, 7, 14, 30, 60]',
        'ACTIVE = [1000, 420, 260, 210, 180, 170]',
        'curve = [a / ACTIVE[0] for a in ACTIVE]',
        'for d, r in zip(DAYS, curve):',
        '    print(f"day {d}: {r:.0%}")    # 100% 42% 26% 21% 18% 17%',
        'drop = [round(100 * (x - y)) for x, y in zip(curve, curve[1:])]',
        'print(drop)                       # [58, 16, 5, 3, 1] points',
        '# an app whose curve never flattens',
        'OTHER = [1000, 380, 150, 70, 30, 10]',
        'print(OTHER[-1] / OTHER[0])       # 0.01'
      ].join('\n'),
      html: LL.svg(
        L.W('ax', 'M ' + X0 + ' ' + (YB - CH - 6) + ' L ' + X0 + ' ' + YB + ' L ' + (X0 + CW + 20) + ' ' + YB, PFX + 'ax') +
        [0.25, 0.5, 0.75, 1].map(function (v, i) { return L.W('g' + i, 'M ' + X0 + ' ' + py(v) + ' L ' + (X0 + CW + 20) + ' ' + py(v), PFX + 'grid'); }).join('') +
        L.W('ln', path(CUR, 6), PFX + 'ln blue') +
        L.W('lo', path(OC, 6), PFX + 'ln red ' + PFX + 'dash')) +
        L.I('flat', px(3) - 16, py(0.23), '', { w: px(5) - px(3) + 32, h: py(0.15) - py(0.23), cls: PFX + 'band hidden' }) +
        [0, 25, 50, 75, 100].map(function (v, i) { return L.I('y' + i, X0 - 50, py(v / 100) - 8, v + '%', { w: 42, cls: PFX + 'tick r hidden' }); }).join('') +
        DAYS.map(function (d, i) { return L.I('x' + i, px(i) - 30, YB + 8, '{n} 日目'.replace('{n}', d), { w: 60, cls: PFX + 'tick c hidden' }); }).join('') +
        CUR.map(function (v, i) { return dot(L, 'd' + i, px(i), py(v), 'blue') + L.I('v' + i, px(i) - 26, py(v) - 30, pct(v), { w: 52, cls: PFX + 'val blue hidden' }); }).join('') +
        OC.map(function (v, i) { return i ? dot(L, 'o' + i, px(i), py(v), 'red') : ''; }).join('') +
        L.I('vo', px(5) - 26, py(OC[5]) - 30, '1%', { w: 52, cls: PFX + 'val red hidden' }) +
        kpi(L, 'co', 560, 30, 220, '1 週目のコホート', 'blue', 64) +
        note(L, 'n', 560, 112, 220, 'gray') +
        L.I('lg', 560, 262, '<span class="' + PFX + 'key blue">TabiLog</span><span class="' + PFX + 'key red">別のアプリ</span>', { w: 220, cls: PFX + 'legend hidden' }) +
        moral(L, 'moral', 'ユーザーを増やす前に、曲線を平らにする'),
      steps: steps([
        [[0, 1, 2, 3], '<b>コホート</b>は同時に始めたグループです。同じ週に登録した 1,000 人。0 日目は全員が数に入り、<b>100%</b> です。'],
        [[4, 5, 6], '1 日目に戻ってくるのは <b>42%</b> だけ。最初の落ち込みがほぼ必ず一番大きくなります。'],
        [[4, 5, 6], '7 日目に <b>26%</b>、14 日目に <b>21%</b>。減り方は毎回前より小さくなります。'],
        [[4, 5, 6], '30 日目：<b>18%</b>。60 日目：<b>17%</b>。曲線はほとんど下がらなくなりました。<b>平らになった</b>のです。'],
        [[7, 8], '点を結ぶと<b>継続率曲線</b>になります。チェックポイント間の落ち込みは 58、16、5、3、1 ポイントと縮みます。'],
        [[9, 10, 11], '次は曲線が平らにならないアプリです。60 日目には <b>1%</b> まで落ちます。長く価値を感じる人がほとんどいません。'],
        [[7, 8], '平らな尾は、中心ユーザーが戻り続けていることを示し、<b>プロダクトマーケットフィット</b>の強いサインです。そうなって初めて、新規ユーザーが漏れずに積み上がります。'],
        [[1], '<b>アクティブ</b>の定義は慎重に。「アプリを開いた」は「旅行プランを開いた」より良く見えます。本当の価値を示す行動を選び、固定します。'],
        [[0], '継続は成長の土台です。獲得はバケツを満たし、継続はバケツが水を保てるかを決めます。', 3400]
      ], function (a, k) {
        var on = ['ax', 'g0', 'g1', 'g2', 'g3', 'y0', 'y1', 'y2', 'y3', 'y4', 'x0', 'x1', 'x2', 'x3', 'x4', 'x5', 'co', 'd0', 'v0'];
        var shown = k === 0 ? 1 : k === 1 ? 2 : k === 2 ? 4 : 6;
        for (var i = 1; i < shown; i++) on.push('d' + i, 'v' + i);
        if (k >= 1) on.push('n');
        if (k >= 4) on.push('ln');
        if (k >= 3) on.push('flat');
        if (k >= 5) on.push('lo', 'o1', 'o2', 'o3', 'o4', 'o5', 'vo', 'lg');
        if (k === 8) on.push('moral');
        L.only(a, on);
        L.t(a, 'co-v', '1,000 → ' + pct(CUR[shown - 1]));
        if (k === 1) setNote(a, L, 'n', 'red', '0 日目 → 1 日目：<b>−58</b> ポイント。多くの人は最初のセッションで決めます。');
        if (k === 2) setNote(a, L, 'n', 'amber', '1 → 7 日目：−16 ポイント。7 → 14 日目：−5 ポイント。');
        if (k === 3) setNote(a, L, 'n', 'green', '14 → 30 → 60 日目：−3、次に −1 ポイント。17% 付近で<b>平らな尾</b>。');
        if (k === 4) setNote(a, L, 'n', 'blue', '落ち込み：<b>58 · 16 · 5 · 3 · 1</b> ポイント。減り方はゼロに近づきます。');
        if (k === 5) setNote(a, L, 'n', 'red', '別のアプリ：100% → 38% → 15% → 7% → 3% → <b>1%</b>。平らな尾がありません。');
        if (k === 6) setNote(a, L, 'n', 'green', '1,000 人中約 <b>170</b> 人が残ります。この中心層の上に成長が積み上がります。');
        if (k >= 7) setNote(a, L, 'n', 'purple', '「アクティブ」= <b>旅行プランを開いた</b>。アプリを開いただけではありません。比べる前に定義を固定します。');
        if (k >= 1 && k <= 3) L.flash(a, 'v' + (shown - 1));
      })
    });
  })();

  /* ======================= 4. North Star ======================= */
  (function () {
    var L = lesson('ns');
    var REACH = 5000, DEPTH = 0.8, SHARE = 0.30;
    var NS = Math.round(REACH * DEPTH * SHARE);
    if (NS !== 1200 || Math.round(REACH * DEPTH) !== 4000 || Math.round(5500 * DEPTH * SHARE) !== 1320 || Math.round(REACH * DEPTH * 0.36) !== 1440) throw new Error('ga-north-star: data');
    var IN = [
      ['i0', 30, 'リーチ', '週のアクティブプランナー', '5,000', 'グロースチーム'],
      ['i1', 290, '深さ', '1 人あたりの旅行数', '0.8', 'プロダクトチーム'],
      ['i2', 550, 'ソーシャル', '友だちと共有した旅行', '30%', 'ソーシャル班']
    ];

    S.push({
      level: 'core', id: 'ga-north-star', title: 'ノーススターとインプット指標', pillar: '指標', file: 'north_star.py',
      tag: '<b>ノーススター指標</b>はユーザーが得る価値を数えます。チームが動かせる<b>インプット</b>に分解し、間違った勝ち方を防ぐ<b>ガードレール</b>を加えます。',
      code: [
        '# TabiLog North Star: shared trips per week',
        'active_planners = 5000     # input 1: reach',
        'trips_per_planner = 0.8    # input 2: depth',
        'share_rate = 0.30          # input 3: social',
        'north_star = active_planners * trips_per_planner * share_rate',
        'print(round(north_star))   # 1200 shared trips / week',
        '',
        '# vanity: a running total only ever goes up',
        '# (it never tells you whether users got value)',
        'downloads_total = 50000',
        '# which lever moves the North Star more?',
        'print(round(5500 * 0.8 * 0.30))   # 1320  (+10% reach)',
        'print(round(5000 * 0.8 * 0.36))   # 1440  (+20% share)',
        'GUARDRAILS = {"push_optout": 0.04, "crash_free": 0.995}'
      ].join('\n'),
      html: LL.svg(
        L.A('w0', 'M 140 148 L 330 112') + L.A('w1', 'M 400 148 L 400 112') + L.A('w2', 'M 660 148 L 470 112')) +
        L.I('top', 270, 18, '<div class="hd center">ノーススター</div><div class="' + PFX + 'big" id="' + L.id('top') + '-v">?</div><small>週あたりの共有旅行</small>', { w: 260, h: 90, cls: 'card blue hidden', style: 'text-align:center' }) +
        L.I('van', 566, 18, '<div class="hd">虚栄の指標</div><b class="' + PFX + 'mono">ダウンロード：50,000 ↑</b><br><small>増える一方</small>', { w: 186, h: 90, cls: 'card red hidden' }) +
        IN.map(function (n) {
          return L.I(n[0], n[1], 150, '<div class="hd">' + n[2] + '</div><small>' + n[3] + '</small><div class="' + PFX + 'big" id="' + L.id(n[0]) + '-v">' + n[4] + '</div>', { w: 220, h: 84, cls: 'card green hidden' }) +
            L.I(n[0] + 'o', n[1], 242, '<span class="chip">' + n[5] + '</span>', { w: 220, cls: 'hidden', style: 'text-align:center' });
        }).join('') +
        L.I('eq', 20, 284, '<span id="' + L.id('eq') + '-t">–</span>', { w: 760, h: 32, cls: PFX + 'eq hidden' }) +
        note(L, 'wf', 20, 326, 370, 'green') +
        note(L, 'gd', 410, 326, 370, 'amber') +
        moral(L, 'moral', 'ノーススター 1 つ、担当者付きのインプット、そしてガードレール'),
      steps: steps([
        [[0], '<b>ノーススター指標</b>は、ユーザーが得る価値を、チーム全員が舵取りに使える 1 つの数字で数えます。TabiLog では<b>週あたりの共有旅行数</b>です。'],
        [[7, 8, 9], '累計ダウンロード数ではだめ？ 増える一方で、価値については何も語りません。これは<b>虚栄の指標</b>です。'],
        [[1], 'ノーススターをチームが動かせる<b>インプット</b>に分けます。まずリーチ：今週のアクティブプランナーは <b>5,000</b> 人。'],
        [[2], '次に深さ：アクティブプランナー 1 人が週に <b>0.8</b> 件の旅行を作るので、合計 <b>4,000</b> 件。'],
        [[3, 4, 5], '次にソーシャル：旅行の <b>30%</b> が友だちと共有されます。5,000 × 0.8 × 30% = 共有旅行 <b>1,200</b> 件。'],
        [[1, 2, 3], 'インプットごとに担当を決めます。グロースがリーチ、プロダクトが深さ、ソーシャル班が共有。自分の数字が頂点にどうつながるか、全員に見えます。'],
        [[10, 11, 12], 'レバーを比べます。リーチ +10% なら <b>1,320</b>、共有率を 36%（+20%）に上げれば <b>1,440</b>。'],
        [[13], 'スパムで勝つ人が出ないよう<b>ガードレール</b>を加えます。プッシュ通知のオプトアウトは低く（今は 4%）、クラッシュのないセッションは高く（99.5%）保ちます。'],
        [[0], 'ノーススターとインプットを毎週レビューします。ノーススターが動いたとき、理由はインプットが教えてくれます。', 3400]
      ], function (a, k) {
        var on = ['top'];
        if (k >= 1) on.push('van');
        if (k >= 2) on.push('i0', 'w0', 'eq');
        if (k >= 3) on.push('i1', 'w1');
        if (k >= 4) on.push('i2', 'w2');
        if (k >= 5) on.push('i0o', 'i1o', 'i2o');
        if (k >= 6) on.push('wf');
        if (k >= 7) on.push('gd');
        if (k === 8) on.push('moral');
        L.only(a, on);
        L.on(a, 'van', PFX + 'cross', k >= 1);
        L.t(a, 'top-v', k >= 4 ? '1,200' : '?');
        L.t(a, 'eq-t', k === 2 ? 'プランナー <b>5,000</b> 人 × ? × ?' : k === 3 ? '5,000 × <b>0.8</b> = 旅行 4,000 件 × ?' : '5,000 × 0.8 × <b>30%</b> = 共有旅行 <b>1,200</b> 件 / 週');
        L.on(a, 'i0', 'glow', k === 6);
        L.on(a, 'i2', 'glow', k === 6);
        if (k >= 6) setNote(a, L, 'wf', 'green', 'リーチ +10% → <b>1,320</b><br>共有率 30% → 36% → <b>1,440</b>');
        if (k >= 7) setNote(a, L, 'gd', 'amber', 'ガードレール：プッシュのオプトアウト <b>4%</b>（低く保つ）· クラッシュのないセッション <b>99.5%</b>（高く保つ）');
        if (k === 4) L.flash(a, 'top');
      })
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ga-events': {
      facts: [['イベント', '記録された 1 つの行動：ユーザー ID、イベント名、タイムスタンプ、プロパティ'], ['プロパティ', 'イベントに付く追加の文脈。都市、プラン、アプリのバージョンなど'],
        ['DAU / WAU / MAU', '1 日、1 週間、1 か月にアクティブだった異なるユーザーの数'], ['トラッキングプラン', '合意したイベント名と、その必須プロパティの一覧']],
      pitfalls: ['人についての問いなのにイベントを数える。忙しいユーザー 1 人が 10 人に見えることがあります。', 'UI に合わせてイベント名を付ける（「Click Button 2」）ので、画面が変わるとデータが壊れる。',
        'プロパティにメールアドレスや電話番号を入れる。代わりに内部 ID を使います。'],
      uses: ['プロダクトチームは「今週、新機能を使ったのは何人？」にイベントで答えます。', 'グロースチームは同じイベントの流れからファネルや継続率曲線を作ります。'],
      interview: [{ q: 'イベント数とアクティブユーザー数の違いは何ですか？', a: 'イベントは行動を数え、アクティブユーザーは対象の行動を 1 回以上した異なる人を数えます。1 人が多くのイベントを作れるので、2 つは大きく違うことがあります。' },
        { q: '旅行の作成を表すトラッキングイベントにどんな名前を付けますか？', a: '過去形の object_action、たとえば trip_created にし、trip_id や city などのプロパティを付けます。UI が変わっても安定します。' }]
    },
    'ga-funnel': {
      facts: [['ステップ転換率', 'あるステップの人数 ÷ 1 つ前のステップの人数'], ['全体の転換率', '最後のステップの人数 ÷ 最初のステップの人数'],
        ['離脱', '2 つのステップの間で失ったユーザー'], ['コンバージョン期間', 'ユーザーがステップを終えるまでに許す時間（例：7 日）']],
      pitfalls: ['順番がばらばら、または何か月も離れてステップを行った人を 1 つのファネルに混ぜる。', 'そこを変える費用を考えずに、率が最も低いステップだけに取り組む。',
        '期間や最初のステップが違うファネルどうしを比べる。'],
      uses: ['オンボーディングのレビュー：新規ユーザーは最初の本当の成功の前にどこで止まるか？', 'EC や SaaS の購入・登録フロー。'],
      interview: [{ q: 'ファネルの率が 32%、50%、30% です。まずどこに取り組みますか？', a: '改善が最も安く、うまくいきそうな所です。どのステップでも同じ相対改善は最後に同じ相対変化を生むからです。離脱の大きさ、定性的な理由、工数を見ます。' }]
    },
    'ga-retention': {
      facts: [['コホート', '開始時期でまとめたユーザー（例：登録週）'], ['N 日目継続率', 'N 日目にアクティブだったコホートの割合'],
        ['アンバウンド継続率', 'N 日目またはそれ以降にアクティブだった割合（常に高く見える）'], ['平坦化', '曲線が下がらなくなる：長く残る中心ユーザー']],
      pitfalls: ['レポートごとに「アクティブ」の定義を変える。', '大きさがまったく違うコホートを同じ重みで平均する。',
        'データ点が少ないだけの若いコホートを平らだと読む。'],
      uses: ['獲得にお金を使う前にプロダクトマーケットフィットを判断する。', '新しいオンボーディングで 30 日後に残るユーザーが増えたかを確かめる。'],
      interview: [{ q: '平らになる継続率曲線は何を教えてくれますか？', a: '一定の割合のユーザーが価値を得続けていることです。その土台の上で成長は複利になります。曲線がゼロに向かうなら、獲得を増やしても漏れるバケツを満たすだけです。' }]
    },
    'ga-north-star': {
      facts: [['ノーススター指標', 'ユーザーに届けた価値を追う 1 つの数字'], ['インプット指標', 'チームが直接動かせる、ノーススターの要因'],
        ['虚栄の指標', '良く見えるが判断の役に立たない数字（例：累計ダウンロード数）'], ['ガードレール指標', '目標を追う間も悪化させてはいけない数字']],
      pitfalls: ['売上をノーススターにする。価値より遅れて動き、短期的な小細工を招きます。', '「ノーススター」が 5 つあり、誰も何が大事かわからない。',
        'ガードレールなしでインプットを押し上げる。たとえばユーザーが通知を切るまで通知を増やす。'],
      uses: ['四半期計画：各チームが 1 つのインプット指標を動かすと約束する。', 'ノーススターの動きをインプットで説明する週次レビュー。'],
      interview: [{ q: 'ノーススター指標が良いものか、どう確かめますか？', a: 'ユーザーが実際に得る価値を表し、売上に遅れず先行し、明確なインプットを通じてチームが影響でき、ユーザーを傷つけずにごまかすのが難しいことです。' }]
    }
  });
})();
