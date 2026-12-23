/* MLOps track — real-world lessons (level 'pro'): applied cases at a fictional online grocer, Brightcart.
 * 1. When to retrain (cost of drift)  2. Rolling back the right thing (incident)
 * 3. Serving cost (pick the hardware)  4. Designing a small ML platform (what to build first)
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed from the fixed data next to each scene (checks throw if it drifts),
 * and every step sets its end state directly (a.later runs at once while fast-forwarding), so a deep
 * link lands on the same picture as live playback. CSS lives in realworld.css; every class and
 * element id is prefixed dmo-p-. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'dmo-p-';
  var TONES = 'gray blue green red amber purple';
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var px = function (s) { return (Array.isArray(s) ? s : String(s).trim().split(/\s+/)).map(function (x) { return P + x; }).join(' '); };
  var ids = function (pre, n) { return range(n).map(function (k) { return pre + k; }).join(' '); };
  var It = function (id, x, y, html, o) { return I(P + id, x, y, html, o); };
  var Wr = function (id, d, o) { return wire(P + id, d, o); };
  var path = function (id, d, cls) { return '<path id="' + P + id + '" class="' + cls + '" d="' + d + '"/>'; };
  var moral = function (text) { return It('moral', 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var money = function (n) { return '$' + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var f1 = function (v) { return (Math.round(v * 10) / 10).toFixed(1); };
  var pctx = function (v) { return Math.round(v * 100) + '%'; };
  var field = function (id, k, v) { return '<div class="field"><i>' + k + '</i><b class="' + P + 'v" id="' + P + id + '">' + v + '</b></div>'; };
  /* the animation API with every id prefixed */
  var B = function (a) {
    var pt = function (t) { return typeof t === 'string' ? P + t : t; };
    var b = {
      show: function (s) { a.show(px(s)); },
      hide: function (s) { a.hide(px(s)); },
      add: function (s, c) { a.add(px(s), c); },
      rm: function (s, c) { a.rm(px(s), c); },
      set: function (s, v) { a.set(px(s), v); },
      text: function (s, v) { a.text(px(s), v); },
      css: function (s, p, v) { a.css(px(s), p, v); },
      draw: function (s) { a.draw(px(s)); },
      flash: function (s, c) { a.flash(px(s), c); },
      later: function (ms, fn) { a.later(ms, fn); },
      send: function (f, t, l, c) { a.send(pt(f), pt(t), l, c); },
      tone: function (s, t) { a.rm(px(s), TONES); if (t) a.add(px(s), t); }
    };
    return b;
  };

  var S = [];

  /* ======================= 1. When to retrain: a cost case ======================= */
  var RT = { base: 4.0, errCost: 250, runCost: 250, trig: 5.0 };
  var DRIFT = [0.1, 0.2, 0.2, 0.3, 1.6, 0.2, 0.2, 0.2];     /* minutes of extra error the world adds each week */
  var simulate = function (policy) {
    var maes = [], runs = 0, extra = 0, fired = [];
    DRIFT.forEach(function (d, w) {
      var due = policy === 'weekly' || (policy === 'trigger' && maes.length > 0 && maes[maes.length - 1] >= RT.trig);
      if (due) { runs++; extra = 0; fired.push(w); }
      extra += d;
      maes.push(Math.round((RT.base + extra) * 10) / 10);
    });
    var err = maes.reduce(function (s, m) { return s + (m - RT.base); }, 0) * RT.errCost;
    return { mae: maes, err: Math.round(err), rt: runs * RT.runCost, runs: runs, fired: fired, tot: Math.round(err) + runs * RT.runCost };
  };
  var POL = ['never', 'weekly', 'trigger'];                   /* keys only, never shown */
  var POL_TONE = ['gray', 'amber', 'green'];
  var POL_NAME = ['never', 'every week', 'on trigger'];
  var SIM = POL.map(simulate);
  var LATE = Math.round((SIM[2].mae[4] - RT.base) * RT.errCost);   /* week 5 cost under the trigger */
  if (SIM.map(function (s) { return s.tot; }).join() !== '3125,2750,1575' || SIM[1].runs !== 8 || SIM[2].runs !== 1 ||
      SIM[2].fired.join() !== '5' || SIM[0].mae[7] !== 7.0 || LATE !== 600) throw new Error('mo-retrain-on-drift: data');
  var SAVE_W = SIM[1].tot - SIM[2].tot, SAVE_N = SIM[0].tot - SIM[2].tot;   /* 1175, 1550 */

  var wx = function (w) { return 96 + w * 50; };                 /* week index 0..7 -> x */
  var my = function (m) { return 320 - (m - 4) * 70; };           /* MAE minutes -> y */
  var polD = function (k) {
    return SIM[k].mae.map(function (m, w) { return (w ? 'L ' : 'M ') + wx(w) + ' ' + my(m).toFixed(1); }).join(' ');
  };
  var rtRow = function (k) {
    return '<div class="' + P + 'tr ' + P + 'c4 ' + POL_TONE[k] + ' hidden" id="' + P + 'r' + k + '"><span>' + POL_NAME[k] + '</span>' +
      '<span>' + money(SIM[k].err) + '</span><span>' + money(SIM[k].rt) + '</span><b id="' + P + 'r' + k + 't">' + money(SIM[k].tot) + '</b></div>';
  };
  var rtLine = function (b, k) {
    b.draw('ln' + k); b.show('lg' + k + ' end' + k + ' r' + k);
  };

  S.push({
    level: 'pro', id: 'mo-retrain-on-drift', title: 'ケース：いつ再学習するか', pillar: '運用', file: 'retrain_policy.py',
    tag: '再学習にもお金がかかり、古いモデルにもお金がかかります。実際の週ごとの数値でポリシーをシミュレーションし、<b>合計</b>が最も安いものを選びます。',
    code: [
      'BASE = 4.0        # MAE at launch (min)',
      'ERR_COST = 250    # $ / extra min / week',
      'RUN_COST = 250    # $ per retrain',
      'TRIGGER = 5.0     # retrain at this MAE',
      'DRIFT = [0.1, 0.2, 0.2, 0.3,',
      '         1.6, 0.2, 0.2, 0.2]  # min / week',
      '',
      'def simulate(policy):',
      '    maes, runs, extra = [], 0, 0.0',
      '    for d in DRIFT:            # one week',
      '        hot = maes and maes[-1] >= TRIGGER',
      '        if policy == "weekly" or (',
      '            policy == "trigger" and hot):',
      '            runs += 1',
      '            extra = 0.0        # fresh model',
      '        extra += d',
      '        maes.append(BASE + extra)',
      '    err = sum(m - BASE for m in maes)',
      '    return err * ERR_COST, runs * RUN_COST',
      '',
      'for p in ["never", "weekly", "trigger"]:',
      '    err, rt = simulate(p)',
      '    print(p, round(err), rt, round(err+rt))',
      '# never 3125 0 3125 · weekly 750 2000 2750',
      '# trigger 1325 250 1575'
    ].join('\n'),
    html: svg(
      '<rect class="' + P + 'panelr" x="20" y="36" width="456" height="350" rx="14"/>' +
      [4, 5, 6, 7].map(function (m) { return path('gy' + m, 'M 84 ' + my(m) + ' L 460 ' + my(m), P + 'grid'); }).join('') +
      path('ax', 'M 84 92 L 84 ' + (my(4) + 6) + ' L 460 ' + (my(4) + 6), P + 'axis') +
      path('thr', 'M 84 ' + my(RT.trig) + ' L 460 ' + my(RT.trig), P + 'thr ' + P + 'off') +
      range(3).map(function (k) { return Wr('ln' + k, polD(k), { marker: 'none', cls: P + 'ln ' + POL_TONE[k] }); }).join('')) +
      It('ct', 34, 46, '配達時間の誤差 <b>MAE（分）</b> · 8 週間', { cls: 'label' }) +
      [4, 5, 6, 7].map(function (m) { return It('yl' + m, 50, my(m) - 8, String(m), { w: 28, cls: P + 'tick' }); }).join('') +
      range(8).map(function (w) { return It('xl' + w, wx(w) - 20, my(4) + 12, 'wk ' + (w + 1), { w: 40, cls: P + 'tick' }); }).join('') +
      range(3).map(function (k) {
        return It('end' + k, 452, Math.round(my(SIM[k].mae[7])) - 9, f1(SIM[k].mae[7]), { w: 26, cls: P + 'tick ' + P + 'val ' + POL_TONE[k] + ' hidden' });
      }).join('') +
      It('thl', 392, my(RT.trig) - 22, 'トリガー ' + f1(RT.trig), { w: 70, cls: P + 'tick ' + P + 'red hidden' }) +
      It('rush', 100, 146, '第 5 週：ホリデー繁忙期 →<br><b>+' + f1(DRIFT[4]) + ' 分</b> 一気に増加', { w: 150, cls: P + 'note amber hidden' }) +
      It('fire', 352, 257, '↻ 再学習', { w: 84, cls: P + 'note green hidden' }) +
      It('lg', 34, 356, range(3).map(function (k) {
        return '<span class="' + P + 'key ' + POL_TONE[k] + ' hidden" id="' + P + 'lg' + k + '"><i></i>' + POL_NAME[k] + '</span>';
      }).join(''), { w: 430, cls: P + 'legend' }) +
      It('setup', 494, 36, '<div class="hd">Brightcart · 配達 ETA モデル</div>' +
        field('s0', 'リリース時の MAE', f1(RT.base) + ' 分') +
        field('s1', '誤差のコスト', money(RT.errCost) + ' / 分 / 週') +
        field('s2', '再学習 1 回', money(RT.runCost)) +
        field('s3', 'ラベルの到着', '数時間以内'), { w: 290, cls: 'card blue hidden' }) +
      It('dec', 494, 36, '<div class="hd">判断</div>' +
        '<div class="' + P + 'big green">再学習の条件：MAE ≥ ' + f1(RT.trig) + '</div>' +
        field('d0', 'every week 比の削減額', money(SAVE_W)) +
        field('d1', 'never 比の削減額', money(SAVE_N)) +
        '<p class="' + P + 'small hidden" id="' + P + 'cav">ラベルが遅れる？ 代わりに入力ドリフト（PSI）をトリガーにする。</p>', { w: 290, cls: 'card green hidden' }) +
      It('cost', 494, 214, '<div class="hd">ポリシー別の 8 週間コスト</div>' +
        '<div class="' + P + 'tr ' + P + 'c4 ' + P + 'th"><span>ポリシー</span><span>誤差</span><span>再学習</span><span>合計</span></div>' +
        range(3).map(rtRow).join(''), { w: 290, cls: 'card gray hidden' }) +
      moral('習慣ではなく、数字が「元が取れる」と示したときに再学習する'),
    steps: [
      { line: [0, 1], say: 'Brightcart は配達時間を予測します。リリース時、モデルの誤差は平均 <b>' + f1(RT.base) + ' 分</b>（MAE）です。誤差が 1 分増えるごとに、配達遅延による返金が約 <b>' + money(RT.errCost) + ' / 週</b> 発生します。', run: function (a) {
        var b = B(a); b.show('setup'); b.add('setup', 'glow');
      }, wait: 3000 },
      { line: [4, 5, 7, 8, 9, 15, 16], say: '世界はドリフトします。新しい店舗、新しい道路。<b>再学習しない</b>と誤差は毎週大きくなり、第 5 週のホリデー繁忙期で一気に ' + f1(DRIFT[4]) + ' 分増えます。', run: function (a) {
        var b = B(a); b.rm('setup', 'glow'); b.show('cost');
        rtLine(b, 0); b.show('rush');
      }, wait: 3200 },
      { line: [11, 13, 14], say: '<b>毎週</b>再学習すれば誤差は低く保てますが、再学習 ' + SIM[1].runs + ' 回分のコストがかかります：<b>' + money(SIM[1].rt) + '</b>.', run: function (a) {
        var b = B(a); b.hide('rush'); rtLine(b, 1);
      }, wait: 3000 },
      { line: [3, 10, 11, 12, 13, 14], say: '<b>トリガー</b>は、前週の MAE が <b>' + f1(RT.trig) + ' 分</b>に達したときだけ再学習します。発火は 1 回だけ、週の開始時です：週 ' + (SIM[2].fired[0] + 1) + '.', run: function (a) {
        var b = B(a); b.rm('thr', P + 'off'); b.show('thl');
        rtLine(b, 2); b.show('fire'); b.flash('fire');
      }, wait: 3200 },
      { line: [10, 15, 16], say: 'トリガーの反応は<b>1 週遅れ</b>です。第 5 週はやはり ' + f1(SIM[2].mae[4] - RT.base) + ' 分の余分な誤差（' + money(LATE) + '）が出ます。これが証拠を待つことの代償です。', run: function (a) {
        var b = B(a); b.show('rush'); b.add('rush', 'glow'); b.tone('rush', 'amber');
      }, wait: 3200 },
      { line: [17, 18, 20, 21, 22, 23, 24], say: 'すべて合計すると：再学習なし <b>' + money(SIM[0].tot) + '</b>、毎週 <b>' + money(SIM[1].tot) + '</b>、トリガー <b>' + money(SIM[2].tot) + '</b>.', run: function (a) {
        var b = B(a); b.rm('rush', 'glow'); b.hide('rush');
        b.add('r2', P + 'win'); b.flash('r0t r1t r2t');
      }, wait: 3200 },
      { line: [24], say: '結論：<b>トリガーで再学習</b>します。8 週間で、毎週の再学習より ' + money(SAVE_W) + ' 安く、何もしない場合より ' + money(SAVE_N) + ' 安くなります。', run: function (a) {
        var b = B(a); b.hide('setup'); b.show('dec'); b.add('dec', 'glow');
      }, wait: 3200 },
      { line: [3, 10], say: 'これが機能するのは、配達のラベルが数時間以内に届くからです。ラベルが数週間遅れて届くなら、代わりに<b>入力ドリフト</b>（PSI）をトリガーにします。基礎レベルで学んだ早期警告です。', run: function (a) {
        var b = B(a); b.rm('dec', 'glow'); b.show('cav'); b.flash('cav');
      }, wait: 3400 },
      { say: '再学習と古いモデル、両方のコストに値段を付けてから、トリガーに判断させます。', run: function (a) {
        B(a).show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. Incident: roll back the right thing ======================= */
  var ORD = [24, 61, 180, 35, 1450, 92, 410, 15];             /* order amounts in dollars */
  var LIMIT = { v6: 900, v7: 1000 };
  var BASE_MED = 76.5;
  var median = function (xs) { var s = xs.slice().sort(function (p, q) { return p - q; }); var m = s.length / 2; return s.length % 2 ? s[Math.floor(m)] : (s[m - 1] + s[m]) / 2; };
  var CENTS = ORD.map(function (v) { return v * 100; });
  var nBlocked = function (vals, lim) { return vals.filter(function (v) { return v > lim; }).length; };
  var MED_NOW = median(CENTS);
  var EV = [['09:00', 540], ['10:00', 600], ['10:30', 630], ['10:41', 641], ['11:05', 665]];   /* time label, minutes since midnight */
  var LOST = EV[4][1] - EV[2][1];                                   /* 35 min of blocked customers */
  var LOST_RB = EV[4][1] - EV[3][1];                                /* 24 min after the wrong rollback */
  if (median(ORD) !== BASE_MED || nBlocked(ORD, LIMIT.v6) !== 1 || nBlocked(ORD, LIMIT.v7) !== 1 || nBlocked(CENTS, LIMIT.v6) !== 8 ||
      nBlocked(CENTS, LIMIT.v7) !== 8 || MED_NOW !== 7650 || MED_NOW / BASE_MED !== 100 || LOST !== 35 || LOST_RB !== 24) throw new Error('mo-rollback-model: data');
  var EV_TXT = ['v6 稼働中', 'v7 をデプロイ', 'アラート：8 件中 8 件をブロック', 'v6 にロールバック', '修正完了'];
  var ex = function (k) { return 90 + k * 150; };
  var ordChip = function (v, k) {
    return '<span class="' + P + 'ord" id="' + P + 'o' + k + '"><i>#' + (k + 1) + '</i><b id="' + P + 'ov' + k + '">' + v + '</b></span>';
  };
  /* show what the model sees: vals = numbers fed to it, lim = limit of the model in prod */
  var rbOrders = function (b, vals, lim) {
    vals.forEach(function (v, k) {
      b.text('ov' + k, String(v));
      b.tone('o' + k, v > lim ? 'red' : 'green');
    });
    var n = nBlocked(vals, lim);
    b.set('nb', n + ' / ' + vals.length);
    b.tone('nb', n > 1 ? 'red' : 'green');
  };
  var rbEvent = function (b, k, t) { b.show('e' + k + ' ed' + k); b.tone('e' + k + ' ed' + k, t); };
  var rbAlias = function (b, v) {
    b.set('alias', 'prod → ' + v);
    b.rm('rv6 rv7', P + 'live'); b.add('r' + v, P + 'live');
  };

  S.push({
    level: 'pro', id: 'mo-rollback-model', title: 'インシデント：正しいものをロールバックする', pillar: '運用', file: 'incident.py',
    tag: 'モデルのアラートは、モデルが壊れている証拠ではありません。ロールバックする前に<b>入力</b>で何が変わったかを確認しないと、ロールバックしても何も直りません。',
    code: [
      'ORDERS = last_5_min()        # 8 orders',
      'BASE_MEDIAN = 76.5           # 30-day median',
      '',
      'def amount(order):',
      '    return order["amount"]   # dollars',
      '',
      'def blocked(model, orders):',
      '    n = sum(amount(o) > model.limit',
      '            for o in orders)',
      '    return n, len(orders)',
      '',
      'set_alias("fraud", "prod", "v7")  # 10:00',
      'blocked(v7, ORDERS)          # (1, 8) ok',
      '# 10:30 alert: (8, 8), customers blocked',
      'set_alias("fraud", "prod", "v6")  # 10:41',
      'blocked(v6, ORDERS)          # (8, 8) still!',
      '',
      'med = median(amount(o) for o in ORDERS)',
      'if med > 10 * BASE_MEDIAN:   # 7650 vs 76.5',
      '    page("amount units changed upstream")',
      '',
      'def amount(order):           # fix, 11:05',
      '    return order["amount"] / 100  # cents',
      'set_alias("fraud", "prod", "v7")  # forward',
      'blocked(v7, ORDERS)          # (1, 8)'
    ].join('\n'),
    html: svg(
      path('tl', 'M 40 66 L 760 66', P + 'axis')) +
      EV.map(function (e, k) {
        return It('ed' + k, ex(k) - 7, 59, '', { w: 14, h: 14, cls: P + 'dot gray hidden' }) +
          It('e' + k, ex(k) - 73, 78, '<b>' + e[0] + '</b><small>' + EV_TXT[k] + '</small>', { w: 146, cls: P + 'ev gray hidden' });
      }).join('') +
      It('tlt', 24, 34, '火曜日 · 不正検知モデルのタイムライン', { cls: 'label' }) +
      It('ords', 20, 126, '<div class="hd" id="' + P + 'oh">モデルが見る値 · 金額（$）</div>' +
        '<div class="' + P + 'ords">' + ORD.map(ordChip).join('') + '</div>' +
        field('nb', 'ブロック数', '–'), { w: 400, cls: 'card blue hidden' }) +
      It('reg', 440, 126, '<div class="hd">レジストリ · fraud</div>' +
        '<div class="' + P + 'ver" id="' + P + 'rv6"><b>v6</b><span>ブロック条件：金額 &gt; ' + LIMIT.v6 + '</span></div>' +
        '<div class="' + P + 'ver" id="' + P + 'rv7"><b>v7</b><span>ブロック条件：金額 &gt; ' + LIMIT.v7 + '</span></div>' +
        field('alias', 'alias', 'prod → v6'), { w: 344, cls: 'card purple hidden' }) +
      It('inp', 440, 290, '<div class="hd">入力チェック · 金額</div>' +
        field('m0', '中央値（過去 30 日）', String(BASE_MED)) +
        field('m1', '中央値（現在）', MED_NOW.toLocaleString('en-US') + ' (×' + (MED_NOW / BASE_MED) + ')'), { w: 344, cls: 'card amber hidden' }) +
      It('pm', 440, 126, '<div class="hd">ポストモーテム</div>' +
        field('p0', '顧客がブロックされた時間', LOST + ' 分') +
        field('p1', '誤ったロールバック後の損失', LOST_RB + ' 分') +
        '<p class="' + P + 'small">1. アラート時は、ロールバックの前に入力の統計を比較する。</p>' +
        '<p class="' + P + 'small">2. 決済チームと単位（ドル）の取り決めを結ぶ。</p>' +
        '<p class="' + P + 'small">3. 特徴量の中央値が 10× を超えて動いたらアラートを出す。</p>', { w: 344, cls: 'card green hidden' }) +
      moral('変わった部分をロールバックする：モデルを疑う前に入力を確認する'),
    steps: [
      { line: [3, 4, 6, 7, 8, 9], say: 'Brightcart の不正検知モデルは、金額がモデルの上限を超える注文をブロックします。通常ブロックされるのは <b>8 件中 1 件</b>、$1,450 の注文です。', run: function (a) {
        var b = B(a); b.show('ords reg'); rbEvent(b, 0, 'blue'); rbAlias(b, 'v6'); rbOrders(b, ORD, LIMIT.v6);
      }, wait: 3000 },
      { line: [11, 12], say: '10:00：レジストリの <b>prod</b> エイリアスを動かして v7 をデプロイします。ブロックは 8 件中 1 件のままなので、v7 は正常に見えます。', run: function (a) {
        var b = B(a); rbEvent(b, 1, 'purple'); rbAlias(b, 'v7'); rbOrders(b, ORD, LIMIT.v7);
      }, wait: 2800 },
      { line: [13], say: '10:30：アラートが発火します。今や注文の <b>8 件中 8 件</b>がブロックされ、善良な顧客が支払えません。', run: function (a) {
        var b = B(a); rbEvent(b, 2, 'red'); rbOrders(b, CENTS, LIMIT.v7); b.flash('ords', 'shake');
      }, wait: 2800 },
      { line: [14], say: '10:41：直近の変更は v7 だったので、オンコールのエンジニアが<b>ロールバック</b>します。エイリアスを 1 回動かすだけ、prod → v6。速くて簡単です。', run: function (a) {
        var b = B(a); rbEvent(b, 3, 'amber'); rbAlias(b, 'v6'); b.flash('reg');
      }, wait: 2800 },
      { line: [15], say: 'それでも <b>8 件中 8 件</b>です。ロールバック自体は成功しましたが、変えたのは間違った部分でした。モデルは原因ではなかったのです。', run: function (a) {
        var b = B(a); rbOrders(b, CENTS, LIMIT.v6); b.flash('ords', 'shake'); b.tone('e3 ed3', 'red');
      }, wait: 3000 },
      { line: [1, 17, 18, 19], say: '<b>入力</b>を確認します。金額の中央値が跳ね上がっています： ' + BASE_MED + ' → ' + MED_NOW.toLocaleString('en-US') + '、ちょうど ×' + (MED_NOW / BASE_MED) + '。10:30 に決済 API が<b>セント</b>単位で送り始めたのです。', run: function (a) {
        var b = B(a); b.show('inp'); b.add('inp', 'glow');
        b.set('oh', 'モデルが見る値 · 金額（セント！）');
      }, wait: 3400 },
      { line: [21, 22, 23, 24], say: '11:05：特徴量のコードでセントをドルに戻し、v7 を<b>ロールフォワード</b>します。8 件中 1 件に戻りました。', run: function (a) {
        var b = B(a); b.rm('inp', 'glow'); rbEvent(b, 4, 'green');
        b.text('oh', 'モデルが見る値 · 金額（$）');
        rbAlias(b, 'v7'); rbOrders(b, ORD, LIMIT.v7);
      }, wait: 3000 },
      { line: [17, 18, 19], say: 'ポストモーテム：顧客は ' + LOST + ' 分間ブロックされ、そのうち ' + LOST_RB + ' 分は誤ったロールバックの後でした。対策はモデルではなく入力に関するものです。', run: function (a) {
        var b = B(a); b.hide('reg inp'); b.show('pm'); b.add('pm', 'glow');
      }, wait: 3600 },
      { say: 'ロールバックは道具であって、診断ではありません。まず何が変わったかを見つけます。', run: function (a) {
        var b = B(a); b.rm('pm', 'glow'); b.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. Serving cost: pick the hardware ======================= */
  var SV = { peak: 240, head: 1.3, minN: 2, hours: 730, p95Max: 100, dropMax: 0.005, baseNdcg: 0.715, perDay: 2000000 };
  var OPT = [                                                     /* from a load test of each build */
    { k: 'cpu-fp32', rps: 40, p95: 80, usd: 0.20, ndcg: 0.715 },
    { k: 'gpu-fp32', rps: 600, p95: 60, usd: 1.20, ndcg: 0.715 },
    { k: 'cpu-int8', rps: 90, p95: 45, usd: 0.20, ndcg: 0.712 }
  ];
  var OPT_TONE = ['blue', 'purple', 'green'];
  var NEED = Math.round(SV.peak * SV.head);                       /* 312 req/s */
  var plan = function (o, peak) {
    var n = Math.max(SV.minN, Math.ceil(Math.round(peak * SV.head) / o.rps));
    return { n: n, usd: Math.round(n * o.usd * SV.hours), busy: peak / (n * o.rps) };
  };
  var passes = function (o) { return o.p95 <= SV.p95Max && Math.round((SV.baseNdcg - o.ndcg) * 1000) <= SV.dropMax * 1000; };
  var PL = OPT.map(function (o) { return plan(o, SV.peak); });
  var PL10 = OPT.map(function (o) { return plan(o, SV.peak * 10); });
  var BEST = 0;
  OPT.forEach(function (o, k) { if (passes(o) && PL[k].usd < PL[BEST].usd) BEST = k; });
  var PER1K = PL[BEST].usd / (SV.perDay * 30 / 1000);
  if (NEED !== 312 || PL.map(function (p) { return p.n + ':' + p.usd + ':' + pctx(p.busy); }).join() !== '8:1168:75%,2:1752:20%,4:584:67%' ||
      !OPT.every(passes) || BEST !== 2 || PER1K.toFixed(4) !== '0.0097' ||
      PL10.map(function (p) { return p.n + ':' + p.usd; }).join() !== '78:11388,6:5256,35:5110') throw new Error('mo-serving-cost: data');
  var DROP = Math.round((SV.baseNdcg - OPT[2].ndcg) * 1000) / 1000;
  var svRow = function (o, k) {
    return '<div class="' + P + 'tr ' + P + 'c7 ' + OPT_TONE[k] + '" id="' + P + 'q' + k + '"><span>' + o.k + '</span><span>' + o.rps + '</span><span>' + o.p95 + ' ms</span>' +
      '<span>' + o.usd.toFixed(2) + '</span><span id="' + P + 'q' + k + 'q">' + o.ndcg.toFixed(3) + '</span><b id="' + P + 'q' + k + 'n">–</b><span id="' + P + 'q' + k + 'b">–</span></div>';
  };
  var svBar = function (o, k) {
    return '<div class="' + P + 'hb ' + OPT_TONE[k] + '" id="' + P + 'm' + k + '"><i>' + o.k + '</i><span class="' + P + 'trk"><i id="' + P + 'm' + k + 'b"></i></span><b id="' + P + 'm' + k + 'v">–</b></div>';
  };
  var svBars = function (b, pl) {
    var max = Math.max.apply(null, pl.map(function (p) { return p.usd; }));
    pl.forEach(function (p, k) {
      b.css('m' + k + 'b', 'width', (p.usd / max * 100).toFixed(1) + '%');
      b.set('m' + k + 'v', money(p.usd));
    });
  };
  var svN = function (b, pl) { pl.forEach(function (p, k) { b.set('q' + k + 'n', String(p.n)); }); };

  S.push({
    level: 'pro', id: 'mo-serving-cost', title: 'サービングコスト：ハードウェアを選ぶ', pillar: 'コスト', file: 'capacity_plan.py',
    tag: '台数は<b>ピーク</b>に合わせて決め、レイテンシと品質を確認してから、合格する最も安いビルドを選びます。トラフィックが変わったら計画をやり直します。',
    code: [
      'import math',
      'PEAK, HEADROOM = 240, 1.3     # req/s',
      'MIN_N, HOURS = 2, 730         # per month',
      'P95_MAX, BASE_Q, DROP_MAX = 100, .715, .005',
      'OPT = {   # load test: rps, p95, $/h, ndcg',
      '    "cpu-fp32": (40, 80, 0.20, 0.715),',
      '    "gpu-fp32": (600, 60, 1.20, 0.715),',
      '    "cpu-int8": (90, 45, 0.20, 0.712),',
      '}',
      '',
      'def plan(o, peak=PEAK):',
      '    rps, p95, usd, q = o',
      '    n = math.ceil(peak * HEADROOM / rps)',
      '    n = max(n, MIN_N)',
      '    return n, n*usd*HOURS, peak / (n*rps)',
      '',
      'def passes(o):',
      '    return (o[1] <= P95_MAX and',
      '            BASE_Q - o[3] <= DROP_MAX)',
      '',
      'ok = [k for k in OPT if passes(OPT[k])]',
      'cost = lambda k: plan(OPT[k])[1]',
      'best = min(ok, key=cost)     # "cpu-int8"',
      'print(cost(best) / 60_000)   # $/1k: 0.0097',
      '# 10x: plan(o, PEAK * 10) -> 5110 vs 5256'
    ].join('\n'),
    html:
      It('req', 20, 36, '<div class="hd">検索ランキング · 要件</div>' +
        field('n0', 'トラフィック', (SV.perDay / 1e6).toFixed(1) + 'M リクエスト / 日') +
        field('n1', 'ピーク', SV.peak + ' req/s') +
        field('n2', '計画値 (×' + SV.head + ')', NEED + ' req/s') +
        field('n3', 'p95 レイテンシ', '≤ ' + SV.p95Max + ' ms') +
        field('n4', '品質低下', '≤ ' + SV.dropMax), { w: 252, cls: 'card blue hidden' }) +
      It('lt', 290, 36, '<div class="hd">負荷テスト · インスタンスあたり</div>' +
        '<div class="' + P + 'tr ' + P + 'c7 ' + P + 'th"><span>ビルド</span><span>req/s</span><span>p95</span><span>$/h</span><span>NDCG</span><span>台数</span><span>稼働率</span></div>' +
        OPT.map(svRow).join(''), { w: 494, cls: 'card gray hidden' }) +
      It('mc', 290, 204, '<div class="hd" id="' + P + 'mch">月額コスト · ' + SV.hours + ' h</div>' + OPT.map(svBar).join(''), { w: 494, cls: 'card gray hidden' }) +
      It('pick', 20, 36, '<div class="hd">選定</div>' +
        '<div class="' + P + 'big green">' + OPT[BEST].k + ' · ' + money(PL[BEST].usd) + ' / 月</div>' +
        field('k0', '1k 回あたり', '$' + PER1K.toFixed(4)) +
        field('k1', 'GPU との差額', money(PL[1].usd - PL[BEST].usd) + ' / 月'), { w: 252, cls: 'card green hidden' }) +
      It('what', 290, 344, 'トラフィック 10×： ' + OPT[2].k + ' は <b>' + PL10[2].n + '</b> 台、 ' + OPT[1].k + ' はわずか <b>' + PL10[1].n + '</b>', { w: 494, cls: P + 'note purple hidden' }) +
      moral('ピークに合わせてサイズを決め、すべてのチェックに合格する最も安いビルドを選ぶ'),
    steps: [
      { line: [1], say: 'Brightcart の検索ランキングモデルには<b>1 日 2M リクエスト</b>が来て、ピークは <b>' + SV.peak + ' req/s</b> です。スパイクで困らないよう、ピーク × ' + SV.head + ' = <b>' + NEED + ' req/s</b> で計画します。', run: function (a) {
        var b = B(a); b.show('req'); b.add('req', 'glow');
      }, wait: 3200 },
      { line: [4, 5, 6, 7, 8], say: '<b>負荷テスト</b>では各ビルドを 1 インスタンスで測ります：毎秒リクエスト数、p95 レイテンシ、時間あたりの価格、ランキング品質（NDCG）です。', run: function (a) {
        var b = B(a); b.rm('req', 'glow'); b.show('lt');
      }, wait: 3000 },
      { line: [10, 11, 12, 13], say: 'インスタンス数 = ceil(' + NEED + ' ÷ req/s)、ただし最低台数は ' + SV.minN + '：cpu-fp32 <b>' + PL[0].n + '</b>、gpu-fp32 <b>' + PL[1].n + '</b>、cpu-int8 <b>' + PL[2].n + '</b>.', run: function (a) {
        var b = B(a); svN(b, PL);
      }, wait: 3000 },
      { line: [2, 14], say: '月額コスト = インスタンス数 × $/h × ' + SV.hours + ' h: <b>' + money(PL[0].usd) + '</b>, <b>' + money(PL[1].usd) + '</b>、<b>' + money(PL[2].usd) + '</b>.', run: function (a) {
        var b = B(a); b.show('mc'); svBars(b, PL);
      }, wait: 3000 },
      { line: [14], say: 'GPU は最速のマシンですが、ピーク時でも稼働率はわずか <b>' + pctx(PL[1].busy) + '</b> です。安全のために 2 台必要で、その能力の大半はお金を払っているのに使われません。', run: function (a) {
        var b = B(a);
        PL.forEach(function (p, k) { b.set('q' + k + 'b', pctx(p.busy)); });
        b.tone('q1b', 'amber'); b.add('q1', P + 'hot');
      }, wait: 3200 },
      { line: [3, 16, 17, 18], say: 'どのビルドも ' + SV.p95Max + ' ms の上限を満たします。INT8 は NDCG が ' + DROP.toFixed(3) + ' 下がりますが、許容幅 ' + SV.dropMax + ' の範囲内なので、これも合格です。', run: function (a) {
        var b = B(a); b.rm('q1', P + 'hot');
        OPT.forEach(function (o, k) { b.set('q' + k + 'q', o.ndcg.toFixed(3) + ' ✓'); });
        b.tone('q2q', 'green');
      }, wait: 3000 },
      { line: [20, 21, 22, 23], say: 'すべてのチェックに合格する最も安いビルドは <b>' + OPT[BEST].k + '</b>: ' + money(PL[BEST].usd) + ' / 月で、予測 1,000 回あたり約 $' + PER1K.toFixed(4) + ' です。', run: function (a) {
        var b = B(a); b.hide('req'); b.show('pick'); b.add('pick', 'glow'); b.add('q2 m2', P + 'win');
      }, wait: 3200 },
      { line: [24], say: 'トラフィックが増えたら計画をやり直します。10× では差がほぼなくなります：cpu-int8 <b>' + money(PL10[2].usd) + '</b>、gpu-fp32 <b>' + money(PL10[1].usd) + '</b>.', run: function (a) {
        var b = B(a); b.rm('pick', 'glow');
        b.set('mch', '月額コスト · トラフィック 10×'); svBars(b, PL10); svN(b, PL10);
        PL10.forEach(function (p, k) { b.text('q' + k + 'b', pctx(p.busy)); });
        b.tone('q1b', null); b.show('what');
      }, wait: 3400 },
      { say: '測定し、ピークに合わせてサイズを決め、品質を確認し、コストを比べる。負荷が変わったら繰り返す。', run: function (a) {
        B(a).show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 4. Designing a small ML platform ======================= */
  var PF = { cap: 7, hPerWeek: 40 };
  var CAND = [                                                    /* pain, hours lost last quarter, fix, build weeks, hours saved per quarter */
    { k: 'reg', pain: 'モデルを見つけられない・再構築できない', lost: 120, fix: 'tracking + registry', wk: 2, save: 110 },
    { k: 'cicd', pain: '手作業でリスクの高いデプロイ', lost: 90, fix: 'CI/CD pipeline', wk: 3, save: 80 },
    { k: 'mon', pain: 'ドリフトに顧客が先に気づく', lost: 60, fix: 'drift monitoring', wk: 2, save: 50 },
    { k: 'fs', pain: '同じ特徴量を 2 回作っている', lost: 40, fix: 'feature store', wk: 8, save: 35 }
  ];
  var LOST_SUM = CAND.reduce(function (s, c) { return s + c.lost; }, 0);
  var val = function (c) { return c.save / c.wk; };
  var ORDER = range(CAND.length).sort(function (p, q) { return val(CAND[q]) - val(CAND[p]); });
  var PICK = [], USED = 0, SAVED = 0;
  ORDER.forEach(function (k) { if (USED + CAND[k].wk <= PF.cap) { PICK.push(k); USED += CAND[k].wk; SAVED += CAND[k].save; } });
  var COST_H = USED * PF.hPerWeek;
  var PAYBACK = COST_H / SAVED;
  if (LOST_SUM !== 310 || ORDER.join() !== '0,1,2,3' || PICK.join() !== '0,1,2' || USED !== 7 || SAVED !== 240 || COST_H !== 280 ||
      PAYBACK.toFixed(1) !== '1.2' || Math.round(val(CAND[1])) !== 27) throw new Error('mo-platform-design: data');
  var pfMax = Math.max.apply(null, CAND.map(function (c) { return c.lost; }));
  var pfPain = function (c, k) {
    return '<div class="' + P + 'hb ' + P + 'wide amber" id="' + P + 'pn' + k + '"><i>' + c.pain + '</i><span class="' + P + 'trk"><i style="width:' + (c.lost / pfMax * 100).toFixed(1) + '%"></i></span><b>' + c.lost + ' h</b></div>';
  };
  var pfRow = function (c, k) {
    return '<div class="' + P + 'tr ' + P + 'c5 gray" id="' + P + 'c' + k + '"><span>' + c.fix + '</span><span>' + c.wk + ' 週</span><span>' + c.save + ' h</span>' +
      '<b id="' + P + 'c' + k + 'v">–</b><span id="' + P + 'c' + k + 's"></span></div>';
  };
  /* capacity bar: one slot per build week */
  var slotX = function (w) { return 36 + w * 104; };
  /* architecture: the paved road, left to right */
  var ARCH = [['データ', 'テーブル', null], ['パイプライン', '再現可能', 0], ['レジストリ', '追跡された run', 0],
    ['CI/CD', 'テスト · ゲート', 1], ['サービング', 'API', null], ['監視', 'ドリフト', 2]];
  var ax = function (k) { return 22 + k * 130; };

  S.push({
    level: 'pro', id: 'mo-platform-design', title: '小さな ML プラットフォームの設計', pillar: 'アーキテクチャ', file: 'platform_plan.py',
    tag: 'ML プラットフォームは共有部品の集まりです。作業 1 週あたりで最も多くの痛みを取り除く部品から作り、残りは後回しにします。',
    code: [
      'CAPACITY = 7     # build weeks this quarter',
      'CANDIDATES = [  # name, weeks, h saved/qtr',
      '    ("tracking + registry", 2, 110),',
      '    ("ci/cd pipeline",      3,  80),',
      '    ("drift monitoring",    2,  50),',
      '    ("feature store",       8,  35),',
      ']',
      '',
      'def value(c):      # hours saved per week',
      '    name, weeks, saved = c',
      '    return saved / weeks',
      '',
      'plan, used, saved = [], 0, 0',
      'for c in sorted(CANDIDATES, key=value,',
      '                reverse=True):',
      '    if used + c[1] <= CAPACITY:',
      '        plan.append(c[0])',
      '        used += c[1]; saved += c[2]',
      '    else:',
      '        print("later:", c[0])  # next qtr',
      '',
      'cost_h = used * 40          # engineer hours',
      'print(plan, used, saved)    # 3, 7, 240',
      'print(round(cost_h / saved, 1))  # 1.2 qtrs'
    ].join('\n'),
    html: svg(
      range(ARCH.length - 1).map(function (k) { return Wr('aw' + k, 'M ' + (ax(k) + 116) + ' 292 L ' + (ax(k + 1) - 2) + ' 292'); }).join('') +
      Wr('afb', 'M ' + (ax(5) + 58) + ' 260 C ' + (ax(5) + 58) + ' 226, ' + (ax(1) + 58) + ' 226, ' + (ax(1) + 58) + ' 258', { cls: P + 'fb' }) +
      Wr('afs', 'M ' + (ax(1) + 58) + ' 344 L ' + (ax(1) + 58) + ' 326', { cls: 'dashed' })) +
      It('pains', 20, 36, '<div class="hd">前四半期に失った時間 · ' + LOST_SUM + ' h</div>' + CAND.map(pfPain).join(''), { w: 380, cls: 'card amber hidden' }) +
      It('cands', 416, 36, '<div class="hd">対策 · それぞれを見積もる</div>' +
        '<div class="' + P + 'tr ' + P + 'c5 ' + P + 'th"><span>部品</span><span>構築</span><span>削減</span><span>h / 週</span><span></span></div>' +
        CAND.map(pfRow).join(''), { w: 368, cls: 'card gray hidden' }) +
      It('cap', 20, 224, '<div class="hd" id="' + P + 'caph">プラットフォームチーム · ' + PF.cap + ' 週分の構築枠</div>', { w: 764, h: 112, cls: 'card blue hidden' }) +
      range(PF.cap).map(function (w) { return It('sl' + w, slotX(w), 264, 'wk ' + (w + 1), { w: 100, h: 52, cls: P + 'slot' + ' hidden' }); }).join('') +
      PICK.map(function (k, j) {
        var start = PICK.slice(0, j).reduce(function (s, q) { return s + CAND[q].wk; }, 0);
        return It('sg' + j, slotX(start), 264, CAND[k].fix, { w: CAND[k].wk * 104 - 4, h: 52, cls: P + 'seg ' + ['purple', 'blue', 'green'][j] + ' hidden' });
      }).join('') +
      It('pay', 20, 36, '<div class="hd">投資回収</div>' +
        field('y0', '構築コスト', USED + ' 週 × ' + PF.hPerWeek + ' h = ' + COST_H + ' h') +
        field('y1', '四半期あたりの削減', SAVED + ' h') +
        field('y2', '回収期間', PAYBACK.toFixed(1) + ' 四半期') +
        field('y3', '年間の削減', (SAVED * 4) + ' h'), { w: 380, cls: 'card green hidden' }) +
      ARCH.map(function (n, k) {
        return It('a' + k, ax(k), 262, '<b>' + n[0] + '</b><small>' + n[1] + '</small>', { w: 116, h: 60, cls: P + 'box gray hidden' });
      }).join('') +
      It('afsb', ax(1) - 12, 346, '<b>特徴量ストア</b><small>後回し · 8 週</small>', { w: 140, h: 44, cls: P + 'box ' + P + 'later hidden' }) +
      It('tok', ax(0) + 28, 230, 'commit', { w: 60, h: 22, cls: P + 'tok hidden' }) +
      moral('作業 1 週あたりで最も多くの痛みを取り除く共有部品を作る'),
    steps: [
      { say: 'Brightcart では現在、3 チームが<b>6 つのモデル</b>をそれぞれ独自のスクリプトで動かしています。前四半期、そのために <b>' + LOST_SUM + ' 時間</b>の手戻りと火消しが発生しました。', run: function (a) {
        var b = B(a); b.show('pains'); b.add('pains', 'glow');
      }, wait: 3000 },
      { line: [1, 2, 3, 4, 5, 6], say: 'どの痛みにもプラットフォームでの対策があります。その<b>構築期間</b>と、四半期あたりに<b>削減できる時間</b>を見積もります。', run: function (a) {
        var b = B(a); b.rm('pains', 'glow'); b.show('cands');
      }, wait: 3000 },
      { line: [8, 9, 10, 13, 14], say: '構築 1 週あたりの削減時間で順位を付けます：レジストリ <b>' + Math.round(val(CAND[0])) + '</b>、CI/CD <b>' + Math.round(val(CAND[1])) + '</b>、監視 <b>' + Math.round(val(CAND[2])) + '</b>、特徴量ストアはわずか <b>' + val(CAND[3]).toFixed(1) + '</b>.', run: function (a) {
        var b = B(a);
        CAND.forEach(function (c, k) { b.set('c' + k + 'v', val(c) < 10 ? val(c).toFixed(1) : String(Math.round(val(c)))); });
      }, wait: 3200 },
      { line: [12, 13, 14, 15, 16, 17], say: 'その順に ' + PF.cap + ' 週の構築枠を埋めます：レジストリ (2) + CI/CD (3) + 監視 (2) = <b>' + USED + ' 週間</b>。', run: function (a) {
        var b = B(a); b.show('cap ' + ids('sl', PF.cap));
        PICK.forEach(function (k, j) {
          b.later(j * 500, function () { b.show('sg' + j); b.text('c' + k + 's', '✓'); b.tone('c' + k, 'green'); });
        });
      }, wait: 3200 },
      { line: [18, 19], say: '特徴量ストアは ' + CAND[3].wk + ' 週かけても削減は ' + CAND[3].save + ' 時間です。枠に収まらず、価値も最も低いので、<b>後回し</b>にして次の四半期に見直します。', run: function (a) {
        var b = B(a); b.text('c3s', '後回し'); b.tone('c3', 'amber'); b.flash('c3');
      }, wait: 3200 },
      { line: [16], say: '最初のプラットフォームは、学習から監視までを結ぶ 1 本の<b>舗装された道（paved road）</b>で、すべてのチームが再利用します。特徴量ストアはその外で待機します。', run: function (a) {
        var b = B(a); b.hide('cap ' + ids('sl', PF.cap) + ' ' + ids('sg', PICK.length));
        b.show(ids('a', ARCH.length) + ' afsb'); b.draw(ids('aw', ARCH.length - 1) + ' afs');
        ARCH.forEach(function (n, k) { b.tone('a' + k, n[2] === null ? 'gray' : ['purple', 'blue', 'green'][n[2]]); });
      }, wait: 3200 },
      { line: [21, 22, 23], say: '構築コスト： ' + USED + ' 週 × ' + PF.hPerWeek + ' h = <b>' + COST_H + ' h</b>。削減は四半期あたり <b>' + SAVED + ' h</b> なので、約 <b>' + PAYBACK.toFixed(1) + ' 四半期</b>で回収できます。', run: function (a) {
        var b = B(a); b.hide('pains'); b.show('pay'); b.add('pay', 'glow');
      }, wait: 3400 },
      { line: [16], say: '今ではどのチームも同じ方法でリリースします。コミットがパイプラインを動かし、レジストリがモデルを記録し、CI/CD がデプロイし、監視の結果が学習へフィードバックされます。', run: function (a) {
        var b = B(a); b.rm('pay', 'glow'); b.show('tok'); b.draw('afb');
        [1, 2, 3, 4, 5].forEach(function (k, j) {
          b.later(j * 450, function () { b.rm(ids('a', ARCH.length), 'glow'); b.add('a' + k, 'glow'); b.css('tok', 'left', (ax(k) + 28) + 'px'); });
        });
        b.later(5 * 450, function () { b.rm(ids('a', ARCH.length), 'glow'); });
      }, wait: 3600 },
      { say: '痛みを測り、対策ごとに値段を付け、最も価値の高いものから作り、後回しにしたものを書き残します。', run: function (a) {
        var b = B(a); b.rm(ids('a', ARCH.length), 'glow'); b.show('moral');
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'mo-retrain-on-drift': {
      facts: [
        ['3 つのポリシー', '<b>定期</b>（N 日ごと）、<b>トリガー</b>（メトリクスがしきい値を超えたとき）、<b>しない</b>（手動のみ）'],
        ['総コスト', '再学習の回数 × 1 回のコスト + 古いモデルによるビジネス上のコスト。一部ではなく合計を最小化する'],
        ['トリガーのシグナル', 'ラベルがすぐ届くなら本番の品質（MAE、精度）、遅れて届くなら入力ドリフト（PSI）'],
        ['反応の遅れ', 'トリガーは損害が測定されてから発火する。急な変化では少なくとも 1 期間分のコストがかかる']
      ],
      pitfalls: [
        '安心だからという理由で、実行・レビュー・リリースのリスクに値段を付けずに、固定スケジュールで再学習すること。',
        'ノイズの多い 1 週だけでトリガーすること。しきい値を超えた状態が続くことを条件にするか、移動平均を使いましょう。',
        '評価ゲートなしで自動的に再学習すること。質の悪い週のデータで再学習すると、かえって悪化することがあります。',
        '既知のイベントを忘れること。ホリデー繁忙期が予定にあるなら、後ではなく前に再学習や調整を行いましょう。'
      ],
      uses: [
        '取り巻く世界が毎週変わる、配達時間・需要・価格のモデル。',
        '攻撃者が適応し、新しいラベルが数日以内に届く不正検知モデル。',
        '予算計画：シミュレーションで、根拠を示せる月々の再学習コストが得られます。'
      ],
      interview: [
        { q: 'モデルを再学習する頻度をどう決めますか？', a: '品質がどれくらいの速さで劣化するかを測り、その劣化と 1 回ごとの再学習にコストを付け、過去のデータで定期ポリシーとトリガーポリシーをシミュレーションします。総コストが最も低いものを選び、すべての再学習に評価ゲートを置きます。' },
        { q: 'ラベルが数か月遅れて届く場合、何をトリガーにしますか？', a: '代理指標を使います：入力ドリフト（特徴量ごとの PSI や KS 検定）、予測ドリフト（予測された各クラスの割合）、ビジネス指標です。真のラベルが届いたらそれで確認します。' }
      ]
    },
    'mo-rollback-model': {
      facts: [
        ['ロールバック', 'サービングのエイリアスを最後の正常なバージョンに戻す。レジストリが古いバージョンをすぐ使える状態で保持していれば速い'],
        ['ロールフォワード', '現在のバージョンの上に修正を出す。原因がモデルの外にあるときは、こちらの方が良いことが多い'],
        ['最初の問い', '何が、いつ変わったか？ デプロイ時刻、データの変更、上流のリリースを 1 つのタイムラインで比べる'],
        ['入力チェック', '特徴量ごとに簡単な統計（中央値、null 率、範囲）を追跡し、急な変化でアラートを出す']
      ],
      pitfalls: [
        '最新の変更だからという理由で、最新のモデルが犯人だと決めつけること。',
        'モデルはロールバックしても、学習時の特徴量のコードはロールバックしないこと（またはその逆）。',
        'タイムラインがないこと。デプロイやデータ変更のタイムスタンプがなければ、比較ではなく推測になります。',
        '取り決めもアラートもないまま、上流で単位やスキーマが黙って変わること。'
      ],
      uses: [
        'オンコールのランブック：「入力の統計を確認してから、ロールバックかロールフォワードかを決める」。',
        '特徴量を作るチームと使うチームの間のデータコントラクト。',
        'インシデントのたびに新しい自動チェックを生み出すポストモーテム。'
      ],
      interview: [
        { q: 'デプロイ後、モデルの予測が急におかしく見えます。どうしますか？', a: 'まず被害を抑えます（デプロイが原因らしければロールバック）。ただし同時にタイムラインと入力特徴量の統計も確認します。入力が変わっていたら、モデルのロールバックでは解決しないので、データの経路を修正するかロールバックします。' },
        { q: '上流のデータ変更を、被害が出る前にどう捉えますか？', a: '特徴量の境界でのスキーマと範囲の検証、大きな変化でアラートを出す特徴量ごとの統計、そしてデータを作るチームとのデータコントラクトです。' }
      ]
    },
    'mo-serving-cost': {
      facts: [
        ['インスタンス数', '<code>max(min, ceil(peak × headroom ÷ throughput per instance))</code>'],
        ['月額コスト', 'インスタンス数 × 時間あたりの価格 × 約 730 時間'],
        ['使用率', 'ピーク ÷ 総容量。低い値は、遊んでいるハードウェアにお金を払っていることを意味する'],
        ['単価', '月額コスト ÷ 月あたりの予測数。予測 1 回の価値と比べる']
      ],
      pitfalls: [
        '自分のモデル・入力・バッチサイズでの負荷テストではなく、ベンチマークでハードウェアを選ぶこと。',
        '平均負荷に合わせてサイズを決めること。ピーク時にキューがたまり、p95 レイテンシが跳ね上がります。',
        '可用性のための最低 2 台を忘れること。大きなマシンが実際より安く見えてしまいます。',
        '自分の評価セットで品質を確認せずに、量子化したモデルに切り替えること。'
      ],
      uses: [
        'リリース前に CPU、GPU、量子化ビルドのどれにするかを選ぶ。',
        'オートスケーリングのルール：負荷テストで測ったインスタンスあたりの毎秒リクエスト数でスケールする。',
        '四半期ごとのレビュー：トラフィックやモデルが変わったら計画をやり直す。'
      ],
      interview: [
        { q: 'サービングで GPU を使う価値があるのはどんなときですか？', a: 'モデルが大きいときや、トラフィックが GPU を忙しく保てるほど多いとき（通常はリクエストのバッチ処理と併用）です。トラフィックが少ないと GPU はほとんど遊んでおり、予測あたりでは CPU（特に量子化モデル）の方が安くなります。' },
        { q: 'モデルのサービングコストをどう見積もりますか？', a: '1 インスタンスを負荷テストして、目標レイテンシでのスループットを求めます。余裕分と最低台数を含めてピークトラフィックに合わせた台数を決め、時間単価と月の時間数を掛け、月あたりの予測数で割って単価を出します。' }
      ]
    },
    'mo-platform-design': {
      facts: [
        ['プラットフォーム', 'すべての ML チームが再利用する共有部品（パイプライン、トラッキング、レジストリ、デプロイ、監視、特徴量）'],
        ['舗装された道（paved road）', 'コードから本番までのサポートされた 1 本の道。外れてもよいが、その場合のコストはチームが負う'],
        ['優先順位付け', '構築 1 週あたりの価値 = 四半期あたりの削減時間 ÷ 構築週数'],
        ['投資回収期間', '構築時間 ÷ 四半期あたりの削減時間。約 2 四半期未満なら、たいてい承認を得やすい']
      ],
      pitfalls: [
        '最も痛みの大きい穴ではなく、最も見栄えのする部品（特徴量ストア）から始めること。',
        '誰も求めていないプラットフォームを作ること。まずインシデントや作業時間の記録から痛みを測りましょう。',
        '舗装された道を最も楽な選択肢にするのではなく、初日から全チームに移行を強制すること。',
        '何を後回しにしたか、いつ見直すかを書き残さないこと。'
      ],
      uses: [
        'プラットフォームチームやインフラチームの四半期計画。',
        '自作か購入かの議論：構築週数の代わりにマネージドサービスの価格を入れれば、同じ表が使えます。',
        'プラットフォームの仕事を、ツール名ではなく時間とお金で経営層に説明する。'
      ],
      interview: [
        { q: 'ML チームが複数あり、プラットフォームがない会社に入りました。最初に何を作りますか？', a: 'どこで時間が失われているか（再現性、デプロイ、インシデント）を測り、各対策の工数と削減量を見積もり、1 週あたりの価値が最も高いものから始めます。通常は実験トラッキングとモデルレジストリ、次に自動デプロイと監視です。' },
        { q: '特徴量ストアに価値が出てくるのはいつですか？', a: '複数のモデルが特徴量を共有していて各チームが何度も作り直しているとき、または学習とサービングのずれが実際のインシデントを起こしているときです。モデルが少なく再利用もほとんどなければ、たいていコストの方が削減できる時間より大きくなります。' }
      ]
    }
  });
})();
