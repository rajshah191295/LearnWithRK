/* Managing People track — Intermediate lessons (level 'mid'): practical manager skills.
 * Listening in a 1:1, structured hiring interviews, fair performance reviews, recognition.
 * Stage is 800 x 450 px; the right-hand panel is a NOTES panel (lang: 'notes').
 * Each step highlights the note line(s) it illustrates, looked up by text with `at`
 * (it throws if a looked-up line is missing, so notes and steps cannot drift apart).
 * Every number on stage comes from fixed data below, with a check that throws if it drifts.
 * Every step sets its end state directly (a.later runs immediately while fast-forwarding),
 * so a deep link lands on the same picture as live playback.
 * Reuses the track's figure / bubble / meter look (pp-* in track.css); new visuals: intermediate.css (dpp-m-*). */
(function () {
  'use strict';
  var I = LL.item;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (pre, n) { return range(n).map(function (k) { return pre + k; }).join(' '); };
  var sum = function (xs) { return xs.reduce(function (s, v) { return s + v; }, 0); };
  var r1 = function (v) { return (Math.round(v * 10) / 10).toFixed(1); };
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

  /* ---- a person (same figure as the core lessons): head, body, eyes, three mouths, optional tie ---- */
  var FIG = '<svg class="pp-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="pp-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<path class="pp-tie" d="M32 40 L28.5 46 L32 58 L35.5 46 Z"/>' +
    '<circle class="pp-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="pp-eye" cx="27" cy="18.5" r="1.8"/><circle class="pp-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="pp-mo pp-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="pp-mo pp-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="pp-mo pp-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b>' + (role ? '<small>' + role + '</small>' : ''), { w: 64, cls: 'pp-fig ' + (cls || 'gray') });
  };
  var mood = function (a, id, m) { a.rm(id, 'pp-hap pp-sad'); if (m) a.add(id, 'pp-' + m); };
  /* speech bubble; tail: l / r (pointing left / right), bl / br (down-left / down-right) */
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'pp-bub pp-' + tail + ' ' + (cls || 'gray') + ' hidden' }); };
  var talk = function (a, id, html) { a.text(id, html); a.show(id); a.flash(id); };
  var meter = function (id, label, t) {
    return '<div class="pp-mrow ' + t + '"><span>' + label + '</span><span class="pp-track"><i id="' + id + '"></i></span><b id="' + id + '-v">–</b></div>';
  };
  var setM = function (a, id, pct, txt) { a.css(id, 'width', pct + '%'); a.text(id + '-v', txt); };
  /* a checklist: items before k are done, item k is current, later ones hidden */
  var progress = function (a, pre, n, k) {
    range(n).forEach(function (j) {
      a.rm(pre + j, 'pp-done dpp-m-now');
      if (j < k) { a.show(pre + j); a.add(pre + j, 'pp-done'); }
      else if (j === k) { a.show(pre + j); a.add(pre + j, 'dpp-m-now'); }
      else a.hide(pre + j);
    });
  };

  var S = [];

  /* ======================= 1. Listening in a 1:1 ======================= */
  var alCode = [
    '# 1on1 での傾聴（マネージャーのスキル）',
    '目標：まず理解し、それから行動する',
    '',
    '# ギャップに気づく',
    '言葉：「大丈夫です。忙しいだけで。」',
    'サイン：短い返事、平板な声、伏し目',
    '',
    '# 落とし穴：早すぎる解決策',
    '✗ 「とにかく優先順位をうまくつけて！」',
    '  （問題がわかる前の助言）',
    '',
    '# 5 つの傾聴の動き',
    '1. 好奇心を持つ：「忙しいって、もう少し聞かせて。」',
    '2. 内容を自分の言葉で言い換える',
    '3. 気持ちに名前をつける（質問の形で）',
    '4. オープンな質問を 1 つして、間を置く',
    '5. 要約して確認：「これで合っていますか？」',
    '',
    '# それから一緒に行動する',
    '- アクションに合意：それぞれ担当者と期日を決める',
    '',
    '# 1on1 後のセルフチェック',
    '- 発話の割合：半分未満を目指す',
    '- オープンな質問、言い換え、解決策の数'
  ];
  var alAt = finder(alCode, 'active-listening');
  var AL_MOVES = ['ギャップに気づく', '解決策を控え、好奇心を持つ', '内容を言い換える', '気持ちに名前をつける', '質問して、間を置く', '要約して確認する', 'アクションに合意する'];
  /* two versions of the same 1:1: [who, seconds talking, what kind of turn] */
  var AL_BEFORE = [['ana', 10, ''], ['leo', 45, 'fix'], ['ana', 8, ''], ['leo', 60, 'interrupt'], ['ana', 12, ''], ['leo', 30, 'fix']];
  var AL_AFTER = [['leo', 15, 'open'], ['ana', 40, ''], ['leo', 12, 'reflect'], ['ana', 70, ''], ['leo', 10, 'feel'], ['ana', 55, ''],
    ['leo', 20, 'open'], ['ana', 25, ''], ['leo', 18, 'summary']];
  var alSecs = function (t, who) { return sum(t.filter(function (x) { return x[0] === who; }).map(function (x) { return x[1]; })); };
  var alShare = function (t) { var l = alSecs(t, 'leo'); return Math.round(100 * l / (l + alSecs(t, 'ana'))); };
  var alCount = function (t, kinds) { return t.filter(function (x) { return kinds.indexOf(x[2]) !== -1; }).length; };
  var AL_ROWS = [
    ['Leo の発話の割合', function (t) { return alShare(t) + '%'; }],
    ['オープンな質問', function (t) { return String(alCount(t, ['open'])); }],
    ['言い換え', function (t) { return String(alCount(t, ['reflect', 'feel', 'summary'])); }],
    ['解決策 + 割り込み', function (t) { return String(alCount(t, ['fix', 'interrupt'])); }]
  ];
  var AL_B = AL_ROWS.map(function (r) { return r[1](AL_BEFORE); }), AL_A = AL_ROWS.map(function (r) { return r[1](AL_AFTER); });
  if (AL_B.join() !== '82%,0,0,3' || AL_A.join() !== '28%,2,3,0') throw new Error('active-listening: data');
  var alTalk = function (a, leo) {
    a.css('dpp-m-al-tl', 'width', leo + '%'); a.css('dpp-m-al-ta', 'width', (100 - leo) + '%');
    a.text('dpp-m-al-tlv', 'Leo ' + leo + '%'); a.text('dpp-m-al-tav', 'Ana ' + (100 - leo) + '%');
  };
  var alTag = function (a, text, t) { a.show('dpp-m-al-tag'); a.text('dpp-m-al-tag', text); tone(a, 'dpp-m-al-tag', t); };
  var AL_SIL = 6;
  S.push({
    level: 'mid', id: 'active-listening', title: '1on1 での傾聴', pillar: '傾聴', file: 'listening-1on1.md',
    tag: 'すぐに解決策を出さず、<b>言い換え、気持ちに名前をつけ、質問して間を置き</b>、理解を確認してから一緒に行動します。',
    code: alCode.join('\n'),
    html:
      I('dpp-m-al-sig', 24, 44, '<div class="hd">Ana の言葉</div><div class="dpp-m-quote">「大丈夫です。忙しいだけで。」</div>' +
        '<div class="hd">…でも Ana のサインは</div><div class="row"><span class="chip amber">短い返事</span>' +
        '<span class="chip amber">抑揚のない声</span><span class="chip amber">目を伏せる</span></div>', { w: 440, cls: 'card amber hidden' }) +
      I('dpp-m-al-act', 24, 44, '<div class="hd">合意したアクション · 共有メモ</div>' +
        '<div class="pp-li blue">☐ <b>Leo</b>：Ana を 2 週間オンコールから外す · 金曜</div>' +
        '<div class="pp-li green">☐ <b>Ana</b>：リリース後に回せる作業を書き出す · 水曜</div>', { w: 440, cls: 'card green hidden' }) +
      fig('dpp-m-al-leo', 24, 214, 'Leo', 'マネージャー', 'blue pp-mgr hidden') +
      fig('dpp-m-al-ana', 400, 270, 'Ana', 'エンジニア', 'green hidden') +
      bub('dpp-m-al-bl', 100, 214, 220, 'l', 'blue') +
      bub('dpp-m-al-ba', 170, 272, 216, 'r', 'green') +
      I('dpp-m-al-tag', 376, 240, '', { w: 112, cls: 'pp-tag gray hidden' }) +
      I('dpp-m-al-tt', 24, 352, '発言時間', { cls: 'pp-title hidden' }) +
      I('dpp-m-al-talk', 110, 348, '<div class="pp-split"><i id="dpp-m-al-tl" class="blue" style="width:50%"></i><i id="dpp-m-al-ta" class="green" style="width:50%"></i></div>' +
        '<div class="pp-splitl"><span id="dpp-m-al-tlv" style="color:var(--blue)">Leo 50%</span><span id="dpp-m-al-tav" style="color:var(--green)">Ana 50%</span></div>',
        { w: 240, cls: 'hidden' }) +
      I('dpp-m-al-mv', 490, 44, '<div class="hd">Leo の傾聴の動き</div>' +
        AL_MOVES.map(function (t, k) { return '<div class="pp-li blue hidden" id="dpp-m-al-m' + k + '">' + (k + 1) + '. ' + t + '</div>'; }).join(''),
        { w: 290, cls: 'card blue hidden' }) +
      I('dpp-m-al-sil', 490, 316, '<div class="hd">間を置く · 沈黙に任せる</div><div class="dpp-m-sil">' +
        range(AL_SIL).map(function (k) { return '<i id="dpp-m-al-s' + k + '">' + (k + 1) + 's</i>'; }).join('') + '</div>',
        { w: 290, cls: 'card purple hidden' }) +
      I('dpp-m-al-sc', 490, 44, '<div class="hd">1on1 の後 · セルフチェック</div>' +
        '<div class="dpp-m-tb dpp-m-th"><span></span><b>前</b><b>後</b></div>' +
        AL_ROWS.map(function (r, k) {
          return '<div class="dpp-m-tb"><span>' + r[0] + '</span><b class="red">' + AL_B[k] + '</b><b class="green">' + AL_A[k] + '</b></div>';
        }).join(''), { w: 290, cls: 'card purple hidden' }) +
      moral('dpp-m-al-moral', 'まず理解する：言い換え、質問し、間を置き、確認する。それから一緒に行動する'),
    steps: [
      { line: alAt('言葉：', 'サイン：'), say: 'Ana は「大丈夫」と言いますが、<b>サイン</b>は別のことを伝えています。良い聞き手はそのギャップに気づきます。', run: function (a) {
        a.show('dpp-m-al-sig dpp-m-al-leo dpp-m-al-ana dpp-m-al-mv'); a.hide('dpp-m-al-bl');
        talk(a, 'dpp-m-al-ba', '「大丈夫です。忙しいだけで。」'); mood(a, 'dpp-m-al-ana', null); alTag(a, '身構え', 'amber');
        progress(a, 'dpp-m-al-m', AL_MOVES.length, 0);
      }, wait: 3000 },
      { line: alAt('# 落とし穴', '✗ 「とにかく', '（問題がわかる前'), say: '落とし穴：Leo は問題がわかる前に<b>助言</b>に飛びつきます。Ana は口を閉ざし、話すのはほとんど Leo になります。', run: function (a) {
        talk(a, 'dpp-m-al-bl', '「とにかく優先順位をうまくつけて。タイムブロッキングを試してみて！」');
        a.later(600, function () { talk(a, 'dpp-m-al-ba', '「…はい。わかりました。」'); mood(a, 'dpp-m-al-ana', 'sad'); alTag(a, '心を閉ざす', 'red'); });
        a.show('dpp-m-al-tt dpp-m-al-talk'); alTalk(a, alShare(AL_BEFORE));
      }, wait: 3200 },
      { line: alAt('1. 好奇心'), say: '巻き戻します。Leo は<b>解決策を控え</b>、「忙しい」という言葉に好奇心を向けます。', run: function (a) {
        mood(a, 'dpp-m-al-ana', null); alTag(a, '身構え', 'amber'); progress(a, 'dpp-m-al-m', AL_MOVES.length, 1);
        talk(a, 'dpp-m-al-bl', '「忙しいって、もう少し聞かせて。」');
        a.later(600, function () { talk(a, 'dpp-m-al-ba', '「リリースとサポート当番が同じ週に重なったんです。」'); });
      }, wait: 3000 },
      { line: alAt('2. 内容を'), say: '内容を自分の言葉で<b>言い換え</b>ます。聞いていたことが伝わり、Ana が訂正することもできます。', run: function (a) {
        progress(a, 'dpp-m-al-m', AL_MOVES.length, 2);
        talk(a, 'dpp-m-al-bl', '「つまり今週は、リリースとオンコールの両方があなたに来たんですね。」');
        a.later(600, function () { talk(a, 'dpp-m-al-ba', '「はい。両方同時に。」'); });
      }, wait: 3000 },
      { line: alAt('3. 気持ちに名前'), say: '決めつけではなく、質問の形で<b>気持ちに名前をつけ</b>ます。Ana は「はい」とも「いいえ」とも言えるので、心を開きます。', run: function (a) {
        progress(a, 'dpp-m-al-m', AL_MOVES.length, 3);
        talk(a, 'dpp-m-al-bl', '「それはストレスがたまりそうですね。どうですか？」');
        a.later(600, function () { talk(a, 'dpp-m-al-ba', '「正直、いろいろ取りこぼしているんじゃないかと心配なんです。」'); alTag(a, '心を開く', 'blue'); });
      }, wait: 3200 },
      { line: alAt('4. オープンな質問を 1 つ'), say: '<b>オープンな質問を 1 つ</b>して、黙って待ちます。数秒の沈黙が、Ana が本当の問題を見つける余地になります。', run: function (a) {
        progress(a, 'dpp-m-al-m', AL_MOVES.length, 4); a.hide('dpp-m-al-ba'); a.show('dpp-m-al-sil');
        talk(a, 'dpp-m-al-bl', '「一番つらいのはどこですか？」');
        range(AL_SIL).forEach(function (k) { a.rm('dpp-m-al-s' + k, 'dpp-m-on'); a.later(300 + k * 250, function () { a.add('dpp-m-al-s' + k, 'dpp-m-on'); }); });
        a.later(300 + AL_SIL * 250, function () { talk(a, 'dpp-m-al-ba', '「オンコールの夜です。次の日、集中できなくて。」'); });
        alTalk(a, alShare(AL_AFTER));
      }, wait: 3600 },
      { line: alAt('5. 要約'), say: '<b>要約して確認</b>します。これで 2 人とも本当の問題がわかりました。時間管理ではなく、オンコールの夜です。', run: function (a) {
        progress(a, 'dpp-m-al-m', AL_MOVES.length, 5); a.hide('dpp-m-al-sil');
        talk(a, 'dpp-m-al-bl', '「つまり、オンコールの夜が集中力を奪っているんですね。これで合っていますか？」');
        a.later(700, function () { talk(a, 'dpp-m-al-ba', '「そのとおりです。」'); mood(a, 'dpp-m-al-ana', 'hap'); alTag(a, '理解された', 'green'); });
      }, wait: 3200 },
      { line: alAt('# それから', '- アクションに合意'), say: 'ここで初めて<b>行動</b>します。共有メモの各アクションには担当者と期日があります。', run: function (a) {
        progress(a, 'dpp-m-al-m', AL_MOVES.length, 6); a.hide('dpp-m-al-sig dpp-m-al-bl dpp-m-al-ba');
        a.show('dpp-m-al-act'); mood(a, 'dpp-m-al-ana', 'hap'); mood(a, 'dpp-m-al-leo', 'hap'); alTag(a, '理解された', 'green');
      }, wait: 3000 },
      { line: alAt('- 発話の割合', '- オープンな質問'), say: '簡単なセルフチェック：Leo の発話の割合は <b>' + AL_B[0] + '</b> から <b>' + AL_A[0] + '</b> に下がり、質問が増え、解決策の押し付けはなくなりました。', run: function (a) {
        a.hide('dpp-m-al-mv'); a.show('dpp-m-al-sc'); a.show('dpp-m-al-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Structured Hiring Interviews ======================= */
  var hiCode = [
    '# 構造化された採用面接',
    '目標：仕事の成果を公平に予測する',
    '',
    '# 落とし穴：構造のない雑談',
    '✗ 「楽しい雑談でした。2 人ともサイクリング好き！」',
    '  （類似性バイアスと第一印象バイアス）',
    '',
    '# 1. 職務から始める',
    '- 4 つのコンピテンシー：仕事に本当に必要なもの',
    '',
    '# 2. 全候補者に同じ質問',
    '- 過去の行動：「…したときのことを教えてください」',
    '- 深掘り：「あなたは何をしましたか？ どうなりましたか？」',
    '',
    '# 3. 各手法を統一し、アンカー付き尺度で採点',
    '1 = 事例なし · 2 = あいまいな事例',
    '3 = 明確な事例、自分の行動',
    '4 = 明確、自分の行動、測定できる結果',
    '- 各回答の直後に、メモを添えて採点',
    '',
    '# 4. 評価会議ではアンカリングを避ける',
    '- 各面接官がまずスコアを提出',
    '- それから最大の差を証拠とともに議論',
    '- 雰囲気ではなくスコアカードで決める'
  ];
  var hiAt = finder(hiCode, 'hiring-interviews');
  var HI_COMP = ['問題解決', '当事者意識', 'チームワーク', 'コミュニケーション'];
  var HI_Q = ['解決した難しい問題について教えてください。', '自分が責任を取ったミスについて教えてください。', 'チーム内の意見の対立について教えてください。', '複雑なことを説明した経験について教えてください。'];
  var HI_SCALE = [['1', '事例なし', 'red'], ['2', '曖昧な事例', 'amber'], ['3', '明確な事例、自分の行動', 'blue'], ['4', '… さらに測定できる結果', 'green']];
  var HI_WHO = ['Leo', 'Mia', 'Joe'];
  /* scores[competency][interviewer], on the 1–4 scale */
  var HI_SC = {
    ken: [[3, 2, 3], [2, 2, 1], [3, 3, 3], [4, 4, 3]],
    rina: [[4, 3, 4], [3, 4, 3], [3, 3, 3], [3, 2, 3]]
  };
  var hiCell = function (c, k) { return r1(sum(HI_SC[c][k]) / HI_WHO.length); };
  var hiAll = function (c) { var all = []; HI_SC[c].forEach(function (row) { all = all.concat(row); }); return all; };
  var hiTot = function (c) { return r1(sum(hiAll(c)) / hiAll(c).length); };
  var hiBy = function (c, w) { return r1(sum(HI_SC[c].map(function (row) { return row[w]; })) / HI_COMP.length); };
  if (hiTot('ken') !== '2.8' || hiTot('rina') !== '3.2' || hiCell('ken', 3) !== '3.7' || hiCell('rina', 0) !== '3.7' ||
      HI_WHO.map(function (w, k) { return hiBy('ken', k) + '/' + hiBy('rina', k); }).join() !== '3.0/3.3,2.8/3.0,2.5/3.3') throw new Error('hiring-interviews: data');
  var hiFill = function (a, c, on) {
    range(HI_COMP.length).forEach(function (k) { a.text('dpp-m-hi-' + c + k, on ? hiCell(c, k) : '–'); });
    a.text('dpp-m-hi-' + c + 't', '–');
  };
  var hiCand = function (a, c) {
    if (c === 'ken') { a.show('dpp-m-hi-ken'); a.hide('dpp-m-hi-rina'); } else { a.show('dpp-m-hi-rina'); a.hide('dpp-m-hi-ken'); }
  };
  var hiCards = function (a, show) { a.hide('dpp-m-hi-gut dpp-m-hi-comp dpp-m-hi-qs dpp-m-hi-sca'); if (show) a.show(show); };
  S.push({
    level: 'mid', id: 'hiring-interviews', title: '構造化された採用面接', pillar: '採用', file: 'hiring.md',
    tag: '全員に同じ職務ベースの質問をし、<b>アンカー付きスコアカード</b>を使い、評価会議の前にスコアを確定させます。',
    code: hiCode.join('\n'),
    html:
      I('dpp-m-hi-gut', 24, 44, '<div class="hd">45 分後の Leo の直感</div><div class="dpp-m-quote">「Ken を採用しよう。元気がいい！」</div>' +
        '<div class="row"><span class="chip red">共通の趣味</span><span class="chip red">第一印象</span><span class="chip red">証拠なし</span></div>',
        { w: 400, cls: 'card red hidden' }) +
      I('dpp-m-hi-comp', 24, 44, '<div class="hd">職務 · バックエンドエンジニア</div>' +
        HI_COMP.map(function (t, k) { return '<div class="pp-li blue hidden" id="dpp-m-hi-c' + k + '"><b>' + (k + 1) + '</b> · ' + t + '</div>'; }).join(''),
        { w: 400, cls: 'card blue hidden' }) +
      I('dpp-m-hi-qs', 24, 44, '<div class="hd">同じ質問を同じ順番で</div>' +
        HI_Q.map(function (t, k) { return '<div class="pp-li purple" id="dpp-m-hi-q' + k + '"><b>Q' + (k + 1) + '</b> ' + t + '</div>'; }).join(''),
        { w: 400, cls: 'card purple hidden' }) +
      I('dpp-m-hi-sca', 24, 44, '<div class="hd">アンカー付き尺度 · すべての回答に</div>' +
        HI_SCALE.map(function (s) { return '<div class="dpp-m-band ' + s[2] + '"><i>' + s[0] + '</i><span>' + s[1] + '</span></div>'; }).join(''),
        { w: 400, cls: 'card green hidden' }) +
      fig('dpp-m-hi-leo', 36, 262, 'Leo', '採用マネージャー', 'blue pp-mgr hidden') +
      fig('dpp-m-hi-ken', 330, 262, 'Ken', '候補者', 'amber hidden') +
      fig('dpp-m-hi-rina', 330, 262, 'Rina', '候補者', 'purple hidden') +
      bub('dpp-m-hi-bl', 112, 236, 210, 'l', 'blue') +
      bub('dpp-m-hi-bc', 116, 300, 204, 'r', 'amber') +
      I('dpp-m-hi-sc', 440, 44, '<div class="dpp-m-tb dpp-m-th"><span>スコアカード · 3 人の平均</span><b>Ken</b><b>Rina</b></div>' +
        HI_COMP.map(function (t, k) {
          return '<div class="dpp-m-tb"><span>' + t + '</span><b id="dpp-m-hi-ken' + k + '">–</b><b id="dpp-m-hi-rina' + k + '">–</b></div>';
        }).join('') +
        '<div class="dpp-m-tb dpp-m-tt"><span>総合</span><b id="dpp-m-hi-kent">–</b><b id="dpp-m-hi-rinat">–</b></div>',
        { w: 340, cls: 'card gray hidden' }) +
      I('dpp-m-hi-ind', 440, 272, '<div class="hd">誰かが話す前にスコアを提出</div>' +
        HI_WHO.map(function (w, k) {
          return '<div class="dpp-m-tb dpp-m-lk hidden" id="dpp-m-hi-w' + k + '"><span>🔒 ' + w + '</span><b>' + hiBy('ken', k) + '</b><b>' + hiBy('rina', k) + '</b></div>';
        }).join(''), { w: 340, cls: 'card amber hidden' }) +
      I('dpp-m-hi-dec', 440, 272, '<div class="hd">評価会議の結論</div>' +
        '<div class="pp-li green"><b>Rina に内定</b>：問題解決と当事者意識が強い</div>' +
        '<div class="pp-li blue"><b>Ken</b>：雑談のとおり、コミュニケーションが強い</div>', { w: 340, cls: 'card green hidden dpp-m-wrap' }) +
      moral('dpp-m-hi-moral', '同じ質問、アンカー付きのスコア、独立した評価。それから決める'),
    steps: [
      { line: hiAt('✗ 「楽しい雑談', '（類似性'), say: '構造のない雑談は楽しく感じますが、Leo の「採用」は共通の趣味と<b>第一印象</b>から来ています。', run: function (a) {
        hiCards(a, 'dpp-m-hi-gut'); a.show('dpp-m-hi-leo'); hiCand(a, 'ken'); mood(a, 'dpp-m-hi-ken', 'hap'); mood(a, 'dpp-m-hi-leo', 'hap');
        talk(a, 'dpp-m-hi-bl', '「サイクリングするの？ 私も！」');
        a.later(600, function () { talk(a, 'dpp-m-hi-bc', '「毎週末です！」'); tone(a, 'dpp-m-hi-bc', 'amber'); });
      }, wait: 3200 },
      { line: hiAt('# 1. 職務', '- 4 つのコンピテンシー'), say: '<b>職務</b>から始めます。誰かに会う前に、この仕事に本当に必要な少数のコンピテンシーを挙げます。', run: function (a) {
        hiCards(a, 'dpp-m-hi-comp'); a.hide('dpp-m-hi-bl dpp-m-hi-bc'); mood(a, 'dpp-m-hi-ken', null); mood(a, 'dpp-m-hi-leo', null);
        a.show('dpp-m-hi-sc'); hiFill(a, 'ken', false); hiFill(a, 'rina', false);
        range(HI_COMP.length).forEach(function (k) { a.later(k * 220, function () { a.show('dpp-m-hi-c' + k); }); });
      }, wait: 3000 },
      { line: hiAt('# 2. 全候補者', '- 過去の行動'), say: 'コンピテンシーごとに<b>過去の行動を問う質問</b>を 1 つ用意し、どの候補者にも同じ形で尋ねます。', run: function (a) {
        hiCards(a, 'dpp-m-hi-qs'); a.hide('dpp-m-hi-bc');
        talk(a, 'dpp-m-hi-bl', '「解決した難しい問題について教えてください。」');
      }, wait: 3000 },
      { line: hiAt('- 深掘り'), say: '「私たちは」というあいまいな答えには<b>深掘り</b>します。<i>あなた</i>は何をして、どうなったのか？', run: function (a) {
        hiCards(a, 'dpp-m-hi-qs');
        talk(a, 'dpp-m-hi-bc', '「チームで解決しました。」'); tone(a, 'dpp-m-hi-bc', 'amber');
        a.later(700, function () { talk(a, 'dpp-m-hi-bl', '「あなたは具体的に何をしましたか？ 結果はどうでしたか？」'); });
      }, wait: 3200 },
      { line: hiAt('# 3. 各手法を', '1 = 事例なし', '3 = 明確', '4 = 明確'), say: '各スコアには<b>アンカー</b>、つまり言葉で書いた説明があるので、「3」はどの面接官にとっても同じ意味になります。', run: function (a) {
        hiCards(a, 'dpp-m-hi-sca'); a.hide('dpp-m-hi-bl dpp-m-hi-bc');
      }, wait: 3000 },
      { line: hiAt('- 各回答'), say: '各回答はその<b>直後に</b>、メモを添えて採点します。Ken の列が埋まっていきます。コミュニケーションは強く、当事者意識は弱めです。', run: function (a) {
        hiCards(a, 'dpp-m-hi-sca'); hiCand(a, 'ken'); hiFill(a, 'ken', true); hiFill(a, 'rina', false); a.flash('dpp-m-hi-sc');
      }, wait: 3000 },
      { line: hiAt('- 過去の行動', '- 各回答'), say: 'Rina にも<b>同じ 4 つの質問</b>をします。雑談では控えめですが、答えには明確な行動と結果があります。', run: function (a) {
        hiCand(a, 'rina'); hiFill(a, 'ken', true); hiFill(a, 'rina', true); a.flash('dpp-m-hi-sc');
        talk(a, 'dpp-m-hi-bc', '「原因をキャッシュのバグまで突き止めて、エラーを 90% 減らしました。」'); tone(a, 'dpp-m-hi-bc', 'purple');
      }, wait: 3200 },
      { line: hiAt('# 4. 評価会議', '- 各面接官'), say: '評価会議の前に、3 人の面接官全員が<b>スコアを提出</b>します。声の大きい人が他の人をアンカリングできないようにするためです。', run: function (a) {
        a.hide('dpp-m-hi-bc dpp-m-hi-dec'); a.show('dpp-m-hi-ind');
        range(HI_WHO.length).forEach(function (k) { a.later(k * 300, function () { a.show('dpp-m-hi-w' + k); }); });
      }, wait: 3200 },
      { line: hiAt('- それから', '- 雰囲気ではなく'), say: '総合：Ken <b>' + hiTot('ken') + '</b>、Rina <b>' + hiTot('rina') + '</b>。チームは、一番盛り上がった雑談ではなく、証拠で決めます。', run: function (a) {
        a.hide('dpp-m-hi-ind dpp-m-hi-bc'); a.show('dpp-m-hi-dec');
        a.set('dpp-m-hi-kent', hiTot('ken')); a.set('dpp-m-hi-rinat', hiTot('rina')); a.add('dpp-m-hi-rinat', 'dpp-m-win');
        mood(a, 'dpp-m-hi-rina', 'hap'); a.show('dpp-m-hi-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Fair Performance Reviews ======================= */
  var prCode = [
    '# 公平な人事評価',
    '証拠に基づき、1 年全体を評価する',
    '',
    '# 落とし穴：直近バイアス',
    '✗ 直近 6 週間だけで評価する',
    '  （11 月のリリース遅れ 1 件）',
    '',
    '# 1. 1 年中、証拠ログをつける',
    '- 月 1 回の短いメモ：何があったか',
    '',
    '# 2. 「何を」を目標と照らして評価',
    '- 目標の平均達成率 → 尺度へ',
    '70% 未満 → 1 · 期待を下回る',
    '70–89% → 2 · 一部達成',
    '90–109% → 3 · 期待どおり',
    '110% 以上 → 4 · 期待を上回る',
    '',
    '# 3. マネージャー間でキャリブレーション',
    '- 評価と証拠を並べて比較する',
    '- 甘い評価者と厳しい評価者を補正する',
    '',
    '# 4. 評価面談でサプライズを作らない',
    '- 問題はすべて、起きたときに伝え済み',
    '- 先に本人の自己評価、次にあなたの評価',
    '- 締めくくりは来年の成長目標 2 つ'
  ];
  var prAt = finder(prCode, 'performance-reviews');
  var PR_MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var PR_LOG = ['green', 'green', 'amber', 'green', 'green', 'green', 'green', 'green', 'green', 'green', 'red', 'amber'];
  var PR_MEM = [10, 11];   /* what memory alone keeps: the last two months */
  var PR_POS = PR_LOG.filter(function (t) { return t === 'green'; }).length;
  var PR_GOALS = [['モバイルアプリをリリース', 100], ['サポートチケットを削減', 95], ['若手 2 人をメンタリング', 120], ['課金 v2 をローンチ', 70]];
  var PR_AVG = Math.round(sum(PR_GOALS.map(function (g) { return g[1]; })) / PR_GOALS.length);
  var PR_BANDS = [[0, '1 · 期待を下回る', 'red'], [70, '2 · 一部達成', 'amber'], [90, '3 · 期待どおり', 'blue'], [110, '4 · 期待を上回る', 'green']];
  var prBand = function (pct) { var b = 0; PR_BANDS.forEach(function (x, k) { if (pct >= x[0]) b = k; }); return b; };
  var PR_DRAFT = prBand(PR_GOALS[3][1]);   /* memory sees only the late billing launch */
  var PR_FAIR = prBand(PR_AVG);
  /* calibration: two managers' ratings for their three people, before and after comparing evidence */
  var PR_CAL = [['Leo', [4, 4, 4], [3, 4, 3]], ['Mia', [2, 3, 2], [3, 3, 2]]];
  var prMean = function (xs) { return r1(sum(xs) / xs.length); };
  if (PR_POS !== 9 || PR_LOG.length !== 12 || PR_AVG !== 96 || PR_DRAFT !== 1 || PR_FAIR !== 2 ||
      PR_CAL.map(function (m) { return prMean(m[1]) + '>' + prMean(m[2]); }).join() !== '4.0>3.3,2.3>2.7') throw new Error('performance-reviews: data');
  var prX = function (v) { return ((v - 1) / 3 * 100) + '%'; };
  var prCal = function (a, after) {
    PR_CAL.forEach(function (m, i) {
      var xs = after ? m[2] : m[1];
      xs.forEach(function (v, k) { a.css('dpp-m-pr-d' + i + k, 'left', prX(v)); });
      a.text('dpp-m-pr-cm' + i, '平均 ' + prMean(xs));
    });
    a.set('dpp-m-pr-ch', after ? '証拠でキャリブレーション済み' : '評価案');
  };
  var prRight = function (a, show) { a.hide('dpp-m-pr-goals dpp-m-pr-scale dpp-m-pr-cal dpp-m-pr-agenda'); if (show) a.show(show); };
  var prRate = function (a, b, src) { a.set('dpp-m-pr-rt', PR_BANDS[b][1]); tone(a, 'dpp-m-pr-rt', PR_BANDS[b][2]); a.text('dpp-m-pr-fh', src); };
  S.push({
    level: 'mid', id: 'performance-reviews', title: '公平な人事評価', pillar: 'レビュー', file: 'reviews.md',
    tag: '<b>1 年全体</b>を証拠ログから評価し、結果を定義済みの尺度に当てはめ、キャリブレーションし、決して相手を驚かせません。',
    code: prCode.join('\n'),
    html:
      I('dpp-m-pr-log', 24, 44, '<div class="hd">Ana の証拠ログ · 月 1 件のメモ</div><div class="dpp-m-mons">' +
        PR_MON.map(function (m, k) { return '<div class="dpp-m-mon" id="dpp-m-pr-m' + k + '"><span>' + m + '</span><i class="' + PR_LOG[k] + '"></i></div>'; }).join('') +
        '</div>', { w: 752, cls: 'card gray hidden' }) +
      I('dpp-m-pr-form', 24, 156, '<div class="hd" id="dpp-m-pr-fh">下書き · 記憶から</div>' +
        '<div class="field"><i>何を · 目標</i><b id="dpp-m-pr-wt">–</b></div>' +
        '<div class="field"><i>どのように · ログのメモ</i><b id="dpp-m-pr-hw">–</b></div>' +
        '<div class="field"><i>評価</i><b id="dpp-m-pr-rt" class="dpp-m-pill">–</b></div>' +
        '<div class="field"><i>サプライズ</i><b id="dpp-m-pr-su">–</b></div>', { w: 360, cls: 'card blue hidden' }) +
      I('dpp-m-pr-raised', 24, 336, '<span class="chip green">✓ リリース遅れは 11 月 14 日の 1on1 で話し合い済み</span>', { w: 360, cls: 'hidden' }) +
      I('dpp-m-pr-goals', 404, 156, '<div class="hd">「何を」 · 目標の達成度</div>' +
        PR_GOALS.map(function (g, k) { return meter('dpp-m-pr-g' + k, g[0], g[1] >= 90 ? 'green' : 'amber'); }).join('') +
        '<div class="dpp-m-res" id="dpp-m-pr-avg">平均：–</div>', { w: 372, cls: 'card green hidden dpp-m-wide' }) +
      I('dpp-m-pr-scale', 404, 156, '<div class="hd">評価尺度 · 事前に定義</div>' +
        PR_BANDS.map(function (b, k) {
          return '<div class="dpp-m-band ' + b[2] + '" id="dpp-m-pr-b' + k + '"><i>' + (k === 0 ? '&lt;70%' : k === 3 ? '110%+' : b[0] + '–' + (PR_BANDS[k + 1][0] - 1) + '%') + '</i><span>' + b[1] + '</span></div>';
        }).join(''), { w: 372, cls: 'card blue hidden' }) +
      I('dpp-m-pr-cal', 404, 156, '<div class="hd" id="dpp-m-pr-ch">評価案</div>' +
        '<div class="dpp-m-calax"><span></span><span class="dpp-m-ticks">' + [1, 2, 3, 4].map(function (v) { return '<i style="left:' + prX(v) + '">' + v + '</i>'; }).join('') + '</span><span></span></div>' +
        PR_CAL.map(function (m, i) {
          return '<div class="dpp-m-calrow"><b>' + m[0] + 'のチーム</b><span class="dpp-m-caltr">' +
            range(3).map(function (k) { return '<i id="dpp-m-pr-d' + i + k + '" style="left:' + prX(m[1][k]) + ';top:' + (4 + k * 7) + 'px"></i>'; }).join('') +
            '</span><em id="dpp-m-pr-cm' + i + '">–</em></div>';
        }).join('') + '<div class="pp-sub">点 1 つ = 1 人の評価</div>', { w: 372, cls: 'card purple hidden' }) +
      I('dpp-m-pr-agenda', 404, 156, '<div class="hd">評価面談</div>' +
        '<div class="pp-li blue"><b>1</b> · まず Ana の自己評価</div>' +
        '<div class="pp-li blue"><b>2</b> · 証拠と評価、新しい問題は出さない</div>' +
        '<div class="pp-li green"><b>3</b> · 来年の成長目標 2 つ</div>', { w: 372, cls: 'card green hidden' }) +
      moral('dpp-m-pr-moral', '1 年分の証拠、定義済みの尺度、キャリブレーション、そしてサプライズなし'),
    steps: [
      { line: prAt('# 落とし穴', '✗ 直近', '（11 月の'), say: '記憶だけで書くと、Leo が思い出すのは直近の数週間、つまり 1 件のリリース遅れだけです。評価案：<b>' + PR_BANDS[PR_DRAFT][1] + '</b>。これが<b>直近バイアス</b>です。', run: function (a) {
        a.show('dpp-m-pr-log dpp-m-pr-form'); prRight(a, null); a.hide('dpp-m-pr-raised');
        range(12).forEach(function (k) { var mem = PR_MEM.indexOf(k) !== -1; a.rm('dpp-m-pr-m' + k, 'dpp-m-fog dpp-m-mem'); a.add('dpp-m-pr-m' + k, mem ? 'dpp-m-mem' : 'dpp-m-fog'); });
        a.text('dpp-m-pr-wt', 'billing v2 が遅れた'); a.text('dpp-m-pr-hw', '–'); a.text('dpp-m-pr-su', '–');
        prRate(a, PR_DRAFT, '下書き · 記憶から'); tone(a, 'dpp-m-pr-form', 'red');
      }, wait: 3400 },
      { line: prAt('# 1. 1 年中', '- 月 1 回'), say: '<b>証拠ログ</b>が 1 年全体を呼び戻します。12 件の月次メモのうち ' + PR_POS + ' 件がポジティブです。', run: function (a) {
        range(12).forEach(function (k) { a.rm('dpp-m-pr-m' + k, 'dpp-m-fog dpp-m-mem'); a.later(k * 90, function () { a.flash('dpp-m-pr-m' + k); }); });
        a.set('dpp-m-pr-hw', PR_POS + ' / 12 件がポジティブ'); tone(a, 'dpp-m-pr-form', 'blue');
      }, wait: 3000 },
      { line: prAt('# 2. 「何を」', '- 目標の平均'), say: '「何を」を<b>目標</b>と照らして評価します。1 つは遅れましたが、平均は ' + PR_AVG + '%.', run: function (a) {
        prRight(a, 'dpp-m-pr-goals');
        PR_GOALS.forEach(function (g, k) { a.later(k * 250, function () { setM(a, 'dpp-m-pr-g' + k, Math.min(100, g[1] / 1.2), g[1] + '%'); }); });
        a.set('dpp-m-pr-avg', '平均 ' + PR_AVG + '%'); a.set('dpp-m-pr-wt', PR_AVG + '% 達成');
      }, wait: 3200 },
      { line: prAt('70% 未満', '70–89%', '90–109%', '110% 以上'), say: '<b>事前に定義した尺度</b>では ' + PR_AVG + '% は <b>' + PR_BANDS[PR_FAIR][1] + '</b> になります。気分では決まりません。', run: function (a) {
        prRight(a, 'dpp-m-pr-scale');
        range(4).forEach(function (k) { a.rm('dpp-m-pr-b' + k, 'dpp-m-now'); });
        a.add('dpp-m-pr-b' + PR_FAIR, 'dpp-m-now');
        prRate(a, PR_FAIR, '証拠から');
      }, wait: 3200 },
      { line: prAt('# 3. マネージャー間', '- 評価と証拠'), say: '<b>キャリブレーション</b>では、マネージャーが評価案を並べて比べます。Leo は全員を 4 にし、Mia は厳しく評価しています。', run: function (a) {
        prRight(a, 'dpp-m-pr-cal'); prCal(a, false);
      }, wait: 3200 },
      { line: prAt('- 甘い評価者'), say: '証拠を比べることで、両者が<b>同じ基準</b>に近づきます。Leo のチームの 3 は、Mia のチームの 3 と同じ意味になります。', run: function (a) {
        prRight(a, 'dpp-m-pr-cal'); prCal(a, true);
      }, wait: 3200 },
      { line: prAt('# 4. 評価面談で', '- 問題はすべて'), say: '<b>サプライズなし</b>：リリース遅れは 11 月にすでに話し合っているので、評価面談ではそれを確認するだけです。', run: function (a) {
        a.show('dpp-m-pr-raised'); a.set('dpp-m-pr-su', 'なし'); a.add('dpp-m-pr-m10', 'dpp-m-mem');
      }, wait: 3000 },
      { line: prAt('- 先に本人', '- 締めくくり'), say: '面談では Ana が<b>先に</b>話し、次に Leo が話します。最後は前を向き、2 つの成長目標で締めくくります。', run: function (a) {
        prRight(a, 'dpp-m-pr-agenda'); a.rm('dpp-m-pr-m10', 'dpp-m-mem');
      }, wait: 3000 },
      { say: '公平な評価は 1 年かけて作るものです：<b>記録し、尺度を決め、キャリブレーションする</b>。そして早めに話すこと。', run: function (a) {
        a.hide('dpp-m-pr-raised'); a.show('dpp-m-pr-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 4. Recognition that Lands ======================= */
  var rcCode = [
    '# 伝わる承認',
    '目標：何を繰り返せばよいか本人にわかる',
    '',
    '# 落とし穴：漠然とした称賛',
    '✗ 「みんな、よくやった！」',
    '  （誰が？ 何を？ 誰にもわからない）',
    '',
    '# 具体的に',
    '- 人と行動を名指しする',
    '- 影響を伝える：何をもたらしたか',
    '',
    '# タイミングよく',
    '- 数日以内に（年次評価まで待たない）',
    '',
    '# 相手に合わせる',
    '- 公の場での称賛、個別のメモ、または新しい仕事：',
    '  ask each person what they prefer',
    '',
    '# 公平に',
    '- 誰に感謝したかを今四半期分数える',
    '- 見えない仕事を見る：オンコール、レビュー、ドキュメント',
    '- 同僚同士の感謝も促す（自分からだけでなく）'
  ];
  var rcAt = finder(rcCode, 'recognition');
  var RC_TEAM = [
    { n: 'Ken', r: 'フロントエンド', t: 'blue', p: '公の場' },
    { n: 'Maya', r: 'デザイナー', t: 'purple', p: '個別' },
    { n: 'Tomo', r: 'バックエンド', t: 'green', p: '新しい仕事' },
    { n: 'Sam', r: 'テスター', t: 'amber', p: '公の場' },
    { n: 'Ana', r: 'オンコール', t: 'gray', p: '個別' }
  ];
  /* thanks given per person: Q1 manager only; Q2 manager + peers */
  var RC_Q1 = [7, 5, 3, 1, 0];
  var RC_Q2M = [3, 3, 3, 4, 4], RC_Q2P = [3, 2, 3, 2, 3];
  var RC_Q2 = RC_Q2M.map(function (v, k) { return v + RC_Q2P[k]; });
  var RC_DAYS_B = [30, 21, 14, 45, 21], RC_DAYS_A = [1, 2, 3, 2, 1];
  var median = function (xs) { var s = xs.slice().sort(function (x, y) { return x - y; }); return s[(s.length - 1) / 2]; };
  var rcShare = function (xs) { return Math.round(100 * Math.max.apply(null, xs) / sum(xs)); };
  if (sum(RC_Q1) !== 16 || rcShare(RC_Q1) !== 44 || sum(RC_Q2) !== 30 || rcShare(RC_Q2) !== 23 || sum(RC_Q2P) !== 13 ||
      Math.min.apply(null, RC_Q2) !== 5 || median(RC_DAYS_B) !== 21 || median(RC_DAYS_A) !== 2) throw new Error('recognition: data');
  var RC_MAX = 8;
  var rcFx = function (k) { return 24 + k * 88; };
  var rcBars = function (a, xs, head) {
    a.set('dpp-m-rc-ch', head);
    xs.forEach(function (v, k) { setM(a, 'dpp-m-rc-b' + k, Math.round(v / RC_MAX * 100), String(v)); });
  };
  var rcMsg = function (a, head, quote, t) { a.text('dpp-m-rc-mh', head); a.set('dpp-m-rc-mq', quote); tone(a, 'dpp-m-rc-msg', t); a.show('dpp-m-rc-msg'); };
  var RC_MISS = ['誰が？', '何を？', 'だから？'], RC_HAVE = ['✓ 人', '✓ 行動', '✓ 影響'];
  var rcChips = function (a, ok) {
    range(3).forEach(function (k) { a.text('dpp-m-rc-c' + k, (ok ? RC_HAVE : RC_MISS)[k]); tone(a, 'dpp-m-rc-c' + k, ok ? 'green' : 'red'); });
  };
  var rcLeft = function (a, show) { a.hide('dpp-m-rc-msg dpp-m-rc-time dpp-m-rc-kudos'); if (show) a.show(show); };
  var rcMoods = function (a, list) { RC_TEAM.forEach(function (p, k) { mood(a, 'dpp-m-rc-f' + k, list[k]); }); };
  S.push({
    level: 'mid', id: 'recognition', title: '伝わる承認', pillar: '動機づけ', file: 'recognition.md',
    tag: '<b>具体的で、タイミングがよく、相手に合っていて、公平に行き渡る</b>感謝。誰にも見えない仕事も含めて。',
    code: rcCode.join('\n'),
    html:
      I('dpp-m-rc-msg', 24, 44, '<div class="hd" id="dpp-m-rc-mh">–</div><div class="dpp-m-quote dpp-m-ql" id="dpp-m-rc-mq">–</div><div class="row">' +
        range(3).map(function (k) { return '<span class="chip gray" id="dpp-m-rc-c' + k + '">–</span>'; }).join('') + '</div>', { w: 430, cls: 'card gray hidden' }) +
      I('dpp-m-rc-time', 24, 44, '<div class="hd">行動から感謝までの日数（中央値）</div>' +
        meter('dpp-m-rc-t0', '前', 'red') + meter('dpp-m-rc-t1', '今', 'green') +
        '<div class="pp-sub">早いほど、行動との結びつきがはっきりする</div>', { w: 430, cls: 'card blue hidden' }) +
      I('dpp-m-rc-kudos', 24, 44, '<div class="hd">#kudos チャンネル · 同僚が同僚に感謝</div>' +
        '<div class="pp-li green"><b>Tomo → Sam</b>：不安定なテストのペア作業、ありがとう</div>' +
        '<div class="pp-li purple"><b>Maya → Ana</b>：あなたのランブックのおかげでオンコールの夜が助かりました</div>' +
        '<div class="pp-li blue"><b>Sam → Ken</b>：新しいエラーページでテストが楽になりました</div>', { w: 430, cls: 'card green hidden' }) +
      RC_TEAM.map(function (p, k) {
        return fig('dpp-m-rc-f' + k, rcFx(k), 262, p.n, p.r, p.t + ' hidden') +
          I('dpp-m-rc-p' + k, rcFx(k) - 10, 232, p.p, { w: 84, cls: 'pp-tag ' + p.t + ' hidden' });
      }).join('') +
      I('dpp-m-rc-chart', 480, 44, '<div class="hd" id="dpp-m-rc-ch">感謝の数 · Q1</div>' +
        RC_TEAM.map(function (p, k) { return meter('dpp-m-rc-b' + k, p.n, p.t); }).join('') +
        '<div class="dpp-m-res" id="dpp-m-rc-sh">–</div>', { w: 300, cls: 'card gray hidden' }) +
      I('dpp-m-rc-inv', 480, 262, '<div class="hd">見えない仕事 · Ana</div>' +
        '<div class="row"><span class="chip gray">オンコール</span><span class="chip gray">コードレビュー</span><span class="chip gray">ランブック</span></div>' +
        '<div class="pp-sub">デモもローンチもないので、誰の目にも留まらない</div>', { w: 300, cls: 'card amber hidden' }) +
      moral('dpp-m-rc-moral', '具体的に、すぐに、相手のスタイルで、公平に。見えない仕事も含めて'),
    steps: [
      { line: rcAt('# 落とし穴', '✗ 「みんな、よくやった', '（誰が？'), say: '「みんな、よくやった！」は優しい言葉ですが、何を繰り返せばよいかは<b>誰にも</b>わかりません。', run: function (a) {
        rcLeft(a, null); rcMsg(a, 'Leo から · チームへ', '「みんな、よくやった！」', 'red'); rcChips(a, false);
        RC_TEAM.forEach(function (p, k) { a.show('dpp-m-rc-f' + k); a.hide('dpp-m-rc-p' + k); });
        rcMoods(a, [null, null, null, null, null]);
      }, wait: 3000 },
      { line: rcAt('# 具体的に', '- 人と行動', '- 影響を伝える'), say: '具体的な感謝は、<b>人</b>、<b>行動</b>、<b>影響</b>を挙げます。だから Sam は何が大事だったのかを正確に理解できます。', run: function (a) {
        rcLeft(a, null); rcMsg(a, 'Leo から · Sam へ', '「Sam、あなたの負荷テストでローンチ前にメモリリークが見つかりました。おかげで週末の障害を防げました。ありがとう。」', 'green');
        rcChips(a, true); rcMoods(a, [null, null, null, 'hap', null]); a.flash('dpp-m-rc-f3');
      }, wait: 3400 },
      { line: rcAt('# タイミングよく', '- 数日以内'), say: '<b>タイミング</b>が大切です。以前の Leo は ' + median(RC_DAYS_B) + ' 日後に感謝していましたが、今ではその日数が ' + median(RC_DAYS_A) + '.', run: function (a) {
        rcLeft(a, 'dpp-m-rc-time');
        setM(a, 'dpp-m-rc-t0', Math.round(median(RC_DAYS_B) / 30 * 100), median(RC_DAYS_B) + ' 日');
        a.later(500, function () { setM(a, 'dpp-m-rc-t1', Math.round(median(RC_DAYS_A) / 30 * 100), median(RC_DAYS_A) + ' 日'); });
      }, wait: 3000 },
      { line: rcAt('# 相手に合わせる', '- 公の場', 'ask each person'), say: '<b>相手に合わせる</b>：Ken は公の場での称賛が大好きで、Maya は個別のメモを好み、Tomo はむしろ新しい挑戦を望みます。', run: function (a) {
        rcLeft(a, 'dpp-m-rc-time');
        RC_TEAM.forEach(function (p, k) { a.later(k * 200, function () { a.show('dpp-m-rc-p' + k); }); });
      }, wait: 3200 },
      { line: rcAt('# 公平に', '- 誰に感謝'), say: '感謝を数えます。Ken が受けたのは ' + rcShare(RC_Q1) + '%。Q1 の感謝の総数は ' + sum(RC_Q1) + '。<b>Ana は 0 件でした。</b>', run: function (a) {
        a.show('dpp-m-rc-chart'); rcBars(a, RC_Q1, '感謝の数 · Q1 · Leo から');
        a.set('dpp-m-rc-sh', '最多 ' + rcShare(RC_Q1) + '% · 最少 ' + Math.min.apply(null, RC_Q1));
        rcMoods(a, [null, null, null, null, 'sad']); a.add('dpp-m-rc-f4', 'dpp-m-hl');
      }, wait: 3200 },
      { line: rcAt('- 見えない仕事'), say: 'Ana の仕事は<b>見えません</b>。オンコール、レビュー、ランブック。Leo は本人の希望どおり、個別にその仕事への感謝を伝えます。', run: function (a) {
        a.rm('dpp-m-rc-f4', 'dpp-m-hl'); a.show('dpp-m-rc-inv'); rcLeft(a, null);
        rcMsg(a, 'Leo から · Ana への個別メモ', '「Ana、午前 2 時に決済の障害を直して、原因もまとめてくれましたね。お客様は気づきもしませんでした。ありがとう。」', 'green');
        rcChips(a, true); rcMoods(a, [null, null, null, null, 'hap']);
      }, wait: 3400 },
      { line: rcAt('- 同僚同士'), say: '<b>同僚</b>はマネージャーよりも多くを見ています。kudos チャンネルがあれば、チームで感謝し合えます。', run: function (a) {
        rcLeft(a, 'dpp-m-rc-kudos');
        [[2, 3], [1, 4], [3, 0]].forEach(function (pr, k) { a.later(k * 450, function () { a.send('dpp-m-rc-f' + pr[0], 'dpp-m-rc-f' + pr[1], '★', ''); }); });
        rcMoods(a, ['hap', null, null, 'hap', 'hap']);
      }, wait: 3200 },
      { line: rcAt('- 誰に感謝', '- 同僚同士'), say: 'Q2: ' + sum(RC_Q2) + ' 件の感謝のうち ' + sum(RC_Q2P) + ' 件は同僚からです。最大でも ' + rcShare(RC_Q2) + '% で、全員が最低でも ' + Math.min.apply(null, RC_Q2) + '.', run: function (a) {
        a.hide('dpp-m-rc-inv'); rcBars(a, RC_Q2, '感謝の数 · Q2 · Leo + 同僚');
        a.set('dpp-m-rc-sh', '最多 ' + rcShare(RC_Q2) + '% · 最少 ' + Math.min.apply(null, RC_Q2));
        rcMoods(a, ['hap', 'hap', 'hap', 'hap', 'hap']);
      }, wait: 3400 },
      { say: '承認はスキルです：<b>具体的に、すぐに、相手のスタイルで、公平に</b>。', run: function (a) {
        a.show('dpp-m-rc-moral');
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ----------------------------- Go deeper ----------------------------- */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'active-listening': {
      facts: [
        ['核となる考え', '行動する前に理解する。相手が最初に挙げる問題は、本当の問題でないことが多い'],
        ['言い換え', '内容を自分の言葉で言い直す。聞いていた証拠になり、訂正も促せる'],
        ['気持ちに名前をつける', '質問の形で示す（「ストレスがたまりそうですね。どうですか？」）。相手が受け入れることも訂正することもできる'],
        ['沈黙', 'オープンな質問の後は数秒待つ。人はそのときに一番大事なことを付け加えることが多い'],
        ['セルフチェック', '発話の割合、オープンな質問、言い換え、解決策、割り込みは 1on1 の後に簡単に数えられる']
      ],
      pitfalls: [
        '最初に聞いた問題が本当の問題かを確かめずに解決してしまうこと。',
        '自分の言葉ではなく、オウム返し（相手の言葉をそのまま繰り返す）で言い換えること。',
        '相手に気持ちを尋ねず、「ストレスがたまっているね」と決めつけること。',
        '気まずいからと、沈黙をすべて埋めてしまう。',
        'よく聴いたのに、行動しないこと：理解は合意したアクションで終わる必要があります。'
      ],
      uses: [
        'どの 1on1 でも「大丈夫です」と答えるが、元気がないように見える部下。',
        '同僚についての苦情を持ってきた人。どちらかの肩を持つ前に。',
        'スキップレベルミーティング。人がなかなか率直に話さない場です。',
        '退職面談と、残ってもらうための面談（ステイインタビュー）。'
      ],
      interview: [
        { q: '「すべて順調です」と言うメンバーに、本当は何が起きているかをどう把握しますか？', a: '言葉とサインのギャップに気づき、助言を控え、オープンな質問をして、聞いたことを言い換えます。考えられる気持ちを質問の形で示し、沈黙を置いてから、要約して確認します。本当の問題に合意できて初めて、担当者と期日を決めたアクションに合意します。' },
        { q: '自分が 1on1 でよく聴けているかを、どうやって確かめますか？', a: 'いくつかの 1on1 の後にセルフチェックします。話していた時間は半分未満だったか、オープンな質問をいくつしたか、要約したか、解決策に飛びつかなかったか。1on1 が役に立っているかを相手にも尋ねます。' }
      ]
    },
    'hiring-interviews': {
      facts: [
        ['構造化面接', '職務に関連する同じ質問を、同じ順番で尋ね、同じ書面のアンカーで採点する'],
        ['理由', '選考手法の研究では、構造化面接は構造のない面接よりも仕事の成果をよく予測するとされている'],
        ['行動質問', '「…したときのことを教えてください」：似た状況での過去の行動が証拠になる'],
        ['アンカー付き尺度', '各スコアのレベルに説明があるので、面接官が「3」に込める意味がそろう'],
        ['独立した採点', '最初の意見や声の大きい意見にアンカリングされないよう、評価会議の前にスコアを提出する']
      ],
      pitfalls: [
        '最初の数分で決めてしまい、残りの面接をその確認に使うこと。',
        '「自分たちに似た」人を採用し（類似性バイアス）、それをカルチャーフィットと呼ぶこと。',
        '「私たちは…」という答えを、候補者自身の行動を深掘りせずに受け入れること。',
        '候補者ごとに質問を変え、スコアを比較できなくすること。',
        'スコアを書き留める前に評価会議を始め、一番上の立場の人の声で決まること。'
      ],
      uses: [
        '社内異動や昇進を含む、あらゆる採用プロセス。',
        '面接官ごとにコンピテンシーを分担し、各自が少ない領域をより深く掘る。',
        '各アンカーの回答例を使って新しい面接官を育成する。',
        '後から採用結果を振り返り、どのコンピテンシーが成功を予測したかを確かめる。'
      ],
      interview: [
        { q: '面接を公平で予測力のあるものにするには、どうしますか？', a: '職務から少数のコンピテンシーを導き、すべての候補者に同じ行動質問をし、本人の行動と結果を深掘りし、各回答をすぐにアンカー付きの 1–4 の尺度で採点します。評価会議の前に全面接官がスコアを提出し、証拠に基づいて決めます。' },
        { q: '2 人の面接官の意見がある候補者について大きく分かれています。どうしますか？', a: '差が最も大きいコンピテンシーに注目し、それぞれにスコアの裏付けとなる証拠を共有してもらいます。たいていは、一方がより深く掘り下げていたか、別の事例を聞いています。それでも証拠が乏しければ、意見を平均するのではなく、証拠の不足として明示します。' }
      ]
    },
    'performance-reviews': {
      facts: [
        ['直近バイアス', '年次評価で、直近の数週間や数か月を重視しすぎること'],
        ['証拠ログ', '1 年を通じた日付入りの短いメモ：結果、行動、伝えたフィードバック'],
        ['何を、どのように', '目標に対する結果と、それを得るための行動を、別々に評価する'],
        ['キャリブレーション', 'マネージャーがチームをまたいで評価と証拠を比べ、同じ評価が同じパフォーマンスを意味するようにする'],
        ['サプライズなし', 'ネガティブなことが評価面談で初めて出てきてはいけない。それは起きたときに 1on1 で伝えるもの']
      ],
      pitfalls: [
        '前の晩に記憶だけで評価を書くこと。',
        'ハロー効果：1 つの大きな成功（または失敗）がすべての評価を左右すること。',
        '甘い評価者や厳しい評価者の尺度が一度も比較されないこと。',
        '報酬の話と成長の話を混ぜてしまい、誰もフィードバックを聞いていないこと。',
        '来年の目標ではなく、評価で面談を終えること。'
      ],
      uses: [
        '年次・半期の評価と昇進の審査。',
        '似た職務のマネージャー同士のキャリブレーション会議。',
        '自己評価を書くとき：同じ証拠ログが自分の評価にも使える。',
        'チームのマネージャーが替わるときの引き継ぎの準備。'
      ],
      interview: [
        { q: '人事評価で直近バイアスをどう避けますか？', a: '毎月、1 人ずつ短い証拠メモを残し、期初に設定した目標と結果を比べ、事前に定義した尺度に当てはめます。本人の自己評価も依頼します。そこで年初の成果を思い出すことがよくあります。' },
        { q: 'キャリブレーションとは何で、なぜ重要なのですか？', a: 'マネージャーが評価案と証拠を持ち寄り、並べて比べることです。甘い評価者と厳しい評価者を補正し、「期待どおり」がどのチームでも同じ意味になるようにします。これは報酬や昇進の公平さにとって重要です。' }
      ]
    },
    'recognition': {
      facts: [
        ['具体的', '人、行動、影響を挙げる。そうすれば何を繰り返せばよいかが本人にわかる'],
        ['タイミング', '行動の直後の感謝は、行動と結果の結びつきをはっきり保つ'],
        ['相手に合わせる', '公の場での称賛を好む人もいれば、個別のメモや新しい責任を好む人もいる：本人に聞く'],
        ['公平な配分', '誰を承認したかを数える。目立つ仕事（デモ、ローンチ）が承認の大半を集めがち'],
        ['同僚からの承認', '同僚は、マネージャーよりもはるかに多くの日々の仕事を見ている']
      ],
      pitfalls: [
        '誰も行動に移せない、漠然とした称賛（「みんな、よくやった」）。',
        '感謝をすべて年次評価まで取っておくこと。',
        '人前で褒められるのが恥ずかしい人を、公の場で褒めること。',
        'いつも同じ目立つ人に感謝し、サポート、レビュー、ドキュメントを見落とすこと。',
        '不公平な報酬や業務量を直す代わりに、承認でごまかすこと。'
      ],
      uses: [
        '週次のチームミーティング：影響を添えた具体的な感謝を 1〜2 件。',
        '同僚同士で感謝し合う共有の kudos チャンネル。',
        '誰を何について承認したかの四半期ごとの確認。',
        '評価の証拠を書くとき：承認のメモがそのまま証拠になる。'
      ],
      interview: [
        { q: 'チームの仕事をどのように承認していますか？', a: '具体的に（人、行動、影響）伝え、数日以内に伝え、形を相手に合わせます：公の場、個別、または新しい挑戦。四半期ごとに誰に感謝したかを確認し、オンコールやレビューのような目立たない仕事を見落とさないようにします。同僚同士の感謝も促します。' },
        { q: 'あるメンバーがいつも評価されていないようです。どうしますか？', a: 'その人が実際に何をしているかを把握します。サポートやレビューのような見えない仕事であることが多いので、それを見えるようにします。本人が好む形で具体的に感謝し、ステークホルダーに影響を伝え、評価にきちんと反映されるようにします。' }
      ]
    }
  });
})();
