/* Time & Energy Management track: Intermediate lessons (level 'mid').
 * Lessons: the weekly review and big rocks, time blocks with buffers, and protecting focus.
 * Stage is 800 x 450 px; the right panel is a NOTES panel. Steps point at note lines by fixed keys.
 * Every step calls R(a, k), which paints the whole picture for step k (deep links match playback).
 * Every class and id starts with tem2- (CSS: intermediate.css). Numbers come from fixed data, checked in code.
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  /* F('Saved <b>{0} h</b>', 5): one translatable sentence with numbered slots */
  var F = function (s) { var v = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return v[+k + 1]; }); };
  var notes = function (name, pairs) {
    var keys = pairs.map(function (p) { return p[0]; });
    return {
      code: pairs.map(function (p) { return p[1]; }).join('\n'),
      at: function (list) {
        return (list || []).map(function (key) {
          var i = keys.indexOf(key);
          if (i < 0) throw new Error(name + ': note key not found: ' + key);
          return i;
        });
      }
    };
  };
  var moral = function (id, text) { return I(id, 0, 404, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  /* vis(k, [[from, 'ids'], [from, 'ids', to]]) -> the ids visible at step k */
  var vis = function (k, map) {
    return map.filter(function (m) { return k >= m[0] && (m[2] === undefined || k <= m[2]); }).map(function (m) { return m[1]; }).join(' ');
  };
  var build = function (o) {
    var all = o.ids.split(/\s+/).filter(Boolean);
    var paint = function (a, shown) {
      var on = shown.split(/\s+/).filter(Boolean);
      var off = all.filter(function (x) { return on.indexOf(x) < 0; });
      if (off.length) a.hide(off);
      if (on.length) a.show(on);
    };
    return {
      level: o.level, id: o.id, title: o.title, pillar: o.pillar, file: o.file, tag: o.tag,
      code: o.N.code, html: o.html,
      steps: o.steps.map(function (s, k) {
        return {
          line: o.N.at(s.l), say: s.say, wait: s.w || 3400,
          run: function (a) { o.R(a, k, paint); if (s.fx) s.fx(a); }
        };
      })
    };
  };
  var S = [];

  /* ======================= 4. Plan the Week (weekly review + big rocks) ======================= */
  (function () {
    var GX = 74, GY = 70, CW = 82, RH = 36;
    var DAYS = ['月', '火', '水', '木', '金'];
    /* [day, first hour slot (0 = 9:00), length in hours, label] */
    var MEET = [[0, 4, 2, 'チーム計画'], [1, 5, 2, '顧客との電話'], [2, 0, 1, 'デザイン確認'], [2, 6, 2, '全社会議'],
      [3, 4, 2, '業者デモ'], [4, 1, 1, '1:1'], [4, 5, 2, 'スプリントレビュー']];
    var ROCKS = ['料金ページ公開', '採用計画の草案完成', 'ユーザビリティテスト完了'];
    var RB = [[0, 0, 2, 0], [1, 0, 2, 0], [2, 1, 2, 1], [3, 0, 2, 1], [3, 6, 2, 2], [4, 2, 2, 2]]; /* [day, slot, len, rock] */
    var PEB = [[0, 2], [0, 6], [1, 2], [1, 7], [2, 3], [2, 4], [3, 2], [4, 4]];
    var FIRE = [1, 3, 2]; /* Tuesday 12:00, 2 h urgent client fix, lands in the buffer */
    var used = {};
    var take = function (d, s, n) { for (var i = 0; i < n; i++) { var key = d + '-' + (s + i); if (used[key]) throw new Error('te-weekly-plan: overlap ' + key); used[key] = 1; } };
    MEET.forEach(function (m) { take(m[0], m[1], m[2]); });
    var MH = MEET.reduce(function (s, m) { return s + m[2]; }, 0);
    RB.forEach(function (r) { take(r[0], r[1], r[2]); });
    var RH_ = RB.reduce(function (s, r) { return s + r[2]; }, 0);
    PEB.forEach(function (p) { take(p[0], p[1], 1); });
    var BUF = [];
    for (var d = 0; d < 5; d++) for (var s = 0; s < 8; s++) if (!used[d + '-' + s]) BUF.push([d, s]);
    var isBuf = function (d, s) { return BUF.some(function (b) { return b[0] === d && b[1] === s; }); };
    var BUF_AFTER = BUF.length - FIRE[2];
    if (MH !== 12 || RH_ !== 12 || PEB.length !== 8 || BUF.length !== 8 || !isBuf(1, 3) || !isBuf(1, 4) || BUF_AFTER !== 6)
      throw new Error('te-weekly-plan: data drifted');
    var FREE = 40 - MH;
    var pos = function (d, s) { return [GX + d * CW + 2, GY + s * RH + 2]; };
    var blk = function (id, d, s, n, html, cls) { var p = pos(d, s); return I(id, p[0], p[1], html, { w: CW - 4, h: n * RH - 4, cls: 'tem2-blk ' + cls + ' hidden' }); };

    var N = notes('te-weekly-plan', [
      ['h', '# 1週間を計画する'],
      ['h2', '1週間はちょうどよい単位：意味があるほど長く、見渡せるほど短い'],
      ['', ''],
      ['r', '# 週次レビュー（金曜に30分）'],
      ['r1', '- 振り返る：何が終わり、何が遅れ、なぜか'],
      ['r2', '- 先を見る：来週のカレンダーと締切'],
      ['', ''],
      ['o', '# 30のタスクではなく、3つの成果を選ぶ'],
      ['o1', '- 成果とは結果のこと：「料金ページ公開」'],
      ['', ''],
      ['b', '# 大きな石から先に'],
      ['b1', '- 何よりも先に、各成果の時間をブロックする'],
      ['b2', '- それから小さなタスクをすき間に入れる'],
      ['b3', '- 約20%はバッファとして空けておく'],
      ['b4', '- （「大きな石」のたとえはスティーブン・コヴィーより）'],
      ['', ''],
      ['m', '# 週の半ばの確認'],
      ['m1', '- 想定外のことはバッファで受け、石は動かさない'],
      ['m2', '- 石がずれるなら、意図して動かす']
    ]);

    var head = DAYS.map(function (dn, i) { return I('tem2-w-d' + i, GX + i * CW, GY - 22, dn, { w: CW, cls: 'tem2-dh' }); }).join('');
    var rows = '';
    for (var h = 0; h < 8; h++) rows += I('tem2-w-hr' + h, 22, GY + h * RH + 8, (9 + h) + ':00', { w: 46, cls: 'tem2-hl' });
    var meet = MEET.map(function (m, i) { return blk('tem2-w-m' + i, m[0], m[1], m[2], m[3], 'gray'); }).join('');
    var rocks = RB.map(function (r, i) { return blk('tem2-w-r' + i, r[0], r[1], r[2], '★ ' + ROCKS[r[3]], 'green tem2-rock'); }).join('');
    var pebs = PEB.map(function (p, i) { return blk('tem2-w-p' + i, p[0], p[1], 1, 'タスク', 'blue'); }).join('');
    var bufs = BUF.map(function (b, i) { return blk('tem2-w-b' + i, b[0], b[1], 1, 'バッファ', 'amber tem2-buf'); }).join('');
    var ID = function (p, n) { var out = []; for (var i = 0; i < n; i++) out.push(p + i); return out.join(' '); };
    var M_IDS = ID('tem2-w-m', MEET.length), R_IDS = ID('tem2-w-r', RB.length), P_IDS = ID('tem2-w-p', PEB.length), B_IDS = ID('tem2-w-b', BUF.length);
    var FB = BUF.map(function (b, i) { return (b[0] === FIRE[0] && b[1] >= FIRE[1] && b[1] < FIRE[1] + FIRE[2]) ? 'tem2-w-b' + i : ''; }).filter(Boolean).join(' ');
    var ids = 'tem2-w-cal tem2-w-rev tem2-w-cap tem2-w-out tem2-w-jar tem2-w-fire tem2-w-mid tem2-w-done tem2-w-moral ' + M_IDS + ' ' + R_IDS + ' ' + P_IDS + ' ' + B_IDS;
    var outs = ROCKS.map(function (r, i) { return '<div class="tem2-out" id="tem2-w-o' + i + '"><i>★</i>' + r + '</div>'; }).join('');

    S.push(build({
      level: 'mid', id: 'te-weekly-plan', title: '1週間を計画する', pillar: '計画', file: 'weekly-plan.md',
      tag: '30分の<b>週次レビュー</b>：3つの成果を選んで先にブロックし、残りはその周りに入れます。',
      N: N, ids: ids,
      html:
        I('tem2-w-cal', 14, 16, '<div class="hd">来週 · ソラのカレンダー</div>', { w: 484, h: 368, cls: 'card gray hidden' }) +
        head + rows + meet + rocks + pebs + bufs +
        blk('tem2-w-fire', FIRE[0], FIRE[1], FIRE[2], '⚠ 顧客の緊急修正', 'red tem2-fire') +
        I('tem2-w-rev', 516, 16, '<div class="hd">金曜16:30 · 週次レビュー</div><div class="tem2-list"><span>✓ 完了：成果3つのうち2つ</span><span>✗ 遅れ：採用計画</span><span>? 理由：会議が多すぎた</span></div>',
          { w: 268, cls: 'card purple hidden' }) +
        I('tem2-w-cap', 516, 16, '<div class="hd">キャパシティ</div><div class="tem2-cap" id="tem2-w-cv"></div>', { w: 268, cls: 'card blue hidden' }) +
        I('tem2-w-out', 516, 120, '<div class="hd">今週の3つの成果</div>' + outs, { w: 268, cls: 'card green hidden' }) +
        I('tem2-w-jar', 516, 266, '<div class="hd">石が先、小石はあと</div><div class="tem2-small">大きなものを先に入れれば、小さなものはその周りに収まります。小さなものが先だと、石はもう入りません。</div>',
          { w: 268, cls: 'card amber hidden' }) +
        I('tem2-w-mid', 516, 266, F('<div class="hd">火曜の想定外</div><div class="tem2-small">{0} hの修正が発生。石ではなくバッファで受けます：バッファ<b>{1} h → {2} h</b>。</div>', FIRE[2], BUF.length, BUF_AFTER),
          { w: 268, cls: 'card red hidden' }) +
        I('tem2-w-done', 516, 266, '<div class="hd">次の金曜</div><div class="tem2-small">成果は<b>3つすべて</b>完了。また振り返り、また計画する。このくり返しです。</div>', { w: 268, cls: 'card green hidden' }) +
        moral('tem2-w-moral', '週が埋まる前に、大きな石をブロックしよう'),
      R: function (a, k, paint) {
        paint(a, vis(k, [[0, 'tem2-w-cal'], [0, 'tem2-w-rev', 0], [1, 'tem2-w-cap'], [1, M_IDS], [2, 'tem2-w-out'], [3, R_IDS], [4, P_IDS], [5, B_IDS],
          [6, 'tem2-w-jar', 6], [7, 'tem2-w-fire'], [7, 'tem2-w-mid', 7], [8, 'tem2-w-done'], [9, 'tem2-w-moral']]));
        if (k >= 7) a.hide(FB);
        var cap = k >= 5 ? F('会議{0} h · 石{1} h · タスク{2} h · <b>バッファ{3} h</b>', MH, RH_, PEB.length, k >= 7 ? BUF_AFTER : BUF.length)
          : k >= 4 ? F('会議{0} h · 石{1} h · タスク{2} h · <b>空き{3} h</b>', MH, RH_, PEB.length, FREE - RH_ - PEB.length)
            : k >= 3 ? F('会議{0} h · 石{1} h · <b>空き{2} h</b>', MH, RH_, FREE - RH_)
              : F('40 h − 会議{0} h ＝ <b>空き{1} h</b>', MH, FREE);
        a.text('tem2-w-cv', cap);
        ROCKS.forEach(function (r, i) { a.rm('tem2-w-o' + i, 'tem2-ok'); if (k >= 8) a.add('tem2-w-o' + i, 'tem2-ok'); });
      },
      steps: [
        { l: ['h', 'r', 'r1'], say: '金曜16:30。ソラは30分の<b>週次レビュー</b>をします。何が終わり、何が遅れ、なぜか。', w: 3600 },
        { l: ['r2'], say: F('来週はすでに<b>{0} h</b>の会議が入っていて、40時間のうち空きは{1}時間だけです。', MH, FREE) },
        { l: ['o', 'o1'], say: '<b>3つの成果</b>を選びます。長いタスクリストではなく、金曜に確かめられる結果です。' },
        { l: ['b', 'b1'], say: F('<b>大きな石から先に</b>：各成果に午前の2時間ブロックを2つずつ。合計{0} hを、ほかの誰かに埋められる前に確保します。', RH_), w: 3800 },
        { l: ['b2'], say: F('次に<b>小さなタスク</b>：1時間の仕事{0}件を、残ったすき間に入れます。', PEB.length) },
        { l: ['b3'], say: F('最後の<b>{0} h</b>（週の5分の1）は、あえて空けておきます。予定外の仕事のための<b>バッファ</b>です。', BUF.length), w: 3600 },
        { l: ['b4'], say: 'なぜこの順番？石を先に入れれば、小石はその周りに流れ込みます。小さなものが先だと、<b>石はもう入りません</b>。', w: 3800 },
        { l: ['m', 'm1'], say: F('火曜：顧客の緊急修正が{0}時間。これは<b>バッファ</b>に入り、石は動きません。', FIRE[2]) },
        { l: ['m2'], say: '次の金曜：3つの成果はすべて完了。また振り返り、また計画します。<b>毎週のくり返し</b>です。' },
        { l: [], say: '週が埋まる前に、<b>大きな石</b>をブロックしよう。' }
      ]
    }));
  })();

  /* ======================= 5. Time Blocks and Buffers (planning fallacy) ======================= */
  (function () {
    var NAMES = ['仕様書の草案', 'レビュー', '資料', 'バグ修正', '報告書'];
    var EST = [120, 60, 60, 90, 90];
    var ACT = [150, 75, 80, 125, 116];
    var DAY = 420; /* focus time 9:00-16:00, meetings after */
    var sum = function (xs) { return xs.reduce(function (s, x) { return s + x; }, 0); };
    var RATIO = sum(ACT) / sum(EST);
    var KEEP = [0, 1, 3];
    var BUFM = 30;
    var NEWEST = KEEP.map(function (i) { return Math.round(EST[i] * RATIO); });
    var PLAN2 = sum(NEWEST) + 2 * BUFM;
    var REAL2 = sum(KEEP.map(function (i) { return ACT[i]; })) + 2 * BUFM;
    var OVER = sum(ACT) - DAY;
    if (sum(EST) !== DAY || sum(ACT) !== 546 || RATIO !== 1.3 || NEWEST.join() !== '156,78,117' || PLAN2 !== 411 || REAL2 !== 410 || OVER !== 126)
      throw new Error('te-time-blocks: data drifted');
    var clock = function (m) { var t = 9 * 60 + m; return Math.floor(t / 60) + ':' + ('0' + (t % 60)).slice(-2); };
    var X0 = 40, PX = 1.2;
    var x = function (m) { return X0 + m * PX; };
    var ROWY = [70, 140, 240, 310];
    var TONE = ['purple', 'blue', 'amber', 'green', 'gray'];
    /* each row: list of [minutes, kind (task index or 'b'), start] */
    var seq = function (list) { var t = 0; return list.map(function (b) { var r = [b[0], b[1], t]; t += b[0]; return r; }); };
    var R0 = seq(EST.map(function (m, i) { return [m, i]; }));
    var R1 = seq(ACT.map(function (m, i) { return [m, i]; }));
    var R2 = seq([[NEWEST[0], 0], [BUFM, 'b'], [NEWEST[1], 1], [NEWEST[2], 3], [BUFM, 'b']]);
    var R3 = seq([[ACT[0], 0], [BUFM, 'b'], [ACT[1], 1], [ACT[3], 3], [BUFM, 'b']]);
    var ROWS = [R0, R1, R2, R3];
    var html = '';
    ROWS.forEach(function (row, r) {
      row.forEach(function (b, j) {
        var isB = b[1] === 'b', late = !isB && b[2] + b[0] > DAY;
        html += I('tem2-t-' + r + j, x(b[2]), ROWY[r], isB ? '' : NAMES[b[1]], {
          w: Math.round(b[0] * PX) - 3, h: 40,
          cls: 'tem2-tb ' + (isB ? 'amber tem2-buf' : TONE[b[1]]) + (late ? ' tem2-late' : '') + ' hidden'
        });
      });
    });
    var rowIds = function (r) { return ROWS[r].map(function (b, j) { return 'tem2-t-' + r + j; }).join(' '); };
    var ticks = '';
    for (var hh = 0; hh <= 9; hh++) ticks += I('tem2-t-k' + hh, x(hh * 60) - 20, 36, (9 + hh) + ':00', { w: 40, cls: 'tem2-tick' });
    var LBL = ['計画', '現実', '新しい計画（× 1.3、バッファあり）', '現実（2日目）'];
    var labels = LBL.map(function (l, r) { return I('tem2-t-l' + r, X0, ROWY[r] - 19, l, { cls: 'tem2-rl hidden' }); }).join('');
    var ids = 'tem2-t-end tem2-t-zero tem2-t-late tem2-t-pf tem2-t-tue tem2-t-ok tem2-t-tips tem2-t-moral tem2-t-l0 tem2-t-l1 tem2-t-l2 tem2-t-l3 ' +
      [0, 1, 2, 3].map(rowIds).join(' ');

    var N = notes('te-time-blocks', [
      ['h', '# タイムブロックとバッファ'],
      ['h2', 'ToDoリストは「何を」、カレンダーは「いつ」を教える'],
      ['', ''],
      ['t', '# タイムブロッキング'],
      ['t1', '- 各タスクにカレンダー上のブロックを割り当てる'],
      ['t2', '- ブロックには結果の名前をつける（例：「仕様書の草案を送付」）'],
      ['', ''],
      ['f', '# 計画錯誤'],
      ['f1', '- 最善のケースで計画するので、仕事は長引く'],
      ['f2', '- 1つの超過が、その後のブロックをすべて押し出す'],
      ['f3', '- （ダニエル・カーネマンとエイモス・トヴェルスキーの用語）'],
      ['', ''],
      ['x', '# 自分の本当の比率で計画する'],
      ['x1', '- 数週間、見積もりと実績を記録する'],
      ['x2', '- 新しい見積もりに自分の比率を掛ける'],
      ['x3', '- タスクを減らし、残りは意図して移す'],
      ['', ''],
      ['b', '# バッファを入れる'],
      ['b1', '- 大きなブロックの後に30分空ける'],
      ['b2', '- 使わなかったバッファは無駄ではなく、贈り物']
    ]);

    S.push(build({
      level: 'mid', id: 'te-time-blocks', title: 'タイムブロックとバッファ', pillar: 'スケジュール', file: 'time-blocks.md',
      tag: '仕事は思ったより長くかかります。<b>自分の本当の見積もり比率</b>で計画し、<b>バッファ</b>を残しましょう。',
      N: N, ids: ids,
      html: ticks + labels + html +
        I('tem2-t-end', x(DAY) - 1, 30, '', { w: 2, h: 330, cls: 'tem2-endl' }) +
        I('tem2-t-zero', 420, 186, F('<b>{0}分中{0}分</b>が予定済み · 余裕0分', DAY), { w: 300, cls: 'card gray tem2-small hidden' }) +
        I('tem2-t-late', 420, 186, F('終了<b>{0}</b>：{1}分の遅れ', clock(sum(ACT)), OVER), { w: 300, cls: 'card red tem2-small hidden' }) +
        I('tem2-t-pf', 40, 186, F('レンの過去4週間：実績 ÷ 見積もり ＝ <b>{0}</b>', RATIO), { w: 360, cls: 'card purple tem2-small hidden' }) +
        I('tem2-t-tue', 600, 230, F('→ 火曜へ：{0}、{1}', NAMES[2], NAMES[4]), { w: 180, cls: 'card gray tem2-small hidden' }) +
        I('tem2-t-ok', 560, 300, F('<b>{0}</b>に終了、予定どおり', clock(REAL2)), { w: 220, cls: 'card green tem2-small hidden' }) +
        I('tem2-t-tips', 40, 186, '<span class="chip">名前は結果で</span> <span class="chip">自分とのアポイント</span> <span class="chip">比率は毎月確認</span>',
          { w: 720, cls: 'tem2-chips hidden' }) +
        moral('tem2-t-moral', '自分の本当の比率で計画し、バッファを残そう'),
      R: function (a, k, paint) {
        paint(a, vis(k, [[0, rowIds(0) + ' tem2-t-l0 tem2-t-end'], [1, 'tem2-t-zero', 1], [2, 'tem2-t-l1 tem2-t-10'], [3, rowIds(1)], [3, 'tem2-t-late', 3],
          [4, 'tem2-t-pf', 4], [5, 'tem2-t-l2 tem2-t-20 tem2-t-22 tem2-t-23 tem2-t-tue'], [6, 'tem2-t-21 tem2-t-24'], [7, rowIds(3) + ' tem2-t-l3 tem2-t-ok'],
          [8, 'tem2-t-tips', 8], [9, 'tem2-t-moral']]));
      },
      steps: [
        { l: ['h', 't', 't1'], say: 'レンは月曜を<b>タイムブロック</b>します。5つのタスクにそれぞれカレンダー上のブロックを、すき間なく並べます。' },
        { l: ['t2'], say: F('完璧に見えます。{0}分中{0}分が予定済み。でも<b>余裕はゼロ</b>です。', DAY) },
        { l: ['f', 'f1'], say: F('仕様書の草案は{1}分ではなく{0}分かかります。これが<b>計画錯誤</b>。私たちは最善のケースで計画してしまいます。', ACT[0], EST[0]), w: 3800 },
        { l: ['f2'], say: F('その後のブロックはすべてずれます。最後の2つは16:00を過ぎ、1日の終わりは<b>{0}</b>になります。', clock(sum(ACT))), w: 3800 },
        { l: ['f3', 'x', 'x1'], say: F('レンは過去4週間を確かめます。平均すると、仕事は見積もりの<b>{0}倍</b>かかっています。これが本当の比率です。', RATIO), w: 3800 },
        { l: ['x2', 'x3'], say: F('{0}を掛けると、入るのは<b>3つのタスク</b>だけ。2つは火曜へ移します。うっかりではなく、意図してです。', RATIO), w: 3800 },
        { l: ['b', 'b1'], say: F('大きなブロックの後に<b>{0}分のバッファ</b>を2つ入れます。計画は{2}分中{1}分です。', BUFM, PLAN2, DAY), w: 3600 },
        { l: ['b2'], say: F('2日目：仕事の時間はやはりぶれますが、バッファが吸収します。終わりは<b>{0}</b>です。', clock(REAL2)) },
        { l: ['t2', 'x1'], say: '続けるための習慣：ブロックには<b>結果</b>の名前をつけ、会議と同じように扱い、比率を毎月確かめます。', w: 3800 },
        { l: [], say: '<b>自分の本当の比率</b>で計画し、バッファを残そう。' }
      ]
    }));
  })();

  /* ======================= 6. Protect Your Focus (interruptions) ======================= */
  (function () {
    var BLOCK = 120, PINGS = [12, 25, 41, 60, 78, 97], REPLY = 2, REFOCUS = 10, BATCH = 15;
    var LOST = PINGS.length * (REPLY + REFOCUS), FOCUS = BLOCK - LOST;
    PINGS.forEach(function (p, i) { if (i && p - PINGS[i - 1] < REPLY + REFOCUS) throw new Error('te-focus: pings overlap'); });
    if (LOST !== 72 || FOCUS !== 48 || PINGS[PINGS.length - 1] + REPLY + REFOCUS > BLOCK) throw new Error('te-focus: data drifted');
    var X0 = 40, PX = 6, BY = 140;
    var x = function (m) { return X0 + m * PX; };
    var clock = function (m) { var t = 10 * 60 + m; return Math.floor(t / 60) + ':' + ('0' + (t % 60)).slice(-2); };
    var TRAY = [560, 300];
    var html = I('tem2-f-bar', X0, BY, '', { w: BLOCK * PX, h: 50, cls: 'tem2-fbar hidden' }) +
      I('tem2-f-lab', X0, BY - 26, F('10:00–12:00 · ハナ · デザイン仕様書'), { cls: 'tem2-rl hidden' });
    PINGS.forEach(function (p, i) {
      html += I('tem2-f-r' + i, x(p), BY, '', { w: (REPLY + REFOCUS) * PX, h: 50, cls: 'tem2-lost hidden' });
      html += I('tem2-f-p' + i, x(p) - 14, BY + 60, '💬', { cls: 'tem2-ping hidden' });
    });
    var ticks = '';
    for (var m = 0; m <= BLOCK; m += 30) ticks += I('tem2-f-k' + m, x(m) - 20, BY + 54 + 46, clock(m), { w: 40, cls: 'tem2-tick hidden' });
    var R_IDS = PINGS.map(function (p, i) { return 'tem2-f-r' + i; }).join(' ');
    var P_IDS = PINGS.map(function (p, i) { return 'tem2-f-p' + i; }).join(' ');
    var K_IDS = [0, 30, 60, 90, 120].map(function (mm) { return 'tem2-f-k' + mm; }).join(' ');
    var ids = 'tem2-f-bar tem2-f-lab tem2-f-cnt tem2-f-math tem2-f-res tem2-f-fix tem2-f-tray tem2-f-out tem2-f-urg tem2-f-moral ' + R_IDS + ' ' + P_IDS + ' ' + K_IDS;

    var N = notes('te-focus', [
      ['h', '# 集中を守る'],
      ['h2', 'ディープワークには、長く途切れない時間が必要'],
      ['', ''],
      ['c', '# 1回の割り込みのコスト'],
      ['c1', '- 返信そのもの：1〜2分'],
      ['c2', '- 仕事に戻るまで：たいていもっと長い'],
      ['c3', '- 注意残余：心の一部が前のことに残る'],
      ['c4', '- （研究者ソフィー・ルロワの用語）'],
      ['', ''],
      ['f', '# ブロックを守る'],
      ['f1', '- 通知オフ、チャットを閉じ、スマホは離す'],
      ['f2', '- 見せる：ステータス「12:00まで集中」'],
      ['', ''],
      ['b', '# 浅い仕事はまとめる'],
      ['b1', '- メッセージには決まった時間に返す（例：12:00と16:00）'],
      ['b2', '- 緊急時の連絡手段を決める：「本当に燃えていたら電話して」']
    ]);

    S.push(build({
      level: 'mid', id: 'te-focus', title: '集中を守る', pillar: '集中', file: 'focus.md',
      tag: '割り込みのコストは返信だけでなく、<b>集中し直す時間</b>もかかります。集中ブロックを守り、メッセージはまとめて処理しましょう。',
      N: N, ids: ids,
      html: html + ticks +
        I('tem2-f-cnt', 40, 20, '<div class="hd">本当の集中時間</div><b class="tem2-big" id="tem2-f-cv"></b>', { w: 220, cls: 'card green hidden' }) +
        I('tem2-f-math', 280, 20, F('<div class="hd">通知のコスト</div>{0} ×（返信{1}分 ＋ 集中し直すのに{2}分）＝ <b>{3}分</b>', PINGS.length, REPLY, REFOCUS, LOST) +
          '<div class="tem2-tiny">集中し直す10分は一例です。人や仕事によって違います</div>', { w: 480, cls: 'card red tem2-small hidden' }) +
        I('tem2-f-res', 40, 260, '<div class="hd">注意残余</div><div class="tem2-small">仕様書に戻っても、心の一部はまだ前のメッセージにあります。</div>', { w: 340, cls: 'card purple hidden' }) +
        I('tem2-f-fix', 40, 260, '<span class="chip">🔕 通知オフ</span> <span class="chip">✕ チャットを閉じる</span> <span class="chip">📵 スマホは離す</span> <span class="chip purple">12:00まで集中</span>',
          { w: 480, cls: 'tem2-chips hidden' }) +
        I('tem2-f-tray', TRAY[0], TRAY[1], F('<div class="hd">12:00にまとめて</div><div class="tem2-small">{0}件のメッセージがここで待つ</div>', PINGS.length), { w: 200, cls: 'card amber hidden' }) +
        I('tem2-f-out', 40, 300, F('集中ブロック：<b>{0}分</b>。その後、{1}件のメッセージに{2}分でまとめて返信。', BLOCK, PINGS.length, BATCH), { w: 480, cls: 'card green tem2-small hidden' }) +
        I('tem2-f-urg', 40, 300, '<div class="hd">緊急時の連絡手段</div><div class="tem2-small">チームで合意：本当の緊急は電話。それ以外は、2時間待ってもほとんど困りません。</div>',
          { w: 480, cls: 'card blue hidden' }) +
        moral('tem2-f-moral', 'ディープワークには長いブロックを守り、ほかはまとめよう'),
      R: function (a, k, paint) {
        var pingVis = k >= 2 && k <= 5 ? R_IDS + ' ' + P_IDS : k === 1 ? 'tem2-f-r0 tem2-f-p0' : '';
        paint(a, vis(k, [[0, 'tem2-f-bar tem2-f-lab tem2-f-cnt ' + K_IDS], [3, 'tem2-f-math', 3], [4, 'tem2-f-res', 4], [5, 'tem2-f-fix'], [6, 'tem2-f-tray'],
          [7, 'tem2-f-out', 7], [8, 'tem2-f-urg'], [9, 'tem2-f-moral']]) + ' ' + pingVis);
        var f = k === 0 || k >= 6 ? BLOCK : k === 1 ? BLOCK - REPLY - REFOCUS : FOCUS;
        a.text('tem2-f-cv', f + ' / ' + BLOCK + ' 分');
        tone(a, 'tem2-f-cnt', f === BLOCK ? 'green' : 'red');
        PINGS.forEach(function (p, i) { a.move('tem2-f-p' + i, x(p) - 14, BY + 60); });
      },
      steps: [
        { l: ['h', 'h2'], say: F('ハナはデザイン仕様書を書くため、10:00から12:00の<b>{0}分</b>をブロックします。チャットは開いたままです。', BLOCK) },
        { l: ['c', 'c1', 'c2'], say: F('10:12、メッセージ。返信は{0}分ですが、仕様書に戻るにはさらに約<b>{1}分</b>かかります。', REPLY, REFOCUS), w: 3800 },
        { l: ['c2'], say: F('昼までに<b>{0}回の通知</b>。そのたびにブロックが2つに割れます。', PINGS.length) },
        { l: ['c1', 'c2'], say: F('請求書：失った時間は{0}分。{1}分のブロックのうち、本当の集中は<b>{2}分</b>だけでした。', LOST, BLOCK, FOCUS), w: 3800 },
        { l: ['c3', 'c4'], say: 'しかも切り替えのたびに、心の一部が前のメッセージに残ります。<b>注意残余</b>です。集中できた時間さえ薄くなります。', w: 4000 },
        { l: ['f', 'f1', 'f2'], say: '翌日はブロックを守ります。<b>通知オフ</b>、チャットを閉じ、スマホを離し、ステータスでそれを示します。' },
        { l: ['b', 'b1'], say: 'メッセージは届きますが、12:00まで<b>まとめて待ちます</b>。ブロックを割るものはありません。', fx: function (a) { PINGS.forEach(function (p, i) { a.send('tem2-f-bar', 'tem2-f-tray', '💬'); }); } },
        { l: ['b1'], say: F('結果：<b>集中{0}分</b>。{1}件のメッセージには、{2}分でまとめて返信しました。', BLOCK, PINGS.length, BATCH) },
        { l: ['b2'], say: '本当の緊急時には、チームで<b>緊急の連絡手段</b>を決めておきます。電話です。2時間以内の返事が必要なことは、ほとんどありません。', w: 3800 },
        { l: [], say: 'ディープワークには<b>長いブロック</b>を守り、ほかはまとめよう。' }
      ]
    }));
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'te-weekly-plan': {
      facts: [['週次レビュー', 'その週を振り返り、次の週を見通す、短く定期的な時間'],
        ['成果', '確かめられる結果（「ページ公開」）。活動（「ページの作業」）ではない'],
        ['大きな石', '先に時間をブロックする、少数の重要な成果'],
        ['バッファ', '予定外の仕事のためにあえて空けておく時間。多くは約20%']],
      pitfalls: ['週の100%を計画すること。最初の想定外で計画が崩れます。',
        '10個の「最優先」を選ぶこと。すべてが優先なら、何も優先ではありません。',
        '悪い週だったときにレビューを飛ばすこと。いちばん役立つのはそのときです。'],
      uses: ['毎週、金曜か月曜に30分の計画の時間をカレンダーに入れる。',
        'チームリーダーが週次会議で3つの成果を共有し、トレードオフを見える化する。'],
      interview: [{ q: '1週間の計画はどう立てますか？', a: '短い週次レビューをします。何がなぜ遅れたかを確かめ、3つの成果を選んで先に時間をブロックし、小さなタスクをその周りに入れ、想定外のためのバッファを残します。' }]
    },
    'te-time-blocks': {
      facts: [['タイムブロッキング', '各タスクにカレンダー上の専用の枠を割り当てること'],
        ['計画錯誤', '自分の仕事にかかる時間を少なく見積もってしまう傾向'],
        ['見積もり比率', '実績時間 ÷ 見積もり時間。数週間にわたって記録する'],
        ['バッファブロック', '大きな仕事の後の空き枠。超過を吸収する']],
      pitfalls: ['すき間なくブロックを並べ、余裕を残さないこと。',
        '自分のブロックを、誰でも上書きできる空き時間として扱うこと。',
        '見積もりと実績を比べず、比率がいつまでも改善しないこと。'],
      uses: ['エンジニアは希望ではなく、チームの本当のベロシティでスプリントを計画する。',
        'コンサルタントは過去の案件の見積もり比率を使って見積もりを出す。'],
      interview: [{ q: '仕事がいつも遅れます。何を変えますか？', a: '見積もりと実績を記録して本当の比率を出し、それで計画します。1日のタスクを減らし、大きな仕事の後にバッファを入れます。' }]
    },
    'te-focus': {
      facts: [['ディープワーク', '気を散らさず、1つの仕事に深く集中する作業（カル・ニューポートの用語）'],
        ['コンテキストスイッチ', 'ある仕事から別の仕事へ注意を移すこと'],
        ['注意残余', '切り替えた後も残る、前の仕事についての考え'],
        ['バッチ処理', '似た小さな仕事を、決まった時間にまとめてやること']],
      pitfalls: ['返信の時間だけ数え、集中し直す時間を忘れること。',
        '集中ブロック中も「念のため」チャットを開いておくこと。',
        'チームに伝えずにまとめ処理をして、無視されていると思われること。'],
      uses: ['誰も会議を入れず、返信も期待しないチームの「集中タイム」。',
        'サポート当番を決め、1人が割り込みに対応し、ほかの人は集中する。'],
      interview: [{ q: '割り込みにはどう対処しますか？', a: '集中ブロックを守ります。通知をオフにし、ステータスで見せます。メッセージには決まった時間にまとめて返し、本当の緊急時にはチームで電話を使うと決めています。' }]
    }
  });
})();
