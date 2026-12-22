/* Communication & Influence track — Foundations (level 'core'): clear messages, active listening,
 * storytelling. Stage is 800 x 450 px. The right panel is a NOTES panel (lang: 'notes'); each step
 * highlights the note line(s) it illustrates, looked up by text with `at` (it throws if a line is
 * missing, so notes and steps cannot drift apart). People are simple schematic SVG figures with
 * fictional names (managers wear a tie); moods change the mouth.
 * Every step sets its end state directly (a.later runs immediately while fast-forwarding),
 * so a deep link lands on the same picture as live playback. CSS: core.css (cm1-*). */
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
        if (hit < 0) throw new Error(name + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad), optional tie ---- */
  var FIG = '<svg class="cm1-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="cm1-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<path class="cm1-tie" d="M32 40 L28.5 46 L32 58 L35.5 46 Z"/>' +
    '<circle class="cm1-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="cm1-eye" cx="27" cy="18.5" r="1.8"/><circle class="cm1-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="cm1-mo cm1-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="cm1-mo cm1-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="cm1-mo cm1-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b><small>' + (role || '') + '</small>', { w: 64, cls: 'cm1-fig ' + (cls || 'gray') });
  };
  var mood = function (a, id, m) { a.rm(id, 'cm1-hap cm1-sad'); if (m) a.add(id, 'cm1-' + m); };
  /* speech bubble; tail: bl / br (down-left / down-right); th = thought bubble */
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'cm1-bub cm1-' + tail + ' ' + (cls || 'gray') + ' hidden' }); };
  var talk = function (a, id, html) { a.text(id, html); a.show(id); a.flash(id); };
  var tag = function (a, id, text, t) { a.text(id, text); tone(a, id, t); a.show(id); a.flash(id); };

  var S = [];

  /* ======================= 1. Clear Messages ======================= */
  var clCode = [
    '# 明確なメッセージ',
    '忙しい読み手は数秒で判断する',
    '結論を最初に書く',
    '',
    '# 埋もれたメッセージ',
    '- 時系列で書く：まず…をして…',
    '- 要点は最後に来る（または来ない）',
    '',
    '# 結論を最初に',
    '- 1. 要点：求めること、わかったこと',
    '- 2. 主な理由を 2〜3 つ',
    '- 3. 詳細は聞かれたときだけ',
    '',
    '# ピラミッド原則（Barbara Minto）',
    '- 頂点に 1 つの考え',
    '- 裏付けとなる論点を下にまとめる',
    '- 各階層が「なぜ？」か「どうやって？」に答える',
    '',
    '# わかりやすくする',
    '- 1 通のメール・1 枚のスライドにメッセージは 1 つ',
    '- 依頼と期限を明記する',
    '- 短い文、平易な言葉',
    '',
    '# 送信前のチェック',
    '- 一文で言えるか？',
    '- 相手は次に何をすべきかわかるか？'
  ];
  var clAt = finder(clCode, 'clear-message');
  /* reading clock: each line takes READ_S seconds; the manager gives a message BUDGET seconds */
  var READ_S = 8, BUDGET = 30, SCALE = 50;
  var COST_A = 40, COST_B = 28; /* tenths of ¥1M a year: ¥4.0M vs ¥2.8M */
  var SAVE = COST_A - COST_B;
  var OLD = ['月：両ベンダーと面談', '火：価格を確認', '水：2 つのテストを実施', '木：コストを比較', '結論：Tool B を提案します。金曜までに承認いただけますか？'];
  var OLD_POINT = OLD.length - 1, NEW_POINT = 0;
  var tOld = (OLD_POINT + 1) * READ_S, tNew = (NEW_POINT + 1) * READ_S;
  var pct = function (s) { return Math.round(s / SCALE * 100) + '%'; };
  var m1 = function (t) { return '¥' + (t / 10).toFixed(1) + 'M'; };
  if (SAVE !== 12 || tOld !== 40 || tNew !== 8 || !(tOld > BUDGET && tNew < BUDGET)) throw new Error('clear-message: data');
  var NEW = [
    'Tool B を選びましょう。金曜までに承認をお願いします。',
    '• 年間 ' + m1(SAVE) + ' の節約 (' + m1(COST_B) + ' vs ' + m1(COST_A) + ')',
    '• 2 つのテストに両方合格',
    '• 2 週間で導入開始可能',
    '詳細：テスト記録を添付'
  ];
  var clLines = function (p, rows, key) {
    return rows.map(function (t, k) {
      return '<div class="cm1-ln' + (k === key ? ' cm1-key' : '') + (p === 'n' && k === rows.length - 1 ? ' cm1-det' : '') + '" id="cm1-cl-' + p + k + '">' + t + '</div>';
    }).join('');
  };
  var clBar = function (id, label, sec, t) {
    return '<div class="cm1-brow"><span>' + label + '</span><div class="cm1-track"><i class="cm1-fill ' + t + '" id="' + id + '"></i>' +
      '<em class="cm1-limit" style="left:' + pct(BUDGET) + '"></em></div><b id="' + id + '-v">' + sec + ' s</b></div>';
  };
  S.push({
    level: 'core', id: 'clear-message', title: '明確なメッセージ', pillar: '構造', file: 'clear-message.md',
    tag: '<b>結論を最初に</b>、理由はその後に。1 通のメールで学ぶピラミッド原則。',
    code: clCode.join('\n'),
    html:
      I('cm1-cl-old', 20, 46, '<div class="hd">宛先：Leo · 件名：今週の報告</div>' + clLines('o', OLD, OLD_POINT), { w: 310, cls: 'card gray cm1-msg hidden' }) +
      I('cm1-cl-new', 20, 46, '<div class="hd">宛先：Leo · Tool B：金曜までにご承認を</div>' + clLines('n', NEW, NEW_POINT), { w: 310, cls: 'card green cm1-msg hidden' }) +
      fig('cm1-cl-leo', 392, 150, 'Leo', 'マネージャー', 'amber cm1-mgr hidden') +
      fig('cm1-cl-mina', 392, 292, 'Mina', 'アナリスト', 'blue hidden') +
      bub('cm1-cl-bl', 338, 66, 116, 'br', 'amber') +
      I('cm1-cl-clock', 490, 46, '<div class="hd">Leo が要点にたどり着くまでの時間</div>' +
        clBar('cm1-cl-f0', '時系列順', tOld, 'red') + clBar('cm1-cl-f1', '結論を最初に', tNew, 'green') +
        '<div class="cm1-cap">▏ Leo の持ち時間 ' + BUDGET + ' 秒 · 1 行 ' + READ_S + ' 秒</div>',
        { w: 290, cls: 'card gray hidden' }) +
      I('cm1-cl-pyr', 490, 196, '<div class="hd">ピラミッド原則</div>' +
        '<div class="cm1-ptop" id="cm1-cl-p0">Tool B を選ぶ</div>' +
        '<svg class="cm1-plink" id="cm1-cl-pl" viewBox="0 0 266 26" aria-hidden="true"><path d="M133 0 L44 26 M133 0 L133 26 M133 0 L222 26"/></svg>' +
        '<div class="cm1-prow" id="cm1-cl-pr"><span>安い</span><span>テスト済み</span><span>すぐ使える</span></div>' +
        '<div class="cm1-cap" id="cm1-cl-pq">各ボックスが「なぜ？」に答える</div>',
        { w: 290, cls: 'card purple hidden' }) +
      I('cm1-cl-tips', 20, 300, '<span class="chip green">✓ メッセージは 1 つ</span> <span class="chip green">✓ 依頼 + 期限</span> <span class="chip green">✓ 平易な言葉</span>',
        { w: 370, cls: 'cm1-chips hidden' }) +
      I('cm1-cl-test', 20, 346, '<span class="chip purple">? 一文で言える</span> <span class="chip purple">? 次の行動が明確</span>', { w: 370, cls: 'cm1-chips hidden' }) +
      moral('cm1-cl-moral', '要点から始め、理由はその後に'),
    steps: [
      { line: clAt('# 明確なメッセージ', '忙しい読み手', '結論を最初に'), say: 'Leo は忙しいマネージャーです。多くの読み手と同じく、メッセージが自分に関係あるかを<b>数秒</b>で判断します。', run: function (a) {
        a.show('cm1-cl-leo cm1-cl-mina cm1-cl-clock');
        a.css('cm1-cl-f0 cm1-cl-f1', 'width', '0%'); a.hide('cm1-cl-f0-v cm1-cl-f1-v');
      }, wait: 3000 },
      { line: clAt('# 埋もれたメッセージ', '- 時系列で書く'), say: 'Mina は報告を<b>時系列</b>で送ります。月曜、火曜、水曜…。そう書くのが自然に感じられるからです。', run: function (a) {
        a.show('cm1-cl-old'); a.send('cm1-cl-mina', 'cm1-cl-leo', '✉');
      }, wait: 3200 },
      { line: clAt('- 要点は最後に来る'), say: 'Leo は 30 秒読んで読むのをやめます。<b>要点</b>は最後の行にあったため、依頼に気づきません。', run: function (a) {
        [0, 1, 2, 3].forEach(function (k) { a.later(250 * k, function () { a.add('cm1-cl-o' + k, 'cm1-read'); }); });
        a.add('cm1-cl-o4', 'cm1-miss');
        a.css('cm1-cl-f0', 'width', pct(tOld)); a.show('cm1-cl-f0-v');
        a.later(1100, function () { mood(a, 'cm1-cl-leo', 'sad'); talk(a, 'cm1-cl-bl', '長すぎる。結局何が必要なの？'); });
      }, wait: 3800 },
      { line: clAt('# 結論を最初に', '- 1. 要点'), say: 'Mina は書き直します。<b>結論を最初に</b>。依頼は件名と 1 行目に入れます。', run: function (a) {
        a.hide('cm1-cl-old cm1-cl-bl'); mood(a, 'cm1-cl-leo', null);
        a.show('cm1-cl-new'); a.add('cm1-cl-n1 cm1-cl-n2 cm1-cl-n3 cm1-cl-n4', 'cm1-off');
        a.css('cm1-cl-f1', 'width', pct(tNew)); a.show('cm1-cl-f1-v'); a.flash('cm1-cl-n0');
      }, wait: 3400 },
      { line: clAt('- 2. 主な理由を 2〜3 つ'), say: '次に<b>3 つの理由</b>を 1 行に 1 つずつ。年間の節約額は ' + m1(COST_A) + ' − ' + m1(COST_B) + ' = <b>' + m1(SAVE) + '</b> です。', run: function (a) {
        a.rm('cm1-cl-n1 cm1-cl-n2 cm1-cl-n3', 'cm1-off'); a.flash('cm1-cl-n1 cm1-cl-n2 cm1-cl-n3');
      }, wait: 3400 },
      { line: clAt('- 3. 詳細は'), say: '月曜から木曜までの経緯は<b>詳細</b>として添付し、必要な人だけが読めるようにします。', run: function (a) {
        a.rm('cm1-cl-n4', 'cm1-off'); a.flash('cm1-cl-n4');
      }, wait: 3000 },
      { line: clAt('# ピラミッド原則', '- 頂点に 1 つの考え', '- 裏付けとなる論点', '- 各階層が'), say: 'これが<b>ピラミッド原則</b>です。頂点に 1 つの考え、その下にまとめた理由。各ボックスが「なぜ？」に答えます。', run: function (a) {
        a.show('cm1-cl-pyr'); a.flash('cm1-cl-p0');
      }, wait: 3600 },
      { line: clAt('- 1 通のメール', '- 依頼と', '- 短い文'), say: '1 通のメールに<b>メッセージは 1 つ</b>。依頼と期限を明記し、平易な言葉を使います。Leo は 1 分で返信します。', run: function (a) {
        a.show('cm1-cl-tips'); a.send('cm1-cl-leo', 'cm1-cl-mina', '承認 ✓', 'ok');
        mood(a, 'cm1-cl-leo', 'hap'); mood(a, 'cm1-cl-mina', 'hap');
        a.later(600, function () { talk(a, 'cm1-cl-bl', '承認します。進めてください！'); });
      }, wait: 3600 },
      { line: clAt('# 送信前のチェック', '- 一文で言える', '- 相手は次に'), say: '送信前のチェック：<b>一文</b>で言えますか？ 相手は<b>次の行動</b>がわかりますか？', run: function (a) {
        a.show('cm1-cl-test'); a.flash('cm1-cl-test');
      }, wait: 3200 },
      { say: '<b>要点</b>から始め、理由はその後に。', run: function (a) {
        a.show('cm1-cl-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. Active Listening ======================= */
  var alCode = [
    '# アクティブリスニング（積極的傾聴）',
    '理解するために聴く。返事をするためではない',
    '（心理学者 Carl Rogers の考え）',
    '',
    '# よくある落とし穴',
    '- 返答を考えながら聞く（相手が話している最中に）',
    '- すぐに助言や解決策に飛びつく',
    '- 「私も」話で話の主導権を奪う',
    '',
    '# 3 つのステップ',
    '- 1. 聴く：全神経を集中し、遮らない',
    '- 2. 言い換える：「つまり…ということですね」',
    '- 3. 尋ねる：オープンな質問「何が…？ どのように…？」',
    '',
    '# 上手な言い換え',
    '- 短く、自分の言葉で',
    '- 気持ちにも触れる：「大変そうですね」',
    '- 確認する：「これで合っていますか？」',
    '',
    '# オープンな質問',
    '- 「いちばん大変なのはどこですか？」',
    '- 「何がいちばん助けになりますか？」',
    '- 「なぜ…しなかったの？」は避ける（責めているように聞こえる）',
    '',
    '# うまくいっているサイン',
    '- 相手が「はい、その通りです」と言う',
    '- 相手がより多く話し、自分で次の一手を見つける'
  ];
  var alAt = finder(alCode, 'active-listening');
  /* talk time in seconds for the two versions of the same 1-minute chat */
  var TALK = [{ you: 42, sam: 18 }, { you: 15, sam: 45 }];
  var share = TALK.map(function (t) { return Math.round(t.you / (t.you + t.sam) * 100); });
  if (TALK[0].you + TALK[0].sam !== 60 || TALK[1].you + TALK[1].sam !== 60 || share[0] !== 70 || share[1] !== 25) throw new Error('active-listening: data');
  var TRAPS = ['返答を考えてしまう', 'すぐに助言する', '「私も」話'];
  var MOVES = [['聴く', '全神経を集中する'], ['言い換える', '自分の言葉で'], ['尋ねる', 'オープンな質問']];
  var alBar = function (k, label) {
    return '<div class="cm1-srow cm1-off" id="cm1-al-s' + k + '"><span>' + label + '</span><div class="cm1-stack">' +
      '<i class="blue" style="width:' + share[k] + '%">' + share[k] + '%</i><i class="purple" style="width:' + (100 - share[k]) + '%">' + (100 - share[k]) + '%</i></div></div>';
  };
  S.push({
    level: 'core', id: 'active-listening', title: 'アクティブリスニング', pillar: '傾聴', file: 'active-listening.md',
    tag: '3 つのステップ：<b>聴く</b>、<b>言い換える</b>、<b>尋ねる</b>。まず理解すれば、相手は自分で前に進む道を見つけます。',
    code: alCode.join('\n'),
    html:
      fig('cm1-al-you', 50, 262, 'あなた', 'チームリーダー', 'blue hidden') +
      fig('cm1-al-sam', 380, 262, 'Sam', '開発者', 'purple hidden') +
      bub('cm1-al-bs', 246, 64, 204, 'br', 'purple') +
      bub('cm1-al-by', 40, 150, 204, 'bl', 'blue') +
      I('cm1-al-th', 30, 52, '', { w: 200, cls: 'cm1-bub cm1-th blue hidden' }) +
      I('cm1-al-tag', 262, 300, '', { cls: 'cm1-tag gray hidden' }) +
      I('cm1-al-card', 490, 46, '<div class="hd" id="cm1-al-hd">よくある落とし穴</div>' +
        TRAPS.map(function (t, k) { return '<div class="cm1-mv red cm1-off" id="cm1-al-t' + k + '"><i>✗</i>' + t + '</div>'; }).join('') +
        MOVES.map(function (m, k) { return '<div class="cm1-mv green cm1-off" id="cm1-al-m' + k + '"><i>' + (k + 1) + '</i><b>' + m[0] + '</b><span>' + m[1] + '</span></div>'; }).join(''),
        { w: 290, cls: 'card gray hidden' }) +
      I('cm1-al-share', 490, 214, '<div class="hd">1 分間の会話で誰が話しているか</div>' +
        '<div class="cm1-key2"><i class="blue"></i>あなた <i class="purple"></i>Sam</div>' +
        alBar(0, '1 回目') + alBar(1, '2 回目'), { w: 290, cls: 'card gray hidden' }) +
      moral('cm1-al-moral', 'まず理解する：聴く、言い換える、そして尋ねる'),
    steps: [
      { line: alAt('# アクティブリスニング（積極的傾聴）', '理解するために聴く', '（心理学者'), say: 'Sam が心配そうに相談に来ます。<b>アクティブリスニング</b>とは、返事をするためではなく、理解するために聴くことです。', run: function (a) {
        a.show('cm1-al-you cm1-al-sam'); mood(a, 'cm1-al-sam', 'sad');
        talk(a, 'cm1-al-bs', 'リリースまであと 3 日なのに、テストが失敗し続けていて…');
      }, wait: 3200 },
      { line: alAt('# よくある落とし穴', '- 返答を考え'), say: '落とし穴その 1：Sam がまだ話しているのに、もう<b>返答を考えて</b>います。', run: function (a) {
        a.show('cm1-al-card cm1-al-th'); a.text('cm1-al-th', '解決策はわかってる。2 人増やせば…'); a.flash('cm1-al-th');
        a.rm('cm1-al-t0', 'cm1-off'); a.flash('cm1-al-t0');
      }, wait: 3200 },
      { line: alAt('- すぐに助言', '- 「私も」話'), say: 'そして<b>助言</b>と「私もね」話に飛びつきます。Sam は黙り込み、話していたのはほとんどあなたでした。', run: function (a) {
        a.hide('cm1-al-th');
        talk(a, 'cm1-al-by', '週末に作業すればいいよ。私も似たリリースのときは…');
        a.rm('cm1-al-t1 cm1-al-t2', 'cm1-off');
        a.later(700, function () { tag(a, 'cm1-al-tag', '心を閉ざす', 'red'); a.show('cm1-al-share'); a.rm('cm1-al-s0', 'cm1-off'); a.flash('cm1-al-s0'); });
      }, wait: 3800 },
      { line: alAt('# 3 つのステップ', '- 1. 聴く'), say: '巻き戻します。ステップ 1：全神経を集中して<b>聴く</b>。スマホは見ず、遮りません。Sam はもっと話してくれます。', run: function (a) {
        a.hide('cm1-al-by'); a.text('cm1-al-hd', '3 つのステップ'); a.add('cm1-al-t0 cm1-al-t1 cm1-al-t2', 'cm1-off');
        a.rm('cm1-al-m0', 'cm1-off'); a.add('cm1-al-m0', 'cm1-on'); a.add('cm1-al-you', 'glow');
        tag(a, 'cm1-al-tag', '話している', 'blue');
        talk(a, 'cm1-al-bs', '…日程は動かせないし、一人で抱えている気がして。');
      }, wait: 3400 },
      { line: alAt('- 2. 言い換える', '- 短く、自分の', '- 気持ちにも'), say: 'ステップ 2：<b>言い換える</b>。短く、自分の言葉で言い返し、<b>気持ち</b>にも触れます。', run: function (a) {
        a.rm('cm1-al-you', 'glow'); a.rm('cm1-al-m0', 'cm1-on'); a.rm('cm1-al-m1', 'cm1-off'); a.add('cm1-al-m1', 'cm1-on');
        talk(a, 'cm1-al-by', 'つまり、テストは失敗し、日程は動かせず、一人で抱えている気がしているんですね。大変そうですね。');
      }, wait: 3800 },
      { line: alAt('- 確認する：「', '- 相手が「はい、その通りです」と言う'), say: 'そして<b>確認</b>します。「これで合っていますか？」「はい、その通りです」。Sam はわかってもらえたと感じます。', run: function (a) {
        talk(a, 'cm1-al-by', 'これで合っていますか？');
        a.later(700, function () { talk(a, 'cm1-al-bs', 'はい、その通りです。'); mood(a, 'cm1-al-sam', null); tag(a, 'cm1-al-tag', '聞いてもらえたと感じる', 'green'); });
      }, wait: 3200 },
      { line: alAt('- 3. 尋ねる', '- 「何がいちばん助けになりますか？」', '- 「なぜ…しなかった'), say: 'ステップ 3：オープンな質問を<b>尋ねる</b>。「何がいちばん助けになりますか？」。「なぜ…しなかったの？」は避けます。責めているように聞こえるからです。', run: function (a) {
        a.rm('cm1-al-m1', 'cm1-on'); a.rm('cm1-al-m2', 'cm1-off'); a.add('cm1-al-m2', 'cm1-on');
        talk(a, 'cm1-al-by', '何がいちばん助けになりますか？');
        a.later(800, function () { talk(a, 'cm1-al-bs', '2 日間、レビュアーがもう 1 人いれば。'); });
      }, wait: 3600 },
      { line: alAt('# うまくいっているサイン', '- 相手がより多く話し'), say: 'いまや Sam が話す時間は <b>' + (100 - share[1]) + '%</b>。以前の ' + (100 - share[0]) + '% から増え、自分で次の一手を見つけます。', run: function (a) {
        a.rm('cm1-al-m2', 'cm1-on'); a.rm('cm1-al-s1', 'cm1-off'); a.flash('cm1-al-s1');
        a.hide('cm1-al-by'); mood(a, 'cm1-al-sam', 'hap'); mood(a, 'cm1-al-you', 'hap');
        talk(a, 'cm1-al-bs', '今日 Ana にレビューを頼んでみます。ありがとうございます！');
        tag(a, 'cm1-al-tag', '次の一歩を自分で決める', 'green');
      }, wait: 3600 },
      { say: 'まず理解する：<b>聴く</b>、<b>言い換える</b>、そして<b>尋ねる</b>。', run: function (a) {
        a.show('cm1-al-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. Storytelling ======================= */
  var stCode = [
    '# ストーリーテリング',
    '事実の羅列は忘れやすい',
    '短いストーリーが事実に形を与える',
    '',
    '# ストーリーの型：状況 – 複雑化 – 解決',
    '- 状況：共通の出発点',
    '- 複雑化：何が変わったか、問題',
    '- 解決：自分の案、根拠、依頼',
    '',
    '# 状況',
    '- 聞き手がすでに同意していること',
    '  「1 日 200 件の問い合わせに対応しています。」',
    '',
    '# 複雑化',
    '- 緊張感：聞き手が関心を持つ理由',
    '  「3 月以降、待ち時間が 2 日に倍増しました。」',
    '',
    '# 解決',
    '- 自分の答えと、それで何が変わるか',
    '  「FAQ ボットで 40%、1 日 80 件に回答できます。」',
    '',
    '# 人間味を出す',
    '- 実在の 1 人：「Kenji は 3 日待たされた」',
    '- 具体的な数字を使う（あいまいな形容詞ではなく）',
    '',
    '# 短くまとめる',
    '- 1 分以内：核となるストーリー',
    '- 明確な依頼で締めくくる'
  ];
  var stAt = finder(stCode, 'storytelling');
  var TICKETS = 200, BOT_PCT = 40, WAIT0 = 1, WAIT1 = 2, KENJI = 3, WPM = 150;
  var botN = TICKETS * BOT_PCT / 100;
  /* the story as told (English source, used only to estimate speaking time) */
  var STORY = [
    'Our support team answers 200 tickets a day, and customers like us.',
    'But since March, the wait has doubled from 1 day to 2 days.',
    'Last week Kenji waited 3 days for a refund, and he left us.',
    'A FAQ bot can answer 40% of tickets, that is 80 a day, so people with real problems get help fast.',
    'Can I have your OK for a 4-week pilot in May?'
  ];
  var words = STORY.join(' ').split(/\s+/).length;
  var secs = Math.round(words / WPM * 60);
  if (botN !== 80 || WAIT1 / WAIT0 !== 2 || !(secs > 20 && secs < 60) || KENJI <= WAIT1) throw new Error('storytelling: data');
  var SCR = [
    ['S', '状況', '1 日 <b>' + TICKETS + ' 件の問い合わせ</b>に対応し、お客様にも好評です。', 'blue'],
    ['C', '複雑化', '3 月以降、待ち時間が<b>倍増</b>しました。 ' + WAIT0 + ' 日 → ' + WAIT1 + ' 日。', 'amber'],
    ['R', '解決', 'FAQ ボットが回答できるのは <b>' + BOT_PCT + '%</b>: ' + botN + ' 件/日。', 'green']
  ];
  var AUD = [['cm1-st-a0', 196, 'Ivo', '経理', 'gray'], ['cm1-st-a1', 290, 'Lin', '運用', 'gray'], ['cm1-st-a2', 384, 'Omar', '営業', 'gray']];
  var audIds = AUD.map(function (p) { return p[0]; }).join(' ');
  S.push({
    level: 'core', id: 'storytelling', title: 'ストーリーテリング', pillar: 'ストーリー', file: 'storytelling.md',
    tag: '<b>状況、複雑化、解決</b>：事実の羅列を、記憶に残る短いストーリーに変えます。',
    code: stCode.join('\n'),
    html:
      svg(wire('cm1-st-arc', 'M30 200 L140 200 C205 200 225 76 290 76 C350 76 375 150 455 158', { cls: 'cm1-arc', marker: 'none' })) +
      I('cm1-st-dull', 30, 56, '<div class="hd">サポート状況報告</div><ul class="cm1-ul"><li>' + TICKETS + ' 件/日</li><li>平均待ち時間 ' + WAIT1 +
        ' 日</li><li>FAQ ボットの回答可能率 ' + BOT_PCT + '%</li><li>5 月にパイロット実施可能</li></ul>', { w: 300, cls: 'card gray hidden' }) +
      I('cm1-st-ls', 36, 212, '<b>S</b> 状況', { cls: 'cm1-al blue hidden' }) +
      I('cm1-st-lc', 236, 44, '<b>C</b> 複雑化', { cls: 'cm1-al amber hidden' }) +
      I('cm1-st-lr', 336, 170, '<b>R</b> 解決', { cls: 'cm1-al green hidden' }) +
      fig('cm1-st-nora', 40, 280, 'Nora', 'サポートリーダー', 'blue hidden') +
      AUD.map(function (p) { return fig(p[0], p[1], 280, p[2], p[3], p[4] + ' hidden'); }).join('') +
      I('cm1-st-tag', 264, 244, '', { cls: 'cm1-tag gray hidden' }) +
      I('cm1-st-card', 490, 46, '<div class="hd">ストーリー</div>' + SCR.map(function (s, k) {
        return '<div class="cm1-scr ' + s[3] + ' cm1-off" id="cm1-st-r' + k + '"><i>' + s[0] + '</i><div><small>' + s[1] + '</small>' + s[2] +
          (k === 1 ? '<em class="cm1-off" id="cm1-st-hum">Kenji は返金を ' + KENJI + ' 日待たされ、去っていきました。</em>' : '') + '</div></div>';
      }).join('') + '<div class="cm1-ask cm1-off" id="cm1-st-ask">依頼：5 月に 4 週間のパイロットを承認いただけますか？</div>', { w: 290, cls: 'card gray hidden' }) +
      I('cm1-st-vs', 30, 52, '<div class="cm1-xrow red">✗ 「待ち時間がひどい」</div><div class="cm1-xrow green">✓ 「待ち時間は ' + WAIT1 + ' 日に倍増」</div>',
        { w: 200, cls: 'hidden' }) +
      I('cm1-st-time', 196, 244, '', { cls: 'hidden' }) +
      moral('cm1-st-moral', '状況、複雑化、解決。そして依頼する'),
    steps: [
      { line: stAt('# ストーリーテリング', '事実の羅列'), say: 'Nora は<b>事実</b>を並べたスライドを見せます。どれも正しく役に立つ情報ですが、聞き手の集中はもう切れかけています。', run: function (a) {
        a.show('cm1-st-nora cm1-st-dull ' + audIds);
        AUD.forEach(function (p) { mood(a, p[0], 'sad'); });
        tag(a, 'cm1-st-tag', '退屈', 'gray');
      }, wait: 3200 },
      { line: stAt('短いストーリーが', '# ストーリーの型：状況 – 複雑化', '- 状況：共通の', '- 複雑化：何が変わったか', '- 解決：自分の案'), say: 'ストーリーは事実に<b>形</b>を与えます。状況、複雑化、解決。緊張が高まり、そして解消されます。', run: function (a) {
        a.hide('cm1-st-dull cm1-st-tag'); a.draw('cm1-st-arc');
        a.show('cm1-st-ls cm1-st-lc cm1-st-lr cm1-st-card');
        AUD.forEach(function (p) { mood(a, p[0], null); });
      }, wait: 3600 },
      { line: stAt('# 状況', '- 聞き手がすでに', '「1 日 200 件'), say: '<b>状況</b>：全員が同意するところから始めます。「1 日 ' + TICKETS + ' 件の問い合わせに対応し、お客様にも好評です。」', run: function (a) {
        a.rm('cm1-st-r0', 'cm1-off'); a.flash('cm1-st-r0'); a.add('cm1-st-ls', 'glow'); a.add('cm1-st-nora', 'glow');
      }, wait: 3400 },
      { line: stAt('# 複雑化', '- 緊張感', '「3 月以降'), say: '<b>複雑化</b>：何が変わったか。待ち時間が<b>倍増</b>しました。解決すべき問題が現れ、聞き手が身を乗り出します。', run: function (a) {
        a.rm('cm1-st-ls', 'glow'); a.rm('cm1-st-r1', 'cm1-off'); a.flash('cm1-st-r1'); a.add('cm1-st-lc', 'glow');
        tag(a, 'cm1-st-tag', '身を乗り出す', 'amber');
      }, wait: 3400 },
      { line: stAt('# 解決', '- 自分の答え', '「FAQ ボット'), say: '<b>解決</b>：自分の案と、それで何が変わるか。 ' + BOT_PCT + '% × ' + TICKETS + ' = <b>' + botN + ' 件</b>/日をボットが処理します。', run: function (a) {
        a.rm('cm1-st-lc', 'glow'); a.rm('cm1-st-r2', 'cm1-off'); a.flash('cm1-st-r2'); a.add('cm1-st-lr', 'glow');
        AUD.forEach(function (p) { mood(a, p[0], 'hap'); });
        tag(a, 'cm1-st-tag', '興味あり', 'green');
      }, wait: 3600 },
      { line: stAt('# 人間味を出す', '- 実在の 1 人'), say: '<b>人間味</b>を出します。思い浮かべられる 1 人の人物を。「Kenji は返金を ' + KENJI + ' 日待たされ、去っていきました。」', run: function (a) {
        a.rm('cm1-st-lr', 'glow'); a.rm('cm1-st-hum', 'cm1-off'); a.flash('cm1-st-hum');
      }, wait: 3400 },
      { line: stAt('- 具体的な数字'), say: 'あいまいな形容詞ではなく<b>具体的な数字</b>を使います。「2 日に倍増」は「ひどい」に勝ります。', run: function (a) {
        a.show('cm1-st-vs'); a.flash('cm1-st-vs');
      }, wait: 3200 },
      { line: stAt('# 短くまとめる', '- 1 分以内', '- 明確な依頼で締めくくる'), say: '核となるストーリーは<b>1 分以内</b>に収め（ここでは約 ' + secs + ' 秒）、明確な<b>依頼</b>で締めくくります。', run: function (a) {
        a.rm('cm1-st-ask', 'cm1-off'); a.flash('cm1-st-ask'); a.rm('cm1-st-nora', 'glow');
        a.hide('cm1-st-tag'); a.text('cm1-st-time', '<span class="chip purple">⏱ ≈ ' + secs + ' s · ' + words + ' 語</span>'); a.show('cm1-st-time');
      }, wait: 3400 },
      { say: '<b>状況</b>、<b>複雑化</b>、<b>解決</b>。そして依頼する。', run: function (a) {
        a.show('cm1-st-moral');
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'clear-message': {
      facts: [
        ['結論を最初に', 'BLUF（bottom line up front）とも呼ばれる。要点や依頼を最初の一文に書く'],
        ['ピラミッド原則', 'Barbara Minto の手法。頂点に全体を統べる 1 つの考え、その下にまとめた裏付けの論点を置く'],
        ['なぜ / どうやって', 'ピラミッドの各階層は、1 つ上の階層が生む問いに答える'],
        ['MECE', '良いグループ分けは「漏れなく、ダブりなく（mutually exclusive, collectively exhaustive）」。重複がなく、大きな抜けもない'],
        ['件名', '依頼を含む件名（「Tool B：金曜までにご承認を」）は、唯一読まれる 1 行になることが多い']
      ],
      pitfalls: [
        '読み手に必要な順ではなく、自分に起きた順に話を書いてしまう。',
        '依頼を最後の段落に置く、または 1 通のメールに別々の依頼を 2 つ紛れ込ませる。',
        '理由が重複している（「安い」と「低コスト」）、または単なる作業の羅列になっている。',
        '結論を最初に書くことは、ぶっきらぼうになることではありません。温かく丁寧に書けます。'
      ],
      uses: [
        '忙しい人への進捗報告、メール、チャットメッセージ。',
        'プレゼンテーションの最初のスライド（エグゼクティブサマリー）。',
        'エスカレーション：問題と必要な判断を最初に。',
        '会議で質問に答えるとき：答えを先に、理由はその後に。'
      ],
      interview: [
        { q: 'マネージャーに「プロジェクトの調子はどう？」と聞かれました。どう答えますか？', a: '結論を最初に：「30 日に向けて順調です。リスクが 1 つあります」。次に裏付けとなる論点を 2〜3 つ、そしてマネージャーにお願いしたいことを 1 つ。詳細は聞かれたときだけ話します。' },
        { q: 'ピラミッド原則とは何ですか？', a: 'メッセージを構造化する方法（Barbara Minto による）です。まず 1 つの主要な考えを示し、その下に裏付けとなる論点をまとめ、各階層が 1 つ上の階層に対する「なぜ？」か「どうやって？」に答えるようにします。' }
      ]
    },
    'active-listening': {
      facts: [
        ['アクティブリスニング', '心理学者 Carl Rogers と Richard Farson（1957 年）による用語。話し手の意味と気持ちを理解するために聴くこと'],
        ['言い換える', '相手の話を自分の言葉で言い直し、話し手が確認または訂正できるようにすること'],
        ['気持ちの反映', '聞き取った感情を言葉にすること（「もどかしそうですね」）は、事実より大切なことが多い'],
        ['オープンな質問', '「何を」や「どのように」で始まる質問。はい / いいえ以上の答えを引き出す'],
        ['発話の比率', '誰かが問題を相談してきたときは、相手に多く話してもらうほうが助けになることが多い']
      ],
      pitfalls: [
        '相手の言葉をそのままオウム返しにする。自分の言葉で短く言い換えましょう。',
        '確認する（「もどかしい感じですか？」）のではなく、相手の気持ちを決めつける（「怒っているね」）。',
        '聴いているふり：スマホを見ながらうなずく。',
        '助言をまったくしない。相手がわかってもらえたと感じた後なら、望まれればアイデアを出して構いません。'
      ],
      uses: [
        '1 対 1 の面談で、チームメンバーが問題を相談してきたとき。',
        '顧客との電話や要件ヒアリング。',
        '緊迫した会話：言い換えることで落ち着いたペースになる。',
        'ボディランゲージが読み取りにくいリモート通話。'
      ],
      interview: [
        { q: '同僚が、会議で自分のアイデアが無視されたと気分を害しています。どう対応しますか？', a: '遮らずに聴き、それから言い換えます。「つまり 2 回も提案したのに誰も取り上げず、軽く扱われたと感じたんですね？」。理解が合っているか確認し、オープンな質問をします。「次はどうなってほしいですか？」' },
        { q: '「聞く」ことと「アクティブリスニング」の違いは何ですか？', a: '「聞く」は受け身です。アクティブリスニングは理解していることを示します。全神経を集中し、内容と気持ちを言い換え、確認し、オープンな質問をします。' }
      ]
    },
    'storytelling': {
      facts: [
        ['SCR', '状況（situation）、複雑化（complication）、解決（resolution）。Barbara Minto の著作や多くのコンサルタントが使うストーリーの型'],
        ['状況（Situation）', '聞き手がすでに受け入れている共通の前提'],
        ['複雑化（Complication）', '緊張感を生み、聞き手に関心を持たせる変化や問題'],
        ['解決', '自分の答え、根拠、そして依頼'],
        ['具体的な細部', '名前のある 1 つの例と実際の数字は、一般論より記憶に残りやすい']
      ],
      pitfalls: [
        '状況説明が長すぎる。1〜2 文に収めましょう。',
        '複雑化を誇張する。信頼されなくなります。',
        '依頼のない解決。皆が同意しても、その後何も起きません。',
        '顧客の実名や個人的な情報を許可なく使う。名前を変えるか、先に許可を得ましょう。'
      ],
      uses: [
        'プレゼンテーションや提案の冒頭。',
        'マネージャーに 2 分でアイデアを売り込むとき。',
        '新しいチームメンバーにプロジェクトの「なぜ」を説明するとき。',
        '就職面接：自分が出した成果を説明するとき。'
      ],
      interview: [
        { q: 'あなたが解決した問題について話してください。答えをどう構成しますか？', a: '状況（一文で背景を説明）、複雑化（何がうまくいかず、なぜ重要だったか）、解決（自分が何をし、どんな測定可能な成果が出たか）。1 分以内に収め、そこで話を終えます。' },
        { q: 'なぜストーリーは事実の羅列よりも効果的なのですか？', a: 'ストーリーは事実に順序と関心を持つ理由を与えます。緊張があり、そして出口がある。具体的な例と数字があると、思い浮かべやすく記憶にも残りやすくなります。' }
      ]
    }
  });
})();
