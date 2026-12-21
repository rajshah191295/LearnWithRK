/* Managing People track — core lessons as looping, step-synced animations.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step
 * highlights the note line(s) it illustrates (0-indexed, looked up by text with `at`).
 * People are simple SVG figures (manager wears a tie); moods change the mouth.
 * Every step sets its end state directly (a.later runs immediately while fast-forwarding),
 * so a deep link lands on exactly the same picture as live playback. CSS: track.css (pp-*). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var moral = function (y, text) { return I('moral', 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }).join(' '); };

  /* step line lookup: at('text a', 'text b') -> index (or array of indexes) of the first note line containing each text */
  var finder = function (lines) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad), optional tie for managers ---- */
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
  /* speech bubble; tail: bl / br (down-left / down-right), l / r (pointing left / right) */
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'pp-bub pp-' + tail + ' ' + (cls || 'gray') + ' hidden' }); };
  var talk = function (a, id, html) { a.text(id, html); a.show(id); a.flash(id); };
  /* labelled horizontal meter; value text has id <id>-v */
  var meter = function (id, label, t) {
    return '<div class="pp-mrow ' + t + '"><span>' + label + '</span><span class="pp-track"><i id="' + id + '"></i></span><b id="' + id + '-v">–</b></div>';
  };
  var setM = function (a, id, pct, txt) { a.css(id, 'width', pct + '%'); a.text(id + '-v', txt); };

  var S = [];

  /* ======================= 1. Situational Leadership ======================= */
  var slCode = [
    '# 状況対応型リーダーシップ',
    '（Hersey & Blanchard、SLII のスタイル名）',
    '指示的行動：何を、どのように、いつやるかを伝える',
    '支援的行動：話を聞き、励まし、巻き込む',
    '',
    '# 4 つのスタイル',
    'S1 指示型：指示 高、支援 低',
    'S2 コーチ型：指示 高、支援 高',
    'S3 援助型：指示 低、支援 高',
    'S4 委任型：指示 低、支援 低',
    '',
    '# 相手に合わせる（タスクごと）',
    '1. 新人で意欲的 → 指示型',
    '2. 学習中、意欲低下 → コーチ型',
    '3. 能力はあるが自信がない → 援助型',
    '4. 能力も自信もある → 委任型',
    '- 新しいタスク？ 1 からやり直す',
    '',
    '# ミスマッチに注意',
    '- 熟練者への指示型 = マイクロマネジメント',
    '- 初心者への委任型 = 放任'
  ];
  var slAt = finder(slCode);
  /* quadrants: x = directive (low → high), y = supportive (high at top) */
  var QW = 175, QH = 128;
  var SQ = {
    S3: { x: 40, y: 64, t: 'green', n: 'S3 · 援助型', s: 'listen &amp; encourage', c: 'pp-q1' },
    S2: { x: 215, y: 64, t: 'purple', n: 'S2 · コーチ型', s: 'explain &amp; encourage', c: 'pp-q2' },
    S4: { x: 40, y: 192, t: 'amber', n: 'S4 · 委任型', s: 'hand over &amp; trust', c: 'pp-q3' },
    S1: { x: 215, y: 192, t: 'blue', n: 'S1 · 指示型', s: 'tell &amp; show how', c: 'pp-q4' }
  };
  var SQK = ['S1', 'S2', 'S3', 'S4'];
  var DEV = [['D4', 'amber'], ['D3', 'green'], ['D2', 'purple'], ['D1', 'blue']];   /* left → right under the grid */
  var SL = [
    { q: 'S1', mon: '1 か月目', comp: [15, 'low'], comm: [90, 'high'], d: 3, dl: 'D1 · 意欲的な初心者',
      leo: '「やり方はこうです。私が見せるので、次にやってみてください。」', maya: '「新人です。わくわくしています！」', m: 'hap' },
    { q: 'S2', mon: '3 か月目', comp: [40, 'some'], comm: [30, 'low'], d: 2, dl: 'D2 · 幻滅した学習者',
      leo: '「大変な 1 週間でしたか？ 一緒に解決しましょう。」', maya: '「思っていたより難しい…」', m: 'sad' },
    { q: 'S3', mon: '6 か月目', comp: [72, 'good'], comm: [55, 'wobbly'], d: 1, dl: 'D3 · 能力はあるが慎重',
      leo: '「あなたならできます。どんな計画ですか？」', maya: '「できる…と思います？」', m: null },
    { q: 'S4', mon: '12 か月目', comp: [92, 'high'], comm: [92, 'high'], d: 0, dl: 'D4 · 自立した達成者',
      leo: '「任せます。どうなったか教えてください。」', maya: '「了解です。随時報告します。」', m: 'hap' },
    { q: 'S1', mon: '新しいタスク：提案プレゼン', comp: [15, 'low'], comm: [85, 'high'], d: 3, dl: '再び D1 · 提案プレゼンについて',
      leo: '「初めての提案ですか？ 一歩ずつ計画しましょう。」', maya: '「提案なんてしたことがありません！」', m: null }
  ];
  var slStage = function (a, k) {
    var s = SL[k], q = SQ[s.q];
    a.rm('sl-S1 sl-S2 sl-S3 sl-S4', 'pp-on');
    a.add('sl-' + s.q, 'pp-on');
    a.show('sl-mk'); a.move('sl-mk', q.x + 42, q.y + 88); tone(a, 'sl-mk', q.t);
    a.set('sl-mon', s.mon);
    setM(a, 'sl-comp', s.comp[0], s.comp[1]); setM(a, 'sl-comm', s.comm[0], s.comm[1]);
    a.text('sl-dl', s.dl); tone(a, 'sl-dl', DEV[s.d][1]);
    a.rm(ids('sl-d', 4), 'pp-on'); a.add('sl-d' + s.d, 'pp-on');
    talk(a, 'sl-bl', s.leo); tone(a, 'sl-bl', q.t);
    a.later(500, function () { talk(a, 'sl-bm', s.maya); });
    mood(a, 'sl-maya', s.m);
  };
  S.push({
    id: 'situational-leadership', title: '状況対応型リーダーシップ', pillar: 'リーダーシップ', file: 'leadership-styles.md',
    tag: '唯一最善のスタイルはありません。そのタスクにおける相手の成長度合いに合わせて、<b>指示</b>と<b>支援</b>の量を調整します。',
    code: slCode.join('\n'),
    html: svg(
      wire('sl-ay', 'M 30 322 L 30 66', { cls: '' }) +
      wire('sl-ax', 'M 40 330 L 388 330', { cls: '' }) +
      wire('sl-cv', 'M 372 300 C 330 40, 100 40, 58 300', { cls: 'pp-curve', marker: 'none' })) +
      SQK.map(function (k) {
        var q = SQ[k];
        return I('sl-' + k, q.x, q.y, '<b>' + q.n + '</b><small>' + q.s + '</small>', { w: QW, h: QH, cls: 'pp-quad ' + q.c + ' ' + q.t + ' hidden' });
      }).join('') +
      I('sl-yl', 40, 42, '支援的行動 ↑', { cls: 'pp-axl hidden' }) +
      I('sl-xl', 215, 336, '指示的行動 →', { w: 175, cls: 'pp-axl hidden', style: 'text-align:right;' }) +
      I('sl-dev', 40, 354, DEV.map(function (d, k) { return '<span id="sl-d' + k + '" class="' + d[1] + '">' + d[0] + '</span>'; }).join(''), { w: 350, cls: 'pp-dev hidden' }) +
      I('sl-mk', SQ.S1.x + 42, SQ.S1.y + 88, 'Leo のスタイル', { w: 92, h: 24, cls: 'pp-mark blue hidden' }) +
      I('sl-card', 420, 52, '<div class="hd">Maya · <span id="sl-mon">1 か月目</span></div>' +
        meter('sl-comp', 'competence', 'blue') + meter('sl-comm', 'commitment', 'green') +
        '<div class="pp-cardline" id="sl-dl">–</div>', { w: 360, cls: 'card gray hidden' }) +
      bub('sl-bl', 416, 194, 196, 'bl') +
      bub('sl-bm', 622, 194, 158, 'br', 'purple') +
      fig('sl-leo', 434, 286, 'Leo', 'manager', 'blue pp-mgr hidden') +
      fig('sl-maya', 704, 286, 'Maya', 'new analyst', 'purple hidden') +
      I('sl-mm1', 416, 206, '✗ 熟練者への指示型 → 過干渉と感じる', { cls: 'chip red hidden' }) +
      I('sl-mm2', 416, 244, '✗ 初心者への委任型 → 見捨てられたと感じる', { cls: 'chip red hidden' }) +
      moral(398, '唯一最善のスタイルはない。相手とタスクに合わせる'),
    steps: [
      { line: slAt('指示的行動：', '支援的行動：'), say: 'すべてのマネージャーが操作できる 2 つのダイヤル：<b>指示的</b>（やり方を伝える）と<b>支援的</b>（話を聞く、励ます）。', run: function (a) {
        a.draw('sl-ay sl-ax'); a.show('sl-yl sl-xl'); a.flash('sl-yl sl-xl');
      }, wait: 2600 },
      { line: slAt('S1 指示型', 'S2 コーチ型', 'S3 援助型', 'S4 委任型'), say: '組み合わせると 4 つのスタイルになります：<b>指示型、コーチ型、援助型、委任型</b>。', run: function (a) {
        SQK.forEach(function (k, i) { a.later(i * 260, function () { a.show('sl-' + k); a.flash('sl-' + k); }); });
      }, wait: 2800 },
      { line: slAt('1. 新人で意欲的'), say: '1 か月目：Maya は意欲的ですが、まだスキルがないので、Leo は<b>指示型</b>を使います。', run: function (a) {
        a.show('sl-card sl-dev sl-leo sl-maya'); slStage(a, 0);
      }, wait: 3200 },
      { line: slAt('2. 学習中、意欲低下'), say: '3 か月目：スキルは伸びていますが自信が落ちています。Leo は<b>コーチ型</b>に切り替えます。', run: function (a) {
        slStage(a, 1);
      }, wait: 3000 },
      { line: slAt('3. 能力はあるが自信がない'), say: '6 か月目：能力はあるが自信がない。<b>援助型</b>：教えることを減らし、聴くことを増やします。', run: function (a) {
        slStage(a, 2);
      }, wait: 3000 },
      { line: slAt('4. 能力も自信もある'), say: '12 か月目：スキルも自信もある。<b>委任型</b>です。Leo のスタイルは曲線に沿って変化してきました。', run: function (a) {
        slStage(a, 3); a.later(400, function () { a.draw('sl-cv'); });
      }, wait: 3200 },
      { line: slAt('- 新しいタスク？'), say: '成長度合いは<b>タスクごと</b>です。初めてのクライアントへの提案で彼女は D1 に戻るので、再び指示型です。', run: function (a) {
        slStage(a, 4);
      }, wait: 3200 },
      { line: slAt('- 熟練者への指示型', '- 初心者への委任型'), say: 'スタイルが合わないと逆効果です。熟練者は<b>過干渉</b>と感じ、初心者は<b>見捨てられた</b>と感じます。', run: function (a) {
        a.hide('sl-bl sl-bm'); a.show('sl-mm1'); a.later(300, function () { a.show('sl-mm2'); });
      }, wait: 3000 },
      { say: '優れたリーダーは<b>柔軟に変えます</b>：同じ人でも、タスクが違えばスタイルも違います。', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. Feedback: SBI ======================= */
  var fbCode = [
    '# SBI によるフィードバック',
    '（Center for Creative Leadership）',
    '',
    '# 曖昧なレッテルは相手を防御的にする',
    '✗ 「あなたはプロ意識に欠ける。」',
    '  （決めつけ：事実がなく、直すべき点もない）',
    '',
    '# 状況 · 行動 · 影響',
    '状況：いつ、どこで',
    '  「火曜日のクライアントとの電話で、」',
    '行動：見たこと、聞いたこと',
    '  「あなたはクライアントの話を 3 回遮りました。」',
    '影響：それがもたらした結果',
    '  「先方は詳細を話してくれなくなりました。」',
    '',
    '# そして双方向の対話にする',
    '1. 尋ねる：「あなたからはどう見えましたか？」',
    '2. 合意する：次のステップを一緒に決める',
    '',
    '# 称賛も同じ方法で',
    '  「今日のデモで、」',
    '  「あなたは間を取って質問を促しました。」',
    '  「クライアントはその場で承認しました。」',
    '',
    '# タイミングと場所',
    '- すぐに、記憶が新しいうちに',
    '- 指摘は個別に',
    '- 称賛：個別でも人前でも、本人の好みで'
  ];
  var fbAt = finder(fbCode);
  var SBI = [['S', '状況（Situation）', 'blue'], ['B', '行動（Behavior）', 'amber'], ['I', '影響（Impact）', 'purple']];
  var FB_NEG = ['火曜日のクライアントとの電話で、', 'あなたはクライアントの話を 3 回遮りました。', '必要な詳細を、先方が話してくれなくなりました。'];
  var FB_POS = ['今日のデモで、', 'あなたは間を取って質問を促しました。', 'クライアントはその場で承認しました。'];
  var fbRow = function (a, k, text) { a.set('fb-t' + k, text); a.rm('fb-r' + k, 'pp-empty'); };
  S.push({
    id: 'feedback-sbi', title: 'フィードバックの伝え方：SBI', pillar: 'コミュニケーション', file: 'feedback.md',
    tag: '曖昧なレッテルを<b>状況・行動・影響</b>に置き換え、そこから対話にします。',
    code: fbCode.join('\n'),
    html:
      I('fb-vague', 140, 60, '<div class="hd">曖昧なフィードバック</div><div class="pp-quote">「あなたはプロ意識に欠ける。」</div>' +
        '<div class="row" style="justify-content:center"><span class="chip red">レッテル</span><span class="chip red">事実なし</span><span class="chip red">直す点なし</span></div>',
        { w: 520, cls: 'card red hidden' }) +
      I('fb-sbi', 120, 56, '<div class="hd" id="fb-h">SBI フィードバック</div>' + SBI.map(function (s, k) {
        return '<div class="pp-sbi pp-empty ' + s[2] + '" id="fb-r' + k + '"><i>' + s[0] + '</i><span>' + s[1] + '</span><b id="fb-t' + k + '">…</b></div>';
      }).join(''), { w: 560, cls: 'card blue hidden' }) +
      fig('fb-leo', 44, 272, 'Leo', 'manager', 'blue pp-mgr') +
      fig('fb-maya', 692, 272, 'Maya', 'analyst', 'purple') +
      bub('fb-bl', 128, 266, 272, 'l', 'blue') +
      bub('fb-bm', 406, 266, 270, 'r', 'purple') +
      I('fb-tag', 672, 240, '', { w: 108, cls: 'pp-tag gray hidden' }) +
      I('fb-next', 120, 346, '<span class="chip green big">次の電話：Maya は相手が話し終えるのを待つ · Leo が時間を管理</span>', { w: 560, cls: 'hidden', style: 'text-align:center;' }) +
      I('fb-when', 80, 348, '<span class="chip blue">⏱ すぐに、記憶が新しいうちに</span> <span class="chip red">指摘：個別に</span> <span class="chip green">称賛：本人の好みで</span>',
        { w: 640, cls: 'hidden', style: 'text-align:center;' }) +
      moral(398, 'レッテルではなく事実を：状況 · 行動 · 影響。そして聴く'),
    steps: [
      { line: fbAt('✗ 「あなたは', '（決めつけ'), say: '曖昧なレッテルには行動に移せる事実がないため、<b>防御的な反応</b>を引き起こすだけです。', run: function (a) {
        talk(a, 'fb-bl', '「Maya、あなたはプロ意識に欠けます。」');
        a.later(700, function () {
          talk(a, 'fb-bm', '「え？ いつのことですか？ それは不公平です！」'); mood(a, 'fb-maya', 'sad'); a.flash('fb-maya', 'shake');
          a.show('fb-tag'); a.text('fb-tag', 'defensive'); tone(a, 'fb-tag', 'red');
        });
        a.later(1300, function () { a.show('fb-vague'); });
      }, wait: 3400 },
      { line: fbAt('状況：', '火曜日'), say: '<b>状況</b>：特定の時間と場所に結び付けます。', run: function (a) {
        a.hide('fb-vague fb-bm'); a.show('fb-sbi'); mood(a, 'fb-maya', null);
        a.text('fb-tag', 'listening'); tone(a, 'fb-tag', 'blue');
        talk(a, 'fb-bl', '“' + FB_NEG[0]); fbRow(a, 0, FB_NEG[0]);
      }, wait: 2600 },
      { line: fbAt('行動：', 'interrupted'), say: '<b>行動</b>：実際に見たこと、聞いたこと。レッテルも動機の推測もなしです。', run: function (a) {
        talk(a, 'fb-bl', FB_NEG[1] + '”'); fbRow(a, 1, FB_NEG[1]);
      }, wait: 2800 },
      { line: fbAt('影響：', 'stopped sharing'), say: '<b>影響</b>：それがクライアント、チーム、仕事に与えた影響です。', run: function (a) {
        talk(a, 'fb-bl', '“' + FB_NEG[2] + '”'); fbRow(a, 2, FB_NEG[2]);
      }, wait: 2800 },
      { line: fbAt('1. 尋ねる：'), say: '次に<b>相手の見方を尋ねます</b>：あなたが見落とした事情があるかもしれません。', run: function (a) {
        talk(a, 'fb-bl', '「あなたの側からはどう見えましたか？」');
        a.later(700, function () {
          talk(a, 'fb-bm', '「時間が足りなくなるのが心配だったんです。」');
          a.text('fb-tag', 'engaged'); tone(a, 'fb-tag', 'green');
        });
      }, wait: 3000 },
      { line: fbAt('2. 合意する'), say: '一緒に<b>次のステップに合意します</b>。フィードバックが判決ではなく計画で終わるようにします。', run: function (a) {
        talk(a, 'fb-bl', '「決まりですね。私も時間に気を配ります。」');
        talk(a, 'fb-bm', '「次は相手が話し終えるまで待ちます。」');
        a.show('fb-next'); a.flash('fb-next');
        mood(a, 'fb-maya', 'hap'); mood(a, 'fb-leo', 'hap');
      }, wait: 3000 },
      { line: fbAt('# 称賛', '今日の', 'paused', 'signed off'), say: '<b>称賛</b>にも SBI を使います。具体的な称賛は、何を繰り返せばよいかを正確に示します。', run: function (a) {
        a.hide('fb-next fb-bm'); tone(a, 'fb-sbi', 'green'); a.set('fb-h', 'SBI による称賛');
        FB_POS.forEach(function (t, k) { a.later(k * 300, function () { fbRow(a, k, t); }); });
        talk(a, 'fb-bl', '「今日のデモで、あなたは間を取って質問を受け付けましたね…」');
        a.text('fb-tag', 'motivated'); tone(a, 'fb-tag', 'green');
      }, wait: 3200 },
      { line: fbAt('- すぐに', '- 指摘', '- 称賛'), say: '<b>すぐに</b>伝えます。指摘は<b>個別に</b>、称賛は本人が好む方法で。', run: function (a) {
        a.hide('fb-bl'); a.show('fb-when');
      }, wait: 3000 },
      { say: '具体的で、タイムリーで、双方向：本当に<b>役立つ</b>フィードバックです。', run: function (a) {
        a.hide('fb-when'); a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. Effective One-on-Ones ======================= */
  var ooCode = [
    '# 効果的な 1on1',
    '頻度：毎週または隔週',
    '長さ：30 分、同じ時間枠、めったに動かさない',
    '',
    '# 落とし穴：進捗報告会になる',
    '✗ 「それで…進捗はどう？」',
    '  （進捗報告は別の場で：トラッカーに記録する）',
    '',
    '# 部下のための場、部下のアジェンダ',
    '- 部下が追加：事前に話題を書き込む',
    '- マネージャーが追加：自分の話題は最後に',
    '',
    '# バランスの取れた話題',
    '- 成果：前回以降にうまくいったこと',
    '- 障害：あなたが取り除けるもの',
    '- 成長とキャリア',
    '- 心身の健康：「本当のところ、調子はどう？」',
    '- 双方向のフィードバック',
    '  「もっと私にできることはありますか？」',
    '',
    '# 話すより聴く',
    '- オープンな質問をして、間を置く',
    '- 相手に話してもらう時間を多く',
    '',
    '# 最後までフォローする',
    '- 共有メモ：アクションごとに担当者と期日',
    '- 次回の冒頭で前回のアクションを確認'
  ];
  var ooAt = finder(ooCode);
  /* minutes of a 30-minute 1:1 spent on each topic */
  var OT = [['status', 'red'], ['wins', 'green'], ['blockers', 'amber'], ['growth', 'purple'], ['wellbeing', 'blue'], ['フィードバック ⇄', 'green']];
  var OO_TRAP = [26, 2, 2, 0, 0, 0], OO_MID = [2, 5, 9, 8, 6, 0], OO_GOOD = [2, 4, 8, 6, 4, 6];
  var ooMix = function (a, mins) { mins.forEach(function (m, k) { setM(a, 'oo-m' + k, Math.round(m / 30 * 100), m + ' min'); }); };
  var ooTalk = function (a, leo) {
    a.css('oo-tl', 'width', leo + '%'); a.css('oo-ts', 'width', (100 - leo) + '%');
    a.text('oo-tlv', 'Leo ' + leo + '%'); a.text('oo-tsv', 'Sam ' + (100 - leo) + '%');
  };
  var OO_AG = ['1. リリースはうまくいった', '2. API アクセス待ちで止まっている', '3. デモをリードしたい'];
  var OO_ACT = ['<b>Leo</b>：Sam に API アクセスを付与 · 火', '<b>Sam</b>：デモの構成案を作成 · 金'];
  S.push({
    id: 'one-on-ones', title: '効果的な 1on1', pillar: 'コミュニケーション', file: 'one-on-ones.md',
    tag: '定期的な 1on1 は<b>部下のための</b>会議です。部下のアジェンダ、バランスの取れた話題、そして確実なフォローアップ。',
    code: ooCode.join('\n'),
    html:
      I('oo-cal', 30, 52, '<div class="hd">カレンダー · 1on1 Leo + Sam · 30 分</div><div class="pp-cal">' +
        range(6).map(function (k) { return '<div class="pp-cell" id="oo-w' + k + '">週 ' + (k + 1) + '<em>木</em></div>'; }).join('') +
        '</div>', { w: 420, cls: 'card blue hidden' }) +
      bub('oo-bl', 30, 150, 300, 'bl', 'blue') +
      bub('oo-bs', 150, 150, 300, 'br', 'green') +
      fig('oo-leo', 40, 200, 'Leo', 'manager', 'blue pp-mgr hidden') +
      fig('oo-sam', 376, 200, 'Sam', 'engineer', 'green hidden') +
      I('oo-ag', 118, 192, '<div class="hd">Sam のアジェンダ</div>' +
        OO_AG.map(function (t, k) { return '<div class="pp-li green hidden" id="oo-a' + k + '">' + t + '</div>'; }).join(''),
        { w: 244, cls: 'card green hidden' }) +
      I('oo-tt', 30, 340, 'talk time', { cls: 'pp-title hidden' }) +
      I('oo-talk', 120, 336, '<div class="pp-split"><i id="oo-tl" class="blue" style="width:50%"></i><i id="oo-ts" class="green" style="width:50%"></i></div>' +
        '<div class="pp-splitl"><span id="oo-tlv" style="color:var(--blue)">Leo 50%</span><span id="oo-tsv" style="color:var(--green)">Sam 50%</span></div>',
        { w: 330, cls: 'hidden' }) +
      I('oo-mix', 470, 52, '<div class="hd">30 分の使い方</div>' +
        OT.map(function (t, k) { return meter('oo-m' + k, t[0], t[1]); }).join(''), { w: 310, cls: 'card purple hidden' }) +
      I('oo-notes', 470, 246, '<div class="hd" id="oo-nh">共有メモ · 週 1</div>' +
        OO_ACT.map(function (t, k) { return '<div class="pp-li amber hidden" id="oo-n' + k + '">☐ ' + t + '</div>'; }).join(''),
        { w: 310, cls: 'card amber hidden' }) +
      moral(398, '部下のアジェンダ、あなたの全神経、そして毎回のフォローアップ'),
    steps: [
      { line: ooAt('頻度：', '長さ：'), say: '<b>定期的な</b> 1on1：毎週（または隔週）同じ時間枠で、めったにキャンセルしません。', run: function (a) {
        a.show('oo-cal');
        range(6).forEach(function (k) { a.later(150 + k * 160, function () { a.add('oo-w' + k, 'pp-on'); }); });
      }, wait: 2600 },
      { line: ooAt('# 落とし穴', '✗ 「それで', '（進捗報告は別の場で'), say: '落とし穴：1on1 が<b>進捗報告</b>の場に縮んでしまい、マネージャーばかりが話します。', run: function (a) {
        a.add('oo-w0', 'pp-now'); a.show('oo-leo oo-sam oo-mix oo-tt oo-talk');
        talk(a, 'oo-bl', '「それで…進捗はどう？」'); mood(a, 'oo-sam', 'sad');
        ooMix(a, OO_TRAP); ooTalk(a, 80);
      }, wait: 3200 },
      { line: ooAt('# 部下のための場', '- 部下が追加', '- マネージャーが追加'), say: '対策：1on1 は<b>部下の</b>ための場なので、議題はサムが持ってきます。', run: function (a) {
        a.hide('oo-bl'); a.show('oo-ag'); mood(a, 'oo-sam', null);
        range(3).forEach(function (k) {
          a.later(k * 380, function () { a.send('oo-sam', 'oo-a' + k, '', 'pp-dot'); });
          a.later(k * 380 + 520, function () { a.show('oo-a' + k); });
        });
      }, wait: 2800 },
      { line: ooAt('- 成果', '- 障害', '- 成長', '- 心身の健康'), say: '話題のバランスを取りましょう。タスクだけでなく、<b>成果、障害、成長、心身の健康</b>を扱います。', run: function (a) {
        ooMix(a, OO_MID);
      }, wait: 2800 },
      { line: ooAt('- 双方向のフィードバック', 'もっと私に'), say: '<b>双方向のフィードバック</b>を求めましょう。マネージャー自身の仕事も議題に入ります。', run: function (a) {
        talk(a, 'oo-bl', '「私にもっとできることはありますか？」'); ooMix(a, OO_GOOD);
      }, wait: 2800 },
      { line: ooAt('- オープンな質問', '- 相手に話してもらう'), say: '<b>話すより聴く</b>：オープンな質問をして、間を置きます。', run: function (a) {
        talk(a, 'oo-bl', '「もう少し聞かせてください。その背景には何がありますか？」'); ooTalk(a, 30); mood(a, 'oo-sam', 'hap');
      }, wait: 2800 },
      { line: ooAt('- 共有メモ'), say: '各アクションは<b>担当者と期日</b>付きで共有メモに記録します。', run: function (a) {
        a.hide('oo-bl'); a.show('oo-notes');
        range(2).forEach(function (k) { a.later(250 + k * 350, function () { a.show('oo-n' + k); a.flash('oo-n' + k); }); });
      }, wait: 2600 },
      { line: ooAt('- 次回の冒頭で'), say: '翌週は前週のアクションの確認から始めます。<b>やり遂げることが信頼を築きます</b>。', run: function (a) {
        a.send('oo-notes', 'oo-w1', 'actions', '');
        a.later(650, function () {
          a.rm('oo-w0', 'pp-now'); a.add('oo-w1', 'pp-now'); a.set('oo-nh', '共有メモ · 第 2 週：完了？');
          range(2).forEach(function (k) { a.text('oo-n' + k, '✓ ' + OO_ACT[k]); a.add('oo-n' + k, 'pp-done'); });
          talk(a, 'oo-bl', '「まず、API アクセスの件は解決しました。」');
        });
      }, wait: 3000 },
      { say: '良い 1on1 は、1 週間で 2 人が共に過ごす最も価値ある <b>30 分</b>です。', run: function (a) {
        a.hide('oo-bl'); a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 4. Delegation Levels ======================= */
  var dlCode = [
    '# 委任の 5 段階',
    '1. 指示どおりに実行',
    '   「ベンダー B を使ってください。テンプレートはこちらです。」',
    '2. 調査して報告',
    '   「ベンダーを 3 社比較してください。」',
    '3. 提案',
    '   「あなたならどれを選びますか？決定は私がします。」',
    '4. 決定して報告',
    '   「判断は任せます。何を選んだか教えてください。」',
    '5. 完全な権限移譲',
    '   「ベンダー選定は今後あなたの担当です。」',
    '',
    '# 段階の選び方',
    'スキル：この分野での経験はどの程度か？',
    'リスク：失敗したらどうなるか？',
    '- スキルが低い、またはリスクが高い → 低い段階',
    '- スキルが高く、リスクが低い → 高い段階',
    '',
    '# 両極端を避ける',
    '✗ 丸投げ：背景のない自律',
    '✗ マイクロマネジメント：必要のない管理',
    '',
    '# 信頼が育つにつれて確認の頻度を減らす',
    '- 毎日 → 毎週 → 毎月'
  ];
  var dlAt = finder(dlCode);
  var DL = [
    { n: '指示どおりに実行', leo: '「ベンダー B を使ってください。テンプレートはこちらです。」', who: 'Leo', ci: 'daily', dots: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] },
    { n: '調査 &amp; 報告', leo: '「ベンダーを 3 社比較してください。」', who: 'Leo', ci: 'every other day', dots: [0, 2, 4, 6, 8] },
    { n: '提案', leo: '「あなたならどれを選びますか？決定は私がします。」', who: 'レオ、助言を受けて', ci: '週 2 回', dots: [0, 3, 5, 8] },
    { n: '決定 &amp; 報告', leo: '「判断は任せます。何を選んだか教えてください。」', who: 'マヤ、レオに報告', ci: 'weekly', dots: [0, 5] },
    { n: '任せる', leo: '「ベンダー選定は今後あなたの担当です。」', who: 'Maya', ci: 'monthly', dots: [0] }
  ];
  var dlX = function (k) { return 36 + k * 88; };
  var dlTop = function (k) { return 310 - k * 30; };
  var dlLevel = function (a, k, quiet) {
    var d = DL[k];
    a.rm(ids('dl-s', 5), 'pp-on'); a.add('dl-s' + k, 'pp-on');
    a.show('dl-tok'); a.move('dl-tok', dlX(k) + 6, dlTop(k) - 32);
    a.set('dl-lv', (k + 1) + ' · ' + d.n); a.set('dl-who', d.who); a.set('dl-ci', d.ci);
    range(10).forEach(function (i) { if (d.dots.indexOf(i) !== -1) a.add('dl-d' + i, 'pp-on'); else a.rm('dl-d' + i, 'pp-on'); });
    if (!quiet) talk(a, 'dl-b', d.leo);
  };
  S.push({
    id: 'delegation', title: '委任の段階', pillar: 'リーダーシップ', file: 'delegation.md',
    tag: '委任はスイッチではなく<b>ダイヤル</b>です。スキルとリスクが許す範囲で自律を任せます。',
    code: dlCode.join('\n'),
    html:
      fig('dl-leo', 40, 52, 'Leo', 'manager', 'blue pp-mgr hidden') +
      fig('dl-maya', 392, 52, 'Maya', 'buyer', 'purple hidden') +
      bub('dl-b', 116, 64, 264, 'l', 'blue') +
      range(5).map(function (k) {
        return I('dl-s' + k, dlX(k), dlTop(k), '<i>' + (k + 1) + '</i>' + DL[k].n, { w: 84, h: 352 - dlTop(k), cls: 'pp-step blue hidden' });
      }).join('') +
      I('dl-tok', dlX(0) + 6, dlTop(0) - 32, 'タスク', { w: 72, h: 26, cls: 'pp-tok amber hidden' }) +
      I('dl-axis', 36, 358, '<span>← 指示が多い</span><span>自律が多い →</span>', { w: 436, cls: 'pp-splitl hidden', style: 'color:var(--muted);' }) +
      I('dl-card', 500, 52, '<div class="hd">マヤ · ベンダー選定</div>' +
        '<div class="field"><i>段階</i><b id="dl-lv">–</b></div>' +
        '<div class="field"><i>決定者</i><b id="dl-who">–</b></div>' +
        '<div class="field"><i>確認頻度</i><b id="dl-ci">–</b></div>' +
        '<div class="pp-dots blue">' + range(10).map(function (i) { return '<i id="dl-d' + i + '"></i>'; }).join('') + '</div>' +
        '<div class="pp-sub">check-ins over two work weeks</div>', { w: 280, cls: 'card blue hidden' }) +
      I('dl-fit', 500, 252, '<div class="hd">段階を選ぶ</div>' +
        '<div class="field"><i>マヤのスキル</i><b>高い</b></div>' +
        '<div class="field"><i>リスク</i><b>高い · 大型契約</b></div>' +
        '<div class="field"><i>よって</i><b>段階 3 · 提案</b></div>', { w: 280, cls: 'card amber hidden' }) +
      I('dl-x1', 116, 62, '✗ 初心者への丸投げ', { cls: 'chip red hidden' }) +
      I('dl-x2', 116, 100, '✗ 熟練者へのマイクロマネジメント', { cls: 'chip red hidden' }) +
      moral(398, 'スキルとリスクが許す範囲で任せ、信頼が育つにつれて一歩引く'),
    steps: [
      { line: dlAt('# 5 つの段階'), say: '委任はオンかオフかではありません。自律の度合いを示す 5 段の<b>階段</b>です。', run: function (a) {
        a.show('dl-leo dl-maya dl-card dl-axis');
        range(5).forEach(function (k) { a.later(k * 200, function () { a.show('dl-s' + k); }); });
      }, wait: 2600 },
      { line: dlAt('1. 指示どおりに実行', 'ベンダー B'), say: '段階 1 は<b>指示どおりに実行</b>：レオがすべてを決め、毎日確認します。', run: function (a) { dlLevel(a, 0); }, wait: 2800 },
      { line: dlAt('2. 調査', '3 社を比較'), say: '段階 2 は<b>調査して報告</b>：マヤが事実を集め、決定は引き続きレオが行います。', run: function (a) { dlLevel(a, 1); }, wait: 2800 },
      { line: dlAt('3. 提案', 'あなたなら'), say: '段階 3 は<b>提案</b>：マヤが選択肢を提案し、レオが最終判断します。', run: function (a) { dlLevel(a, 2); }, wait: 2800 },
      { line: dlAt('4. 決定して', '判断は任せます'), say: '段階 4 は<b>決定して報告</b>：マヤが決め、その後レオに伝えます。', run: function (a) { dlLevel(a, 3); }, wait: 2800 },
      { line: dlAt('5. 完全な', 'ベンダー選定は', '- 毎日'), say: '段階 5 は<b>完全な権限移譲</b>：信頼が育つにつれ、確認は毎日から毎月に減りました。', run: function (a) {
        dlLevel(a, 4); mood(a, 'dl-maya', 'hap');
      }, wait: 3000 },
      { line: dlAt('スキル：', 'リスク：', '- スキルが低い', '- スキルが高い'), say: '段階は<b>スキルとリスク</b>に合わせます。新しい大型契約なら、熟練したマヤでも段階 3 です。', run: function (a) {
        a.show('dl-fit'); dlLevel(a, 2, true); mood(a, 'dl-maya', null);
        talk(a, 'dl-b', '「今回は大きな案件です。提案してください。決定は私がします。」');
      }, wait: 3400 },
      { line: dlAt('✗ 丸投げ', '✗ マイクロマネジメント'), say: '両極端を避けましょう。初心者への<b>丸投げ</b>も、熟練者への<b>マイクロマネジメント</b>もいけません。', run: function (a) {
        a.hide('dl-b'); a.show('dl-x1'); a.later(300, function () { a.show('dl-x2'); });
      }, wait: 3000 },
      { say: '段階を口に出して伝え、<b>誰が決めるのか</b>を双方が分かるようにします。', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 5. Herzberg's Two Factors ======================= */
  var hzCode = [
    '# ハーズバーグの二要因理論',
    '（フレデリック・ハーズバーグ、1959 年）',
    '',
    '俗説：1 本の尺度、不満 → やる気',
    'ハーズバーグ：2 本の別々の尺度',
    '',
    '# 衛生要因',
    '- 給与と福利厚生',
    '- 会社の方針',
    '- 労働条件',
    '- 監督と雇用の安定',
    '不十分：不満',
    '十分：「不満はない」が、意欲にはならない',
    '',
    '# 動機づけ要因',
    '- 達成',
    '- 承認',
    '- やりがいのある仕事',
    '- 成長',
    '- 責任',
    'あり：エンゲージメントと努力',
    '',
    '# 両方を使う',
    '1. 衛生要因を整えて不満をなくす',
    '2. 動機づけ要因を育ててエンゲージメントを高める',
    '（有用な見方だが、その後の研究結果は一様ではない）'
  ];
  var hzAt = finder(hzCode);
  var HY = ['給与 &amp; 福利厚生', '方針', '労働条件', '監督', '雇用の安定'];
  var MO = ['達成', '承認', 'やりがいのある仕事', '成長', '責任'];
  var hzY = function (k) { return 108 + k * 44; };
  var hzL = function (a, pct, txt) { a.css('hz-fl', 'height', pct + '%'); a.set('hz-lv', txt); };
  var hzR = function (a, pct, txt) { a.css('hz-fr', 'height', pct + '%'); a.set('hz-rv', txt); };
  var hzTag = function (a, text, t) { a.show('hz-tag'); a.text('hz-tag', text); tone(a, 'hz-tag', t); };
  var hzHy = function (a, k, good) { tone(a, 'hz-h' + k, good ? 'green' : 'red'); a.text('hz-hm' + k, good ? '✓' : '✗'); };
  S.push({
    id: 'motivation-herzberg', title: 'モチベーション：ハーズバーグの二要因', pillar: '動機づけ', file: 'motivation.md',
    tag: '<b>衛生要因</b>は不満をなくし、<b>動機づけ要因</b>はエンゲージメントを生みます。この 2 つは別々の尺度です。',
    code: hzCode.join('\n'),
    html:
      I('hz-one', 180, 60, '<div class="hd">尺度は 1 本？</div><div class="pp-scale"><span class="pp-ptr" id="hz-ptr" style="left:10%"></span></div>' +
        '<div class="pp-scl"><span>unhappy</span><span>neutral</span><span>motivated</span></div>', { w: 440, cls: 'card gray hidden' }) +
      I('hz-ht', 30, 82, 'hygiene factors', { cls: 'pp-title red hidden' }) +
      I('hz-mt', 580, 82, 'motivators', { cls: 'pp-title green hidden' }) +
      HY.map(function (n, k) { return I('hz-h' + k, 30, hzY(k), n + '<i id="hz-hm' + k + '">✗</i>', { w: 190, h: 34, cls: 'pp-hy red hidden' }); }).join('') +
      MO.map(function (n, k) { return I('hz-m' + k, 580, hzY(k), n + '<i>+</i>', { w: 190, h: 34, cls: 'pp-hy green hidden' }); }).join('') +
      I('hz-lt', 212, 84, 'dissatisfaction', { w: 140, cls: 'pp-title pp-c red hidden' }) +
      I('hz-rt', 448, 84, 'motivation', { w: 140, cls: 'pp-title pp-c green hidden' }) +
      I('hz-vl', 252, 110, '<i id="hz-fl"></i>', { w: 60, h: 210, cls: 'pp-vm red hidden' }) +
      I('hz-vr', 488, 110, '<i id="hz-fr"></i>', { w: 60, h: 210, cls: 'pp-vm green hidden' }) +
      I('hz-lv', 212, 328, '–', { w: 140, cls: 'pp-val red hidden' }) +
      I('hz-rv', 448, 328, '–', { w: 140, cls: 'pp-val green hidden' }) +
      fig('hz-maya', 368, 196, 'Maya', 'designer', 'purple hidden') +
      I('hz-tag', 332, 160, '', { w: 136, cls: 'pp-tag gray hidden' }) +
      I('hz-sep', 200, 356, '尺度は 1 本ではなく、別々の 2 本', { w: 400, cls: 'pp-axl hidden', style: 'text-align:center;' }) +
      moral(398, '衛生要因は不満をなくし、動機づけ要因はエンゲージメントを生む。両方が必要'),
    steps: [
      { line: hzAt('俗説：'), say: 'よくある考え：不満からやる気まで 1 本の尺度なので、<b>給与を上げれば</b>よい。', run: function (a) {
        a.show('hz-one');
        range(3).forEach(function (k) {
          a.later(300 + k * 450, function () { a.send([150, 98], 'hz-ptr', '給与 ↑', ''); });
          a.later(900 + k * 450, function () { a.css('hz-ptr', 'left', (10 + (k + 1) * 27) + '%'); });
        });
      }, wait: 3200 },
      { line: hzAt('ハーズバーグ：'), say: 'ハーズバーグは<b>別々の 2 本の尺度</b>を見いだしました。1 本は不満、もう 1 本は動機づけの尺度です。', run: function (a) {
        a.hide('hz-one');
        a.show('hz-lt hz-rt hz-vl hz-vr hz-lv hz-rv hz-maya hz-sep');
        hzL(a, 75, 'high'); hzR(a, 0, 'zero'); mood(a, 'hz-maya', 'sad'); hzTag(a, 'unhappy', 'red');
      }, wait: 3000 },
      { line: hzAt('# 衛生要因', '- 給与と', '- 会社の', '- 労働', '- 監督', '不十分：'), say: '不十分な<b>衛生要因</b>（給与、方針、労働条件）は不満を募らせます。', run: function (a) {
        a.show('hz-ht');
        range(5).forEach(function (k) { a.later(k * 180, function () { a.show('hz-h' + k); hzHy(a, k, false); a.send('hz-h' + k, 'hz-vl', '', 'bad pp-dot'); }); });
      }, wait: 3000 },
      { line: hzAt('十分：'), say: 'これらを整えると不満はゼロになりますが、動機づけは<b>ゼロのまま</b>です。', run: function (a) {
        range(5).forEach(function (k) { a.later(k * 220, function () { hzHy(a, k, true); a.flash('hz-h' + k); }); });
        a.later(1100, function () { hzL(a, 0, 'none'); mood(a, 'hz-maya', null); hzTag(a, '不満はない', 'gray'); });
      }, wait: 3200 },
      { line: hzAt('- 給与と', '十分：'), say: '公正な給与にさらに昇給を重ねると？一時的に上がっても、動機づけはすぐに<b>元に戻ります</b>。', run: function (a) {
        a.send('hz-h0', 'hz-vr', 'raise', 'ok');
        a.later(700, function () { hzR(a, 12, 'blip'); });
        a.later(1700, function () { hzR(a, 0, 'zero'); });
      }, wait: 3200 },
      { line: hzAt('# 動機づけ要因', '- 達成', '- 承認', '- やりがいのある', '- 成長', '- 責任'), say: '<b>動機づけ要因</b>（達成、承認、やりがいのある仕事、成長、責任）が意欲を生みます。', run: function (a) {
        a.show('hz-mt');
        range(5).forEach(function (k) {
          a.later(k * 380, function () { a.show('hz-m' + k); a.send('hz-m' + k, 'hz-vr', '+', 'ok pp-dot'); });
          a.later(k * 380 + 600, function () { hzR(a, (k + 1) * 17, k === 4 ? 'high' : 'rising'); });
        });
      }, wait: 3400 },
      { line: hzAt('あり：'), say: '動機づけ要因がそろうと、マヤは<b>意欲的に</b>取り組みます。努力は仕事そのものから生まれます。', run: function (a) {
        mood(a, 'hz-maya', 'hap'); hzTag(a, 'engaged', 'green'); a.add('hz-vr', 'glow');
      }, wait: 2800 },
      { line: hzAt('不十分：', '1. 衛生要因を整える'), say: '衛生要因が崩れる（不公平な給与）と不満が戻ります。動機づけ要因で<b>打ち消すことはできません</b>。', run: function (a) {
        a.rm('hz-vr', 'glow'); hzHy(a, 0, false); a.flash('hz-h0', 'shake');
        a.later(400, function () { hzL(a, 45, 'back'); mood(a, 'hz-maya', 'sad'); hzTag(a, 'pay feels unfair', 'amber'); });
      }, wait: 3200 },
      { line: hzAt('1. 衛生要因を整える', '2. 育てる'), say: '給与を再び是正します。<b>両方の尺度</b>に、それぞれ別に注意を払う必要があります。', run: function (a) {
        hzHy(a, 0, true); hzL(a, 0, 'none'); mood(a, 'hz-maya', 'hap'); hzTag(a, 'engaged', 'green');
        a.hide('hz-sep'); a.show('moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 6. Handling Conflict ======================= */
  var cfCode = [
    '# トーマス・キルマンの対立モード',
    '（ケネス・トーマス & ラルフ・キルマン）',
    '主張性：自分の関心を追求する',
    '協調性：相手の関心に応える',
    '',
    '# 5 つのスタイル',
    '- 競争：私が勝ち、あなたが負ける',
    '- 受容：あなたが勝ち、私が譲る',
    '- 回避：今は避けておく',
    '- 妥協：間を取る',
    '- 協働：Win-Win を見つける',
    '',
    '# マヤとサムの仲裁',
    '立場：「金曜にリリース！」／「まだ早い！」',
    '1. 人と問題を切り離す',
    '   「私たち 対 問題です。」',
    '2. 立場の背後にある利害を尋ねる',
    '   「ここで一番大事なことは何ですか？」',
    '3. 選択肢を出してから合意する',
    '   「コア機能は金曜、残りは来週。」',
    '（立場ではなく利害を：フィッシャー & ユーリー）',
    '',
    '# 各スタイルが適する場面',
    '競争：緊急時、安全に関わる判断',
    '受容：相手にとってより重要なとき',
    '回避：些細なこと、またはまず頭を冷やすとき',
    '妥協：時間的制約、対等な力関係',
    '協働：重要で、話し合う時間があるとき'
  ];
  var cfAt = finder(cfCode);
  /* x = cooperativeness (→), y = assertiveness (↑) */
  var CS = [
    { id: 'cmp', n: '競争', s: '私が勝つ', x: 60, y: 76, t: 'red', fit: '緊急時、安全に関わる判断' },
    { id: 'acc', n: '受容', s: 'you win', x: 220, y: 268, t: 'blue', fit: '相手にとってより重要' },
    { id: 'avo', n: '回避', s: '今はやめておく', x: 60, y: 268, t: 'gray', fit: '些細なこと、またはまず頭を冷やす' },
    { id: 'com', n: '妥協', s: '間を取る', x: 140, y: 172, t: 'amber', fit: '時間的制約、対等な力関係' },
    { id: 'col', n: '協働', s: 'we both win', x: 220, y: 76, t: 'green', fit: '重要で、話し合う時間がある' }
  ];
  var cfIds = CS.map(function (c) { return 'cf-' + c.id; }).join(' ');
  var cfPick = function (a, id) { a.rm(cfIds, 'glow'); if (id) a.add('cf-' + id, 'glow'); };
  S.push({
    id: 'handling-conflict', title: '対立への対処', pillar: 'コミュニケーション', file: 'conflict.md',
    tag: '5 つの対立スタイル（トーマス・キルマン）と、マネージャーが衝突を<b>共通の課題</b>に変える方法。',
    code: cfCode.join('\n'),
    html: svg(
      wire('cf-ay', 'M 40 330 L 40 62', { cls: '' }) +
      wire('cf-ax', 'M 40 330 L 372 330', { cls: '' }) +
      '<path id="cf-clash" class="pp-clash pp-off" d="M 480 214 L 506 200 L 532 222 L 558 200 L 584 222 L 610 200 L 636 222 L 662 200 L 700 214"/>') +
      I('cf-grid', 48, 62, '', { w: 316, h: 262, cls: 'pp-grid hidden' }) +
      I('cf-yl', 48, 42, '主張性 ↑（自分の関心）', { cls: 'pp-axl hidden' }) +
      I('cf-xl', 112, 338, '協調性 →（相手の関心）', { w: 260, cls: 'pp-axl hidden', style: 'text-align:right;' }) +
      CS.map(function (c) { return I('cf-' + c.id, c.x, c.y, '<b>' + c.n + '</b><small>' + c.s + '</small>', { w: 128, h: 46, cls: 'pp-sty ' + c.t + ' hidden' }); }).join('') +
      fig('cf-maya', 404, 170, 'Maya', 'account lead', 'purple hidden') +
      fig('cf-sam', 712, 170, 'Sam', 'engineer', 'blue hidden') +
      fig('cf-leo', 558, 52, 'Leo', 'manager', 'amber pp-mgr hidden') +
      bub('cf-bm', 392, 96, 160, 'bl', 'purple') +
      bub('cf-bs', 628, 96, 152, 'br', 'blue') +
      bub('cf-bl', 392, 56, 156, 'r', 'amber') +
      I('cf-prob', 478, 178, '<small id="cf-pl">問題</small><span id="cf-pt">リリース日</span>', { w: 226, h: 72, cls: 'pp-prob amber hidden' }) +
      I('cf-im', 392, 290, '<span class="chip purple">ニーズ：顧客の信頼</span>', { cls: 'hidden' }) +
      I('cf-is', 572, 290, '<span class="chip blue">ニーズ：安全なリリース</span>', { w: 208, cls: 'hidden', style: 'text-align:right;' }) +
      I('cf-fit', 392, 56, '<div class="hd">when each style fits</div>' + CS.map(function (c, k) {
        return '<div class="pp-fit ' + c.t + ' hidden" id="cf-f' + k + '"><b>' + c.n + '</b><span>' + c.fit + '</span></div>';
      }).join(''), { w: 388, cls: 'card gray hidden' }) +
      moral(398, '人と問題を切り離し、利害を掘り下げ、状況に合うスタイルを選ぶ'),
    steps: [
      { line: cfAt('主張性：', '協調性：'), say: '対立スタイルは 2 つの軸に位置づけられます。<b>主張性</b>（自分の関心）と<b>協調性</b>（相手の関心）です。', run: function (a) {
        a.show('cf-grid cf-yl cf-xl'); a.draw('cf-ay cf-ax');
      }, wait: 2800 },
      { line: cfAt('- 競争', '- 受容', '- 回避', '- 妥協', '- 協働'), say: 'その結果、<b>競争</b>から<b>協働</b>まで 5 つのスタイルができます。', run: function (a) {
        CS.forEach(function (c, k) { a.later(k * 240, function () { a.show('cf-' + c.id); a.flash('cf-' + c.id); }); });
      }, wait: 2800 },
      { line: cfAt('立場：'), say: 'マヤとサムは<b>立場</b>をめぐって衝突しています。2 人とも競争スタイルです。', run: function (a) {
        a.show('cf-maya cf-sam'); mood(a, 'cf-maya', 'sad'); mood(a, 'cf-sam', 'sad');
        talk(a, 'cf-bm', '「金曜と約束しました。リリースしましょう！」');
        a.later(600, function () { talk(a, 'cf-bs', '「まだテストしていません。まだ早い！」'); a.rm('cf-clash', 'pp-off'); a.flash('cf-maya cf-sam', 'shake'); });
        cfPick(a, 'cmp');
      }, wait: 3200 },
      { line: cfAt('1. 切り離す', '対 問題'), say: 'レオは<b>人と問題を切り離します</b>。2 人は互いではなく、リリース日に向き合います。', run: function (a) {
        a.hide('cf-bm cf-bs'); a.add('cf-clash', 'pp-off');
        a.show('cf-leo'); talk(a, 'cf-bl', '「私たち 対 問題です。」');
        a.later(400, function () { a.spawn('cf-prob', 'cf-leo'); });
        mood(a, 'cf-maya', null); mood(a, 'cf-sam', null); cfPick(a, 'col');
      }, wait: 3200 },
      { line: cfAt('2. 尋ねる', '一番大事なこと'), say: 'それぞれの立場の<b>背後</b>にあるものを尋ねます。マヤには顧客の信頼、サムには安全なリリースが必要です。', run: function (a) {
        talk(a, 'cf-bl', '「それぞれにとって一番大事なことは何ですか？」');
        a.later(500, function () { a.spawn('cf-im', 'cf-maya'); });
        a.later(900, function () { a.spawn('cf-is', 'cf-sam'); });
      }, wait: 3200 },
      { line: cfAt('3. 選択肢を出す', 'コア機能は金曜'), say: '勝者と敗者を作るより、<b>双方の利害</b>を満たす選択肢のほうが優れています。', run: function (a) {
        talk(a, 'cf-bl', '「では、コア機能は金曜、残りは来週でどうでしょう？」');
        tone(a, 'cf-prob', 'green'); a.add('cf-prob', 'pp-solid');
        a.set('cf-pl', 'agreed'); a.set('cf-pt', 'コア機能は金曜 · 残りはテストして来週');
        mood(a, 'cf-maya', 'hap'); mood(a, 'cf-sam', 'hap');
      }, wait: 3200 },
      { line: cfAt('# 各スタイルが', '競争：緊急', '受容：相手', '回避：些細', '妥協：時間', '協働：重要'), say: '常に正しいスタイルはありません。それぞれが異なる状況に<b>適しています</b>。', run: function (a) {
        a.hide('cf-maya cf-sam cf-leo cf-bl cf-prob cf-im cf-is'); a.show('cf-fit');
        CS.forEach(function (c, k) { a.later(k * 380, function () { a.show('cf-f' + k); cfPick(a, c.id); }); });
      }, wait: 3600 },
      { say: 'チーム内の対立の多くは、まず<b>協働</b>を試してみる価値があります。', run: function (a) {
        cfPick(a, 'col'); a.show('moral');
      }, wait: 3400 }
    ]
  });

  window.PEOPLE_SCENES = S;
})();
