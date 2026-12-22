/* Productivity & Habits track — Advanced lessons (level 'adv'): task systems, procrastination,
 * preventing burnout. Stage is 800 x 450 px; the right-hand panel is a NOTES panel (lang: 'notes').
 * Each step highlights the note line(s) it illustrates, looked up by text with `at`
 * (it throws if a looked-up line is missing, so notes and steps cannot drift apart).
 * People are simple schematic SVG figures (managers wear a tie); moods change the mouth.
 * Every step sets its end state directly (a.later runs immediately while fast-forwarding),
 * so a deep link lands on the same picture as live playback. Numbers on stage come from fixed
 * data below, with checks that throw if they drift. CSS: advanced.css (pd3-*). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };

  /* at('text a', 'text b') -> index (or array of indexes) of the first note line containing each text */
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error(name + ': note line not found');
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad), optional tie ---- */
  var FIG = '<svg class="pd3-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="pd3-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<path class="pd3-tie" d="M32 40 L28.5 46 L32 58 L35.5 46 Z"/>' +
    '<circle class="pd3-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="pd3-eye" cx="27" cy="18.5" r="1.8"/><circle class="pd3-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="pd3-mo pd3-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="pd3-mo pd3-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="pd3-mo pd3-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b><small>' + (role || '') + '</small>',
      { w: 64, cls: 'pd3-fig ' + (cls || 'gray') });
  };
  var mood = function (a, id, m) { a.rm(id, 'pd3-hap pd3-sad'); if (m) a.add(id, 'pd3-' + m); };
  /* speech / thought bubble; tail: bl (down-left) or th (thought, no tail) */
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'pd3-bub pd3-' + tail + ' ' + (cls || 'gray') + ' hidden' }); };
  var talk = function (a, id, html) { a.text(id, html); a.show(id); a.flash(id); };
  var r1 = function (x) { return Math.round(x * 10) / 10; };

  var S = [];

  /* ======================= 1. Task Systems ======================= */
  var tsCode = [
    '# タスク管理システム',
    '（David Allen の GTD 手法に基づく）',
    'オープンループ：頭の中にある未完了のこと',
    '- 気になり続け、注意を奪う',
    '',
    '# 1. 収集（Capture）',
    '- すべてを 1 つのインボックスに入れる',
    '- インボックスは少なく：メモアプリ 1 つ、トレイ 1 つ',
    '',
    '# 2. 見極め（Clarify）：行動が必要か？',
    'いいえ：ゴミ箱、資料、いつか／たぶん',
    'はい：次の具体的な行動は何か？',
    '- 2 分未満？ 今すぐやる',
    '- 他の人の仕事？ 任せて、追跡する',
    '- 日時が決まっている？ カレンダーへ',
    '- それ以外：次の行動リストへ',
    '',
    '# 3. 整理（Organise）',
    '- プロジェクト = 2 ステップ以上のもの',
    '- どのプロジェクトにも次の行動を 1 つ',
    '- 行動は動詞で書く：「送る」「電話する」',
    '',
    '# 4. 見直し（Review・毎週）',
    '- インボックスを空にし、すべてのリストを更新',
    '- 「連絡待ち」と「いつか」を確認',
    '',
    '# なぜ効くのか',
    '- リストを信頼できるので、頭を休められる'
  ];
  var tsAt = finder(tsCode, 'task-systems');
  /* buckets: key, name, tone */
  var BK = [['now', '完了（2 分未満）', 'green'], ['next', '次の行動', 'blue'], ['cal', 'カレンダー', 'purple'],
    ['wait', '連絡待ち', 'amber'], ['some', 'いつか / たぶん', 'gray'], ['ref', '資料', 'gray'], ['trash', 'ゴミ箱', 'red']];
  var BIX = {}; BK.forEach(function (b, j) { BIX[b[0]] = j; });
  /* inbox items: text in inbox, bucket, label in bucket, clarify group (1 = not actionable, 2 = 2-min, 3 = delegate, 4 = defer, 5 = project) */
  var TS = [
    ['メール：金曜のデモに参加？', 'now', '「はい」と返信済み', 2],
    ['アイデア：ランチ勉強会', 'some', 'ランチ勉強会', 1],
    ['顧客からのバグ報告', 'next', 'バグ #212 を再現', 4],
    ['予算会議、月曜 10:00', 'cal', '月曜 10:00 予算', 4],
    ['古いニュースレター', 'trash', 'ニュースレター', 1],
    ['Mia からモックアップが必要', 'wait', 'Mia：モックアップ', 3],
    ['ゲスト用 Wi-Fi パスワード', 'ref', 'Wi-Fi パスワード', 1],
    ['Q3 オフサイトを計画', 'next', '日程調整の投票を送る', 5]
  ];
  (function () {
    var n = BK.map(function () { return 0; });
    TS.forEach(function (t) { if (BIX[t[1]] === undefined) throw new Error('task-systems: data'); n[BIX[t[1]]]++; });
    if (TS.length !== 8 || n.join(',') !== '1,2,1,1,1,1,1') throw new Error('task-systems: data');
  })();
  var BKY = function (j) { return 96 + j * 41; };
  var tsPill = function (a, k) { a.rm('pd3-ts-p0 pd3-ts-p1 pd3-ts-p2 pd3-ts-p3', 'pd3-on'); if (k >= 0) a.add('pd3-ts-p' + k, 'pd3-on'); };
  var tsQ = function (a, ks) { a.rm('pd3-ts-q0 pd3-ts-q1 pd3-ts-q2 pd3-ts-q3 pd3-ts-q4 pd3-ts-q5', 'pd3-on'); ks.forEach(function (k) { a.add('pd3-ts-q' + k, 'pd3-on'); }); };
  /* fill buckets and the inbox count for every item whose group is <= g */
  var tsFill = function (a, g) {
    BK.forEach(function (b, j) {
      var hit = TS.filter(function (t) { return BIX[t[1]] === j && t[3] <= g; });
      a.text('pd3-ts-bc' + j, String(hit.length));
      a.text('pd3-ts-bl' + j, hit.map(function (t) { return t[2]; }).join(' · '));
    });
    a.text('pd3-ts-ic', String(TS.filter(function (t) { return t[3] > g; }).length));
  };
  /* route group g: fly each item to its bucket, then fold it in */
  var tsRoute = function (a, g) {
    TS.forEach(function (t, k) {
      if (t[3] !== g) return;
      var j = BIX[t[1]];
      a.move('pd3-ts-i' + k, 600, BKY(j) + 6); a.add('pd3-ts-i' + k, 'glow');
      a.later(700, function () { a.hide('pd3-ts-i' + k); });
    });
    TS.forEach(function (t, k) { if (t[3] === g) a.later(700, function () { a.flash('pd3-ts-b' + BIX[t[1]]); }); });
    a.later(700, function () { tsFill(a, g); });
  };
  var tsCard = function (a, k) { a.hide('pd3-ts-clar pd3-ts-proj pd3-ts-rev'); if (k) a.show('pd3-ts-' + k); };
  var QROWS = [['red', 'いいえ → ゴミ箱 · 保管 · いつか'], ['blue', 'はい → 次の行動は？'],
    ['green', '< 2 分 → 今すぐやる'], ['amber', '他の人 → 任せる'], ['purple', '日時が決まっている → カレンダー'], ['blue', 'それ以外 → 次の行動']];
  S.push({
    level: 'adv', id: 'task-systems', title: 'タスク管理システム（収集・見極め・整理・見直し）', pillar: '仕組み', file: 'task-systems.md',
    tag: '未完了のことをすべて頭の外に出します。<b>収集</b>し、次の行動を<b>見極め</b>、リストに<b>整理</b>し、毎週<b>見直し</b>ます。',
    code: tsCode.join('\n'),
    html:
      ['1 収集', '2 見極め', '3 整理', '4 見直し'].map(function (p, k) {
        return I('pd3-ts-p' + k, 20 + k * 118, 46, p, { w: 108, cls: 'pd3-pill ' + ['blue', 'amber', 'purple', 'green'][k] + ' hidden' });
      }).join('') +
      fig('pd3-ts-asha', 44, 268, 'Asha', 'チームリーダー', 'blue hidden') +
      bub('pd3-ts-th', 10, 150, 114, 'th', 'blue') +
      I('pd3-ts-inbox', 134, 96, '<div class="hd">インボックス · <b id="pd3-ts-ic">0</b></div>', { w: 168, h: 284, cls: 'card blue hidden' }) +
      TS.map(function (t, k) { return I('pd3-ts-i' + k, 66, 190, t[0], { w: 156, cls: 'pd3-it gray hidden' }); }).join('') +
      I('pd3-ts-clar', 314, 96, '<div class="hd">見極め</div><div class="pd3-q0">行動が必要か？</div>' + QROWS.map(function (q, k) {
        return '<div class="pd3-qr ' + q[0] + '" id="pd3-ts-q' + k + '">' + q[1] + '</div>';
      }).join(''), { w: 186, cls: 'card amber hidden' }) +
      I('pd3-ts-proj', 314, 96, '<div class="hd">プロジェクト</div>' +
        '<div class="pd3-qr purple pd3-on">Q3 オフサイトを計画<small>多くのステップ = プロジェクト</small></div>' +
        '<div class="pd3-arr">↓ 次の行動</div>' +
        '<div class="pd3-qr blue pd3-on">日程調整の投票を送る<small>今日できる動詞</small></div>', { w: 186, cls: 'card purple hidden' }) +
      I('pd3-ts-rev', 314, 96, '<div class="hd">週次レビュー</div>' +
        ['インボックス → ゼロ', '次の行動を更新', '連絡待ちを確認', 'カレンダーを前後 2 週間確認', '「いつか」を見直す'].map(function (r, k) {
          return '<div class="pd3-qr green" id="pd3-ts-r' + k + '"><i>' + (k + 1) + '</i> ' + r + '</div>';
        }).join(''), { w: 186, cls: 'card green hidden' }) +
      BK.map(function (b, j) {
        return I('pd3-ts-b' + j, 512, BKY(j), '<div class="pd3-bt"><b>' + b[1] + '</b><i id="pd3-ts-bc' + j + '">0</i></div><span id="pd3-ts-bl' + j + '"></span>',
          { w: 268, h: 38, cls: 'pd3-bk ' + b[2] + ' hidden' });
      }).join('') +
      moral('pd3-ts-moral', 'すべて収集し、一度で決め、リストを信頼する'),
    steps: [
      { line: tsAt('オープンループ：', '- 気になり続け'), say: 'Asha は頭の中に 8 つの<b>オープンループ</b>（未完了のこと）を抱えています。メール、アイデア、依頼です。どれもが静かに注意を奪い続けます。', run: function (a) {
        a.show('pd3-ts-asha'); mood(a, 'pd3-ts-asha', 'sad');
        talk(a, 'pd3-ts-th', '<b>オープンループ 8 件</b><small>デモ？ バグ？ 予算？ Wi-Fi？…</small>');
      }, wait: 3200 },
      { line: tsAt('# 1. 収集（Capture）', '- すべてを', '- インボックスは少なく'), say: '<b>収集</b>：すべてのループを、信頼できる 1 つのインボックスに入れます。まだ何も決めていません。頭の外に出しただけです。', run: function (a) {
        a.show('pd3-ts-p0 pd3-ts-p1 pd3-ts-p2 pd3-ts-p3 pd3-ts-inbox'); tsPill(a, 0);
        TS.forEach(function (t, k) {
          a.later(k * 120, function () { a.show('pd3-ts-i' + k); a.move('pd3-ts-i' + k, 140, 128 + k * 31); });
        });
        a.text('pd3-ts-ic', String(TS.length));
        mood(a, 'pd3-ts-asha', null);
        talk(a, 'pd3-ts-th', '<b>頭の中は 0 件</b><small>8 件すべてインボックスに</small>');
      }, wait: 3400 },
      { line: tsAt('# 2. 見極め', 'はい：次の'), say: '各項目を上から順に 1 回ずつ<b>見極め</b>ます。行動が必要か？ 必要なら、具体的な<b>次の行動</b>は何か？', run: function (a) {
        tsPill(a, 1); tsCard(a, 'clar'); a.show('pd3-ts-b0 pd3-ts-b1 pd3-ts-b2 pd3-ts-b3 pd3-ts-b4 pd3-ts-b5 pd3-ts-b6');
        tsFill(a, 0); tsQ(a, [1]); a.hide('pd3-ts-th');
      }, wait: 3200 },
      { line: tsAt('いいえ：ゴミ箱'), say: '行動が不要なら、<b>ゴミ箱</b>に捨てるか、<b>資料</b>として保管するか、<b>いつか／たぶん</b>に置いておきます。', run: function (a) {
        tsQ(a, [0]); tsRoute(a, 1);
      }, wait: 3200 },
      { line: tsAt('- 2 分未満'), say: '<b>2 分ルール</b>：次の行動が 2 分未満で済むなら、今すぐやります。記録して管理するほうが時間がかかるからです。', run: function (a) {
        tsQ(a, [2]); tsRoute(a, 2);
      }, wait: 3000 },
      { line: tsAt('- 他の人'), say: 'モックアップは Mia の仕事です。Asha は Mia に依頼し、忘れないように<b>連絡待ち</b>に記録します。', run: function (a) {
        tsQ(a, [3]); tsRoute(a, 3);
      }, wait: 3000 },
      { line: tsAt('- 日時が決まって', '- それ以外：次'), say: '<b>カレンダー</b>に載せるのは日時が決まっているものだけです。それ以外はすべて<b>次の行動</b>になります。', run: function (a) {
        tsQ(a, [4, 5]); tsRoute(a, 4);
      }, wait: 3200 },
      { line: tsAt('# 3. 整理（Organise）', '- プロジェクト =', '- どのプロジェクトにも', '- 行動は動詞で'), say: '「Q3 オフサイトを計画」は<b>プロジェクト</b>です。そのままでは大きすぎて実行できません。具体的な次の行動を 1 つ決めて整理します。「日程調整の投票を送る」です。', run: function (a) {
        tsPill(a, 2); tsCard(a, 'proj'); tsQ(a, []); tsRoute(a, 5);
      }, wait: 3600 },
      { line: tsAt('# 4. 見直し', '- インボックスを空に', '- 「連絡待ち」'), say: '週に 1 回、<b>見直し</b>をします。インボックスをゼロにし、リストを更新し、「連絡待ち」を催促し、「いつか」に目を通します。', run: function (a) {
        tsPill(a, 3); tsCard(a, 'rev');
        a.add('pd3-ts-b1 pd3-ts-b3 pd3-ts-b4', 'glow');
        [0, 1, 2, 3, 4].forEach(function (k) { a.later(k * 250, function () { a.flash('pd3-ts-r' + k); }); });
      }, wait: 3400 },
      { line: tsAt('- リストを信頼'), say: 'リストが完全で見直されているので、Asha はリストを<b>信頼</b>でき、頭を考えることに使えます。', run: function (a) {
        a.rm('pd3-ts-b1 pd3-ts-b3 pd3-ts-b4', 'glow'); mood(a, 'pd3-ts-asha', 'hap');
        talk(a, 'pd3-ts-th', '<b>頭がすっきり</b><small>次：バグ #212 を再現</small>');
        a.show('pd3-ts-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Why We Procrastinate ======================= */
  var prCode = [
    '# なぜ先延ばしするのか',
    '先延ばし：意図的に遅らせること、',
    '  損をすると分かっていても（even though you expect to be worse off）',
    '（怠けではなく、単なる計画不足でもない）',
    '',
    '# まずは気分の問題',
    '- タスクが嫌に感じる：退屈、不明確、怖い',
    '- 逃げるとすぐにほっとする',
    '- その後、罪悪感と時間不足でさらに嫌になる',
    '',
    '# 大まかな公式（Piers Steel）',
    '動機づけ = (期待 × 価値)',
    '             ÷ (衝動性 × 遅延)',
    '  （遅延 = 残り日数 + 1 とする）',
    '- 締め切りが遠い：引きが弱い',
    '- 締め切りが近い：パニックモード',
    '',
    '# 対策：要因を 1 つずつ',
    '- 期待：最初の一歩を小さくする',
    '- 遅延：もっと近いミニ締め切りを設ける',
    '- 価値：楽しめることと組み合わせる',
    '- 気を散らすもの：手間を増やし、遠ざける',
    '  「9:00 になったら、レポートを開く」',
    '',
    '# 自分にやさしく',
    '- 自分を許すと、次の先延ばしが減る',
    '- 厳しい自己批判はループを強める',
    '（あらゆる場面で起き、生活に支障が出ているなら、',
    '  医師またはカウンセラーに相談を）'
  ];
  var prAt = finder(prCode, 'procrastination');
  /* states: report [E, V, I, D], phone [E, V, I, D] ; motivation = E*V / (I*D) */
  var PR = {
    start: [[4, 6, 2, 11], [10, 2, 2, 1]],
    eve: [[4, 6, 2, 2], [10, 2, 2, 1]],
    day: [[4, 6, 2, 1], [10, 2, 2, 1]],
    exp: [[8, 6, 2, 11], [10, 2, 2, 1]],
    del: [[8, 6, 2, 1], [10, 2, 2, 1]],
    val: [[8, 7, 2, 1], [10, 2, 2, 1]],
    fric: [[8, 7, 2, 1], [4, 2, 2, 1]]
  };
  var mot = function (f) { return r1(f[0] * f[1] / (f[2] * f[3])); };
  (function () {
    var got = ['start', 'eve', 'day', 'exp', 'del', 'val', 'fric'].map(function (k) { return mot(PR[k][0]) + '/' + mot(PR[k][1]); }).join(' ');
    if (got !== '1.1/10 6/10 12/10 2.2/10 24/10 28/10 28/4') throw new Error('procrastination: data');
  })();
  var PR_MAX = 30;
  var prSet = function (a, key, hi) {
    var st = PR[key];
    for (var r = 0; r < 4; r++) for (var c = 0; c < 2; c++) {
      a.text('pd3-pr-c' + r + c, String(st[c][r]));
      a.rm('pd3-pr-c' + r + c, 'pd3-on');
    }
    (hi || []).forEach(function (h) { a.add('pd3-pr-c' + h, 'pd3-on'); a.flash('pd3-pr-c' + h); });
    var mt = mot(st[0]), md = mot(st[1]);
    a.css('pd3-pr-bt', 'width', Math.min(mt / PR_MAX, 1) * 100 + '%'); a.text('pd3-pr-vt', String(mt));
    a.css('pd3-pr-bd', 'width', Math.min(md / PR_MAX, 1) * 100 + '%'); a.text('pd3-pr-vd', String(md));
    a.text('pd3-pr-win', mt > md ? 'レポートの勝ち' : 'スマホの勝ち'); tone(a, 'pd3-pr-win', mt > md ? 'green' : 'red');
  };
  var prFix = function (a, t, head, body) { a.show('pd3-pr-fix'); tone(a, 'pd3-pr-fix', t); a.set('pd3-pr-fh', head); a.text('pd3-pr-fb', body); };
  var LOOP = [['タスクが嫌', '退屈 · 不明確 · 怖い', 'amber'], ['逃避', 'スマホ · 机の片付け', 'purple'],
    ['一時的な安心', '気分が晴れる…少しの間だけ', 'blue'], ['罪悪感 + 時間不足', 'タスクがさらに嫌になる', 'red']];
  var LOOP_XY = [[555, 50], [646, 178], [555, 300], [484, 178]];
  var LOOP_W = [150, 134, 150, 134];
  var ROWN = [['E', '期待'], ['V', '価値'], ['I', '衝動性'], ['D', '遅延']];
  S.push({
    level: 'adv', id: 'procrastination', title: 'なぜ先延ばしするのか', pillar: '動機づけ', file: 'procrastination.md',
    tag: '先延ばしの多くは怠けではなく、<b>気分の修復</b>です。簡単な公式で、どのレバーを引けばよいかが分かります。<b>期待</b>、<b>価値</b>、<b>遅延</b>、<b>気を散らすもの</b>です。',
    code: prCode.join('\n'),
    html: svg(
      wire('pd3-pr-w0', 'M 708 82 Q 742 110 730 172', { cls: 'pd3-lw' }) +
      wire('pd3-pr-w1', 'M 728 232 Q 738 280 708 304', { cls: 'pd3-lw' }) +
      wire('pd3-pr-w2', 'M 552 322 Q 520 300 532 236', { cls: 'pd3-lw' }) +
      wire('pd3-pr-w3', 'M 532 172 Q 520 110 552 82', { cls: 'pd3-lw' }) +
      wire('pd3-pr-w4', 'M 482 205 L 466 205', { cls: 'pd3-lw pd3-lg' })) +
      I('pd3-pr-task', 20, 46, '<b>四半期レポート</b><span id="pd3-pr-due">締め切りまで 10 日</span>', { w: 300, cls: 'pd3-task amber hidden' }) +
      I('pd3-pr-fix', 20, 100, '<div class="hd" id="pd3-pr-fh">–</div><div class="pd3-fb" id="pd3-pr-fb"></div>', { w: 300, h: 78, cls: 'card gray hidden' }) +
      fig('pd3-pr-kenji', 52, 282, 'Kenji', 'アナリスト', 'blue hidden') +
      bub('pd3-pr-by', 36, 200, 250, 'bl', 'blue') +
      I('pd3-pr-ph', 210, 318, 'スマホ · ショート動画', { cls: 'chip purple hidden' }) +
      LOOP.map(function (n, k) {
        return I('pd3-pr-n' + k, LOOP_XY[k][0], LOOP_XY[k][1], '<b id="pd3-pr-nb' + k + '">' + n[0] + '</b><small id="pd3-pr-ns' + k + '">' + n[1] + '</small>',
          { w: LOOP_W[k], cls: 'pd3-node ' + n[2] + ' hidden' });
      }).join('') +
      I('pd3-pr-lc', 575, 140, '悪循環', { w: 110, cls: 'pd3-lc hidden' }) +
      I('pd3-pr-n4', 316, 180, '<b>小さく始める</b><small>今すぐ 10 分</small>', { w: 146, cls: 'pd3-node green hidden' }) +
      I('pd3-pr-f', 480, 46, '<div class="hd">動機づけ ≈ (E × V) ÷ (I × D)</div>' +
        '<div class="pd3-ft"><span></span><b>レポート</b><b>スマホ</b>' + ROWN.map(function (rn, r) {
          return '<span><b>' + rn[0] + '</b> ' + rn[1] + '</span><i id="pd3-pr-c' + r + '0">0</i><i id="pd3-pr-c' + r + '1">0</i>';
        }).join('') + '</div>' +
        '<div class="pd3-bars"><div class="pd3-brow"><span>レポート</span><div class="pd3-track"><div class="pd3-fill amber" id="pd3-pr-bt"></div></div><b id="pd3-pr-vt">0</b></div>' +
        '<div class="pd3-brow"><span>スマホ</span><div class="pd3-track"><div class="pd3-fill purple" id="pd3-pr-bd"></div></div><b id="pd3-pr-vd">0</b></div></div>' +
        '<div class="pd3-win red" id="pd3-pr-win">–</div>', { w: 300, cls: 'card gray hidden' }) +
      moral('pd3-pr-moral', '直すのは性格ではなく、気持ちと最初の一歩'),
    steps: [
      { line: prAt('先延ばし：', 'even though you', '（怠けではなく'), say: 'Kenji のレポートの締め切りは 10 日後です。ファイルを開いて…スマホを手に取ります。先延ばしとは、損をすると分かっていながら<b>意図的に</b>遅らせることです。', run: function (a) {
        a.show('pd3-pr-task pd3-pr-kenji pd3-pr-ph');
        talk(a, 'pd3-pr-by', '「動画を 1 本だけ見たら始めよう」');
      }, wait: 3400 },
      { line: prAt('- タスクが嫌に感じる', '- 逃げると', '- その後、罪悪感'), say: 'これは主に<b>気分</b>の問題です。タスクが嫌に感じ、逃げるとすぐにほっとし、その後、罪悪感と時間不足でさらに嫌になります。', run: function (a) {
        LOOP.forEach(function (n, k) {
          a.later(k * 450, function () { a.show('pd3-pr-n' + k); a.flash('pd3-pr-n' + k); a.draw('pd3-pr-w' + k); });
        });
        a.later(1800, function () { a.show('pd3-pr-lc'); });
        mood(a, 'pd3-pr-kenji', 'sad');
        talk(a, 'pd3-pr-by', '「どこから始めればいいかも分からない…」');
      }, wait: 4200 },
      { line: prAt('# 大まかな公式', '動機づけ =', '÷ (衝動性', '（遅延 ='), say: 'Piers Steel の大まかな公式です。<b>期待 × 価値</b>を<b>衝動性 × 遅延</b>で割ります。今日の時点では、スマホの引きが 10 倍も強いです。', run: function (a) {
        a.hide('pd3-pr-n0 pd3-pr-n1 pd3-pr-n2 pd3-pr-n3 pd3-pr-lc'); a.rm('pd3-pr-w0 pd3-pr-w1 pd3-pr-w2 pd3-pr-w3', 'drawn');
        a.show('pd3-pr-f'); prSet(a, 'start'); a.hide('pd3-pr-by');
      }, wait: 3800 },
      { line: prAt('- 締め切りが遠い', '- 締め切りが近い'), say: '締め切りが近づくと遅延が小さくなり、レポートの引きが強まります。前日は 6、当日は 12 です。<b>パニック</b>モードです。', run: function (a) {
        a.set('pd3-pr-due', '明日が締め切り'); prSet(a, 'eve', ['30']);
        a.later(1200, function () { a.set('pd3-pr-due', '今日が締め切り！'); prSet(a, 'day', ['30']); tone(a, 'pd3-pr-task', 'red'); });
        talk(a, 'pd3-pr-by', '「また徹夜だ」');
      }, wait: 4000 },
      { line: prAt('# 対策：要因', '- 期待：最初'), say: '初日に戻ります。<b>期待</b>を改善します。確実にできると思えるくらい、最初の一歩を小さくします。', run: function (a) {
        a.text('pd3-pr-due', '締め切りまで 10 日'); tone(a, 'pd3-pr-task', 'amber'); mood(a, 'pd3-pr-kenji', null);
        prSet(a, 'exp', ['00']); prFix(a, 'green', 'E ↑ 最初の一歩を小さく', 'ファイルを開いて見出しを 3 つ書く：<b>10 分</b>');
        talk(a, 'pd3-pr-by', '「見出し 3 つか。それならできる」');
      }, wait: 3600 },
      { line: prAt('- 遅延：もっと近い'), say: '<b>遅延</b>を改善します。今日のミニ締め切りで、成果が近くなります。これでレポートの引きがスマホより強くなりました。', run: function (a) {
        prSet(a, 'del', ['30']); prFix(a, 'green', 'D ↓ より近いミニ締め切り', '<b>今日の 11:00</b> までに第 1 節の下書きを書き、同僚に見せる');
      }, wait: 3400 },
      { line: prAt('- 価値：楽しめること'), say: '<b>価値</b>を上げます。退屈なタスクを、作業中だけ楽しめることと組み合わせます。', run: function (a) {
        prSet(a, 'val', ['10']); prFix(a, 'green', 'V ↑ ごほうびと組み合わせる', 'お気に入りのお茶と音楽は書いている間<b>だけ</b>');
      }, wait: 3200 },
      { line: prAt('- 気を散らすもの：手間を増やし', '「9:00 になったら'), say: '<b>手間</b>を増やします。スマホは別の部屋に置き、<b>if–then プラン</b>で始めるタイミングを前もって決めます。', run: function (a) {
        prSet(a, 'fric', ['01']); prFix(a, 'green', '手間 + if–then プラン', '「<b>9:00</b> になったら、レポートを開く」');
        a.move('pd3-pr-ph', 210, 372); a.add('pd3-pr-ph', 'dim'); a.text('pd3-pr-ph', 'スマホ · 別の部屋');
        mood(a, 'pd3-pr-kenji', 'hap'); talk(a, 'pd3-pr-by', '「9:00。ファイルを開いた。まず見出しから」');
      }, wait: 3600 },
      { line: prAt('# 自分にやさしく', '- 自分を許す', '- 厳しい自己批判'), say: 'つまずいたときは、自分を責めずに<b>許します</b>。研究では、自分を許すことが次回の先延ばしの減少につながるとされています。', run: function (a) {
        a.hide('pd3-pr-f pd3-pr-fix');
        LOOP.forEach(function (n, k) { a.show('pd3-pr-n' + k); a.draw('pd3-pr-w' + k); });
        a.show('pd3-pr-lc'); a.text('pd3-pr-lc', 'ループが切れた');
        a.later(600, function () { a.show('pd3-pr-n4'); a.draw('pd3-pr-w4'); });
        a.set('pd3-pr-nb3', '自分を許す'); a.text('pd3-pr-ns3', '「人間だもの。今 10 分」'); tone(a, 'pd3-pr-n3', 'green');
        a.rm('pd3-pr-w3', 'drawn'); a.add('pd3-pr-n3', 'glow');
        talk(a, 'pd3-pr-by', '「先延ばししてしまった。人間だもの。今から 10 分やろう」');
      }, wait: 3800 },
      { line: prAt('（あらゆる場面で', '医師またはカウンセラーに相談'), say: '先延ばしがあらゆる場面で起き、生活に支障が出ている場合は、別の問題が関係していることがあります。<b>医師またはカウンセラー</b>に相談してください。', run: function (a) {
        a.rm('pd3-pr-n3', 'glow'); a.show('pd3-pr-moral');
      }, wait: 3800 }
    ]
  });

  /* ======================= 3. Preventing Burnout ======================= */
  var boCode = [
    '# 燃え尽きを防ぐ',
    '（WHO ICD-11：仕事に関連する現象であり、',
    '  病気（医学的な状態）には分類されない）',
    '3 つのサインが同時に現れる：',
    '- 疲弊：エネルギーが枯渇する',
    '- シニシズム：仕事から心が離れる',
    '- 効力感の低下：「うまくできない」',
    '',
    '# 要求 vs リソース',
    '要求：業務量、プレッシャー、常時オン',
    'リソース：支援、裁量、回復',
    '- 要求 > リソース が数か月続く = 消耗',
    '',
    '# 早期の警告サイン',
    '- 週末に休んでも回復しない',
    '- 「何の意味があるの？」と好きだった仕事に感じる',
    '- 小さなミスが増え、怒りっぽくなる',
    '',
    '# 6 つの領域（Maslach & Leiter）',
    '業務量 · 裁量 · 報酬',
    'コミュニティ · 公正さ · 価値観',
    '- ズレを見つけて、仕事のほうを直す',
    '',
    '# 意図して回復する',
    '- 優先順位と返信時間を合意する',
    '- 業務時間外は切り離し、休み、得意なことを楽しむ',
    '- 小さな変化を数週間続ける',
    '',
    '# 助けを求めるタイミング',
    '- サインが数週間続く、または睡眠や気分に影響が出る',
    '- 医師、カウンセラー、または EAP に相談する',
    '- 安全でないと感じたら？ 今すぐ緊急の助けを求める',
    '（一般的な教育情報であり、医学的助言ではありません）'
  ];
  var boAt = finder(boCode, 'burnout-prevention');
  /* illustrative weekly energy: start, then weekly change */
  var BO_START = 82, BO_DELTA = [-6, -8, -8, -9, -7, 6, 9];
  var BO_W = [BO_START];
  BO_DELTA.forEach(function (d, k) { BO_W.push(BO_W[k] + d); });
  if (BO_W.join(',') !== '82,76,68,60,51,44,50,59' || Math.min.apply(null, BO_W) !== 44) throw new Error('burnout-prevention: data');
  var BO_WARN = 50;
  var boTone = function (v) { return v >= 60 ? 'green' : v >= BO_WARN ? 'amber' : 'red'; };
  var boWeeks = function (a, n) {
    BO_W.forEach(function (v, k) {
      if (k < n) { a.show('pd3-bo-w' + k); a.css('pd3-bo-wf' + k, 'height', v + '%'); }
      else { a.hide('pd3-bo-w' + k); a.css('pd3-bo-wf' + k, 'height', '0%'); }
    });
  };
  /* seesaw: demand and resource chips; angle = (resources - demands) * 3 degrees */
  var DEM = ['業務量', '締め切り', '常時オンのチャット', 'あいまいな優先順位'];
  var RES = ['支援', '回復', '裁量', '趣味'];
  var SEE = { calm: [[0, 1], [0, 1]], heavy: [[0, 1, 2, 3], [0]], talk: [[0, 1], [0, 2]], rest: [[0, 1], [0, 1, 2, 3]] };
  var seeAng = function (k) { return (SEE[k][1].length - SEE[k][0].length) * 3; };
  if ([seeAng('calm'), seeAng('heavy'), seeAng('talk'), seeAng('rest')].join(',') !== '0,-9,0,6') throw new Error('burnout-prevention: seesaw');
  var boSee = function (a, k) {
    DEM.forEach(function (d, j) { if (SEE[k][0].indexOf(j) >= 0) a.show('pd3-bo-dk' + j); else a.hide('pd3-bo-dk' + j); });
    RES.forEach(function (d, j) { if (SEE[k][1].indexOf(j) >= 0) a.show('pd3-bo-rk' + j); else a.hide('pd3-bo-rk' + j); });
    a.css('pd3-bo-beam', 'transform', 'rotate(' + seeAng(k) + 'deg)');
  };
  var AREAS = [['業務量', 0], ['裁量', 0], ['報酬', 1], ['コミュニティ', 1], ['公正さ', 1], ['価値観', 1]];
  if (AREAS.filter(function (x) { return !x[1]; }).length !== 2) throw new Error('burnout-prevention: areas');
  var boSlot = function (a, k) { a.hide('pd3-bo-sig pd3-bo-six pd3-bo-rec pd3-bo-help'); if (k) a.show('pd3-bo-' + k); };
  var boDims = function (a, on) { a.rm('pd3-bo-d0 pd3-bo-d1 pd3-bo-d2', 'pd3-on'); if (on) a.add('pd3-bo-d0 pd3-bo-d1 pd3-bo-d2', 'pd3-on'); };
  var li = function (id, t, txt) { return '<div class="pd3-li ' + t + '" id="' + id + '">' + txt + '</div>'; };
  S.push({
    level: 'adv', id: 'burnout-prevention', title: '燃え尽きを防ぐ', pillar: '持続可能性', file: 'burnout.md',
    tag: '燃え尽きは、<b>要求</b>が<b>リソース</b>を上回る状態が数か月続くと進みます。早期のサインに気づき、仕事を直し、意図して回復し、助けを求めるべきタイミングを知りましょう。',
    code: boCode.join('\n'),
    html:
      I('pd3-bo-dims', 20, 46, '<span class="pd3-dim red" id="pd3-bo-d0">疲弊</span><span class="pd3-dim amber" id="pd3-bo-d1">シニシズム</span>' +
        '<span class="pd3-dim purple" id="pd3-bo-d2">効力感の低下</span>', { w: 440, cls: 'hidden' }) +
      fig('pd3-bo-leila', 40, 286, 'Leila', 'プロジェクトリード', 'blue hidden') +
      fig('pd3-bo-omar', 140, 286, 'Omar', 'Leila の上司', 'amber pd3-mgr hidden') +
      bub('pd3-bo-by', 16, 196, 196, 'bl', 'blue') +
      I('pd3-bo-ss', 240, 104, '<div class="pd3-beam" id="pd3-bo-beam">' +
          '<div class="pd3-stk pd3-stl">' + DEM.map(function (d, j) { return '<span class="pd3-ck red hidden" id="pd3-bo-dk' + j + '">' + d + '</span>'; }).join('') + '</div>' +
          '<div class="pd3-stk pd3-str">' + RES.map(function (d, j) { return '<span class="pd3-ck green hidden" id="pd3-bo-rk' + j + '">' + d + '</span>'; }).join('') + '</div>' +
          '<div class="pd3-plank"></div></div>' +
        '<div class="pd3-pivot"></div><span class="pd3-sl pd3-sll">要求</span><span class="pd3-sl pd3-slr">リソース</span>',
        { w: 230, h: 250, cls: 'pd3-see hidden' }) +
      I('pd3-bo-ch', 480, 46, '<div class="hd">週ごとのエネルギー · 例示</div><div class="pd3-plot"><div class="pd3-warn"></div><span class="pd3-wl">50 未満：警告ゾーン</span>' +
        BO_W.map(function (v, k) {
          return '<div class="pd3-col"><div class="pd3-wb hidden" id="pd3-bo-w' + k + '"><div class="pd3-wf ' + boTone(v) + '" id="pd3-bo-wf' + k + '"><b>' + v + '</b></div></div><i>W' + (k + 1) + '</i></div>';
        }).join('') + '</div>', { w: 300, h: 196, cls: 'card gray hidden' }) +
      I('pd3-bo-sig', 480, 254, '<div class="hd">早期の警告サイン</div>' +
        li('pd3-bo-s0', 'red', '週末に休んでも回復しない') + li('pd3-bo-s1', 'amber', '「何の意味があるの？」') + li('pd3-bo-s2', 'purple', '小さなミスが増える'),
        { w: 300, h: 130, cls: 'card red hidden' }) +
      I('pd3-bo-six', 480, 254, '<div class="hd">6 つの領域 · ズレはどこ？</div><div class="pd3-six">' + AREAS.map(function (x, k) {
        return '<span class="' + (x[1] ? 'green' : 'red') + '" id="pd3-bo-a' + k + '"><i>' + (x[1] ? '✓' : '✗') + '</i>' + x[0] + '</span>';
      }).join('') + '</div>', { w: 300, h: 130, cls: 'card amber hidden' }) +
      I('pd3-bo-rec', 480, 254, '<div class="hd">意図して回復する</div>' +
        li('pd3-bo-r0', 'green', '切り離し：18:30 にノート PC を閉じる') + li('pd3-bo-r1', 'green', '休息：散歩、きちんとした休憩') + li('pd3-bo-r2', 'green', '熟達：木曜の陶芸教室'),
        { w: 300, h: 130, cls: 'card green hidden' }) +
      I('pd3-bo-help', 480, 254, '<div class="hd">助けを求めるタイミング</div>' +
        li('pd3-bo-h0', 'amber', 'サインが数週間続く、睡眠や気分に影響') + li('pd3-bo-h1', 'blue', '医師 · カウンセラー · EAP') + li('pd3-bo-h2', 'red', '安全でないと感じたら？ 今すぐ緊急の助けを'),
        { w: 300, h: 130, cls: 'card blue hidden' }) +
      moral('pd3-bo-moral', '要求とリソースのバランスを取る：早めに、意図して、一緒に'),
    steps: [
      { line: boAt('（WHO ICD-11', 'には分類されない', '3 つのサイン', '- 疲弊', '- シニシズム', '- 効力感の低下'), say: 'WHO は燃え尽き（バーンアウト）を、3 つの要素からなる<b>仕事に関連した</b>状態と説明しています。疲弊、シニシズム（冷笑的な態度）、そして効力感の低下です。', run: function (a) {
        a.show('pd3-bo-dims pd3-bo-leila');
        [0, 1, 2].forEach(function (k) { a.later(k * 350, function () { a.flash('pd3-bo-d' + k); }); });
      }, wait: 3400 },
      { line: boAt('# 要求 vs', '要求：', 'リソース：'), say: 'シーソーを思い浮かべてください。片側に<b>要求</b>、反対側に<b>リソース</b>です。第 1 週の Leila はバランスが取れていて、エネルギーは 82 です。', run: function (a) {
        a.show('pd3-bo-ss pd3-bo-ch'); boSee(a, 'calm'); boWeeks(a, 1); mood(a, 'pd3-bo-leila', 'hap');
        talk(a, 'pd3-bo-by', '「忙しいけど、このプロジェクトは大好き」');
      }, wait: 3400 },
      { line: boAt('- 要求 > リソース'), say: 'やがて要求が積み重なります。常時オンのチャット、不明確な優先順位です。夜も働くので<b>回復</b>の時間がなくなります。エネルギーは週ごとに減っていきます。', run: function (a) {
        boSee(a, 'heavy'); mood(a, 'pd3-bo-leila', null);
        [2, 3, 4].forEach(function (n, k) { a.later(k * 450, function () { boWeeks(a, n); }); });
        talk(a, 'pd3-bo-by', '「週末に追いつけばいい」');
      }, wait: 3800 },
      { line: boAt('# 早期の警告', '- 週末に休んでも', '- 「何の意味があるの', '- 小さなミスが増え'), say: '第 5 週と第 6 週で<b>警告ゾーン</b>に入ります。週末に休んでも回復せず、冷めた気持ちになり、小さなミスが増えてきます。', run: function (a) {
        boWeeks(a, 6); boSlot(a, 'sig'); boDims(a, true); mood(a, 'pd3-bo-leila', 'sad');
        [0, 1, 2].forEach(function (k) { a.later(k * 350, function () { a.flash('pd3-bo-s' + k); }); });
        talk(a, 'pd3-bo-by', '「何の意味があるの？ 終わりがない」');
      }, wait: 3800 },
      { line: boAt('# 6 つの領域', '業務量 · 裁量', 'コミュニティ · 公正さ', '- ズレを見つけ'), say: '仕事生活の<b>6 つの領域</b>を確認します。Leila のズレは<b>業務量</b>と<b>裁量</b>にあり、価値観やチームにはありません。', run: function (a) {
        boSlot(a, 'six'); boDims(a, false);
        a.later(400, function () { a.flash('pd3-bo-a0'); a.flash('pd3-bo-a1'); });
      }, wait: 3600 },
      { line: boAt('- 優先順位と返信時間'), say: '本人だけでなく<b>仕事</b>を直します。Leila は早めに Omar に相談し、優先順位トップ 3 と返信時間を合意します。要求が減り、裁量が増えます。', run: function (a) {
        a.show('pd3-bo-omar'); boSee(a, 'talk'); boSlot(a, null);
        talk(a, 'pd3-bo-by', '「私の優先順位トップ 3 を決めて、チャットは 9 時から 6 時だけにできますか？」');
        a.later(900, function () { mood(a, 'pd3-bo-omar', 'hap'); mood(a, 'pd3-bo-leila', null); });
      }, wait: 3800 },
      { line: boAt('# 意図して回復する', '- 業務時間外は切り離し'), say: 'Leila は<b>意図して回復</b>します。業務時間外は仕事から離れ、しっかり休み、得意な趣味を楽しみます。リソースが要求を上回ります。', run: function (a) {
        boSee(a, 'rest'); boSlot(a, 'rec');
        [0, 1, 2].forEach(function (k) { a.later(k * 350, function () { a.flash('pd3-bo-r' + k); }); });
        talk(a, 'pd3-bo-by', '「18:30 にノート PC を閉じる。木曜は陶芸」');
      }, wait: 3600 },
      { line: boAt('- 小さな変化'), say: 'エネルギーは 50、そして 59 と回復していきます。回復には<b>数週間</b>かかるので、小さな変化を続ける必要があります。', run: function (a) {
        a.later(300, function () { boWeeks(a, 7); }); a.later(900, function () { boWeeks(a, 8); });
        mood(a, 'pd3-bo-leila', 'hap');
        talk(a, 'pd3-bo-by', '「少しずつ自分らしさが戻ってきた」');
      }, wait: 3400 },
      { line: boAt('# 助けを求めるタイミング', '- サインが数週間続く', '- 医師、カウンセラー', '- 安全でないと感じたら', '（一般的な教育情報'), say: 'サインが数週間続く場合や、睡眠や気分に影響が出ている場合は、<b>医師、カウンセラー</b>、または EAP に相談してください。安全でないと感じたときは、今すぐ<b>緊急</b>の助けを求めてください。', run: function (a) {
        boSlot(a, 'help'); a.hide('pd3-bo-by');
        [0, 1, 2].forEach(function (k) { a.later(k * 350, function () { a.flash('pd3-bo-h' + k); }); });
      }, wait: 4000 },
      { say: '要求とリソースのバランスを取りましょう。<b>早めに</b>、意図して、そしてマネージャーと一緒に。', run: function (a) {
        a.show('pd3-bo-moral');
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'task-systems': {
      facts: [
        ['GTD', 'David Allen の『Getting Things Done』（2001 年）：収集、見極め、整理、振り返り（見直し）、実行'],
        ['オープンループ', '頭の中に抱えている未完了の約束ごと。未完了の目標に関する研究では、計画を書き出すと気がかりが和らぐ可能性が示されています'],
        ['2 分ルール', '次の行動が 2 分未満で済むなら、管理するより実行したほうが早い'],
        ['次の行動', '目に見える、具体的な次の一歩。「オフサイト」ではなく「日程について Lee に電話する」'],
        ['コンテキスト', '次の行動を場所や道具でまとめる人もいます（@computer、@phone、@errands）'],
        ['ツール', '紙、メモアプリ、タスクアプリのどれでも機能します。ツールよりも見直しの習慣のほうが大切です']
      ],
      pitfalls: [
        'インボックスが多すぎて（メール、チャット、付箋、3 つのアプリ）、どれも空にならない。',
        'プロジェクトを次の行動（「Ana にサイトマップをメールする」）ではなく、タスク（「Web サイト」）として書く。',
        '「やれたらいいな」の項目をカレンダーに入れる。カレンダーは日時が決まったものだけに使う。',
        '週次の見直しを飛ばす。リストが古くなり、信頼できなくなる。',
        '作業をせずに、ツールの調整ばかり延々と続ける。'
      ],
      uses: [
        '散らかったメールの受信箱を 1 日 1 回ゼロにする。',
        '任せた仕事について、チームの「連絡待ち」リストを運用する。',
        '新しい職場で働き始めたとき：最初の 1 週間に聞いたことをすべて収集する。',
        '家庭の大きなプロジェクト（引っ越し）を次の行動に分解する。'
      ],
      interview: [
        { q: 'すべてが緊急に感じられるとき、どのように仕事を管理しますか？', a: 'すべてを 1 つのインボックスに収集し、各項目を次の行動に落とし込み、日時が決まったものはカレンダーに入れ、毎週見直します。そうすることで、全体像を把握したうえで大事なことを選べます。' },
        { q: 'プロジェクトと次の行動の違いは何ですか？', a: 'プロジェクトは、2 つ以上のステップを必要とする成果のことです。次の行動は、今すぐできる具体的な 1 つのステップです。進行中のプロジェクトには、必ず次の行動が 1 つあるべきです。' }
      ]
    },
    'procrastination': {
      facts: [
        ['定義', 'Piers Steel（2007 年）：損をすると予想しながらも、やるつもりの行動を自ら遅らせること'],
        ['気分の修復', 'Sirois & Pychyl（2013 年）：先延ばしは、嫌な気分からの短期的な解放と引き換えに、長期的な目標を犠牲にする'],
        ['時間的動機づけ理論（Temporal Motivation Theory）', 'Steel & König（2006 年）：動機づけは期待と価値によって高まり、衝動性と遅延によって下がる'],
        ['if–then プラン', 'Gollwitzer の実行意図：「状況 X になったら、Y をする」と決めておくと始めやすくなる'],
        ['誘惑の抱き合わせ（Temptation bundling）', 'Milkman らの研究：退屈なタスクをしている間だけ、ごほうびを楽しむ'],
        ['自分を許す', 'Wohl, Pychyl & Bennett（2010 年）：先延ばしした自分を許した学生は、次の試験の前に先延ばしが少なかった']
      ],
      pitfalls: [
        '自分を怠け者と呼ぶ。恥の感情が嫌な気分を増やし、悪循環を強める。',
        '「やる気が出る」のを待つ。やる気は始めた後についてくることが多く、その逆ではない。',
        '大きくてあいまいな最初の一歩（「レポートを書く」）。',
        '締め切りだけに頼る。パニックは効くが、品質と睡眠を犠牲にする。',
        '公式を厳密な数式として扱う。これは考えるための道具であり、測定ではない。'
      ],
      uses: [
        '気が重いメールを書き始める：5 分間、最初の 1 行だけを書く。',
        '勉強：友人と一緒に勉強する予定を入れて、より近い締め切りを作る。',
        '事務作業：お気に入りのプレイリストと組み合わせる。',
        '集中する時間帯は、スマホを別の部屋に置くか、アプリのタイマーを使う。'
      ],
      interview: [
        { q: '先延ばしは時間管理の問題ですか？', a: 'ほとんどの場合、違います。研究では感情調整の問題とされています。タスクがもたらす気分のせいで、そのタスクを避けるのです。対策は計画だけでなく、気持ちと最初の一歩にも向けます。' },
        { q: '大きなレポートを先延ばしし続けています。何を変えますか？', a: '最初の一歩を 10 分に縮め、誰かとミニ締め切りを設定し、if–then プランで始め方を自動化し、主な気を散らすものを取り除きます。つまずいたときは自分を責めずに許します。' }
      ]
    },
    'burnout-prevention': {
      facts: [
        ['WHO ICD-11', '燃え尽き（バーンアウト）は「職業上の現象」（QD85）であり、病気には分類されない：疲弊、心理的距離またはシニシズム、職務上の効力感の低下'],
        ['Maslach Burnout Inventory', '最もよく使われる研究用の尺度で、同じ 3 つの次元に基づく'],
        ['仕事生活の 6 つの領域', 'Maslach & Leiter：業務量、裁量、報酬、コミュニティ、公正さ、価値観。ズレがあると燃え尽きを予測できる'],
        ['仕事の要求度–資源モデル（Job Demands–Resources model）', 'Bakker & Demerouti：高い要求はエネルギーを消耗させる。リソース（支援、自律性、フィードバック）はエネルギーを守り、意欲を高める'],
        ['リカバリー経験', 'Sonnentag & Fritz：休みの間の心理的距離（仕事から離れること）、リラックス、熟達、コントロール'],
        ['重なる時間', '燃え尽きのサインはうつ病などの状態と重なるため、専門家による確認が重要です']
      ],
      pitfalls: [
        '燃え尽きを個人の弱さとして扱い、業務量はそのままでヨガを足すだけにする。',
        '数か月の過負荷を休暇で解決しようと待つ。効果は数週間で薄れることが多い。',
        '夜もチャットやメールで「常時オン」のままでいる。',
        'すでに疲れ切るまで、マネージャーに隠しておく。',
        '自己診断する。続く気分の落ち込みや睡眠の問題には専門家が必要。'
      ],
      uses: [
        '毎月の 1on1：「6 つの領域のうち、今いちばんつらいのはどれ？」',
        'チームの返信時間と優先順位トップ 3 のリストを合意する。',
        '大きなリリースの後は、次のプロジェクトだけでなく回復の計画も立てる。',
        '同僚のサインに気づき、支援（EAP、人事、医師）につなぐ。'
      ],
      interview: [
        { q: '長くハードなプロジェクトで、燃え尽きをどう防ぎますか？', a: '要求とリソースのバランスに気を配ります。優先順位と返信時間を合意し、回復の時間を守り、早期のサインを確認し、業務量の問題は抱え込まずに早めにマネージャーに相談します。' },
        { q: 'チームメンバーが数週間にわたって疲れ切り、冷めた様子です。どうしますか？', a: '個別に話し、決めつけずに耳を傾け、何が助けになるかを尋ね、一緒に業務量を見直し、EAP や医師などの支援をやさしく勧めます。安全でない様子なら、緊急の助けを得られるよう手助けします。' }
      ]
    }
  });
})();
