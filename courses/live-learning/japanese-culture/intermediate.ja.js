/* Japanese Culture track — Intermediate lessons (level 'mid'): uchi/soto, honne/tatemae,
 * reading the air, keigo in practice. Stage is 800 x 450 px; the right-hand panel is a NOTES panel
 * (lang: 'notes'). Each step highlights the note line(s) it illustrates, looked up by text with `at`
 * (it throws if a looked-up line is missing, so notes and steps cannot drift apart).
 * People are simple schematic SVG figures (managers wear a tie); moods change the mouth.
 * Every step sets its end state directly (a.later runs immediately while fast-forwarding),
 * so a deep link lands on the same picture as live playback. CSS: intermediate.css (jc2-*). */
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
  var FIG = '<svg class="jc2-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="jc2-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<path class="jc2-tie" d="M32 40 L28.5 46 L32 58 L35.5 46 Z"/>' +
    '<circle class="jc2-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="jc2-eye" cx="27" cy="18.5" r="1.8"/><circle class="jc2-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="jc2-mo jc2-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="jc2-mo jc2-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="jc2-mo jc2-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b id="' + id + '-n">' + name + '</b><small id="' + id + '-r">' + (role || '') + '</small>',
      { w: 64, cls: 'jc2-fig ' + (cls || 'gray') });
  };
  var mood = function (a, id, m) { a.rm(id, 'jc2-hap jc2-sad'); if (m) a.add(id, 'jc2-' + m); };
  /* speech bubble; tail: bl / br (down-left / down-right) */
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'jc2-bub jc2-' + tail + ' ' + (cls || 'gray') + ' hidden' }); };
  var talk = function (a, id, html) { a.text(id, html); a.show(id); a.flash(id); };
  /* a key phrase: Japanese, romaji, English */
  var ph = function (jp, ro, en) {
    return '<span class="jc2-jp">' + jp + '</span><span class="jc2-ro">' + ro + '</span><span class="jc2-en">' + en + '</span>';
  };

  var S = [];

  /* ======================= 1. Uchi & Soto ======================= */
  var usCode = [
    '# ウチとソト',
    'Uchi 内（uchi）：内側、「自分たち」',
    'Soto 外（soto）：外側、「相手側」',
    '（境界は状況によって動く）',
    '',
    '# 家庭で',
    '- 家族はウチ',
    '  ただいま！ tadaima! = 帰宅したときのあいさつ',
    '',
    '# 社内で',
    '- チームはウチ。上司には役職を付ける',
    '  田中部長は会議中です',
    '  Tanaka-buchou wa kaigi-chuu desu',
    '  = 田中部長が会議中だと伝える',
    '',
    '# 顧客に対して（ソト）',
    '- 自社全体がウチになる',
    '- 自分側には謙譲の言葉：',
    '  弊社 heisha = 自分の会社（謙譲）',
    '- 相手側には尊敬の言葉：',
    '  御社 onsha = 相手の会社（話し言葉）',
    '',
    '# 顧客が上司を呼び出したら',
    '  田中部長はいらっしゃいますか？',
    '✗ 田中部長は… Tanaka-buchou wa…',
    '✓ 田中は… Tanaka wa…（役職なし）',
    '  田中はただいま席を外しております',
    '  = 田中が今は席にいないと伝える',
    '',
    '# 完璧でなくても大丈夫',
    '- 新人の多くが難しいと感じる',
    '- 完璧さより努力が大切'
  ];
  var usAt = finder(usCode, 'uchi-soto');
  /* the uchi ring: left, top, width, height for each situation */
  var RING = {
    solo: [160, 172, 164, 150],
    home: [80, 175, 330, 150],
    team: [85, 178, 215, 145],
    firm: [70, 40, 330, 290]
  };
  var ring = function (a, k) { var r = RING[k]; a.move('jc2-us-ring', r[0], r[1]); a.css('jc2-us-ring', 'width', r[2] + 'px'); a.css('jc2-us-ring', 'height', r[3] + 'px'); };
  var usSay = function (a, ctx, html) { a.show('jc2-us-card'); a.set('jc2-us-ctx', ctx); a.text('jc2-us-ph', html); };
  S.push({
    level: 'mid', id: 'uchi-soto', title: 'ウチとソト', pillar: '人間関係', file: 'uchi-soto.md',
    tag: '誰が<b>内</b>（ウチ）で誰が<b>外</b>（ソト）かは状況によって変わり、それに合わせて言葉づかいも変わります。',
    code: usCode.join('\n'),
    html:
      I('jc2-us-soto', 24, 44, '<b>外 soto</b><small>外側 · 「相手側」</small>', { cls: 'jc2-zone hidden' }) +
      I('jc2-us-ring', RING.solo[0], RING.solo[1], '<span class="jc2-ringl">内 uchi · 「自分たち」</span>',
        { w: RING.solo[2], h: RING.solo[3], cls: 'jc2-ring blue hidden' }) +
      fig('jc2-us-you', 210, 200, 'あなた', '', 'blue hidden') +
      fig('jc2-us-f1', 110, 200, 'パートナー', 'family', 'purple hidden') +
      fig('jc2-us-f2', 310, 200, '親', 'family', 'green hidden') +
      fig('jc2-us-sato', 110, 200, 'Sato', 'teammate', 'green hidden') +
      fig('jc2-us-boss', 290, 64, 'Tanaka', 'buchou · 部長', 'amber jc2-mgr hidden') +
      fig('jc2-us-cli', 380, 290, 'Mori', '顧客 · ShopCo', 'purple hidden') +
      bub('jc2-us-bc', 290, 236, 190, 'br', 'purple') +
      bub('jc2-us-by', 40, 160, 252, 'br', 'blue') +
      I('jc2-us-card', 490, 46, '<div class="hd" id="jc2-us-ctx">–</div><div class="jc2-ph" id="jc2-us-ph"></div>',
        { w: 290, h: 150, cls: 'card blue hidden' }) +
      I('jc2-us-words', 490, 212, '<div class="hd">words that flip</div>' +
        '<div class="jc2-wrow amber"><b>弊社</b><span>heisha</span><i>自分の会社（謙譲）</i></div>' +
        '<div class="jc2-wrow purple"><b>御社</b><span>onsha</span><i>相手の会社（尊敬）</i></div>',
        { w: 290, cls: 'card gray hidden' }) +
      I('jc2-us-x', 490, 322, '<div class="jc2-xrow red">✗ 田中<b>部長</b>は… <small>外部の人に役職付きで</small></div>' +
        '<div class="jc2-xrow green">✓ 田中は… <small>役職なし、謙譲の動詞</small></div>', { w: 290, cls: 'hidden' }) +
      moral('jc2-us-moral', '外の相手を立て、自分の側はへりくだる'),
    steps: [
      { line: usAt('Uchi 内', 'Soto 外', '（境界は状況によって'), say: '<b>ウチ</b>（内）は自分が属する内側のグループ、「自分たち」です。<b>ソト</b>（外）は外側、「相手側」です。', run: function (a) {
        a.show('jc2-us-soto jc2-us-ring jc2-us-you'); ring(a, 'solo'); a.flash('jc2-us-ring');
      }, wait: 2800 },
      { line: usAt('- 家族はウチ', 'tadaima'), say: '家庭では<b>家族</b>がウチです。くだけた温かい言葉づかいが普通です。', run: function (a) {
        a.show('jc2-us-f1 jc2-us-f2'); ring(a, 'home');
        mood(a, 'jc2-us-you', 'hap'); mood(a, 'jc2-us-f1', 'hap'); mood(a, 'jc2-us-f2', 'hap');
        usSay(a, '家庭で · 家族に', ph('ただいま！', 'tadaima!', '帰宅したときのあいさつ'));
      }, wait: 3000 },
      { line: usAt('- チームはウチ', '田中部長は会議中', 'Tanaka-buchou wa kaigi', '= 田中部長が会議中'), say: '職場では<b>チーム</b>がウチです。同僚と話すときも、上司には<b>役職</b>を付けます。敬意は上に向かいます。', run: function (a) {
        a.hide('jc2-us-f1 jc2-us-f2'); a.show('jc2-us-sato jc2-us-boss'); ring(a, 'team');
        mood(a, 'jc2-us-you', null);
        usSay(a, '職場で · 同僚の Sato さんに', ph('田中部長は会議中です。', 'Tanaka-buchou wa kaigi-chuu desu.', '田中部長が会議中だと伝える'));
      }, wait: 3400 },
      { line: usAt('# 顧客に対して', '- 自社全体が'), say: '<b>顧客</b>が現れると境界が動きます。上司も含めて、自社全体がウチになります。', run: function (a) {
        a.show('jc2-us-cli'); ring(a, 'firm'); a.add('jc2-us-cli', 'glow');
        usSay(a, '顧客に · 定番のあいさつ', ph('いつもお世話になっております。', 'itsumo osewa ni natte orimasu.', '日ごろの感謝を伝える定番のあいさつ'));
      }, wait: 3400 },
      { line: usAt('- 自分側には謙譲', '弊社 heisha', '- 相手側には尊敬', '御社 onsha'), say: 'このとき、自分側には<b>謙譲</b>の言葉（弊社 heisha）、相手側には<b>尊敬</b>の言葉（御社 onsha）を使います。', run: function (a) {
        a.show('jc2-us-words'); a.rm('jc2-us-cli', 'glow');
        usSay(a, '顧客に', ph('御社に伺います。', 'onsha ni ukagaimasu.', '御社を訪問すると伝える（謙譲の動詞）'));
      }, wait: 3400 },
      { line: usAt('# 顧客が上司を', '田中部長はいらっしゃいますか'), say: '顧客が田中を呼び出します。<b>外</b>の立場の顧客は、丁寧に役職と尊敬の動詞を使います。', run: function (a) {
        talk(a, 'jc2-us-bc', '田中部長はいらっしゃいますか？');
        usSay(a, '顧客が尋ねる（ソト → ウチ）', ph('田中部長はいらっしゃいますか？', 'Tanaka-buchou wa irasshaimasu ka?', '田中部長がいるかを尋ねる'));
      }, wait: 3200 },
      { line: usAt('✗ 田中部長は…', '✓ 田中は…', '田中はただいま', '= 田中が今は席に'), say: 'あなたは役職を<b>付けず</b>、謙譲の動詞で答えます。外部の人に対しては、上司も「自分たち」の一員だからです。', run: function (a) {
        talk(a, 'jc2-us-by', '田中はただいま席を外しております。');
        a.show('jc2-us-x'); a.flash('jc2-us-x');
        usSay(a, 'あなたの答え（ウチ、謙譲）', ph('田中はただいま席を外しております。', 'Tanaka wa tadaima seki wo hazushite orimasu.', '田中が今は席にいないと伝える'));
      }, wait: 3800 },
      { line: usAt('- 新人の多くが', '- 完璧さより努力'), say: 'これには練習が必要です。日本の会社では新卒社員にもこれを<b>研修</b>で教えることが多いので、努力は伝わります。', run: function (a) {
        a.hide('jc2-us-bc jc2-us-by'); mood(a, 'jc2-us-you', 'hap'); mood(a, 'jc2-us-boss', 'hap');
        usSay(a, 'remember', '<span class="jc2-en">日本人かどうかに関係なく、多くの新入社員が<b>新人研修</b>でこれを学びます。完璧でなくても大丈夫。努力は伝わります。</span>');
      }, wait: 3200 },
      { say: 'ルールは、外の相手を<b>立て</b>、自分の側は<b>へりくだる</b>ことです。', run: function (a) {
        a.show('jc2-us-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. Honne & Tatemae ======================= */
  var htCode = [
    '# 本音と建前',
    'Honne 本音（honne）：本当の気持ち',
    'Tatemae 建前（tatemae）：表向きの顔',
    '（どの文化にも両方あり、日本語には呼び名がある）',
    '',
    '# 建前が役立つ理由',
    '- 集団の調和を保つ：和 wa',
    '- 双方の面目を保つ',
    '- 本音は後で、個別に出てくることが多い',
    '',
    '# 職場での遠回しな「ノー」',
    '検討します kentou shimasu',
    '  = 「考えてみます」（多くの場合：今は見送り）',
    'ちょっと難しいですね chotto muzukashii desu ne',
    '  = 「少し難しい」（多くの場合：お断り）',
    '前向きに検討します maemuki ni kentou shimasu',
    '  = 「前向きに考えます」（まだ承諾ではない）',
    '',
    '# うそではない',
    '- 双方とも暗黙のルールを知っていることが多い',
    '- 関係を守るためのもの',
    '',
    '# できること',
    '- その場でイエスかノーかを迫らない',
    '- どうすれば実現できるかをやんわり尋ねる',
    '- 後で 1 対 1 でフォローする',
    '- 言葉だけでなく、口調や文脈を読む'
  ];
  var htAt = finder(htCode, 'honne-tatemae');
  var DEC = [
    ['検討します。', 'kentou shimasu · 「考えてみます」', '', '多くの場合：今は見送り'],
    ['ちょっと難しいですね…', 'chotto muzukashii desu ne', '', '多くの場合：お断り'],
    ['前向きに検討します。', 'maemuki ni kentou shimasu', '', 'まだ承諾ではない']
  ];
  var TT = '<i class="jc2-btag">建前 tatemae</i>', HT = '<i class="jc2-btag">本音 honne</i>';
  S.push({
    level: 'mid', id: 'honne-tatemae', title: '本音と建前', pillar: 'コミュニケーション', file: 'honne-tatemae.md',
    tag: '本当の気持ち（<b>本音</b>）と表向きの顔（<b>建前</b>）。丁寧な答えがなぜ「ノー」を意味しうるのか、そしてなぜそれがうそではないのかを学びます。',
    code: htCode.join('\n'),
    html:
      fig('jc2-ht-you', 40, 256, 'あなた', 'sales', 'blue hidden') +
      fig('jc2-ht-mori', 380, 256, 'Mori', '顧客 · ShopCo', 'purple hidden') +
      I('jc2-ht-th', 210, 48, '', { w: 250, cls: 'jc2-bub jc2-th purple hidden' }) +
      I('jc2-ht-d1', 444, 150, '', { w: 12, h: 12, cls: 'jc2-dot purple hidden' }) +
      I('jc2-ht-d2', 452, 172, '', { w: 8, h: 8, cls: 'jc2-dot purple hidden' }) +
      bub('jc2-ht-bm', 210, 190, 222, 'br', 'purple') +
      bub('jc2-ht-by', 20, 190, 182, 'bl', 'blue') +
      I('jc2-ht-tag', 372, 360, '', { w: 80, cls: 'jc2-tag gray hidden' }) +
      I('jc2-ht-dec', 480, 46, '<div class="hd">言葉 → よくある本当の意味</div>' + DEC.map(function (d, k) {
        return '<div class="jc2-dec" id="jc2-ht-r' + k + '"><div class="jc2-dl"><span class="jc2-jp">' + d[0] + '</span><b>' + d[3] + '</b></div>' +
          '<span class="jc2-ro">' + d[1] + '</span></div>';
      }).join(''), { w: 300, cls: 'card amber hidden' }) +
      I('jc2-ht-why', 480, 268, '<span class="chip green">和 wa · 調和</span> <span class="chip blue">面目が保たれる</span>', { w: 300, cls: 'hidden' }) +
      I('jc2-ht-nl', 480, 310, '<span class="chip purple">双方とも暗黙のルールを知っている</span>', { w: 300, cls: 'hidden' }) +
      I('jc2-ht-tip', 480, 352, '<span class="chip green">✓ やんわり尋ねる</span> <span class="chip green">✓ 1 対 1 でフォロー</span>', { w: 300, cls: 'hidden' }) +
      moral('jc2-ht-moral', '建前を聞き、本音を探り、本音を話しやすい場をつくる'),
    steps: [
      { line: htAt('Honne 本音', 'Tatemae 建前', '（どの文化にも'), say: '<b>本音</b>は本当に感じていること。<b>建前</b>は人前で見せる表向きの顔です。', run: function (a) {
        a.show('jc2-ht-mori jc2-ht-d1 jc2-ht-d2');
        talk(a, 'jc2-ht-th', HT + '心の中で感じていること');
        a.later(500, function () { talk(a, 'jc2-ht-bm', TT + '人前で口にすること'); });
      }, wait: 3200 },
      { line: htAt('- 集団の調和を保つ', '- 双方の面目', '- 本音は後で'), say: '建前は<b>調和</b>（和 wa）を保ち、双方の面目を守ります。本音は後で、個別に出てくることが多いです。', run: function (a) {
        a.show('jc2-ht-why'); a.flash('jc2-ht-why');
      }, wait: 3000 },
      { line: htAt('検討します kentou', '= 「考えてみます」（多くの場合'), say: 'あなたが提案すると、Mori さんは「<b>検討します</b>」と答えます。多くの会議では、これは「今は見送り」という意味です。', run: function (a) {
        a.hide('jc2-ht-th jc2-ht-d1 jc2-ht-d2'); a.show('jc2-ht-you');
        talk(a, 'jc2-ht-by', '「4 月から始められますか？」');
        a.later(700, function () { talk(a, 'jc2-ht-bm', TT + '検討します。<small>kentou shimasu</small>'); });
        a.later(1200, function () { a.show('jc2-ht-dec jc2-ht-r0'); a.flash('jc2-ht-r0'); });
      }, wait: 3600 },
      { line: htAt('ちょっと難しい', '= 「少し難しい」'), say: 'はっきりした答えを迫ると、Mori さんは困ってしまいます。「<b>ちょっと難しいですね</b>」は、たいてい遠回しな断りです。', run: function (a) {
        talk(a, 'jc2-ht-by', '「では…OK ということですか？」');
        a.later(700, function () {
          talk(a, 'jc2-ht-bm', TT + 'ちょっと難しいですね…<small>chotto muzukashii desu ne</small>');
          mood(a, 'jc2-ht-mori', 'sad'); a.show('jc2-ht-tag'); a.text('jc2-ht-tag', 'awkward'); tone(a, 'jc2-ht-tag', 'red');
        });
        a.later(1100, function () { a.show('jc2-ht-r1'); a.flash('jc2-ht-r1'); });
      }, wait: 3600 },
      { line: htAt('- どうすれば実現', '前向きに', '= 「前向きに考えます」'), say: '代わりに<b>やんわり</b>尋ねます。「前向きに検討」は期待が持てそうに聞こえますが、まだ<b>承諾ではありません</b>。', run: function (a) {
        talk(a, 'jc2-ht-by', '「どうすれば実現できそうですか？」');
        a.later(700, function () {
          talk(a, 'jc2-ht-bm', TT + '前向きに検討します。<small>maemuki ni kentou shimasu</small>');
          mood(a, 'jc2-ht-mori', null); a.text('jc2-ht-tag', 'relieved'); tone(a, 'jc2-ht-tag', 'blue');
        });
        a.later(1100, function () { a.show('jc2-ht-r2'); a.flash('jc2-ht-r2'); });
      }, wait: 3600 },
      { line: htAt('- 後で 1 対 1'), say: '後日、1 対 1 でコーヒーを飲みながら「<b>実は…</b>」と、本音が出てきます。', run: function (a) {
        a.hide('jc2-ht-by'); mood(a, 'jc2-ht-mori', 'hap'); mood(a, 'jc2-ht-you', 'hap');
        a.text('jc2-ht-tag', 'one-to-one'); tone(a, 'jc2-ht-tag', 'green');
        talk(a, 'jc2-ht-bm', TT + '実は…<small>jitsu wa… 「正直に言うと…」</small>');
        a.later(600, function () { a.show('jc2-ht-d1 jc2-ht-d2'); talk(a, 'jc2-ht-th', HT + 'いい案だけど、今年は予算が凍結されている。来年の 4 月ならいけるかも。'); });
      }, wait: 3800 },
      { line: htAt('# うそではない', '- 双方とも暗黙', '- 関係を守る'), say: 'これは<b>うそではありません</b>。双方ともたいてい暗黙のルールを知っていて、関係を守るためのものです。', run: function (a) {
        a.show('jc2-ht-nl'); a.flash('jc2-ht-nl');
      }, wait: 3000 },
      { line: htAt('- その場でイエスかノー', '- どうすれば実現', '- 後で 1 対 1', '- 言葉だけでなく'), say: 'その場で相手を追い詰めないようにしましょう。やんわり尋ね、1 対 1 でフォローし、<b>文脈</b>を読みます。', run: function (a) {
        a.show('jc2-ht-tip'); a.flash('jc2-ht-tip');
      }, wait: 3200 },
      { say: '建前を聞き、本音を探り、本音を<b>安心して</b>話せる場をつくりましょう。', run: function (a) {
        a.show('jc2-ht-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. Reading the Air ======================= */
  var raCode = [
    '# 場の空気を読み取る',
    '空気を読む kuuki wo yomu',
    '  = 言葉にされない意図を察すること',
    '（ハイコンテクスト：多くが言葉にされない）',
    '',
    '# 相槌 aizuchi：聞いていることを示す言葉',
    'はい hai = 「聞いています」（承諾とは限らない）',
    'そうですね sou desu ne = 「ええ…」',
    'なるほど naruhodo = 「わかりました」',
    '（同意ではなく、注意を向けているしるし）',
    '',
    '# 「ノー」を意味することが多いサイン',
    '- 要点の後の長い沈黙',
    '- 尻すぼみの「そうですね…」',
    '- 上位者が何も言わない',
    '- 話題が「また次回」に移る',
    '',
    '# 言われないことに気づく',
    '- 詳細についての質問がない',
    '- 次のステップや日程が出ない',
    '',
    '# できること',
    '- 沈黙はそのままに。急いで埋めない',
    '- 相手が断りやすい道を用意する：',
    '  改めてご提案してもよろしいですか？',
    '  aratamete go-teian shite mo yoroshii desu ka?',
    '  = 「修正案をお持ちしてもよいですか？」',
    '（サイン 1 つだけでは何も決まらない）'
  ];
  var raAt = finder(raCode, 'reading-the-air');
  /* the "air" meter: 0 = open, 100 = clearly no. Each signal adds its weight. */
  var RA_START = 35, PAUSE_S = 7;
  var SIG = [['価格の後の長い沈黙', 15, 'amber'], ['尻すぼみの「そうですね…」', 12, 'amber'],
    ['senior person says nothing', 15, 'red'], ['話題が「また次回」へ', 13, 'red']];
  var RA_POS = [RA_START];
  SIG.forEach(function (s, k) { RA_POS.push(RA_POS[k] + s[1]); });
  if (RA_POS[RA_POS.length - 1] !== 90 || SIG.length !== 4) throw new Error('reading-the-air: data');
  var raPtr = function (a, k, txt, t) { a.css('jc2-ra-ptr', 'left', RA_POS[k] + '%'); a.set('jc2-ra-mv', txt); tone(a, 'jc2-ra-mv', t); };
  var raSig = function (a, k) { a.show('jc2-ra-s' + k); a.flash('jc2-ra-s' + k); };
  S.push({
    level: 'mid', id: 'reading-the-air', title: '空気を読む（Kuuki wo Yomu）', pillar: 'コミュニケーション', file: 'reading-the-air.md',
    tag: 'ハイコンテクストな会話では、沈黙、間、<b>相槌</b>が意味を持ち、<b>言われない</b>ことが最も重要な場合もあります。',
    code: raCode.join('\n'),
    html:
      I('jc2-ra-slide', 20, 44, '<b>提案</b><span>プラン B · 年間 ¥4.8M · 4 月開始</span>', { w: 440, cls: 'jc2-slide amber hidden' }) +
      fig('jc2-ra-you', 30, 216, 'あなた', 'presenting', 'blue hidden') +
      fig('jc2-ra-ono', 160, 216, 'Ono', 'senior manager', 'amber jc2-mgr hidden') +
      fig('jc2-ra-mori', 270, 216, 'Mori', 'team lead', 'purple hidden') +
      fig('jc2-ra-kato', 380, 216, 'Kato', 'engineer', 'green hidden') +
      bub('jc2-ra-by', 20, 160, 136, 'bl', 'blue') +
      bub('jc2-ra-by2', 20, 150, 246, 'bl', 'blue') +
      bub('jc2-ra-bo', 150, 160, 80, 'bl', 'amber') +
      bub('jc2-ra-bm', 270, 160, 124, 'bl', 'purple') +
      bub('jc2-ra-bk', 400, 160, 84, 'bl', 'green') +
      I('jc2-ra-lst', 214, 116, '聞いている ≠ 同意', { cls: 'jc2-tag blue hidden' }) +
      I('jc2-ra-pause', 130, 104, '<span class="chip gray big">⏱ … ' + PAUSE_S + ' 秒の沈黙 …</span>', { w: 300, cls: 'hidden', style: 'text-align:center;' }) +
      I('jc2-ra-card', 490, 46, '<div class="hd">その場のサイン</div>' +
        SIG.map(function (s, k) { return '<div class="jc2-sig ' + s[2] + ' hidden" id="jc2-ra-s' + k + '"><i>' + (k + 1) + '</i>' + s[0] + '</div>'; }).join('') +
        '<div class="jc2-sub">言われないこと</div>' +
        '<div class="jc2-sig gray hidden" id="jc2-ra-n0"><i>–</i>詳細についての質問がない</div>' +
        '<div class="jc2-sig gray hidden" id="jc2-ra-n1"><i>–</i>次のステップや日程が出ない</div>' +
        '<div class="jc2-scale"><span class="jc2-ptr" id="jc2-ra-ptr" style="left:' + RA_START + '%"></span></div>' +
        '<div class="jc2-scl"><span>前向き</span><b id="jc2-ra-mv" class="gray">聞いているだけ</b><span>明確な「ノー」</span></div>',
        { w: 290, cls: 'card gray hidden' }) +
      moral('jc2-ra-moral', '複数のサインを合わせて読み、角の立たない「ノー」の余地を残す'),
    steps: [
      { line: raAt('空気を読む', '= 言葉にされない', '（ハイコンテクスト'), say: '<b>空気を読む</b>：ハイコンテクストな会話では、意味の多くが<b>言葉にされません</b>。', run: function (a) {
        a.show('jc2-ra-slide jc2-ra-you jc2-ra-ono jc2-ra-mori jc2-ra-kato');
      }, wait: 3000 },
      { line: raAt('はい hai', 'そうですね sou', 'なるほど', '（同意ではなく'), say: '価格を伝えると「<b>はい、はい</b>」「<b>なるほど</b>」。これは<b>相槌</b>で、「同意します」ではなく「聞いています」という意味です。', run: function (a) {
        talk(a, 'jc2-ra-by', '「年間 ¥4.8M です」');
        a.later(600, function () { talk(a, 'jc2-ra-bm', 'はい、はい'); });
        a.later(900, function () { talk(a, 'jc2-ra-bk', 'なるほど'); });
        a.later(1300, function () { a.show('jc2-ra-lst jc2-ra-card'); raPtr(a, 0, 'just listening', 'gray'); });
      }, wait: 3600 },
      { line: raAt('- 要点の後の長い沈黙'), say: '続いて<b>長い沈黙</b>。沈黙は考えるための時間であることも多いですが、価格の後ではサインであることがよくあります。', run: function (a) {
        a.hide('jc2-ra-by jc2-ra-bm jc2-ra-bk jc2-ra-lst'); a.show('jc2-ra-pause'); a.flash('jc2-ra-pause');
        raSig(a, 0); raPtr(a, 1, 'hesitating', 'amber');
      }, wait: 3200 },
      { line: raAt('- 尻すぼみ'), say: 'Mori さんは「<b>そうですね…</b>」と言って言葉を濁します。承諾も質問もありません。', run: function (a) {
        a.hide('jc2-ra-pause'); talk(a, 'jc2-ra-bm', 'そうですね……');
        raSig(a, 1); raPtr(a, 2, 'hesitating', 'amber');
      }, wait: 3000 },
      { line: raAt('- 上位者が'), say: '<b>上位者</b>の Ono さんは何も言いません。ほかの人は上位者の意見を待つことが多いです。', run: function (a) {
        talk(a, 'jc2-ra-bo', '……'); a.add('jc2-ra-ono', 'glow');
        raSig(a, 2); raPtr(a, 3, '「ノー」寄り', 'red');
      }, wait: 3000 },
      { line: raAt('- 話題が'), say: 'そして話題は「<b>次回</b>」へ。「では、また次回…」。', run: function (a) {
        a.rm('jc2-ra-ono', 'glow'); talk(a, 'jc2-ra-bm', 'では、また次回…');
        raSig(a, 3); raPtr(a, 4, 'おそらく「ノー」', 'red');
      }, wait: 3000 },
      { line: raAt('# 言われないこと', '- 詳細についての質問', '- 次のステップ'), say: '<b>言われない</b>ことに気づきましょう。詳細について誰も質問せず、次のステップを提案する人もいません。', run: function (a) {
        a.show('jc2-ra-n0'); a.later(400, function () { a.show('jc2-ra-n1'); });
      }, wait: 3000 },
      { line: raAt('- 沈黙はそのまま', '- 相手が断りやすい', '改めて', 'aratamete', '= 「修正案を'), say: '急いで沈黙を埋めたり、承諾を迫ったりしないこと。修正案という<b>断りやすい道</b>を用意しましょう。', run: function (a) {
        a.hide('jc2-ra-bo jc2-ra-bm jc2-ra-by');
        talk(a, 'jc2-ra-by2', '改めてご提案してもよろしいですか？');
        a.later(700, function () { talk(a, 'jc2-ra-bm', 'ぜひ！<small>zehi!</small>'); mood(a, 'jc2-ra-mori', 'hap'); mood(a, 'jc2-ra-ono', 'hap'); });
      }, wait: 3600 },
      { line: raAt('（サイン 1 つだけ'), say: 'サイン 1 つだけでは何も決まりません。沈黙は単に考えているだけかもしれません。<b>複数のサインを合わせて</b>読みましょう。', run: function (a) {
        a.show('jc2-ra-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. Keigo in practice ======================= */
  var kgCode = [
    '# 4 つの丁寧さのレベル',
    'カジュアル 普通体（futsuutai）：友人、家族',
    'Teineigo 丁寧語：丁寧な です / ます',
    'Sonkeigo 尊敬語：相手を高める',
    'Kenjougo 謙譲語：自分を低める',
    '',
    '# 1 つの動詞を 4 つのレベルで：「行く」',
    'カジュアル：行く iku',
    'Teineigo: 行きます ikimasu',
    'Sonkeigo: いらっしゃる irassharu',
    'Kenjougo: 参る mairu → 参ります mairimasu',
    '',
    '# 「明日行きますか？」',
    '友人に：明日行く？ ashita iku?',
    '同僚に：明日行きますか？ ashita ikimasu ka?',
    '顧客に：明日いらっしゃいますか？',
    '  ashita irasshaimasu ka?',
    '',
    '# 自分の行動についての答え',
    '明日参ります。 ashita mairimasu.',
    '  = 「明日行きます」（謙譲）',
    '✗ 私がいらっしゃいます（自分を高めてはいけない）',
    '',
    '# 誰にどれを使うか',
    '- 友人・親しい仲間：カジュアル',
    '- 同僚・初対面の人：丁寧語',
    '- 顧客・目上の人（相手の行動）：尊敬語',
    '- 相手に対する自分の行動：謙譲語',
    '- 顧客に対する自分の上司：謙譲（ウチ！）',
    '  田中が参ります Tanaka ga mairimasu',
    '',
    '# 実際には',
    '- 迷ったら丁寧語が無難',
    '- 日本人の多くも敬語は難しいと感じている',
    '- 決まり文句で十分に通じる'
  ];
  var kgAt = finder(kgCode, 'keigo-in-practice');
  var LV = [
    ['カジュアル', '行く', 'iku', 'gray'],
    ['丁寧語', '行きます', 'ikimasu', 'blue'],
    ['尊敬語', 'いらっしゃる', 'irassharu', 'purple'],
    ['謙譲語', '参る', 'mairu', 'amber']
  ];
  var WHO = [['casual', '友人・親しい仲間'], ['teineigo', '同僚・初対面の人'], ['sonkeigo', '相手の行動：顧客・目上の人'], ['kenjougo', 'your actions toward them']];
  if (LV.length !== 4 || WHO.length !== LV.length) throw new Error('keigo-in-practice: data');
  var kgRow = function (a, k) { a.rm('jc2-kg-r0 jc2-kg-r1 jc2-kg-r2 jc2-kg-r3', 'jc2-on'); if (k >= 0) a.add('jc2-kg-r' + k, 'jc2-on'); };
  var kgSay = function (a, to, html, t) { a.show('jc2-kg-ph'); a.set('jc2-kg-to', to); a.text('jc2-kg-pt', html); tone(a, 'jc2-kg-ph', t); };
  var kgOther = function (a, name, role, t) { a.text('jc2-kg-oth-n', name); a.text('jc2-kg-oth-r', role); tone(a, 'jc2-kg-oth', t); a.flash('jc2-kg-oth'); };
  S.push({
    level: 'mid', id: 'keigo-in-practice', title: '丁寧さのレベルと実践的な敬語', pillar: '言葉', file: 'keigo.md',
    tag: 'カジュアル、丁寧な<b>です・ます</b>、<b>尊敬語</b>（相手を高める）、<b>謙譲語</b>（自分を低める）。同じ「行く」を各レベルで見ていきます。',
    code: kgCode.join('\n'),
    html: svg(
      '<path id="jc2-kg-floor" class="wire dashed jc2-floor" d="M 20 236 L 440 236"/>' +
      wire('jc2-kg-up', 'M 400 236 L 400 106', { cls: 'jc2-arw purple' }) +
      wire('jc2-kg-dn', 'M 40 190 L 40 316', { cls: 'jc2-arw amber' })) +
      fig('jc2-kg-you', 80, 170, 'あなた', '', 'blue hidden') +
      fig('jc2-kg-boss', 170, 262, 'Tanaka', 'your manager', 'amber jc2-mgr hidden') +
      fig('jc2-kg-oth', 300, 170, 'Yui', 'friend', 'green hidden') +
      I('jc2-kg-upl', 270, 46, '↑ 相手を高める · 尊敬語', { cls: 'jc2-tag purple hidden' }) +
      I('jc2-kg-dnl', 20, 368, '↓ 自分を低める · 謙譲語', { cls: 'jc2-tag amber hidden' }) +
      I('jc2-kg-mis', 20, 120, '✗ 私がいらっしゃいます <small>自分を高めてはいけない</small>', { cls: 'jc2-xrow red hidden' }) +
      I('jc2-kg-tbl', 470, 46, '<div class="hd">4 つのレベルの「行く」</div>' + LV.map(function (v, k) {
        return '<div class="jc2-lv ' + v[3] + '" id="jc2-kg-r' + k + '"><b>' + v[0] + '</b><span class="jc2-jp">' + v[1] + '</span><span class="jc2-ro">' + v[2] + '</span></div>';
      }).join(''), { w: 310, cls: 'card gray hidden' }) +
      I('jc2-kg-who', 470, 46, '<div class="hd">who gets which</div>' + WHO.map(function (w, k) {
        return '<div class="jc2-lv ' + LV[k][3] + '"><b>' + w[0] + '</b><span class="jc2-en">' + w[1] + '</span></div>';
      }).join(''), { w: 310, cls: 'card gray hidden' }) +
      I('jc2-kg-ph', 470, 248, '<div class="hd" id="jc2-kg-to">–</div><div class="jc2-ph" id="jc2-kg-pt"></div>', { w: 310, h: 128, cls: 'card gray hidden' }) +
      moral('jc2-kg-moral', '基本は丁寧語。相手の行動は高め、自分の行動は低める'),
    steps: [
      { line: kgAt('カジュアル 普通体', 'Teineigo 丁寧語', 'Sonkeigo 尊敬語', 'Kenjougo 謙譲語'), say: '日本語には日常的な丁寧さのレベルが<b>4 つ</b>あります。カジュアル、丁寧、相手を高める、自分を低める、です。', run: function (a) {
        a.show('jc2-kg-tbl jc2-kg-you jc2-kg-oth');
        LV.forEach(function (v, k) { a.later(k * 250, function () { a.flash('jc2-kg-r' + k); }); });
      }, wait: 3000 },
      { line: kgAt('カジュアル：行く', '友人に'), say: '友人には<b>カジュアル</b>に、普通形で「明日行く？」。', run: function (a) {
        kgOther(a, 'Yui', 'friend', 'green'); kgRow(a, 0); mood(a, 'jc2-kg-you', 'hap'); mood(a, 'jc2-kg-oth', 'hap');
        kgSay(a, '友人に', ph('明日行く？', 'ashita iku?', '友人に明日の予定を尋ねる'), 'gray');
      }, wait: 2800 },
      { line: kgAt('Teineigo: 行きます', '同僚に'), say: '同僚や初対面の人には<b>丁寧語</b>（です・ます）。丁寧で、迷ったときの無難な選択です。', run: function (a) {
        kgOther(a, 'Sato', 'colleague', 'blue'); kgRow(a, 1); mood(a, 'jc2-kg-you', null); mood(a, 'jc2-kg-oth', null);
        a.draw('jc2-kg-floor');
        kgSay(a, '同僚に', ph('明日行きますか？', 'ashita ikimasu ka?', '同僚に丁寧に尋ねる'), 'blue');
      }, wait: 3000 },
      { line: kgAt('Sonkeigo: いらっしゃる', '顧客に', '  ashita irasshaimasu'), say: '<b>尊敬語</b>は相手を高めます。顧客の行動については、「行く」が「<b>いらっしゃる</b>」になります。', run: function (a) {
        kgOther(a, 'Mori', 'client', 'purple'); kgRow(a, 2);
        a.move('jc2-kg-oth', 300, 80); a.draw('jc2-kg-up'); a.show('jc2-kg-upl');
        kgSay(a, '顧客に（相手の行動）', ph('明日いらっしゃいますか？', 'ashita irasshaimasu ka?', '顧客の行動を高めて尋ねる'), 'purple');
      }, wait: 3400 },
      { line: kgAt('Kenjougo: 参る', '明日参ります', '= 「明日行きます'), say: '<b>謙譲語</b>は自分を低めます。自分の行動については、「行く」が「<b>参る</b>」になります。', run: function (a) {
        kgRow(a, 3); a.move('jc2-kg-you', 80, 262); a.draw('jc2-kg-dn'); a.show('jc2-kg-dnl');
        kgSay(a, '顧客に（自分の行動）', ph('明日参ります。', 'ashita mairimasu.', '自分の行動をへりくだって伝える'), 'amber');
      }, wait: 3400 },
      { line: kgAt('✗ 私が'), say: 'よくある間違いは、<b>自分</b>に尊敬語を使うことです。自分の行動を高めてはいけません。', run: function (a) {
        a.show('jc2-kg-mis'); a.flash('jc2-kg-mis', 'shake');
      }, wait: 3000 },
      { line: kgAt('- 友人・親しい', '- 同僚・初対面', '- 顧客・目上', '- 相手に対する自分の行動'), say: '使い分け：友人にはカジュアル、同僚には丁寧語、<b>相手</b>の行動には尊敬語、<b>自分</b>の行動には謙譲語です。', run: function (a) {
        a.hide('jc2-kg-mis jc2-kg-tbl'); kgRow(a, -1); a.show('jc2-kg-who'); a.flash('jc2-kg-who');
      }, wait: 3400 },
      { line: kgAt('- 顧客に対する自分の上司', '田中が参ります'), say: 'ここでもウチの考え方です。顧客に対しては自分の上司も<b>自分</b>の側なので、上司の行動も謙譲語で表します。', run: function (a) {
        a.show('jc2-kg-boss'); a.flash('jc2-kg-boss');
        kgSay(a, '顧客に、自分の上司について', ph('田中が参ります。', 'Tanaka ga mairimasu.', '自社の上司（田中）が伺うと伝える'), 'amber');
      }, wait: 3400 },
      { line: kgAt('- 迷ったら丁寧語', '- 日本人の多くも', '- 決まり文句'), say: '実際には、<b>丁寧語</b>が無難な基本です。日本人の多くも敬語を難しいと感じています。決まり文句を覚えておけば十分に通じます。', run: function (a) {
        a.hide('jc2-kg-ph'); a.show('jc2-kg-moral');
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'uchi-soto': {
      facts: [
        ['Uchi 内', '内側のグループ、「自分たち」。家族、チーム、会社全体のこともあります'],
        ['Soto 外', '外側のグループ、「相手側」。顧客や他社は、自社から見てソトです'],
        ['動く境界線', '境界は決まった顔ぶれではなく、<b>誰と話しているか</b>で決まります'],
        ['謙譲の言葉', '弊社 heisha（自分の会社）、当社 tousha（自分の会社、中立的）。伺う ukagau（「訪問する」の謙譲語）'],
        ['尊敬の言葉', '御社 onsha（相手の会社、話し言葉）· 貴社 kisha（相手の会社、書き言葉）'],
        ['顧客に対して自分の上司を言うとき', '名字だけで 部長/さん を付けず、謙譲の動詞を使います：田中は席を外しております']
      ],
      pitfalls: [
        '顧客と話すときに、自分の上司を「田中部長」や「田中さん」と呼ぶこと。',
        '<b>顧客</b>の会社や人に謙譲の言葉を使うこと。',
        'ウチを「友だち」の意味だと思うこと。親しさではなく、どのグループに属するかの話です。',
        'どこでも同じように厳しいと思い込むこと。日本のスタートアップや外資系企業の多くはもっと緩やかですが、顧客との電話ではたいていこのルールに従います。'
      ],
      uses: [
        '不在の同僚あてに顧客から電話がかかってきたとき。',
        'ビジネスメール：書き出しで 弊社 / 貴社 を使います。',
        '来社した顧客に自分のチームを紹介するとき。',
        '近所の人に自分の家族の話をするとき：家族には謙譲の言葉を使います（お母さん okaasan ではなく 母 haha）。'
      ],
      interview: [
        { q: '顧客から電話があり、会議中の上司の田中を呼んでほしいと言われました。何と言いますか？', a: '上司は「内」として扱います。肩書きを付けず、謙譲の動詞を使います。「田中はただいま会議中でございます。」（Tanaka wa tadaima kaigi-chuu de gozaimasu）と伝え、伝言を承るか、折り返しを申し出ます。' },
        { q: '日本人の同僚が、自分の上司について、あなたに話すときと取引先に話すときで言い方を変えるのはなぜでしょうか？', a: '社内のあなたに対しては、上司は目上なので、肩書きを付けて敬意を示します。取引先に対しては会社全体が「内」になるので、自分側を下げて相手を立てます。' }
      ]
    },
    'honne-tatemae': {
      facts: [
        ['Honne 本音', '本当の気持ちや意図'],
        ['Tatemae 建前', '人前で見せる立場。その場にふさわしく、和を保つもの'],
        ['Wa 和', '集団の調和。建前が守っている価値観'],
        ['遠回しな「ノー」', '検討します · ちょっと難しいですね · 前向きに検討します：「ノー」の強さは文脈で決まる'],
        ['日本だけのものではない', 'どの文化にも礼儀上の建前がある（「今度ランチでも」など）。日本にはこの対を表す明確な言葉がある']
      ],
      pitfalls: [
        '「検討します」を約束と受け取り、それを前提に計画を立てる。',
        'グループの会議でイエスかノーかを迫る。誰かの面子をつぶすことになる。',
        '建前を「偽り」や「不誠実」と呼ぶ。建前は共有された社会的な約束事。',
        '深読みしすぎる。「検討します」が本当に検討するという意味のこともある。後で確認する。'
      ],
      uses: [
        '営業や商談：やんわりとした断りを読み解く。',
        '評価面談：その場ではフィードバックが柔らかく、1 対 1 ではよりはっきりしていることがある。',
        '仕事後の食事や 1 対 1 の雑談。本音が出やすい場。',
        '<b>根回し</b>（会議の前に静かに合意を作ること）によるチームの意思決定。'
      ],
      interview: [
        { q: 'プレゼンの最後に、取引先が「前向きに検討します」と言いました。次にどうしますか？', a: 'イエスとは受け取らないことです。お礼を伝え、軽い次のステップ（資料の送付、日を決めての確認）に合意し、判断に何が役立つかを担当者に 1 対 1 で尋ねます。' },
        { q: '建前はうそと同じですか？', a: 'いいえ。たいてい双方がこの約束事を理解しています。建前は和を保ち、角を立てずに断ることを可能にします。本当の考え（本音）は、より安心できる場で共有されます。' }
      ]
    },
    'reading-the-air': {
      facts: [
        ['空気を読む', '空気を読む：言われなくても、場の雰囲気や期待されていることを察すること'],
        ['ハイコンテクスト', 'エドワード・T・ホールの用語。意味が言葉だけでなく、文脈、関係性、共有された背景によって伝わること'],
        ['Aizuchi 相槌', 'あいづちの声：はい、ええ、そうですね、なるほど、そうですか。同意ではなく、聞いていることを示す'],
        ['沈黙', '考えている、または敬意のしるしであることが多い。提案の後では疑問のサインのこともある'],
        ['KY', '「空気読めない」を略した俗語。空気を読めない人のこと']
      ],
      pitfalls: [
        '「はい」を「はい、賛成です」と受け取る。',
        '間をすべて、話を足したり値下げしたりして埋める。',
        '1 つのサインだけで判断する。いくつかを合わせて読む。',
        '日本人は皆同じようにコミュニケーションすると考える。年齢、会社、地域、個人によって大きく異なる。'
      ],
      uses: [
        '商談や価格の話し合い。',
        'オンライン会議。長い沈黙やミュート中の反応は誤解しやすい。',
        'メールでフォローするか、1 対 1 で話すかの判断。',
        '自分もあいづちを打つ。聞いている間の沈黙は、多くの日本語話者には冷たく感じられることがある。'
      ],
      interview: [
        { q: '価格を伝えた後、長い沈黙が続き、役職者は何も言いません。どうしますか？', a: '値引きで沈黙を埋めないことです。待ってから、応じやすい選択肢を出します。「修正案をお持ちしましょうか？」後で、主な担当者に 1 対 1 で懸念点を尋ねます。' },
        { q: '日本人の同僚が、あなたの説明の間ずっと「はい、はい」と言っています。賛成しているのでしょうか？', a: '必ずしもそうではありません。この「はい」はあいづちで、「聞いています」という意味です。最後に、はっきりと、でも穏やかな質問で、理解と同意を確認しましょう。' }
      ]
    },
    'keigo-in-practice': {
      facts: [
        ['Teineigo 丁寧語', '丁寧語：です desu / ます masu。あまり親しくない大人に対する基本'],
        ['Sonkeigo 尊敬語', '相手の行為に使う尊敬の形：いらっしゃる、おっしゃる、召し上がる'],
        ['Kenjougo 謙譲語', '自分の行為に使う謙譲の形：参る、申す、伺う、いただく'],
        ['5 分類', '文化庁（2007）は敬語を 5 種類に分けている。例：参るは「丁重語」、伺うは相手に向かう謙譲語'],
        ['行く / 来る / いる', '尊敬語では、いらっしゃるが 3 つすべてを表す。謙譲語では、参るが「行く」「来る」を表す']
      ],
      pitfalls: [
        '自分に尊敬語を使う：✗ 私がいらっしゃいます。',
        '過剰に丁寧な「二重敬語」（例：おっしゃられる）。シンプルなほうがよい。',
        '取引先や目上の人に対して、早いうちからくだけた話し方にする。',
        '親しい同僚にいつまでもとても丁寧な話し方を続ける。距離を感じさせることがある。相手に合わせる。'
      ],
      uses: [
        '電話や受付：少々お待ちください（shoushou omachi kudasai）。',
        'メールの書き出し：いつもお世話になっております。',
        '取引先に自社について話すとき（内と外と合わせて）。',
        '接客の場面：店員は敬語を多く使うが、こちらは丁寧語で答えてよい。'
      ],
      interview: [
        { q: '取引先に「明日そちらのオフィスに行きます」と丁寧に伝えてください。', a: '明日、御社に伺います。（ashita, onsha ni ukagaimasu）：自分の行為には謙譲の「伺う」、相手の会社には敬意を表す「御社」を使います。' },
        { q: '完全な敬語ではなく丁寧語を使ってよいのは、どんなときですか？', a: 'ほとんどの場合です。特に学習中はそうです。丁寧語は常に丁寧です。取引先、目上の人、改まった場面では尊敬語・謙譲語を加え、よく使う決まり文句から始めましょう。' }
      ]
    }
  });
})();
