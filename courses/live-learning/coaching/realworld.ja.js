/* Coaching & Mentoring track — Real world lessons (level 'pro'): a coaching session end to end,
 * peer coaching circles, measuring growth.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates (0-indexed, looked up by text with `at`, which throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or fast-forward lands on the same picture as live playback.
 * People are simple schematic SVG figures; all names are fictional.
 * CSS: realworld.css (every class and id prefixed co4-). */
(function () {
  'use strict';
  var I = LL.item;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };

  /* step line lookup: at('text a', 'text b') -> index (or array of indexes) of the first note line containing each text */
  var finder = function (lines, who) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error('coaching realworld ' + who + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };

  /* show exactly the ids in `on` (space separated) among the toggleable ids `all` */
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var avg = function (arr) { return sum(arr) / arr.length; };
  var fmt1 = function (v) { return (Math.round(v * 10) / 10).toFixed(1); };

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad) ---- */
  var FIG = '<svg class="co4-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="co4-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="co4-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="co4-eye" cx="27" cy="18.5" r="1.8"/><circle class="co4-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="co4-mo co4-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="co4-mo co4-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="co4-mo co4-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b><small id="' + id + '-r">' + (role || '') + '</small>', { w: 64, cls: 'co4-fig ' + (cls || 'gray') + ' hidden' });
  };
  var mood = function (a, id, m) { a.rm(id, 'co4-hap co4-sad'); if (m) a.add(id, 'co4-' + m); };
  /* speech bubble; tail: bl / br (down-left / down-right) */
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'co4-bub co4-' + tail + ' ' + (cls || 'gray') + ' hidden' }); };

  var S = [];

  /* ======================= 1. A coaching session, end to end ======================= */
  var csCode = [
    '# コーチングセッション · 45 分',
    '契約：時間、守秘、役割',
    '目標：「今日は何を持ち帰りたいですか？」',
    '現状：「今、何が起きていますか？」（事実、1–10 のスケール）',
    '選択肢：「何ができますか？ ほかには？」',
    '意志：「何を、いつまでにやりますか？」',
    'クロージング：自信度 1–10 +「何が役に立ちましたか？」',
    '',
    '# コーチの習慣',
    '- 一番話すのはコーチー。コーチは 3 分の 1 以下',
    '- 短い質問を 1 回に 1 つ',
    '- 沈黙を許す：考えている時間',
    '- 助言は許可を得てから：「アイデアを 1 つ提案してもいいですか？」',
    '',
    '# セッションの後',
    '- 行動はコーチー自身が書く',
    '- コーチのメモ：合意事項を書き、診断は書かない',
    '- 次回は「どうなりましたか？」から始める'
  ];
  var csAt = finder(csCode, 'coaching-session');
  /* phases: [label, minutes, tone, coach talk minutes] */
  var CS_PH = [
    ['契約', 4, 'gray', 2],
    ['目的', 8, 'blue', 1],
    ['現状', 12, 'purple', 2],
    ['選択肢', 10, 'amber', 2],
    ['意志', 8, 'green', 1],
    ['締め', 3, 'gray', 1]
  ];
  var CS_MIN = sum(CS_PH.map(function (p) { return p[1]; }));
  var CS_TALK = sum(CS_PH.map(function (p) { return p[3]; }));
  /* cumulative share of coach talk after phase n, in % */
  var csPct = function (n) {
    var part = CS_PH.slice(0, n + 1);
    return Math.round(100 * sum(part.map(function (p) { return p[3]; })) / sum(part.map(function (p) { return p[1]; })));
  };
  var CS_CONF = [4, 8];   /* confidence before / after */
  if (CS_MIN !== 45 || CS_TALK !== 9 || csPct(CS_PH.length - 1) !== 20 || csPct(0) !== 50) throw new Error('coaching-session: phase data');
  var CS_OPT = [
    ['金曜日にアジェンダを送る', 'Leo'],
    ['各議題にタイムボックスを設定', 'Leo'],
    ['Sara に議題を 1 つ進行してもらう', 'Leo'],
    ['最後に 2 分間の一巡：「リスクはありますか？」', 'Mina のアイデア · 押し付けずに提案']
  ];
  var CS_PICK = [0, 1, 2];
  var CS_ALL = ['co4-a-tl', 'co4-a-coach', 'co4-a-leo', 'co4-a-bc', 'co4-a-bl', 'co4-a-ct', 'co4-a-goal', 'co4-a-scale',
    'co4-a-opt', 'co4-a-will', 'co4-a-sil', 'co4-a-talk', 'co4-a-msg', 'co4-a-notes', 'co4-a-moral'];
  var CS_BASE = 'co4-a-tl co4-a-coach co4-a-leo co4-a-talk';
  var csPhase = function (a, n) {
    CS_PH.forEach(function (p, k) {
      if (k === n) a.add('co4-a-p' + k, 'co4-now'); else a.rm('co4-a-p' + k, 'co4-now');
      if (k < n) a.add('co4-a-p' + k, 'co4-done'); else a.rm('co4-a-p' + k, 'co4-done');
    });
    var c = csPct(Math.min(n, CS_PH.length - 1));
    a.text('co4-a-tk', 'これまでの発話時間 · コーチ <b>' + c + '%</b> · Leo <b>' + (100 - c) + '%</b>');
    a.css('co4-a-tkc', 'width', c + '%');
  };
  var csScale = function (a, v, label) {
    range(10).forEach(function (k) { if (k < v) a.add('co4-a-k' + k, 'co4-on'); else a.rm('co4-a-k' + k, 'co4-on'); });
    a.text('co4-a-scl', label);
  };
  var csOpts = function (a, n, pick) {
    CS_OPT.forEach(function (o, k) {
      if (k < n) a.rm('co4-a-o' + k, 'co4-gone'); else a.add('co4-a-o' + k, 'co4-gone');
      if (pick && CS_PICK.indexOf(k) >= 0) a.add('co4-a-o' + k, 'co4-pick'); else a.rm('co4-a-o' + k, 'co4-pick');
    });
  };
  var csSay = function (a, c, l) { a.text('co4-a-bc', '<small>Mina · コーチ</small>' + c); a.text('co4-a-bl', '<small>Leo</small>' + l); };
  S.push({
    level: 'pro', id: 'coaching-session', title: 'コーチングセッションの始めから終わりまで', pillar: '実践', file: 'session.md',
    tag: '契約、次に <b>GROW</b>、そして明確なクロージング。考える部分の大半をコーチーが担う、45 分のセッション全体です。',
    code: csCode.join('\n'),
    html: I('co4-a-tl', 30, 12, CS_PH.map(function (p, k) {
      return '<span id="co4-a-p' + k + '" class="co4-ph ' + p[2] + '" style="flex-grow:' + p[1] + '"><b>' + p[0] + '</b><small>' + p[1] + ' min</small></span>';
    }).join(''), { w: 620, cls: 'co4-tl hidden' }) +
      fig('co4-a-coach', 44, 290, 'Mina', 'コーチ', 'purple') +
      fig('co4-a-leo', 692, 290, 'Leo', '新任チームリーダー', 'blue') +
      bub('co4-a-bc', 30, 214, 320, 'bl', 'purple') +
      bub('co4-a-bl', 450, 214, 320, 'br', 'blue') +
      I('co4-a-ct', 150, 70, '<div class="hd">契約 · 最初に合意</div><div class="co4-chips">' +
        '<span class="chip gray">⏱ ' + CS_MIN + ' 分</span><span class="chip purple">🔒 守秘</span><span class="chip blue">テーマはあなたが選ぶ · 私は質問する</span></div>', { w: 500, cls: 'card gray hidden' }) +
      I('co4-a-goal', 150, 70, '<div class="hd">今日の目標</div><div class="co4-big">月曜日の計画会議を<b>時間どおりに終える</b>ためのプラン</div>', { w: 500, cls: 'card blue hidden' }) +
      I('co4-a-scale', 150, 70, '<div class="hd" id="co4-a-scl"></div><div class="co4-scale">' + range(10).map(function (k) {
        return '<span id="co4-a-k' + k + '">' + (k + 1) + '</span>';
      }).join('') + '</div>', { w: 500, cls: 'card purple hidden' }) +
      I('co4-a-opt', 90, 58, '<div class="hd">選択肢 · Leo のリスト</div><div class="co4-grid">' + CS_OPT.map(function (o, k) {
        return '<div id="co4-a-o' + k + '" class="co4-opt co4-gone' + (k === 3 ? ' co4-idea' : '') + '"><i>' + (k + 1) + '</i><span>' + o[0] + '<em>' + o[1] + '</em></span></div>';
      }).join('') + '</div>', { w: 620, cls: 'card amber hidden' }) +
      I('co4-a-will', 90, 58, '<div class="hd">意志 · Leo のコミットメント</div><div class="co4-grid">' +
        '<div class="field"><i>何を</i><b>アジェンダ + タイムボックス。議題 3 は Sara が進行</b></div>' +
        '<div class="field"><i>いつ</i><b>金曜 16 時にアジェンダを送付</b></div>' +
        '<div class="field"><i>最初の一歩</i><b>今日 Sara に頼む</b></div>' +
        '<div class="field"><i>サポート</i><b>次回のセッションで Mina が確認</b></div></div>', { w: 620, cls: 'card green hidden' }) +
      I('co4-a-sil', 300, 186, '… 5 秒の沈黙 …', { w: 200, cls: 'co4-tag gray hidden' }) +
      I('co4-a-talk', 170, 318, '<div class="co4-tkc" id="co4-a-tk"></div><div class="co4-tbar"><i id="co4-a-tkc"></i><em style="left:33%">目安：3 分の 1 以下</em></div>', { w: 460, cls: 'co4-talk hidden' }) +
      I('co4-a-msg', 30, 64, '<div class="hd">Leo → Mina · その日の夜</div>' +
        '<div class="co4-li">「私の行動：<b>金曜 16 時</b>にアジェンダを送る、各議題にタイムボックスを設定、議題 3 は Sara が進行。」</div>' +
        '<div class="co4-li">「最初の一歩は完了：Sara が引き受けてくれました。」</div>', { w: 360, cls: 'card blue hidden' }) +
      I('co4-a-notes', 410, 64, '<div class="hd">Mina のメモ · 短く</div>' +
        '<div class="co4-li co4-yes">✓ 合意：Leo の 3 つの行動、金曜日まで</div>' +
        '<div class="co4-li co4-yes">✓ 自信度 ' + CS_CONF[0] + ' → ' + CS_CONF[1] + '</div>' +
        '<div class="co4-li co4-no">✗ 「Leo はファシリテーションが下手」— メモには書かない</div>' +
        '<div class="co4-li">次回の始まり：「どうなりましたか？」</div>', { w: 360, cls: 'card purple hidden' }) +
      moral('co4-a-moral', '本人の目標、本人の思考、本人の行動 — コーチは構造を支える'),
    steps: [
      { line: csAt('# コーチングセッション', '契約：'), say: 'コーチングの前に、短い<b>契約</b>を交わします。時間はどれくらいか、何を秘密にするか、誰が何をするか。', run: function (a) {
        csPhase(a, 0);
        csSay(a, '「時間は 45 分です。話した内容は 2 人の間だけにとどめます。テーマはあなたが選んでください。私は主に質問をします。」', '「いいですね。」');
        mood(a, 'co4-a-leo', null);
        paint(a, CS_ALL, CS_BASE + ' co4-a-ct co4-a-bc co4-a-bl');
      }, wait: 4000 },
      { line: csAt('目標：'), say: '<b>目標</b>：Leo は<b>今日</b>何を持ち帰りたいのでしょうか？ 明確な目標がセッションの焦点を保ちます。', run: function (a) {
        csPhase(a, 1);
        csSay(a, '「今日は何を持ち帰りたいですか？」', '「月曜日の計画会議のプランです。いつも 30 分オーバーしてしまうんです。」');
        mood(a, 'co4-a-leo', null);
        paint(a, CS_ALL, CS_BASE + ' co4-a-goal co4-a-bc co4-a-bl');
      }, wait: 4000 },
      { line: csAt('現状：', '- 短い質問を'), say: '<b>現状</b>：まず事実、次に <b>1–10 のスケール</b>。Leo の自信度は ' + CS_CONF[0] + '.', run: function (a) {
        csPhase(a, 2);
        csSay(a, '「今はどうなっていますか？ 1–10 で、会議を進める自信はどれくらいですか？」', '「だいたい ' + CS_CONF[0] + '。結局、私がほとんど話してしまうんです。」');
        csScale(a, CS_CONF[0], 'Leo の今日の自信度： ' + CS_CONF[0] + ' / 10');
        mood(a, 'co4-a-leo', 'sad');
        paint(a, CS_ALL, CS_BASE + ' co4-a-scale co4-a-bc co4-a-bl');
      }, wait: 4000 },
      { line: csAt('- 沈黙を許す'), say: 'Mina は「ほかには？」と尋ね、そして<b>待ちます</b>。沈黙の中で、Leo は新しいことに気づきます。', run: function (a) {
        csPhase(a, 2);
        csSay(a, '「ほかに何が起きていますか？」', '「……実は、会議の前にアジェンダを送ったことが一度もないんです。」');
        csScale(a, CS_CONF[0], 'Leo の今日の自信度： ' + CS_CONF[0] + ' / 10');
        mood(a, 'co4-a-leo', null);
        paint(a, CS_ALL, CS_BASE + ' co4-a-scale co4-a-bc co4-a-sil');
        a.later(1400, function () { a.show('co4-a-bl'); a.flash('co4-a-bl'); });
      }, wait: 4200 },
      { line: csAt('選択肢：'), say: '<b>選択肢</b>：Leo は試せることを挙げていきます。「ほかには？」で 3 つ目のアイデアが出てきます。', run: function (a) {
        csPhase(a, 3);
        csSay(a, '「何を試せそうですか？ …他には？」', '「アジェンダを早めに送る。議題ごとにタイムボックスを設ける。Sara に 1 つ進行してもらうのもいいかも。」');
        mood(a, 'co4-a-leo', null);
        csOpts(a, 1, false);
        paint(a, CS_ALL, CS_BASE + ' co4-a-opt co4-a-bc co4-a-bl');
        a.later(500, function () { csOpts(a, 2, false); });
        a.later(1000, function () { csOpts(a, 3, false); });
      }, wait: 4000 },
      { line: csAt('- 助言は許可を得てから'), say: 'Mina にもアイデアがあります。そこでまず<b>許可を求め</b>、それが合うかどうかは Leo が決めます。', run: function (a) {
        csPhase(a, 3);
        csSay(a, '「アイデアを 1 つ提案してもいいですか？ 最後に『リスクはありますか？』と短く一巡するチームもあります。」', '「それは後でかな。今は最初の 3 つがしっくりきます。」');
        csOpts(a, 4, false);
        paint(a, CS_ALL, CS_BASE + ' co4-a-opt co4-a-bc co4-a-bl');
        a.flash('co4-a-o3');
      }, wait: 4200 },
      { line: csAt('意志：', '- 行動はコーチー自身が'), say: '<b>意志</b>：どの選択肢を、いつまでに、最初の一歩は何か。Leo は 3 つを選び、自分の言葉で言い表します。', run: function (a) {
        csPhase(a, 4);
        csSay(a, '「どれを、いつまでにやりますか？」', '「アジェンダは金曜 16 時に送ります。議題ごとにタイムボックスを設けます。Sara には今日頼みます。」');
        mood(a, 'co4-a-leo', 'hap');
        paint(a, CS_ALL, CS_BASE + ' co4-a-will co4-a-bc co4-a-bl');
      }, wait: 4000 },
      { line: csAt('クロージング：', '- 一番話すのはコーチー'), say: '<b>クロージング</b>：自信度は ' + CS_CONF[0] + ' から ' + CS_CONF[1] + 'に上がりました。Mina が話したのは全体の <b>' + csPct(CS_PH.length - 1) + '%</b> だけ。3 分の 1 を大きく下回ります。', run: function (a) {
        csPhase(a, 5);
        csSay(a, '「今の自信度は 1–10 でどれくらいですか？ 今日は何が役に立ちましたか？」', '“' + CS_CONF[1] + '。声に出して話したことです。自分のプランが自分の耳に聞こえました。”');
        csScale(a, CS_CONF[1], '自信度： ' + CS_CONF[0] + ' → ' + CS_CONF[1] + ' / 10');
        mood(a, 'co4-a-leo', 'hap');
        paint(a, CS_ALL, CS_BASE + ' co4-a-scale co4-a-bc co4-a-bl');
      }, wait: 4200 },
      { line: csAt('# セッションの後', '- コーチのメモ', '- 次回は'), say: 'セッションの後：Leo は自分の行動を書き留めます。Mina がメモするのは<b>合意事項であって、評価ではありません</b>。次回は「どうなりましたか？」から始めます。', run: function (a) {
        csPhase(a, CS_PH.length);
        mood(a, 'co4-a-leo', 'hap');
        paint(a, CS_ALL, 'co4-a-tl co4-a-coach co4-a-leo co4-a-msg co4-a-notes co4-a-moral');
      }, wait: 4400 }
    ]
  });

  /* ======================= 2. Peer coaching circles ======================= */
  var pcCode = [
    '# ピアコーチングサークル · 6 人、60 分',
    '役割は交代制：発表者、コーチ、タイムキーパー',
    'グラウンドルール：守秘、助言ではなく質問',
    '',
    '# 1 ラウンド · 25 分',
    '1. 発表者が実際の課題を共有（5 分）',
    '2. 明確化の質問：事実のみ（5 分）',
    '3. コーチングの質問：オープンに、助言なし（10 分）',
    '4. 発表者が振り返り、行動を 1 つ選ぶ（5 分）',
    '',
    '# The meeting',
    '- チェックイン：前回の行動を確認（10 分）',
    '- 2 ラウンド → 1 回のミーティングで発表者は 2 人',
    '- 全員が 1 サイクルに 1 回発表',
    '',
    '# なぜ効くのか',
    '- 多くの視点、上下関係なし、低コスト',
    '- 全員が実際の問題でコーチングを練習',
    '- 信頼が育つのは、サークルが安全なとき'
  ];
  var pcAt = finder(pcCode, 'peer-coaching');
  var PC_ROUND = [['共有', 5], ['見極め', 5], ['コーチング', 10], ['内省する', 5]];
  var PC_RMIN = sum(PC_ROUND.map(function (r) { return r[1]; }));
  var PC_CHECK = 10, PC_PER = 2;
  var PC_MEET = PC_CHECK + PC_PER * PC_RMIN;
  /* peers: [name, x, y] — seated around the table */
  var PC_P = [['Ana', 110, 26], ['Ben', 360, 26], ['Chiara', 466, 160], ['Dev', 360, 294], ['Emi', 110, 294], ['Farah', 8, 160]];
  var PC_CYCLE = PC_P.length / PC_PER;
  if (PC_RMIN !== 25 || PC_MEET !== 60 || PC_CYCLE !== 3) throw new Error('peer-coaching: timing data');
  var PC_ALL = ids('co4-b-p', PC_P.length).concat(['co4-b-tbl', 'co4-b-side', 'co4-b-act', 'co4-b-moral']);
  var PC_BASE = ids('co4-b-p', PC_P.length).join(' ') + ' co4-b-tbl co4-b-side';
  /* roles: presenter index, timekeeper index; everyone else coaches */
  var pcRoles = function (a, pr, tk) {
    PC_P.forEach(function (p, k) {
      var r = k === pr ? ['発表者', 'amber'] : k === tk ? ['タイムキーパー', 'purple'] : ['コーチ', 'blue'];
      a.text('co4-b-p' + k + '-r', r[0]);
      tone(a, 'co4-b-p' + k, r[1]);
    });
  };
  var pcTimer = function (n) {
    var used = sum(PC_ROUND.slice(0, n + 1).map(function (r) { return r[1]; }));
    return '<div class="hd">1 ラウンド · ' + PC_RMIN + ' min</div>' + PC_ROUND.map(function (r, k) {
      return '<div class="co4-rr' + (k === n ? ' co4-now' : k < n ? ' co4-done' : '') + '"><i>' + (k + 1) + '</i><span>' + r[0] + '</span><b>' + r[1] + ' min</b></div>';
    }).join('') + '<div class="co4-rt">⏱ ' + used + ' / ' + PC_RMIN + ' min</div>';
  };
  var pcTable = function (a, who, html, cls) {
    a.text('co4-b-tbl', '<small>' + who + '</small><span>' + html + '</span>');
    tone(a, 'co4-b-tbl', cls || 'gray');
  };
  var pcSetup = function (a) { pcRoles(a, 0, 1); range(PC_P.length).forEach(function (k) { mood(a, 'co4-b-p' + k, null); }); };
  S.push({
    level: 'pro', id: 'peer-coaching', title: 'ピアコーチングサークル', pillar: 'グループ', file: 'peer-circle.md',
    tag: '6 人のピア、1 つの実際の課題、そして厳格なルール：<b>助言ではなく質問</b>。',
    code: pcCode.join('\n'),
    html: PC_P.map(function (p, k) { return fig('co4-b-p' + k, p[1], p[2], p[0], 'コーチ', 'blue'); }).join('') +
      I('co4-b-tbl', 128, 126, '', { w: 278, h: 150, cls: 'co4-table gray hidden' }) +
      I('co4-b-side', 548, 50, '', { w: 232, cls: 'card gray co4-side hidden' }) +
      I('co4-b-act', 146, 266, '', { w: 242, cls: 'co4-tag green hidden' }) +
      moral('co4-b-moral', '安全なピアのサークルは、1 人の問題を全員の練習に変える'),
    steps: [
      { line: pcAt('# ピアコーチングサークル', '役割は交代制'), say: '6 人のピアが 1 時間集まります。今日は <b>Ana が発表</b>し、<b>Ben が時間を管理</b>し、残りの 4 人がコーチを務めます。', run: function (a) {
        pcSetup(a);
        pcTable(a, 'サークル', '部屋に上司はいません。全員が対等な仲間です。');
        a.text('co4-b-side', '<div class="hd">役割 · 交代制</div>' +
          '<div class="co4-li amber"><b>発表者</b>は実際の課題を持ち込む</div>' +
          '<div class="co4-li blue"><b>コーチ</b>は質問する</div>' +
          '<div class="co4-li purple"><b>タイムキーパー</b>は時間とルールを守る</div>');
        paint(a, PC_ALL, PC_BASE);
      }, wait: 4000 },
      { line: pcAt('グラウンドルール'), say: '2 つの<b>グラウンドルール</b>が安全を生みます。話したことはサークルの中にとどめること、そして解決するのではなく質問すること。', run: function (a) {
        pcSetup(a);
        pcTable(a, 'グラウンドルール', '🔒 ここで話したことはここだけに。<br>❓ 質問はするが、解決はしない。', 'purple');
        a.text('co4-b-side', '<div class="hd">グラウンドルール</div>' +
          '<div class="co4-li co4-yes">✓ 守秘</div>' +
          '<div class="co4-li co4-yes">✓ 助言ではなく質問</div>' +
          '<div class="co4-li co4-yes">✓ スマホはしまい、時間どおりに始める</div>' +
          '<div class="co4-li co4-yes">✓ 実際の課題だけ</div>');
        paint(a, PC_ALL, PC_BASE);
      }, wait: 3800 },
      { line: pcAt('1. 発表者が実際の課題を共有'), say: 'ラウンドのステップ 1：Ana が<b>実際の</b>課題を 5 分で共有します。', run: function (a) {
        pcSetup(a);
        pcTable(a, 'Ana · 発表者', '「チームが締め切りを守れず、結局いつも私が自分で作業してしまうんです。」', 'amber');
        a.text('co4-b-side', pcTimer(0));
        paint(a, PC_ALL, PC_BASE);
        a.flash('co4-b-p0');
      }, wait: 4000 },
      { line: pcAt('2. 明確化の質問'), say: 'ステップ 2：<b>明確化</b>の質問。短く、事実に基づき、状況を理解するためのものです。', run: function (a) {
        pcSetup(a);
        pcTable(a, 'Chiara · Dev → Ana', '「チームは何人ですか？」·「いつからですか？」<br><em>「5 人です。春からです。」</em>', 'blue');
        a.text('co4-b-side', pcTimer(1));
        paint(a, PC_ALL, PC_BASE);
        a.send('co4-b-p2', 'co4-b-p0', '何人？');
        a.later(450, function () { a.send('co4-b-p3', 'co4-b-p0', 'いつから？'); });
      }, wait: 4000 },
      { line: pcAt('3. コーチングの質問'), say: 'ステップ 3：オープンな<b>コーチング</b>の質問は、Ana が考えるのを助けます。答えを手渡すのではありません。', run: function (a) {
        pcSetup(a);
        pcTable(a, 'Emi · Farah → Ana', '「『時間どおり』とはどんな状態ですか？」<br>「締め切りが遅れたとき、あなたは何をしていますか？」', 'blue');
        a.text('co4-b-side', pcTimer(2));
        paint(a, PC_ALL, PC_BASE);
        a.send('co4-b-p4', 'co4-b-p0', 'どんな状態…？');
        a.later(450, function () { a.send('co4-b-p5', 'co4-b-p0', '何をしている…？'); });
      }, wait: 4000 },
      { line: pcAt('グラウンドルール', '3. コーチングの質問'), say: 'Dev が助言をしてしまいます。タイムキーパーの Ben が、<b>質問の形に言い換える</b>よう促します。', run: function (a) {
        pcSetup(a);
        pcTable(a, 'Dev → Ben → Dev', '<s>「締め切りをもっと厳しくすべきです。」</s><br>Ben：「質問の形で言うと？」<br>Dev：「締め切りを全員のものと感じられるには、何が必要でしょう？」', 'red');
        a.text('co4-b-side', pcTimer(2));
        mood(a, 'co4-b-p3', 'sad');
        paint(a, PC_ALL, PC_BASE);
        a.send('co4-b-p1', 'co4-b-p3', '質問の形で？', 'bad');
        a.later(900, function () { mood(a, 'co4-b-p3', null); tone(a, 'co4-b-tbl', 'blue'); });
      }, wait: 4400 },
      { line: pcAt('4. 発表者が振り返り'), say: 'ステップ 4：Ana は気づいたことを振り返り、<b>行動を 1 つ</b>選びます。このラウンドにかかった時間は ' + PC_RMIN + ' 分。', run: function (a) {
        pcSetup(a);
        mood(a, 'co4-b-p0', 'hap');
        pcTable(a, 'Ana · 振り返り', '「私はタスクをすぐに引き取りすぎていました。私以外の誰も締め切りを自分のものにしていません。」', 'amber');
        a.text('co4-b-act', 'Ana の行動：手を出す前に「何が必要？」と尋ねる');
        a.text('co4-b-side', pcTimer(3));
        paint(a, PC_ALL, PC_BASE + ' co4-b-act');
      }, wait: 4200 },
      { line: pcAt('- チェックイン', '- 2 ラウンド', '- 全員が 1 サイクルに 1 回発表'), say: 'ミーティングはチェックイン + <b>2 ラウンド</b> = ' + PC_MEET + ' 分。役割は交代するので ' + PC_CYCLE + ' 回のミーティングで全員が 1 回ずつ発表します。', run: function (a) {
        pcRoles(a, 1, 2);
        range(PC_P.length).forEach(function (k) { mood(a, 'co4-b-p' + k, null); });
        pcTable(a, 'ラウンド 2', '次は Ben が発表し、Chiara が時間を管理します。', 'amber');
        a.text('co4-b-side', '<div class="hd">ミーティング · ' + PC_MEET + ' min</div>' +
          '<div class="co4-li">チェックイン ' + PC_CHECK + ' + 2 ラウンド × ' + PC_RMIN + '</div>' +
          '<div class="hd co4-hd2">サイクル · ' + PC_CYCLE + ' 回</div>' + range(PC_CYCLE).map(function (m) {
            return '<div class="co4-li' + (m === 0 ? ' co4-cur' : '') + '"><b>M' + (m + 1) + '</b> ' + PC_P[m * PC_PER][0] + ' · ' + PC_P[m * PC_PER + 1][0] + '</div>';
          }).join(''));
        paint(a, PC_ALL, PC_BASE);
        a.flash('co4-b-p1');
      }, wait: 4400 },
      { line: pcAt('# なぜ効くのか', '- 多くの視点', '- 全員が実際の問題で', '- 信頼が育つ'), say: '次のミーティングはチェックインから始まります。多くの視点、上下関係なし、そして実践の場 — <b>信頼</b>がそれを支え続けます。', run: function (a) {
        pcSetup(a);
        mood(a, 'co4-b-p0', 'hap');
        pcTable(a, '次のミーティング · チェックイン', 'Ana：「先に質問しました、2 回。1 つのタスクが期限どおりに戻ってきました。」', 'green');
        a.text('co4-b-side', '<div class="hd">効果がある理由</div>' +
          '<div class="co4-li">1 つの問題に 6 つの視点</div>' +
          '<div class="co4-li">上司がいない：自由に話せる</div>' +
          '<div class="co4-li">低コスト：1 時間と部屋 1 つ</div>' +
          '<div class="co4-li">全員のコーチングスキルが伸びる</div>');
        paint(a, PC_ALL, PC_BASE + ' co4-b-moral');
      }, wait: 4400 }
    ]
  });

  /* ======================= 3. Measuring growth ======================= */
  var mgCode = [
    '# 成長の測定 · Leo、12 週間',
    'ベースライン：今日、各目標領域を 1–10 で評価',
    '- 自己評価 + ミニ 360 度評価（3–5 人）',
    '- 両者の差は探る価値のあるもの',
    '',
    '# 2 種類のシグナルを追う',
    '先行指標：実行した行動、続けた習慣（毎週）',
    '遅行指標：周囲が気づくこと、成果',
    'Kirkpatrick：反応 → 学習 → 行動 → 成果',
    '',
    '# 6 週間ごとに振り返る',
    '- 同じ質問、同じ評価者',
    '- 見るのは傾向。1 つのスコアではない',
    '- エピソードを尋ねる：「何が変わったと感じましたか？」',
    '',
    '# 賢く読み取る',
    '- 自己評価は下がることがある：気づきが深まるため',
    '- 数字は会話の始まり。判定ではない',
    '- 進歩を祝う。合わなくなった目標は再設定'
  ];
  var mgAt = finder(mgCode, 'measuring-growth');
  var MG_AREA = ['委任', '傾聴', '明確なフィードバック'];
  var MG_SHORT = ['委任', '傾聴', 'FB'];
  var MG_WK = [0, 6, 12];
  var MG_RATERS = ['マネージャー', '同僚 1', '同僚 2', '部下'];
  var MG_SELF = [[4, 6, 5], [5, 5, 6], [7, 6, 7]];
  /* MG_R[checkpoint][area] = the four raters' scores */
  var MG_R = [
    [[3, 4, 4, 5], [4, 5, 4, 5], [5, 4, 5, 6]],
    [[5, 5, 4, 6], [5, 6, 5, 6], [6, 5, 6, 5]],
    [[6, 7, 6, 7], [6, 7, 7, 6], [7, 6, 7, 6]]
  ];
  var MG_O = MG_R.map(function (w) { return w.map(avg); });
  var MG_HABIT = [1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 1];   /* "delegate one task" kept, week by week */
  var MG_HDONE = sum(MG_HABIT), MG_HPCT = Math.round(100 * MG_HDONE / MG_HABIT.length);
  (function () {
    var want = [[4, 4.5, 5], [5, 5.5, 5.5], [6.5, 6.5, 6.5]];
    want.forEach(function (w, i) { w.forEach(function (v, k) { if (MG_O[i][k] !== v) throw new Error('measuring-growth: rater data'); }); });
    if (MG_HDONE !== 10 || MG_HPCT !== 83) throw new Error('measuring-growth: habit data');
    if (!(MG_SELF[1][1] < MG_SELF[0][1] && MG_O[1][1] > MG_O[0][1])) throw new Error('measuring-growth: dip data');
  })();
  var MG_GAP = MG_SELF[0][1] - MG_O[0][1];
  /* chart geometry: scale 1..10 between X0 and X1; rows of height 60 */
  var MG_X0 = 196, MG_X1 = 500, MG_ROWY = [104, 180, 256];
  var mgX = function (v) { return Math.round(MG_X0 + (v - 1) * (MG_X1 - MG_X0) / 9) - 11; };
  var MG_ALL = ['co4-c-tabs', 'co4-c-ax', 'co4-c-leg', 'co4-c-side', 'co4-c-moral']
    .concat(ids('co4-c-row', 3), ids('co4-c-s', 3), ids('co4-c-o', 3), ids('co4-c-g', 3));
  var MG_CHART = 'co4-c-tabs co4-c-ax co4-c-leg co4-c-side ' + ids('co4-c-row', 3).join(' ');
  /* place markers for checkpoint w; others shown or not; ghost = week 0 others */
  var mgAt2 = function (a, w, others) {
    MG_WK.forEach(function (wk, k) { if (k === w) a.add('co4-c-w' + k, 'co4-on'); else a.rm('co4-c-w' + k, 'co4-on'); });
    MG_AREA.forEach(function (n, k) {
      a.move('co4-c-s' + k, mgX(MG_SELF[w][k]), MG_ROWY[k] + 8);
      a.move('co4-c-o' + k, mgX(MG_O[w][k]), MG_ROWY[k] + 32);
      a.text('co4-c-v' + k, '自己 ' + MG_SELF[w][k] + (others ? ' · 他者 ' + fmt1(MG_O[w][k]) : ''));
      a.rm('co4-c-row' + k, 'co4-hot');
    });
  };
  S.push({
    level: 'pro', id: 'measuring-growth', title: '成長の測定', pillar: '結果', file: 'growth-tracker.md',
    tag: 'ベースライン、ミニ 360 度評価、毎週の習慣、6 週間ごとの振り返り：1 つのスコアではなく<b>傾向とエピソード</b>。',
    code: mgCode.join('\n'),
    html: I('co4-c-tabs', 30, 14, MG_WK.map(function (wk, k) { return '<span id="co4-c-w' + k + '">週 ' + wk + '</span>'; }).join(''), { w: 480, cls: 'co4-tabs hidden' }) +
      I('co4-c-ax', MG_X0 - 11, 74, range(10).map(function (k) {
        return '<span style="left:' + (mgX(k + 1) - MG_X0 + 11) + 'px">' + (k + 1) + '</span>';
      }).join(''), { w: MG_X1 - MG_X0 + 22, h: 20, cls: 'co4-ax hidden' }) +
      MG_AREA.map(function (n, k) {
        return I('co4-c-row' + k, 30, MG_ROWY[k], '<b>' + n + '</b><small id="co4-c-v' + k + '"></small><i class="co4-track" style="left:' + (MG_X0 - 30) + 'px;width:' + (MG_X1 - MG_X0) + 'px"></i>', { w: 494, h: 64, cls: 'co4-row hidden' });
      }).join('') +
      MG_AREA.map(function (n, k) {
        return I('co4-c-g' + k, mgX(MG_O[0][k]), MG_ROWY[k] + 32, '', { w: 22, h: 22, cls: 'co4-dot co4-ghost hidden' }) +
          I('co4-c-s' + k, mgX(MG_SELF[0][k]), MG_ROWY[k] + 8, 'S', { w: 22, h: 22, cls: 'co4-dot blue hidden' }) +
          I('co4-c-o' + k, mgX(MG_O[0][k]), MG_ROWY[k] + 32, 'O', { w: 22, h: 22, cls: 'co4-dot green hidden' });
      }).join('') +
      I('co4-c-leg', 30, 338, '<span class="chip blue">S = 自己</span><span class="chip green">O = 他者の平均（' + MG_RATERS.length + '）</span><span class="chip gray">◌ = 他者、第 0 週</span>', { w: 494, cls: 'co4-chips hidden' }) +
      I('co4-c-side', 548, 50, '', { w: 232, cls: 'card gray co4-side hidden' }) +
      moral('co4-c-moral', '学ぶために測る、裁くためではない — 傾向とエピソードを合わせて'),
    steps: [
      { line: mgAt('# 成長の測定', 'ベースライン：'), say: 'Leo の 3 つのコーチング目標に<b>ベースライン</b>を設けます。今の彼は 1–10 のどこにいるでしょうか？', run: function (a) {
        mgAt2(a, 0, false);
        a.text('co4-c-side', '<div class="hd">第 0 週 · 自己評価</div>' + MG_AREA.map(function (n, k) {
          return '<div class="co4-li">' + n + ' <b class="co4-r">' + MG_SELF[0][k] + '</b></div>';
        }).join('') + '<div class="co4-li co4-mut">同じ質問を第 6 週と第 12 週にもう一度行います。</div>');
        paint(a, MG_ALL, MG_CHART + ' ' + ids('co4-c-s', 3).join(' '));
      }, wait: 4000 },
      { line: mgAt('- 自己評価 + ミニ 360'), say: '<b>ミニ 360 度評価</b>：Leo の仕事ぶりを見ている 4 人が、同じ領域を評価します。その平均が O マーカーです。', run: function (a) {
        mgAt2(a, 0, true);
        a.text('co4-c-side', '<div class="hd">第 0 週 · ミニ 360 度評価</div><table class="co4-tb"><tr><th></th>' + MG_SHORT.map(function (n) { return '<th>' + n + '</th>'; }).join('') + '</tr>' +
          MG_RATERS.map(function (r, i) {
            return '<tr><td>' + r + '</td>' + MG_AREA.map(function (n, k) { return '<td>' + MG_R[0][k][i] + '</td>'; }).join('') + '</tr>';
          }).join('') + '<tr class="co4-avg"><td>平均</td>' + MG_AREA.map(function (n, k) { return '<td>' + fmt1(MG_O[0][k]) + '</td>'; }).join('') + '</tr></table>');
        paint(a, MG_ALL, MG_CHART + ' ' + ids('co4-c-s', 3).join(' ') + ' ' + ids('co4-c-o', 3).join(' '));
      }, wait: 4400 },
      { line: mgAt('- 両者の差'), say: '傾聴：Leo の自己評価は ' + MG_SELF[0][1] + '、他者の評価は ' + fmt1(MG_O[0][1]) + '。<b>差 ' + fmt1(MG_GAP) + '</b>は判定ではなく、探るべき問いです。', run: function (a) {
        mgAt2(a, 0, true);
        a.add('co4-c-row1', 'co4-hot');
        a.text('co4-c-side', '<div class="hd">差を探る</div>' +
          '<div class="co4-li">傾聴：自己 ' + MG_SELF[0][1] + ' vs 他者 ' + fmt1(MG_O[0][1]) + ' → 差 <b>' + fmt1(MG_GAP) + '</b></div>' +
          '<div class="co4-li">「あなたには見えていなくて、周りには見えているものは何でしょう？」</div>' +
          '<div class="co4-li">「あなたが最もよく聴けているのはどんなときですか？」</div>');
        paint(a, MG_ALL, MG_CHART + ' ' + ids('co4-c-s', 3).join(' ') + ' ' + ids('co4-c-o', 3).join(' '));
      }, wait: 4400 },
      { line: mgAt('# 2 種類の', '先行指標：'), say: '<b>先行</b>指標は先に動きます。Leo は毎週の習慣を続けられたでしょうか？ ' + MG_HDONE + ' / ' + MG_HABIT.length + ' 週 = <b>' + MG_HPCT + '%</b>.', run: function (a) {
        mgAt2(a, 0, true);
        a.text('co4-c-side', '<div class="hd">習慣 · 週に 1 つタスクを任せる</div><div class="co4-habit">' + MG_HABIT.map(function (v, k) {
          return '<span class="' + (v ? 'co4-on' : '') + '"><b>' + (v ? '✓' : '–') + '</b><small>W' + (k + 1) + '</small></span>';
        }).join('') + '</div><div class="co4-li">継続 <b>' + MG_HDONE + ' / ' + MG_HABIT.length + '</b> 週 = <b>' + MG_HPCT + '%</b></div>' +
          '<div class="co4-li co4-mut">できなかった週もデータです：何が妨げになりましたか？</div>');
        paint(a, MG_ALL, MG_CHART + ' ' + ids('co4-c-s', 3).join(' ') + ' ' + ids('co4-c-o', 3).join(' '));
      }, wait: 4400 },
      { line: mgAt('遅行指標：', 'Kirkpatrick：'), say: '<b>遅行</b>指標は後から現れます。周囲が気づくこと、そして成果です。Kirkpatrick の 4 段階は「気に入った」から「成果」へと進みます。', run: function (a) {
        mgAt2(a, 0, true);
        a.text('co4-c-side', '<div class="hd">Kirkpatrick · 4 段階</div>' +
          '<div class="co4-lad"><i>4</i><b>成果</b><span>チームが期限どおりに出荷することが増える</span></div>' +
          '<div class="co4-lad"><i>3</i><b>行動</b><span>毎週タスクを任せる、メンバーが先に話す</span></div>' +
          '<div class="co4-lad"><i>2</i><b>学習</b><span>タスクの任せ方がわかる</span></div>' +
          '<div class="co4-lad"><i>1</i><b>反応</b><span>セッションが役に立つと感じる</span></div>');
        paint(a, MG_ALL, MG_CHART + ' ' + ids('co4-c-s', 3).join(' ') + ' ' + ids('co4-c-o', 3).join(' '));
      }, wait: 4400 },
      { line: mgAt('# 6 週間ごとに振り返る', '- 同じ質問', '- 自己評価は下がる'), say: '第 6 週、同じ質問、同じ評価者。Leo の傾聴の自己評価は<b>下がって</b> ' + MG_SELF[1][1] + ' に、一方で他者の評価は ' + fmt1(MG_O[1][1]) + 'に上がりました。前より多くのことに気づくようになったのです。', run: function (a) {
        mgAt2(a, 1, true);
        a.add('co4-c-row1', 'co4-hot');
        a.text('co4-c-side', '<div class="hd">第 6 週の振り返り</div>' +
          '<div class="co4-li">傾聴、自己： ' + MG_SELF[0][1] + ' → <b>' + MG_SELF[1][1] + '</b></div>' +
          '<div class="co4-li">傾聴、他者： ' + fmt1(MG_O[0][1]) + ' → <b>' + fmt1(MG_O[1][1]) + '</b></div>' +
          '<div class="co4-li co4-yes">気づきによる低下であり、後退ではない</div>');
        paint(a, MG_ALL, MG_CHART + ' ' + ids('co4-c-s', 3).join(' ') + ' ' + ids('co4-c-o', 3).join(' '));
      }, wait: 4600 },
      { line: mgAt('- 見るのは傾向'), say: '第 12 週：1 つのスコアではなく、3 つのチェックポイントにわたる<b>傾向</b>を読み取ります。', run: function (a) {
        mgAt2(a, 2, true);
        a.text('co4-c-side', '<div class="hd">他者の平均 · 傾向</div><table class="co4-tb"><tr><th></th>' + MG_WK.map(function (w) { return '<th>W' + w + '</th>'; }).join('') + '<th>Δ</th></tr>' +
          MG_AREA.map(function (n, k) {
            return '<tr><td>' + MG_SHORT[k] + '</td>' + MG_WK.map(function (w, i) { return '<td>' + fmt1(MG_O[i][k]) + '</td>'; }).join('') +
              '<td class="co4-up">+' + fmt1(MG_O[2][k] - MG_O[0][k]) + '</td></tr>';
          }).join('') + '</table>');
        paint(a, MG_ALL, MG_CHART + ' ' + ids('co4-c-s', 3).join(' ') + ' ' + ids('co4-c-o', 3).join(' ') + ' ' + ids('co4-c-g', 3).join(' '));
      }, wait: 4400 },
      { line: mgAt('- エピソードを尋ねる', '- 数字は会話の始まり'), say: '数字は会話のきっかけ。何が本当に変わったかを示すのは<b>エピソード</b>です。', run: function (a) {
        mgAt2(a, 2, true);
        a.text('co4-c-side', '<div class="hd">「何が変わったと感じましたか？」</div>' +
          '<div class="co4-li">「朝会で、まず私に質問して、本当に話を聴いてくれるようになりました。」 <small>— 部下</small></div>' +
          '<div class="co4-li">「ベンダーレポートを私に任せて、取り戻しませんでした。」 <small>— 同僚</small></div>');
        paint(a, MG_ALL, MG_CHART + ' ' + ids('co4-c-s', 3).join(' ') + ' ' + ids('co4-c-o', 3).join(' ') + ' ' + ids('co4-c-g', 3).join(' '));
      }, wait: 4400 },
      { line: mgAt('- 進歩を祝う'), say: '進歩を<b>祝い</b>、それからリセットします。達成された目標は、次の目標のための場所をつくります。', run: function (a) {
        mgAt2(a, 2, true);
        a.text('co4-c-side', '<div class="hd">次の 12 週間</div>' +
          '<div class="co4-li co4-yes">🎉 委任 +' + fmt1(MG_O[2][0] - MG_O[0][0]) + ' — 祝おう</div>' +
          '<div class="co4-li">継続：傾聴の習慣</div>' +
          '<div class="co4-li">新しい目標：自分のチームをコーチする</div>');
        paint(a, MG_ALL, MG_CHART + ' ' + ids('co4-c-s', 3).join(' ') + ' ' + ids('co4-c-o', 3).join(' ') + ' ' + ids('co4-c-g', 3).join(' ') + ' co4-c-moral');
      }, wait: 4600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'coaching-session': {
      facts: [
        ['GROW', 'Goal（目標）、Reality（現状）、Options（選択肢）、Will（意志。Way forward とも）— John Whitmore の『Coaching for Performance』で広まったセッションの構造'],
        ['コントラクティング（契約）', '時間、守秘、役割、セッションの目標を最初に合意すること。それによってセッションの残りが安全で焦点の定まったものになる'],
        ['スケーリング質問', '「1–10 で、今どこにいますか？」の後に「1 ポイント上げるには何が必要ですか？」— すぐに尋ねられ、後で比べやすい'],
        ['発話の比率', '多くのコーチは話す時間を 3 分の 1 以下に抑えることを目指す。コーチーが考えることこそが本題'],
        ['許可', 'アイデアを提案するのは構わない — まず尋ね、軽く提案し、選ぶのはコーチーに任せる']
      ],
      pitfalls: [
        '目標を決めずに、最初に出てきた話題をそのままコーチングしてしまう。',
        '一息に 2 つも 3 つも質問してしまう。',
        '沈黙をすべて埋めてしまう。コーチーの最良の気づきは、間のあとに訪れることが多い。',
        '具体的な行動、期日、最初の一歩を決めずに終わる。'
      ],
      uses: [
        'チームのメンバーとの 30–45 分のコーチング 1:1。',
        '短い「立ち話」版：目標、現状の質問 1 つ、選択肢 1 つ、行動 1 つ — 10 分で。',
        '同僚が難しい会話や新しい役割に備えるのを手伝う。'
      ],
      interview: [
        { q: 'コーチングの会話をどう進めるか、順を追って説明してください。', a: 'まず契約（時間、守秘、役割）、次に GROW：今日の目標に合意し、事実とスケールで現状を探り、選択肢を出し、具体的な行動と期日、そして自信度の確認で締めくくります。' },
        { q: 'コーチが助言してもよいのはどんなときですか？', a: 'コーチーが行き詰まっていて、先に許可を求めたときです。コーチー自身の選択肢の中の 1 つとして提案し、決めるのは本人に任せます。' }
      ]
    },
    'peer-coaching': {
      facts: [
        ['ピアコーチングサークル', '仲間同士の小さなグループ（多くは 4–6 人）で、順番に実際の課題を持ち寄り、互いにコーチングし合う'],
        ['アクションラーニング', 'Reg Revans が提唱した、小さなセットで質問を使いながら実際の問題に取り組んで学ぶ手法 — ピアサークルの近い親戚'],
        ['ローテーション', '発表者、コーチ、タイムキーパーの役割を交代し、全員が与える側と受け取る側の両方を経験する'],
        ['助言より質問', '発表者に考え続けさせ、グループが早まって「解決」してしまうのを防ぐ厳格なルール'],
        ['チェックイン', '毎回のミーティングを前回の行動の振り返りから始めること。説明責任が育つ']
      ],
      pitfalls: [
        '階層を混ぜてしまい、マネージャーが自分の部下と同席する — 人は自由に話さなくなる。',
        '「質問の形」をとった助言を許してしまう（「単に…してみようとは思わなかった？」）。',
        '実際の課題ではなく、無難で小さな話題を持ち込む。',
        'タイムキーパーがいない：最初のラウンドで 1 時間がまるごと終わる。'
      ],
      uses: [
        '新任マネージャーが最初の 1 年に互いを支え合う。',
        'めったに顔を合わせないエンジニアやリードのための、チーム横断のサークル。',
        '研修の後もコーチングスキルを生かし続ける。'
      ],
      interview: [
        { q: 'ピアコーチングサークルをどう立ち上げますか？', a: '互いに報告関係のない 4–6 人のピアを選び、守秘と「助言ではなく質問」に合意し、時間を区切ったラウンド（共有、明確化、コーチング、振り返り）を使い、役割を交代し、毎回チェックインから始めます。' },
        { q: 'サークルで助言ばかりする人がいます。どうしますか？', a: 'タイムキーパーとして、質問の形に言い換えるよう頼みます。グラウンドルールを改めて伝え、それでも続くなら個別に話します。' }
      ]
    },
    'measuring-growth': {
      facts: [
        ['ベースライン', 'コーチング開始前の最初の測定。後の変化が見えるようにする'],
        ['ミニ 360 度評価', 'その人の仕事ぶりを見ている数人（マネージャー、同僚、部下）による短い評価'],
        ['先行指標と遅行指標', '先行指標（習慣、行動）が先に動き、遅行指標（他者の評価、成果）が後に続く'],
        ['Kirkpatrick モデル', '評価の 4 段階：反応、学習、行動、成果（Donald Kirkpatrick）'],
        ['気づきによる低下', '「良い状態」がどんなものかを知るにつれ、他者が進歩を認めていても、自己評価は下がることがある']
      ],
      pitfalls: [
        '振り返りのたびに質問や評価者を変えてしまい、数字を比較できなくなる。',
        '1 つのスコアを、会話のきっかけではなく成績として扱う。',
        '「セッションが気に入ったか」（反応）だけを測り、それを効果と呼ぶ。',
        '評価者ごとのスコアを共有する。360 度評価は匿名にし、平均で示す。'
      ],
      uses: [
        'コーチングプログラムが行動を変えることを、スポンサーやマネージャーに示す。',
        '目標がいつ達成されたか、次に何をするかをコーチーと一緒に決める。',
        'コーチーからのフィードバックで、コーチとしての自分の成長を追う。'
      ],
      interview: [
        { q: 'コーチングが効果を上げたことを、どう示しますか？', a: '自己評価と他者評価でベースラインを設け、毎週の習慣（先行指標）を追い、6 週間ごとに同じ評価者で同じ質問を振り返り、行動と成果の変化を示す具体的なエピソードを集めます。' },
        { q: '6 週間後にコーチーの自己評価が下がりました。これは悪いことですか？', a: '必ずしもそうではありません。他者の評価と比べてみましょう — 多くの場合、気づきが深まっています。判定ではなく、会話として話し合います。' }
      ]
    }
  });
})();
