/* Managing Teams track — advanced lessons (remote & hybrid teams, five dysfunctions, scaling teams).
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of the notes in `code`.
 * Every step sets its end state directly (a.later runs immediately while fast-forwarding),
 * so deep links land on the same picture as live playback. CSS lives in advanced.css (xtm-*). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var moral = function (y, text) { return I('moral', 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (pre, n) { return range(n).map(function (k) { return pre + k; }).join(' '); };
  var path = function (id, d, cls) { return '<path id="' + id + '" class="' + cls + '" d="' + d + '"/>'; };
  var kv = function (id, k, v) { return '<div class="xtm-kv" id="' + id + '"><i>' + k + '</i><b id="' + id + '-v">' + v + '</b></div>'; };

  var S = [];

  /* ======================= A1. Remote & hybrid teams ======================= */
  /* four teammates, 09:00–17:00 local each; offsets in hours from UTC (winter time) */
  var P = [
    { n: 'Ana', z: '−5', off: -5, t: 'blue', job: 'API で詰まっています。助けてもらえますか？' },
    { n: 'Ben', z: '+0', off: 0, t: 'green', job: '' },
    { n: 'Chen', z: '+1', off: 1, t: 'purple', job: 'Dev の変更をレビュー中' },
    { n: 'Dev', z: '+5:30', off: 5.5, t: 'amber', job: '検索の修正をリリース ✓' }
  ];
  var hx = function (h) { return 174 + 24 * h; };           /* UTC hour -> x on the strip */
  var RY = function (k) { return 60 + 34 * k; };            /* row top */
  var MEET = 16;                                            /* the daily call, 16:00 UTC */
  var loc = function (k, u) { return ((u + P[k].off) % 24 + 24) % 24; };
  var hm = function (h) {
    var H = Math.floor(h), M = Math.round((h - H) * 60);
    return (H < 10 ? '0' : '') + H + ':' + (M < 10 ? '0' : '') + M;
  };
  var startUtc = function (k) { return 9 - P[k].off; };
  /* overlap of everyone's 9–17 day, as UTC [from, to] */
  var overlap = function (ks) {
    var s = Math.max.apply(null, ks.map(startUtc)), e = Math.min.apply(null, ks.map(function (k) { return startUtc(k) + 8; }));
    return [s, e];
  };
  var OV1 = overlap([1, 2, 3]);   /* Ben·Chen·Dev  09:00–11:30 */
  var OV2 = overlap([0, 1, 2]);   /* Ana·Ben·Chen  14:00–16:00 */
  var POSTS = [[3, 10], [2, 15], [0, 21]];   /* [person, UTC hour] for the async thread */
  var ok = function (k, u) { var l = loc(k, u); return l >= 9 && l <= 17; };
  var setTime = function (a, u) {
    a.move('rt-now', hx(u) - 1, 56);
    P.forEach(function (p, k) {
      var l = loc(k, u);
      a.css('rt-hh' + k, 'transform', 'rotate(' + (l * 30) + 'deg)');
      a.css('rt-mh' + k, 'transform', 'rotate(' + ((l % 1) * 360) + 'deg)');
      a.text('rt-t' + k, hm(l));
    });
  };
  var syncCell = function (k) {
    var good = ok(k, MEET);
    return '<span class="xtm-cell ' + (good ? 'green' : 'red') + '" id="rt-s' + k + '"><i>' + P[k].n + '</i><b>' + hm(loc(k, MEET)) + (good ? ' ✓' : ' ✗') + '</b></span>';
  };
  var posts = POSTS.map(function (q, j) {
    return '<div class="xtm-u ' + P[q[0]].t + ' hidden" id="rt-u' + j + '"><b>' + P[q[0]].n + '</b> · ' + P[q[0]].job + '</div>';
  }).join('');

  S.push({
    id: 'remote-teams', title: 'リモート・ハイブリッドチームのリーダーシップ', pillar: '分散チーム', file: 'remote-playbook.md',
    tag: 'タイムゾーンを把握し、重なる時間を守り、<b>文章</b>を仕事を進める標準の手段にします。',
    code: [
      '# Leading remote & hybrid teams',
      'Overlap: hours when time zones meet',
      '- Map everyone’s working hours',
      '- Protect the shared window',
      '# Sync vs async',
      'Sync: meetings, calls, live chat',
      'Async: docs, threads, recorded video',
      '- Status updates → write, don’t meet',
      '- Meet for debate, 1:1s, connection',
      '# Default to written',
      '- Decisions logged with owner + date',
      '- One home for docs: easy to search',
      '# Response-time norms',
      'Chat: reply within the working day',
      'Docs & reviews: within 24 hours',
      'Urgent: call or page, never just chat',
      '# Intentional connection',
      '- Social time on the calendar',
      '- Rotate meeting times fairly',
      '(Hybrid: if one dials in, all dial in)'
    ].join('\n'),
    html: svg('') +
      I('rt-title', 16, 18, '1 つのチーム、4 つのタイムゾーン · 帯は <b>UTC</b> の時刻を表示', { cls: 'label hidden' }) +
      range(9).map(function (j) { return I('rt-ax' + j, hx(j * 3) - 14, 44, String(j * 3), { w: 28, cls: 'xtm-tick hidden' }); }).join('') +
      P.map(function (p, k) {
        return I('rt-av' + k, 14, RY(k) + 1, p.n.charAt(0), { w: 28, h: 28, cls: 'xtm-av ' + p.t + ' hidden' }) +
          I('rt-nm' + k, 48, RY(k) - 1, '<b>' + p.n + '</b> <small>' + p.z + '</small><br><span class="xtm-lt" id="rt-t' + k + '">--:--</span>', { w: 88, cls: 'xtm-nm hidden' }) +
          I('rt-ck' + k, 140, RY(k) + 1, '<i class="h" id="rt-hh' + k + '"></i><i class="m" id="rt-mh' + k + '"></i>', { w: 28, h: 28, cls: 'xtm-clock ' + p.t + ' hidden' }) +
          I('rt-ln' + k, hx(0), RY(k) + 3, '', { w: 24 * 24, h: 24, cls: 'xtm-lane hidden' });
      }).join('') +
      I('rt-c1', hx(OV1[0]), 56, '', { w: 24 * (OV1[1] - OV1[0]), h: 140, cls: 'xtm-col amber hidden' }) +
      I('rt-c2', hx(OV2[0]), 56, '', { w: 24 * (OV2[1] - OV2[0]), h: 140, cls: 'xtm-col green hidden' }) +
      P.map(function (p, k) {
        return I('rt-bar' + k, hx(startUtc(k)), RY(k) + 3, '現地時間 9–17 時', { w: 24 * 8, h: 24, cls: 'xtm-bar ' + p.t + ' hidden' });
      }).join('') +
      I('rt-now', hx(MEET) - 1, 56, '', { w: 2, h: 140, cls: 'xtm-now hidden' }) +
      I('rt-l1', 366, 200, (OV1[1] - OV1[0]) + ' h · B C D', { w: 104, cls: 'xtm-ol amber hidden' }) +
      I('rt-l2', 490, 200, (OV2[1] - OV2[0]) + ' h · A B C', { w: 92, cls: 'xtm-ol green hidden' }) +
      I('rt-l3', 612, 200, 'Ana ↔ Dev：0 時間', { w: 120, cls: 'xtm-ol red hidden' }) +
      I('rt-sync', 14, 228, '<div class="hd" id="rt-sh">定例ステータス会議 · ' + hm(MEET) + ' UTC</div>' +
        '<div class="xtm-cells" id="rt-sb">' + range(4).map(syncCell).join('') + '</div>', { w: 250, cls: 'card blue hidden' }) +
      I('rt-async', 278, 228, '<div class="hd">文章での報告 · スレッド</div>' + posts +
        '<div class="xtm-dec hidden" id="rt-dec"><b>決定：</b>金曜リリース · 担当 Ben</div>', { w: 288, cls: 'card green hidden' }) +
      I('rt-norms', 580, 228, '<div class="hd">返信時間のルール</div>' +
        kv('rt-n0', 'chat', 'same day') + kv('rt-n1', 'docs', '24 h') + kv('rt-n2', 'urgent', 'call'), { w: 204, cls: 'card purple hidden' }) +
      moral(398, '基本は文章で、会議は目的を持って。そして重なる時間を守る'),
    steps: [
      { line: 0, say: '1 つのチーム、4 つの都市：<b>16:00 UTC</b> は Ana にとっては 11:00 ですが、Dev にとっては 21:30 です。', run: function (a) {
        a.show('rt-title ' + ids('rt-ax', 9) + ' ' + ids('rt-av', 4) + ' ' + ids('rt-nm', 4) + ' ' + ids('rt-ck', 4) + ' ' + ids('rt-ln', 4) + ' rt-now');
        setTime(a, MEET);
      }, wait: 2600 },
      { line: [1, 2], say: '全員が<b>現地時間 9–17 時</b>に働きます。1 本の UTC の帯に並べると、各自の 1 日はずれていきます。', run: function (a) {
        range(4).forEach(function (k) { a.later(k * 260, function () { a.show('rt-bar' + k); }); });
      }, wait: 2500 },
      { line: [1, 3], say: '実際に<b>重なる時間</b>はわずかです：3 人で 2–2.5 時間、Ana と Dev ではゼロです。', run: function (a) {
        a.show('rt-c1 rt-c2 rt-l1 rt-l2 rt-l3');
        a.flash('rt-l3', 'shake');
      }, wait: 2700 },
      { line: [4, 5], say: '16:00 UTC の毎日の<b>ステータス会議</b>では、Dev が毎日 21:30 に参加させられます。', run: function (a) {
        a.show('rt-sync'); a.add('rt-now', 'xtm-hot'); a.add('rt-s3', 'glow');
        a.flash('rt-av3', 'shake');
      }, wait: 2700 },
      { line: [6, 7], say: 'それを<b>文章での報告</b>に置き換えます：各自が自分の勤務時間内に投稿します。', run: function (a) {
        a.rm('rt-now', 'xtm-hot'); a.rm('rt-s3', 'glow');
        a.add('rt-sync', 'dim'); a.text('rt-sh', '<s>ステータス会議</s> → 非同期');
        a.show('rt-async');
        POSTS.forEach(function (q, j) {
          a.later(j * 950, function () {
            setTime(a, q[1]);
            a.send('rt-av' + q[0], 'rt-u' + j, P[q[0]].n, 'xtm-pk');
            a.later(650, function () { a.show('rt-u' + j); });
          });
        });
      }, wait: 3800 },
      { line: [9, 10, 11], say: '決定事項は担当者と日付とともに、誰でも見つけられる場所に<b>書き残します</b>。', run: function (a) {
        a.show('rt-dec'); a.add('rt-async', 'glow');
      }, wait: 2600 },
      { line: [12, 13, 14, 15], say: '<b>返信時間のルール</b>を合意しておけば、返事がなくても不安になりません。緊急なら電話です。', run: function (a) {
        a.rm('rt-async', 'glow'); a.show('rt-norms');
        range(3).forEach(function (k) { a.later(k * 300, function () { a.flash('rt-n' + k, 'changed'); }); });
      }, wait: 2700 },
      { line: [8, 16, 17, 18, 19], say: '貴重な重なる時間は<b>つながり</b>に使います：1on1、難しい議論、チームのコーヒータイム。', run: function (a) {
        a.rm('rt-sync', 'dim'); tone(a, 'rt-sync', 'green');
        a.text('rt-sh', 'リアルタイムの時間を有効に');
        a.rm('rt-sb', 'xtm-cells'); a.text('rt-sb', '<div class="xtm-u green">☕ 重なる時間にコーヒー</div><div class="xtm-u green">1on1 と難しい議論</div><div class="xtm-u amber">Dev のために時間枠を持ち回り</div>');
        setTime(a, 15);
        a.add('rt-c2', 'glow'); a.add('rt-av0 rt-av1 rt-av2', 'glow');
      }, wait: 2900 },
      { say: '状況共有は非同期で、リアルタイムの時間で<b>信頼</b>を築きます。', run: function (a) {
        a.rm('rt-c2 rt-av0 rt-av1 rt-av2', 'glow'); a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= A2. The Five Dysfunctions ======================= */
  var DYS = [
    ['信頼の欠如', '信頼', '🛡', '「大丈夫です。助けは要りません。」'],
    ['衝突への恐れ', '健全な衝突', '🤐', '「いいですね。」<i>（内心：うまくいかないだろう）</i>'],
    ['コミットメントの欠如', 'コミットメント', '?', '「で…結局何を決めたんだっけ？」'],
    ['説明責任の回避', '説明責任', '🙈', '「指摘するのは自分の役目じゃない。」'],
    ['結果への無関心', '結果', '🏆', '「自分の数字は好調だ。」']
  ];
  var LW = function (k) { return 440 - 64 * k; };
  var LX = function (k) { return 230 - LW(k) / 2; };
  var LY = function (k) { return 322 - 58 * k; };
  var CX = 615, CY = 196, R = 88;
  var FT = ['blue', 'green', 'purple', 'amber', 'gray'];
  var fig = function (k) {
    var ang = (-90 + 72 * k) * Math.PI / 180;
    var x = Math.round(CX + R * Math.cos(ang) - 20), y = Math.round(CY + R * Math.sin(ang) - 25);
    return I('fd-f' + k, x, y, '<i class="hd2"></i><i class="bd">' + 'ABCDE'.charAt(k) + '</i><em class="xtm-tag" id="fd-g' + k + '"></em>', { w: 40, h: 50, cls: 'xtm-fig ' + FT[k] + ' hidden' });
  };
  var CRACK = [[616, 146], [601, 167], [627, 187], [603, 207], [629, 228], [610, 248]];
  var GOAL_BAD = 30;
  var allF = ids('fd-f', 5);
  var setTags = function (a, t) { range(5).forEach(function (k) { a.text('fd-g' + k, t); }); };
  var dysStep = function (k) {
    return function (a) {
      a.show('fd-ly' + k); tone(a, 'fd-ly' + k, 'red'); a.add('fd-ly' + k, 'xtm-bad');
      a.flash('fd-ly' + k, 'shake');
      a.draw('fd-c' + k);
      a.add(allF, 'xtm-away'); setTags(a, DYS[k][2]);
      a.set('fd-say', DYS[k][3]); tone(a, 'fd-say', 'red');
      if (k === 2) { a.set('fd-dec-v', 'A か B か？ ✗'); tone(a, 'fd-dec', 'red'); }
      if (k === 3) { a.set('fd-due-v', '金曜 — 遅延 ✗'); tone(a, 'fd-due', 'red'); }
      if (k === 4) {
        a.set('fd-goal-v', GOAL_BAD + '%'); tone(a, 'fd-goal', 'red');
        a.css('fd-bar', 'width', GOAL_BAD + '%'); a.flash('fd-tbl', 'shake');
      }
    };
  };
  var heal = function (a, k) {
    tone(a, 'fd-ly' + k, 'green'); a.rm('fd-ly' + k, 'xtm-bad'); a.add('fd-ly' + k, 'xtm-good');
    a.set('fd-lt' + k, DYS[k][1]); a.rm('fd-c' + k, 'drawn');
  };

  S.push({
    id: 'five-dysfunctions', title: 'チームの 5 つの機能不全', pillar: 'チームの健全性', file: 'five-dysfunctions.md',
    tag: 'Lencioni のピラミッド：各機能不全はその下の機能不全の上に成り立ち、土台は信頼です。',
    code: [
      '# The Five Dysfunctions (Lencioni)',
      'Built bottom-up: each rests on the last',
      '1. Absence of trust',
      '   (people hide mistakes and gaps)',
      '2. Fear of conflict',
      '   (artificial harmony, no real debate)',
      '3. Lack of commitment',
      '   (fuzzy decisions, quiet opt-outs)',
      '4. Avoidance of accountability',
      '   (peers won’t call out weak work)',
      '5. Inattention to results',
      '   (own status beats team goals)',
      '# Healthy team, same order',
      'Trust: “I was wrong — can you help?”',
      'Conflict: debate ideas, not people',
      'Commitment: clarity, disagree + commit',
      'Accountability: peers hold peers',
      'Results: one shared scoreboard',
      '(Leader goes first: show vulnerability)'
    ].join('\n'),
    html: svg('') +
      I('fd-title', 16, 52, 'Lencioni のピラミッド · <b>下から上へ</b>読みます', { cls: 'label' }) +
      range(5).map(function (k) {
        return I('fd-ly' + k, LX(k), LY(k), '<span><small>' + (k + 1) + '</small> <b id="fd-lt' + k + '">' + DYS[k][0] + '</b></span>', { w: LW(k), h: 50, cls: 'xtm-ly gray hidden' });
      }).join('') +
      I('fd-say', 466, 46, '…', { w: 318, cls: 'xtm-say gray' }) +
      I('fd-tbl', CX - 52, CY - 52, '', { w: 104, h: 104, cls: 'xtm-table' }) +
      /* cracks sit in their own SVG layer above the table */
      '<svg class="wires" viewBox="0 0 800 450" width="800" height="450" aria-hidden="true">' +
      range(5).map(function (k) {
        var p = CRACK[k], q = CRACK[k + 1];
        return wire('fd-c' + k, 'M ' + p[0] + ' ' + p[1] + ' L ' + q[0] + ' ' + q[1], { marker: 'none', cls: 'xtm-crk' });
      }).join('') + '</svg>' +
      range(5).map(fig).join('') +
      I('fd-board', 466, 300, kv('fd-dec', 'decision', '—') + kv('fd-due', 'deadline', '—') +
        '<div class="xtm-kv" id="fd-goal"><i>チーム目標</i><span class="xtm-meter"><i id="fd-bar"></i></span><b id="fd-goal-v">—</b></div>',
        { w: 318, cls: 'card gray' }) +
      moral(398, '信頼から積み上げる。結果は他のすべての上に成り立ちます'),
    steps: [
      { line: [0, 1, 2, 3], say: '<b>信頼の欠如</b>：ミスを隠し、助けを求めない。土台にひびが入ります。', run: function (a) {
        a.show(allF); dysStep(0)(a);
      }, wait: 2900 },
      { line: [4, 5], say: '信頼がないと、人は<b>衝突</b>を避けます：表面的な同意だけで、本当の疑問は口にされません。', run: dysStep(1), wait: 2800 },
      { line: [6, 7], say: '本当の議論がなければ納得も生まれません：<b>コミットメント</b>はあいまいなまま、人は黙って離脱します。', run: dysStep(2), wait: 2800 },
      { line: [8, 9], say: '誰もコミットしていないので、仕事が遅れても誰も仲間に<b>説明責任</b>を求めません。', run: dysStep(3), wait: 2800 },
      { line: [10, 11], say: '各自が自分の評価ばかり追い求め、<b>チームの成果</b>は停滞： ' + GOAL_BAD + '%.', run: dysStep(4), wait: 3000 },
      { line: [12, 13, 14], say: '土台から立て直します：<b>信頼</b>があれば弱みを認められ、アイデアをめぐる<b>健全な衝突</b>が生まれます。', run: function (a) {
        a.rm(allF, 'xtm-away'); setTags(a, '🤝');
        a.set('fd-say', '「私が間違っていました。助けてもらえますか？」'); tone(a, 'fd-say', 'green');
        heal(a, 0);
        a.later(900, function () { heal(a, 1); a.set('fd-say', '「反対です。理由はこうです。」'); });
      }, wait: 3200 },
      { line: [15, 16, 17], say: '議論が<b>コミットメント</b>を生み、仲間同士が<b>説明責任</b>を求め合い、<b>結果</b>がついてきます。', run: function (a) {
        a.set('fd-say', '「反対だけどコミットする。進めよう。」');
        heal(a, 2); a.set('fd-dec-v', 'プラン B — 合意 ✓'); tone(a, 'fd-dec', 'green');
        a.later(700, function () { heal(a, 3); a.set('fd-due-v', '金曜 — 予定どおり ✓'); tone(a, 'fd-due', 'green'); });
        a.later(1400, function () {
          heal(a, 4); a.set('fd-goal-v', '100%'); tone(a, 'fd-goal', 'green'); a.css('fd-bar', 'width', '100%');
          setTags(a, '✓'); a.add('fd-tbl', 'xtm-ok');
        });
      }, wait: 3400 },
      { line: 18, say: 'リーダーが先に動きます：<b>弱さ</b>を見せることで、全員にとって信頼が安全なものになります。', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= A3. Scaling teams ======================= */
  var lines = function (n) { return n * (n - 1) / 2; };
  var SCX = 210, SCY = 215;
  var ring = function (k, n, r) {
    var ang = (-90 + 360 * k / n) * Math.PI / 180;
    return [Math.round(SCX + r * Math.cos(ang) - 9), Math.round(SCY + r * Math.sin(ang) - 9)];
  };
  var P6 = function (k) { return ring(k, 6, 70); };
  var P12 = function (k) { return ring(k, 12, 105); };
  var P30 = function (k) { return ring(k, 30, 140); };
  /* six teams: 3 stream-aligned (6 each), platform (6), complicated-subsystem (3), enabling (3) = 30 */
  var TEAMS = [
    { x: 20, y: 60, w: 166, h: 112, n: 6, rows: 2, lab: 'ストリーム · 決済', t: 'blue' },
    { x: 200, y: 60, w: 166, h: 112, n: 6, rows: 2, lab: 'ストリーム · 検索', t: 'blue' },
    { x: 380, y: 60, w: 166, h: 112, n: 6, rows: 2, lab: 'ストリーム · モバイルアプリ', t: 'blue' },
    { x: 20, y: 222, w: 340, h: 76, n: 6, rows: 1, gap: 50, lab: 'プラットフォーム · セルフサービス', t: 'purple' },
    { x: 380, y: 222, w: 166, h: 76, n: 3, rows: 1, gap: 44, lab: 'complicated-subsystem', t: 'amber' },
    { x: 600, y: 222, w: 184, h: 76, n: 3, rows: 1, gap: 44, lab: 'イネーブリング · コーチング', t: 'green' }
  ];
  var N = 30;
  var teamOf = [], slot = [];
  TEAMS.forEach(function (tm, t) { range(tm.n).forEach(function (m) { teamOf.push(t); slot.push(m); }); });
  var PT = function (k) {
    var tm = TEAMS[teamOf[k]], m = slot[k];
    if (tm.rows === 2) return [tm.x + (tm.w - 106) / 2 + 44 * (m % 3), tm.y + 40 + 36 * Math.floor(m / 3)];
    var span = tm.gap * (tm.n - 1) + 18;
    return [tm.x + (tm.w - span) / 2 + tm.gap * m, tm.y + 42];
  };
  var mesh = function (pts) {
    var d = '';
    for (var i = 0; i < pts.length; i++) for (var j = i + 1; j < pts.length; j++) {
      d += 'M' + (pts[i][0] + 9) + ' ' + (pts[i][1] + 9) + 'L' + (pts[j][0] + 9) + ' ' + (pts[j][1] + 9);
    }
    return d;
  };
  var IN_TEAM = TEAMS.reduce(function (s, tm) { return s + lines(tm.n); }, 0);   /* 66 */
  var MAXL = lines(N);                                                            /* 435 */
  var IFACES = [
    ['M 103 220 L 103 176', 'purple', 103, 198],
    ['M 283 220 L 283 176', 'purple', 283, 198],
    ['M 342 220 L 398 176', 'purple', 370, 198],
    ['M 463 220 L 463 176', 'amber', 463, 198],
    ['M 600 246 L 550 150', 'green', 575, 198]
  ];
  var start = function (k) { return k < 6 ? P6(k) : k < 12 ? P12(k) : P30(k); };
  var allDots = ids('sc-p', N);
  var setCount = function (a, n, l, eq, t) {
    a.set('sc-n-v', String(n)); a.set('sc-l-v', String(l)); a.text('sc-eq', eq);
    a.css('sc-fill', 'width', (l / MAXL * 100).toFixed(1) + '%');
    tone(a, 'sc-cnt', t);
  };

  S.push({
    id: 'scaling-teams', title: 'チームのスケーリング', pillar: '組織', file: 'scaling-teams.md',
    tag: 'コミュニケーション経路は n(n−1)/2 で増えます。だから、明確なインターフェースを持つ<b>小さく安定したチーム</b>を増やすことで拡大します。',
    code: [
      '# Scaling teams',
      'Lines of communication = n(n−1)/2',
      '- 6 people  → 15 lines',
      '- 12 people → 66 lines',
      '- 30 people → 435 lines',
      '# Split into small, long-lived teams',
      'Two-pizza size: about 5–9 people',
      '- Keep teams stable; bring work to them',
      '# Team Topologies (Skelton & Pais)',
      'Stream-aligned: owns one product flow',
      'Platform: self-service internal tools',
      'Enabling: coaches, then steps away',
      'Complicated-subsystem: deep specialism',
      '# Clear interfaces',
      '- Each team publishes a “team API”',
      '- Few, explicit ways to interact',
      '# Rough social limits',
      'Dunbar\'s number: ~150 (approximate)',
      '(group teams into units below ~150)'
    ].join('\n'),
    html: svg(
      path('sc-m6', mesh(range(6).map(P6)), 'xtm-mesh green xtm-off') +
      path('sc-m12', mesh(range(12).map(P12)), 'xtm-mesh amber xtm-off') +
      path('sc-m30', mesh(range(N).map(P30)), 'xtm-mesh xtm-dense red xtm-off') +
      TEAMS.map(function (tm, t) {
        var pts = range(N).filter(function (k) { return teamOf[k] === t; }).map(PT);
        return path('sc-mt' + t, mesh(pts), 'xtm-mesh gray xtm-off');
      }).join('') +
      IFACES.map(function (f, j) { return wire('sc-w' + j, f[0], { cls: 'xtm-if ' + f[1] + (j === 4 ? ' dashed' : '') }); }).join('')) +
      I('sc-title', 16, 18, '1 つのグループ · 全員が全員と話す', { cls: 'label' }) +
      TEAMS.map(function (tm, t) {
        return I('sc-b' + t, tm.x, tm.y, '<span class="xtm-tl" id="sc-bl' + t + '">チーム ' + (t + 1) + ' · ' + tm.n + '</span>', { w: tm.w, h: tm.h, cls: 'xtm-team gray hidden' });
      }).join('') +
      range(N).map(function (k) {
        var p = start(k);
        return I('sc-p' + k, p[0], p[1], '', { w: 18, h: 18, cls: 'xtm-dot gray hidden' });
      }).join('') +
      IFACES.map(function (f, j) { return I('sc-api' + j, f[2] - 18, f[3] - 10, 'API', { w: 36, cls: 'xtm-api ' + f[1] + ' hidden' }); }).join('') +
      I('sc-cnt', 460, 150, '<div class="hd">communication</div>' +
        kv('sc-n', 'people', '–') + kv('sc-l', 'lines', '–') +
        '<div class="xtm-eq" id="sc-eq">n(n−1)/2</div><span class="xtm-meter xtm-big"><i id="sc-fill"></i></span>', { w: 184, cls: 'card gray hidden' }) +
      I('sc-dun', 20, 314, '<b>ダンバー数 ≈ 150</b>（大まかな目安の上限）：1 人が維持できる安定した人間関係のおおよその数です。 ' +
        'これを超えたら、チームを 150 人未満程度の単位にまとめます。', { w: 764, cls: 'card amber xtm-wrap hidden' }) +
      moral(398, '明確なインターフェースを持つ小さく安定したチームは、1 つの大きなグループに勝ります'),
    steps: [
      { line: [1, 2], say: '6 人：6×5/2 = <b>15</b> 本。全員が足並みをそろえられます。', run: function (a) {
        a.show(ids('sc-p', 6) + ' sc-cnt'); tone(a, ids('sc-p', 6), 'green');
        a.rm('sc-m6', 'xtm-off');
        setCount(a, 6, lines(6), '6×5/2 = ' + lines(6), 'green');
      }, wait: 2600 },
      { line: 3, say: '12 人に倍増すると、線は 4 倍以上になります：<b>' + lines(12) + '</b>.', run: function (a) {
        a.add('sc-m6', 'xtm-off');
        range(6).forEach(function (k) { var p = P12(k); a.move('sc-p' + k, p[0], p[1]); });
        a.show(ids('sc-p', 12)); tone(a, ids('sc-p', 12), 'amber');
        a.later(500, function () { a.rm('sc-m12', 'xtm-off'); });
        setCount(a, 12, lines(12), '12×11/2 = ' + lines(12), 'amber');
      }, wait: 2700 },
      { line: 4, say: '30 人では <b>' + MAXL + '</b> 本：一人ひとりが 29 の関係を抱えることになります。', run: function (a) {
        a.add('sc-m12', 'xtm-off');
        range(12).forEach(function (k) { var p = P30(k); a.move('sc-p' + k, p[0], p[1]); });
        a.show(allDots); tone(a, allDots, 'red');
        a.later(500, function () { a.rm('sc-m30', 'xtm-off'); a.flash('sc-cnt', 'shake'); });
        setCount(a, N, MAXL, '30×29/2 = ' + MAXL, 'red');
      }, wait: 3000 },
      { line: [5, 6, 7], say: '<b>5–9</b> 人（ピザ 2 枚で足りる規模）の小さく長続きするチームに分けると、チーム内の線は次のように減ります：<b>' + IN_TEAM + '</b>.', run: function (a) {
        a.add('sc-m30', 'xtm-off'); a.hide('sc-title');
        a.show(ids('sc-b', TEAMS.length)); tone(a, allDots, 'gray');
        range(N).forEach(function (k) { var p = PT(k); a.move('sc-p' + k, p[0], p[1]); });
        a.move('sc-cnt', 600, 52);
        a.later(600, function () { a.rm(ids('sc-mt', TEAMS.length), 'xtm-off'); });
        setCount(a, N, IN_TEAM, '4×15 + 2×3 = ' + IN_TEAM, 'green');
      }, wait: 3000 },
      { line: [8, 9], say: '<b>ストリームアラインド</b>チームは、それぞれ 1 つのプロダクトの流れをエンドツーエンドで担当します。', run: function (a) {
        range(3).forEach(function (t) {
          tone(a, 'sc-b' + t + ' sc-mt' + t, 'blue'); a.set('sc-bl' + t, TEAMS[t].lab);
          range(N).forEach(function (k) { if (teamOf[k] === t) tone(a, 'sc-p' + k, 'blue'); });
        });
      }, wait: 2600 },
      { line: 10, say: '<b>プラットフォーム</b>チームはセルフサービスのツールを提供し、ストリームチームがチケット待ちをしなくて済むようにします。', run: function (a) {
        tone(a, 'sc-b3 sc-mt3', 'purple'); a.set('sc-bl3', TEAMS[3].lab);
        range(N).forEach(function (k) { if (teamOf[k] === 3) tone(a, 'sc-p' + k, 'purple'); });
        a.draw('sc-w0 sc-w1 sc-w2');
      }, wait: 2600 },
      { line: [11, 12], say: '<b>イネーブリング</b>チームはコーチングをしてから身を引きます。<b>コンプリケイテッド・サブシステム</b>チームは高度に専門的な部分を担当します。', run: function (a) {
        [4, 5].forEach(function (t) {
          tone(a, 'sc-b' + t + ' sc-mt' + t, TEAMS[t].t); a.set('sc-bl' + t, TEAMS[t].lab);
          range(N).forEach(function (k) { if (teamOf[k] === t) tone(a, 'sc-p' + k, TEAMS[t].t); });
        });
        a.draw('sc-w3 sc-w4');
      }, wait: 2900 },
      { line: [13, 14, 15], say: 'チーム同士は、場当たり的な 435 本の線ではなく、少数の<b>明確なインターフェース</b>（公開された「チーム API」）を通じてやり取りします。', run: function (a) {
        a.show(ids('sc-api', IFACES.length));
        a.text('sc-eq', IN_TEAM + ' + ' + IFACES.length + ' チーム API');
        a.flash('sc-eq', 'changed');
      }, wait: 2800 },
      { line: [16, 17, 18], say: '大まかな社会的限界：<b>ダンバー数 ≈ 150</b>。それを超えたら、チームを単位ごとにまとめます。', run: function (a) {
        a.show('sc-dun moral');
      }, wait: 3600 }
    ]
  });

  window.LL_ADVANCED = S;
})();
