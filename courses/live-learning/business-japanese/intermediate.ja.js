/* Business Japanese & Keigo track — Intermediate (level 'mid'): writing business email,
 * requests & polite refusals, phrases for meetings.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates (0-indexed, looked up by text with `at`, which throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or fast-forward lands on the same picture as live playback.
 * Japanese is always shown with a reading (Hepburn romaji) and an English meaning. All sentences are original.
 * People are simple schematic SVG figures; all names and companies are fictional.
 * CSS: core.css (shared bjp-a- helpers) + intermediate.css (every class and id prefixed bjp-a-). */
(function () {
  'use strict';
  var I = LL.item;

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
        if (hit < 0) throw new Error('business-japanese ' + name + ': note line not found: ' + arguments[k]);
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

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad), optional tie ---- */
  var FIG = '<svg class="bjp-a-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="bjp-a-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<path class="bjp-a-tie" d="M32 40 L28.5 46 L32 58 L35.5 46 Z"/>' +
    '<circle class="bjp-a-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="bjp-a-eye" cx="27" cy="18.5" r="1.8"/><circle class="bjp-a-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="bjp-a-mo bjp-a-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="bjp-a-mo bjp-a-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="bjp-a-mo bjp-a-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b id="' + id + '-n">' + name + '</b><small id="' + id + '-r">' + (role || '') + '</small>',
      { w: 64, cls: 'bjp-a-fig ' + (cls || 'gray') + ' hidden' });
  };
  var mood = function (a, id, m) { a.rm(id, 'bjp-a-hap bjp-a-sad'); if (m) a.add(id, 'bjp-a-' + m); };
  var bow = function (a, id, on) { if (on) a.add(id, 'bjp-a-bow'); else a.rm(id, 'bjp-a-bow'); };
  /* speech bubble; tail: bl / br (down-left / down-right) */
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'bjp-a-bub bjp-a-' + tail + ' ' + (cls || 'gray') + ' hidden' }); };
  /* a key phrase: Japanese, reading, English */
  var jp = function (j, r, e) {
    return '<span class="bjp-a-jp">' + j + '</span>' + (r ? '<span class="bjp-a-ro">' + r + '</span>' : '') + (e ? '<span class="bjp-a-en">' + e + '</span>' : '');
  };
  var strip = function (id, x, y, w) { return I(id, x, y, '', { w: w, cls: 'bjp-a-strip purple hidden' }); };
  var li = function (html, cls) { return '<div class="bjp-a-li ' + (cls || '') + '">' + html + '</div>'; };
  var chars = function (s) { return Array.from(s).length; };

  var S = [];

  /* ======================= 4. Writing business email ======================= */
  /* the reply-by date: weekday computed from the calendar, so it can never be wrong */
  var EM_DATE = { y: 2027, m: 1, d: 15 };
  var EM_WD = '日月火水木金土'.charAt(new Date(EM_DATE.y, EM_DATE.m - 1, EM_DATE.d).getDay());
  if (EM_WD !== '金') throw new Error('business-email: date data');
  var EM_JD = EM_DATE.m + '月' + EM_DATE.d + '日（' + EM_WD + '）';
  var EM_SUBJ = '見積書ご確認のお願い（' + EM_DATE.m + '/' + EM_DATE.d + 'まで）';
  var emCode = [
    '# 件名 · 用件 + 依頼内容（+ 期日）',
    '✗ お願い',
    '✓ ' + EM_SUBJ,
    '',
    '# 冒頭 · 相手との関係で選ぶ',
    '初めての相手：初めてご連絡いたします',
    'やり取りが続いている相手：いつもお世話になっております',
    '久しぶりの相手：ご無沙汰しております',
    '社内：お疲れ様です',
    '',
    '# 用件は最初の数行で',
    '〜の件でご連絡いたしました',
    '',
    '# 添付ファイル',
    '〜を添付いたしましたので、ご査収ください',
    '',
    '# 返信の依頼（期日付き）',
    'お手数ですが、' + EM_JD + 'までに',
    'ご返信いただけますと幸いです',
    '',
    '# 締めくくり',
    'ご不明な点がございましたら、お知らせください',
    'よろしくお願いいたします',
    '',
    '# レイアウト',
    '- 改行は約 30〜35 文字ごと',
    '- ブロックの間に空行を入れる',
    '- 日付には曜日を付ける',
    '',
    '# 返事',
    '- 「Re:」と件名はそのまま残す',
    '- ご連絡ありがとうございます',
    '- 1 営業日以内に返信する',
    '（基本の型：日本文化 › メール）'
  ];
  var emAt = finder(emCode, 'business-email');
  /* body rows: Japanese, English, block (blank line before a new block) */
  var EM_ROWS = [
    ['ミドリ商事株式会社　営業部　小川様', 'Midori Trading, Sales Dept., Ogawa-sama', 0],
    ['いつもお世話になっております。', 'Thank you for your continued support.', 1],
    ['ほしぞらテック開発部のリーです。', 'This is Lee, Development, Hoshizora Tech.', 1],
    ['先日ご依頼いただいた見積書の件でご連絡いたしました。', 'I am writing about the estimate you asked for.', 2],
    ['見積書を添付いたしましたので、ご査収ください。', 'Please find the estimate attached.', 2],
    ['お手数ですが、' + EM_JD + 'までに', 'Sorry for the trouble, but by Fri, Jan 15', 3],
    ['ご返信いただけますと幸いです。', 'I would be grateful for your reply.', 3],
    ['ご不明な点がございましたら、お気軽にお知らせください。', 'If anything is unclear, please let me know.', 4],
    ['よろしくお願いいたします。', 'Thank you in advance.', 4]
  ];
  var EM_MAX = 35;
  var EM_LEN = EM_ROWS.map(function (r) { return chars(r[0]); });
  var EM_LONG = Math.max.apply(null, EM_LEN);
  if (EM_ROWS.length !== 9 || EM_LONG > EM_MAX || EM_LONG !== 27) throw new Error('business-email: line data');
  /* openings by relationship: key text in the notes, label, Japanese, reading, English */
  var EM_OPEN = [
    ['初めてご連絡', '初めての相手', '初めてご連絡いたします。', 'hajimete go-renraku itashimasu', 'This is my first time writing to you.'],
    ['いつもお世話に', 'いつもの相手', 'いつもお世話になっております。', 'itsumo osewa ni natte orimasu', 'Thank you for your continued support.'],
    ['ご無沙汰', '久しぶりの相手', 'ご無沙汰しております。', 'gobusata shite orimasu', 'It has been a long time.'],
    ['お疲れ様です', '社内', 'お疲れ様です。', 'otsukaresama desu', 'Hello (to colleagues).']
  ];
  EM_OPEN.forEach(function (o) { emAt(o[0]); });
  var EM_PICK = 1;   /* Ogawa-sama is a regular client */
  var EM_ALL = ['bjp-a-e4-mail', 'bjp-a-e4-side', 'bjp-a-e4-moral'];
  /* rows after `upto` are faded; rows listed in `on` are highlighted; len shows the character counts */
  var emRows = function (a, upto, on, len) {
    on = [].concat(on);
    EM_ROWS.forEach(function (r, j) {
      a.rm('bjp-a-e4-r' + j, 'bjp-a-on bjp-a-off');
      if (j > upto) a.add('bjp-a-e4-r' + j, 'bjp-a-off');
      if (on.indexOf(j) !== -1) a.add('bjp-a-e4-r' + j, 'bjp-a-on');
      a.text('bjp-a-e4-n' + j, len ? EM_LEN[j] + ' 文字' : '');
    });
  };
  var emHead = function (a, re) { a.text('bjp-a-e4-subj', (re ? 'Re: ' : '') + EM_SUBJ); };
  var emSide = function (a, title, html, t) {
    a.text('bjp-a-e4-side', '<div class="hd">' + title + '</div>' + html);
    tone(a, 'bjp-a-e4-side', t || 'purple');
  };
  var emStep = function (line, k, say, title, html, t) {
    return { line: line, say: say, run: function (a) {
      emHead(a, false); emRows(a, Math.max.apply(null, [].concat(k)), k, false); emSide(a, title, html, t);
      paint(a, EM_ALL, 'bjp-a-e4-mail bjp-a-e4-side');
    }, wait: 4000 };
  };
  S.push({
    level: 'mid', id: 'business-email', title: 'ビジネスメールの書き方', pillar: 'メール', file: 'business-email.md',
    tag: '基本の型の一歩先へ：用件と期日がわかる件名、適切な書き出し、添付ファイル、丁寧な<b>期日</b>の伝え方、そして返信。',
    code: emCode.join('\n'),
    html: I('bjp-a-e4-mail', 20, 8, '<div class="bjp-a-mailh"><span>To: ogawa@midori-trading.example</span>' +
        '<span>件名: <b id="bjp-a-e4-subj"></b></span></div>' +
        EM_ROWS.map(function (r, k) {
          return (k && r[2] !== EM_ROWS[k - 1][2] ? '<div class="bjp-a-gap"></div>' : '') +
            '<div id="bjp-a-e4-r' + k + '" class="bjp-a-mrow"><span class="bjp-a-mj">' + r[0] + '</span><em id="bjp-a-e4-n' + k + '" class="bjp-a-mn"></em>' +
            '<span class="bjp-a-me">' + r[1] + '</span></div>';
        }).join('') +
        '<div class="bjp-a-sig">ほしぞらテック株式会社　開発部　サム・リー</div>', { w: 470, cls: 'bjp-a-mail hidden' }) +
      I('bjp-a-e4-side', 510, 56, '', { w: 270, cls: 'card purple hidden' }) +
      I('bjp-a-e4-moral', 510, 330, '<span>何が必要で、いつまでか。丁寧に、短い行で</span>', { w: 270, cls: 'moral hidden' }),
    steps: [
      { line: emAt('# 件名', '✗ お願い', '✓ '), say: 'まず<b>件名</b>から：用件 + 依頼内容（+ 期日）。「お願い」だけでは何も伝わりません。', run: function (a) {
        emHead(a, false); emRows(a, -1, [], false);
        emSide(a, '件名', li('✗ ' + jp('お願い', 'onegai', '“A request” — about what?'), 'bjp-a-no') +
          li('✓ ' + jp(EM_SUBJ, 'mitsumorisho go-kakunin no onegai', '“Please check the estimate (by 1/15)”'), 'bjp-a-yes'));
        paint(a, EM_ALL, 'bjp-a-e4-mail bjp-a-e4-side');
        a.flash('bjp-a-e4-subj');
      }, wait: 4200 },
      { line: emAt('# 冒頭', 'やり取りが続いている相手'), say: '相手との関係で<b>書き出し</b>を選びます。小川様はいつもやり取りのある取引先なので、<b>いつもお世話になっております</b>。', run: function (a) {
        emHead(a, false); emRows(a, 1, [0, 1], false);
        emSide(a, '書き出し · 関係で選ぶ', EM_OPEN.map(function (o, k) {
          return li('<b class="bjp-a-k bjp-a-kb">' + o[1] + '</b>' + jp(o[2], o[3]), k === EM_PICK ? 'bjp-a-on' : '');
        }).join(''));
        paint(a, EM_ALL, 'bjp-a-e4-mail bjp-a-e4-side');
      }, wait: 4400 },
      emStep(emAt('# 用件', '〜の件で'), [2, 3], '名乗ったら、最初の数行で<b>用件</b>を伝えます：〜の件でご連絡いたしました。',
        'まず用件', li(jp('〜の件でご連絡いたしました', 'no ken de go-renraku itashimashita', '“I am writing about …”')) +
          li('読み手は最初の 2 行で、すぐに対応すべきかを判断します。')),
      emStep(emAt('# 添付ファイル', 'ご査収'), 4, '添付ファイル：<b>ご査収ください</b>（go-sashū kudasai）、「確認して受け取ってください」という意味です。',
        '添付ファイル', li(jp('ご査収ください', 'go-sashū kudasai', '“please check and accept” (formal)')) +
          li(jp('ご確認ください', 'go-kakunin kudasai', '“please check” (neutral)')) + li('何を添付したかを書き、実際に添付しましょう！')),
      emStep(emAt('# 返信の依頼', 'お手数ですが', 'ご返信いただけますと'), [5, 6], '期日はやわらかく：<b>お手数ですが</b> + <b>曜日付き</b>の日付 + いただけますと幸いです。',
        '丁寧な期日の伝え方', li(jp('お手数ですが', 'otesū desu ga', '“sorry for the trouble, but”')) +
          li(jp(EM_JD + 'までに', EM_DATE.m + '-gatsu ' + EM_DATE.d + '-nichi (kin) made ni', '“by Friday, January 15”')) +
          li(jp('いただけますと幸いです', 'itadakemasu to saiwai desu', '“I would be grateful if you could”')), 'amber'),
      emStep(emAt('# 締めくくり', 'ご不明な点', 'よろしくお願いいたします'), [7, 8], '手助けを申し出る一文と、定番の <b>よろしくお願いいたします</b> で締めくくります。',
        '締めくくり', li(jp('ご不明な点がございましたら…', 'go-fumei na ten ga gozaimashitara…', '“If anything is unclear …”')) +
          li(jp('よろしくお願いいたします。', 'yoroshiku onegai itashimasu', '“Thank you in advance.”')), 'green'),
      { line: emAt('# レイアウト', '- 改行は', '- ブロックの間'), say: 'レイアウト：1 行は短く（ここで最も長い行は <b>' + EM_LONG + '</b> 文字。上限は ' + EM_MAX + '）、ブロックの間には空行を入れます。', run: function (a) {
        emHead(a, false); emRows(a, EM_ROWS.length, [], true);
        emSide(a, 'レイアウトの確認', li('最長の行：<b>' + EM_LONG + '</b> 文字 ≤ ' + EM_MAX, 'bjp-a-yes') +
          li('ブロックの間に空行') + li('曜日付きの日付： ' + EM_JD), 'green');
        paint(a, EM_ALL, 'bjp-a-e4-mail bjp-a-e4-side');
      }, wait: 4200 },
      { line: emAt('社内'), say: '<b>同僚</b>あてなら、同じメールでも短くなります：お疲れ様です、名前、用件。', run: function (a) {
        emHead(a, false); emRows(a, -1, [], false);
        emSide(a, '社内向け', li(jp('中村さん', 'Nakamura-san', '(inside: name + さん)')) +
          li(jp('お疲れ様です。リーです。', 'otsukaresama desu. Rī desu')) +
          li(jp('見積書を作成しました。ご確認をお願いします。', 'mitsumorisho o sakusei shimashita. go-kakunin o onegai shimasu', '“I made the estimate. Please check it.”')), 'blue');
        paint(a, EM_ALL, 'bjp-a-e4-mail bjp-a-e4-side');
      }, wait: 4400 },
      { line: emAt('# 返事', '- 「Re:」', '- ご連絡ありがとう', '- 1 営業日以内'), say: '返信：<b>Re:</b> と件名はそのまま残し、まずお礼を述べ、1 営業日以内に返事をします。', run: function (a) {
        emHead(a, true); emRows(a, EM_ROWS.length, [], false);
        emSide(a, '相手からの返信 → あなたの返事', li(jp('ご連絡ありがとうございます。', 'go-renraku arigatō gozaimasu', '“Thank you for your email.”'), 'bjp-a-on') +
          li('同じ件名に Re: を付けたまま。スレッドが見つけやすくなります。') + li('すぐに詳しく答えられない？「受け取りました。〜までに返信します」と短く送りましょう。'));
        paint(a, EM_ALL, 'bjp-a-e4-mail bjp-a-e4-side bjp-a-e4-moral');
      }, wait: 4400 }
    ]
  });

  /* ======================= 5. Requests & polite refusals ======================= */
  var rqCode = [
    '# 依頼のはしご · 依頼が大きいほど上の段',
    '① 確認してください · 指示',
    '② 確認してもらえますか · 同僚',
    '③ 確認していただけますか · 上司、取引先',
    '④ ご確認いただけないでしょうか · 大きな依頼',
    '⑤ ご確認いただけますと幸いです · 書き言葉',
    '- 否定の疑問形（〜ない）はよりやわらかい',
    '- 大きな依頼？ まずクッション言葉を：',
    '  お忙しいところ恐れ入りますが',
    '（クッション言葉の詳細：「クッション言葉」のレッスン）',
    '',
    '# 丁寧な断り方 · 4 つのパート',
    '✗ できません。（取引先にはぶっきらぼうすぎる）',
    '1. おわび：申し訳ございませんが、',
    '2. 短い理由：〜が入っておりまして、',
    '3. やわらかい断り：〜は難しい状況です',
    '4. 代案：〜でしたら、いかがでしょうか',
    '',
    '# 上司への断り方',
    '- 同じ形で、より短く。できる時間を提案する',
    '明日の午前中まででもよろしいでしょうか',
    '',
    '# 書き言葉の丁寧な「できない」',
    '〜いたしかねます (お受けいたしかねます)'
  ];
  var rqAt = finder(rqCode, 'requests-refusals');
  /* rungs, bottom to top: Japanese, reading, English, who */
  var RQ_R = [
    ['確認してください', 'kakunin shite kudasai', '“Please check.”', '指示'],
    ['確認してもらえますか', 'kakunin shite moraemasu ka', '“Can you check?”', '同僚'],
    ['確認していただけますか', 'kakunin shite itadakemasu ka', '“Could you check?”', '上司・取引先'],
    ['ご確認いただけないでしょうか', 'go-kakunin itadakenai deshō ka', '“Might you possibly check?”', '大きな依頼'],
    ['ご確認いただけますと幸いです', 'go-kakunin itadakemasu to saiwai desu', '“I’d be grateful if you checked.”', '書き言葉']
  ];
  RQ_R.forEach(function (r) { rqAt(r[0]); });
  /* scenarios: who, relation, the ask, size 1..3, rung, Japanese, reading, English */
  var RQ_S = [
    { who: 'Aoki', rel: '同僚', ask: '短いプルリクエストのレビュー', size: 1, rung: 1, t: 'green',
      j: 'このコード、確認してもらえますか。', r: 'kono kōdo, kakunin shite moraemasu ka', e: '“Could you check this code?”' },
    { who: 'Nakamura', rel: '上司', ask: '今日中に報告書を確認', size: 2, rung: 2, t: 'blue',
      j: '報告書を今日中に確認していただけますか。', r: 'hōkokusho o kyō-jū ni kakunin shite itadakemasu ka', e: '“Could you check the report today?”' },
    { who: 'Ogawa', rel: '取引先', ask: '金曜日までに追加データを送付', size: 3, rung: 3, t: 'purple',
      j: 'お忙しいところ恐れ入りますが、金曜日までにデータをお送りいただけないでしょうか。', r: 'o-isogashii tokoro osoreirimasu ga, kin’yōbi made ni dēta o o-okuri itadakenai deshō ka', e: '“Sorry to trouble you when you are busy, but might you send the data by Friday?”' }
  ];
  /* check: a bigger ask never sits on a lower rung */
  RQ_S.forEach(function (s, k) { if (k && !(s.size > RQ_S[k - 1].size && s.rung > RQ_S[k - 1].rung)) throw new Error('requests-refusals: ladder data'); });
  /* the four-part refusal */
  var RQ_NO = [
    ['① おわび', '申し訳ございませんが、', 'mōshiwake gozaimasen ga,', 'red', '“I am very sorry, but”'],
    ['② 短い理由', 'その日は別の打ち合わせが入っておりまして、', 'sono hi wa betsu no uchiawase ga haitte orimashite,', 'amber', '“I have another meeting that day,”'],
    ['③ やわらかい断り', '伺うのが難しい状況です。', 'ukagau no ga muzukashii jōkyō desu.', 'blue', '“so visiting would be difficult.”'],
    ['④ 代案', '翌日の午前でしたら伺えますが、いかがでしょうか。', 'yokujitsu no gozen deshitara ukagaemasu ga, ikaga deshō ka.', 'green', '“I could come the next morning — would that work?”']
  ];
  if (RQ_NO.length !== 4 || RQ_R.length !== 5 || RQ_NO.some(function (p) { return p.length !== 5; })) throw new Error('requests-refusals: parts');
  var RQ_ASK = jp('木曜日の午後に、こちらへお越しいただけますか。', 'mokuyōbi no gogo ni, kochira e o-koshi itadakemasu ka', 'Ogawa: “Could you come to our office on Thursday afternoon?”');
  var RQ_Y = function (k) { return 340 - k * 66; };
  var RQ_ALL = ['bjp-a-q5-lad', 'bjp-a-q5-ax', 'bjp-a-q5-pin', 'bjp-a-q5-sc', 'bjp-a-q5-st', 'bjp-a-q5-sam', 'bjp-a-q5-oth', 'bjp-a-q5-bs', 'bjp-a-q5-bo',
    'bjp-a-q5-no', 'bjp-a-q5-x', 'bjp-a-q5-moral'];
  var rqRung = function (a, k) {
    RQ_R.forEach(function (r, j) { a.rm('bjp-a-q5-r' + j, 'bjp-a-on'); });
    if (k >= 0) { a.add('bjp-a-q5-r' + k, 'bjp-a-on'); a.move('bjp-a-q5-pin', 346, RQ_Y(k) + 14); }
  };
  var rqScene = function (a, k) {
    var s = RQ_S[k];
    a.text('bjp-a-q5-sc', '<div class="hd">依頼先：' + s.who + ' (' + s.rel + ')</div>' +
      '<div class="bjp-a-size">依頼の大きさ：' + '<b>' + '●'.repeat(s.size) + '</b>' + '○'.repeat(3 - s.size) + '</div>' +
      '<div class="bjp-a-p">依頼内容：' + s.ask + '</div>' +
      li(jp(s.j, s.r, s.e), 'bjp-a-on'));
    tone(a, 'bjp-a-q5-sc', s.t);
    rqRung(a, s.rung);
    paint(a, RQ_ALL, 'bjp-a-q5-lad bjp-a-q5-ax bjp-a-q5-pin bjp-a-q5-sc');
  };
  /* refusal view: client asks, Sam answers with n parts */
  var rqNo = function (a, n) {
    RQ_NO.forEach(function (p, k) { a.rm('bjp-a-q5-n' + k, 'bjp-a-on bjp-a-off'); a.add('bjp-a-q5-n' + k, k < n ? 'bjp-a-on' : 'bjp-a-off'); });
  };
  var rqPeople = function (a, oth, role, t) {
    a.text('bjp-a-q5-oth-n', oth); a.text('bjp-a-q5-oth-r', role); tone(a, 'bjp-a-q5-oth', t);
    a.move('bjp-a-q5-bs', 58, 96); a.css('bjp-a-q5-bs', 'width', '400px');
  };
  S.push({
    level: 'mid', id: 'requests-refusals', title: '依頼と丁寧な断り方', pillar: '依頼', file: 'requests-refusals.md',
    tag: '依頼が大きくなるほど<b>依頼のはしご</b>を上ります。断るときは 4 つのパートで：おわび、理由、やわらかい断り、<b>代案</b>。',
    code: rqCode.join('\n'),
    html: I('bjp-a-q5-lad', 20, 0, RQ_R.map(function (r, k) {
        return '<div class="bjp-a-rung" id="bjp-a-q5-r' + k + '" style="top:' + RQ_Y(k) + 'px"><i>' + (k + 1) + '</i>' + jp(r[0], r[1]) + '<small>' + r[3] + '</small></div>';
      }).join(''), { w: 322, h: 400, cls: 'bjp-a-lad hidden' }) +
      I('bjp-a-q5-ax', 22, 20, '↑ より丁寧 · より距離を置く', { cls: 'bjp-a-lab hidden' }) +
      I('bjp-a-q5-pin', 346, RQ_Y(0) + 14, '◀', { cls: 'bjp-a-pin hidden' }) +
      I('bjp-a-q5-sc', 372, 60, '', { w: 408, cls: 'card gray hidden' }) +
      /* refusal view */
      strip('bjp-a-q5-st', 110, 14, 580) +
      fig('bjp-a-q5-sam', 60, 300, 'Sam Lee', 'Hoshizora Tech', 'blue') +
      fig('bjp-a-q5-oth', 676, 300, 'Ogawa', '取引先', 'purple bjp-a-mgr bjp-a-fl') +
      bub('bjp-a-q5-bo', 342, 96, 400, 'br', 'purple') +
      bub('bjp-a-q5-bs', 58, 96, 400, 'bl', 'blue') +
      I('bjp-a-q5-no', 150, 104, RQ_NO.map(function (p, k) {
        return '<div class="bjp-a-part ' + p[3] + '" id="bjp-a-q5-n' + k + '"><b>' + p[0] + '</b>' + jp(p[1], p[2], p[4]) + '</div>';
      }).join(''), { w: 500, cls: 'bjp-a-parts hidden' }) +
      I('bjp-a-q5-x', 250, 326, '✗ できません。 dekimasen：事実でも、話がそこで終わってしまう', { w: 300, cls: 'bjp-a-tag red hidden' }) +
      moral('bjp-a-q5-moral', '依頼の大きさに合った段を選ぶ。断るときは別の方法を示す'),
    steps: [
      { line: rqAt('# 依頼のはしご', '① 確認', '⑤ ご確認'), say: '「確認してください」という同じ依頼を<b>5 段</b>で表します。依頼が大きいほど、相手が目上であるほど、上の段を使います。', run: function (a) {
        rqRung(a, -1);
        paint(a, RQ_ALL, 'bjp-a-q5-lad bjp-a-q5-ax');
        RQ_R.forEach(function (r, k) { a.later(200 + k * 220, function () { a.flash('bjp-a-q5-r' + k); }); });
      }, wait: 4000 },
      { line: rqAt('② 確認してもらえますか'), say: 'チームメンバーへのちょっとしたお願い：<b>〜てもらえますか</b> は親しみがありつつ丁寧です。', run: function (a) { rqScene(a, 0); }, wait: 4000 },
      { line: rqAt('③ 確認していただけますか'), say: '上司に期限付きの依頼：<b>〜ていただけますか</b>。', run: function (a) { rqScene(a, 1); }, wait: 4000 },
      { line: rqAt('④ ご確認いただけないでしょうか', '- 大きな依頼', 'お忙しいところ'), say: '取引先に追加の作業を頼むのは<b>大きな</b>依頼です。クッション言葉を添え、よりやわらかい否定形 <b>〜いただけないでしょうか</b> を使います。', run: function (a) { rqScene(a, 2); }, wait: 4600 },
      { line: rqAt('⑤ ご確認いただけますと幸いです', '- 否定の疑問形'), say: '最上段の <b>〜いただけますと幸いです</b> は、主に<b>書き言葉</b>です。ちょっとしたお願いで口に出すと、堅苦しく聞こえることがあります。', run: function (a) {
        rqRung(a, 4);
        a.text('bjp-a-q5-sc', '<div class="hd">上の段ほどやわらかく感じる理由</div>' +
          li(jp('いただけますか', 'itadakemasu ka', '「できますか？」と聞く：「はい」を前提にしている')) +
          li(jp('いただけないでしょうか', 'itadakenai deshō ka', '「〜ないでしょうか」と聞く：断る余地を残す')) +
          li(jp('いただけますと幸いです', 'itadakemasu to saiwai desu', '感謝を述べる：質問ですらない'), 'bjp-a-on'));
        tone(a, 'bjp-a-q5-sc', 'amber');
        paint(a, RQ_ALL, 'bjp-a-q5-lad bjp-a-q5-ax bjp-a-q5-pin bjp-a-q5-sc');
      }, wait: 4600 },
      { line: rqAt('# 丁寧な断り方', '✗ できません'), say: '今度は取引先が<b>あなた</b>に頼みます：木曜の午後の訪問ですが、予定が埋まっています。そっけない <b>できません</b> は事実でも、冷たく響きます。', run: function (a) {
        rqPeople(a, 'Ogawa', '取引先', 'purple');
        a.text('bjp-a-q5-st', RQ_ASK);
        a.text('bjp-a-q5-bs', jp('できません。', 'dekimasen', '“I can’t.”'));
        paint(a, RQ_ALL, 'bjp-a-q5-st bjp-a-q5-sam bjp-a-q5-oth bjp-a-q5-bs bjp-a-q5-x');
        mood(a, 'bjp-a-q5-oth', 'sad'); mood(a, 'bjp-a-q5-sam', null); bow(a, 'bjp-a-q5-sam', false);
        a.flash('bjp-a-q5-x', 'shake');
      }, wait: 4200 },
      { line: rqAt('1. おわび', '2. 短い理由'), say: '代わりに組み立てましょう：① <b>おわび</b>、② <b>短い</b>理由。長い言い訳はしません。', run: function (a) {
        rqPeople(a, 'Ogawa', '取引先', 'purple');
        a.text('bjp-a-q5-st', RQ_ASK);
        rqNo(a, 2);
        paint(a, RQ_ALL, 'bjp-a-q5-st bjp-a-q5-sam bjp-a-q5-oth bjp-a-q5-no');
        mood(a, 'bjp-a-q5-oth', null); bow(a, 'bjp-a-q5-sam', true);
      }, wait: 4400 },
      { line: rqAt('3. やわらかい断り', '4. 代案'), say: '③ <b>やわらかい断り</b>（難しい状況です）、④ <b>代案</b>。これで会話が続きます。', run: function (a) {
        rqPeople(a, 'Ogawa', '取引先', 'purple');
        a.text('bjp-a-q5-st', RQ_ASK);
        rqNo(a, 4);
        paint(a, RQ_ALL, 'bjp-a-q5-st bjp-a-q5-sam bjp-a-q5-oth bjp-a-q5-no');
        mood(a, 'bjp-a-q5-oth', 'hap'); bow(a, 'bjp-a-q5-sam', false);
      }, wait: 4600 },
      { line: rqAt('# 上司への断り方', '- 同じ形', '明日の午前中'), say: '<b>上司</b>に対しては：同じ形で、より短く、守れる時間を提案します。', run: function (a) {
        rqPeople(a, 'Nakamura', '上司', 'purple');
        a.text('bjp-a-q5-st', jp('代わりの案を出す', 'kawari no an o dasu', 'offer another option'));
        a.text('bjp-a-q5-bo', jp('これ、今日中にお願いできる？', 'kore, kyō-jū ni onegai dekiru?', '“Can you do this today?”'));
        a.text('bjp-a-q5-bs', jp('すみません、今日は別の締め切りがありまして。明日の午前中まででもよろしいでしょうか。', 'sumimasen, kyō wa betsu no shimekiri ga arimashite. ashita no gozen-chū made demo yoroshii deshō ka', '“Sorry, I have another deadline today. Would tomorrow morning be OK?”'));
        a.move('bjp-a-q5-bs', 58, 160); a.css('bjp-a-q5-bs', 'width', '560px');
        paint(a, RQ_ALL, 'bjp-a-q5-st bjp-a-q5-sam bjp-a-q5-oth bjp-a-q5-bo bjp-a-q5-bs bjp-a-q5-moral');
        mood(a, 'bjp-a-q5-oth', 'hap'); mood(a, 'bjp-a-q5-sam', null); bow(a, 'bjp-a-q5-sam', false);
      }, wait: 4600 }
    ]
  });

  /* ======================= 6. Phrases for meetings ======================= */
  var mtCode = [
    '# 冒頭',
    'それでは、時間になりましたので始めます',
    '本日はお忙しいところ、ありがとうございます',
    '',
    '# 議題',
    '本日の議題は三点です',
    '',
    '# 意見を求める',
    '〜について、いかがでしょうか',
    '小川様のご意見を伺えますか',
    '',
    '# 同意する',
    'おっしゃるとおりです',
    'なるほど、そうですね',
    '',
    '# やわらかく反対する',
    '確かにそうですね。ただ、〜が気になります',
    '✗ 違います（会議では直接的すぎる）',
    '',
    '# 理解を確認する',
    '恐れ入りますが、もう一度お願いできますか',
    '〜ということでよろしいでしょうか',
    '',
    '# 決定する',
    'では、〜で進めます',
    '',
    '# 締めくくり',
    '本日の決定事項を確認させてください',
    'お時間をいただき、ありがとうございました',
    '- 議事録は当日中に送る'
  ];
  var mtAt = finder(mtCode, 'meeting-phrases');
  /* the meeting plan: phase, minutes, tone */
  var MT_PH = [['開始', 2, 'blue'], ['議題', 3, 'blue'], ['議論', 15, 'purple'], ['確認', 4, 'amber'], ['決定', 3, 'green'], ['締め', 3, 'green']];
  var MT_START = 10 * 60;
  var MT_TOTAL = MT_PH.reduce(function (s, p) { return s + p[1]; }, 0);
  var mtClock = function (k) { var m = MT_START; for (var j = 0; j < k; j++) m += MT_PH[j][1]; return Math.floor(m / 60) + ':' + ('0' + (m % 60)).slice(-2); };
  if (MT_TOTAL !== 30 || mtClock(MT_PH.length) !== '10:30' || mtClock(2) !== '10:05') throw new Error('meeting-phrases: plan data');
  var MT_PX = 640 / MT_TOTAL;
  var MT_AGENDA = [['スケジュール', 'sukejūru', 'schedule'], ['費用', 'hiyō', 'cost'], ['次のステップ', 'tsugi no suteppu', 'next steps']];
  /* decisions: what, owner, due */
  var MT_DEC = [['リリースを4月中旬に変更', 'release moves to mid-April', 'Lee', '1/20'], ['見積もりを更新', 'update the estimate', 'Nakamura', '1/22'], ['次回定例', 'next regular meeting', '全員', '1/27']];
  if (MT_AGENDA.length !== 3 || MT_DEC.length !== 3) throw new Error('meeting-phrases: lists');
  var MT_ALL = ['bjp-a-m6-st', 'bjp-a-m6-sam', 'bjp-a-m6-nak', 'bjp-a-m6-oga', 'bjp-a-m6-fuj', 'bjp-a-m6-bs', 'bjp-a-m6-bo', 'bjp-a-m6-ag',
    'bjp-a-m6-dec', 'bjp-a-m6-x', 'bjp-a-m6-bar', 'bjp-a-m6-clk', 'bjp-a-m6-moral'];
  var MT_BASE = 'bjp-a-m6-st bjp-a-m6-sam bjp-a-m6-nak bjp-a-m6-oga bjp-a-m6-fuj bjp-a-m6-bar bjp-a-m6-clk';
  var mtPhase = function (a, k) {
    MT_PH.forEach(function (p, j) { a.rm('bjp-a-m6-g' + j, 'bjp-a-on bjp-a-now'); if (j <= k) a.add('bjp-a-m6-g' + j, 'bjp-a-on'); if (j === k) a.add('bjp-a-m6-g' + j, 'bjp-a-now'); });
    a.text('bjp-a-m6-clk', '<b>' + mtClock(k) + '</b> · ' + MT_PH[k][0]);
  };
  /* speaker bubbles: who speaks on our side (Sam or Nakamura) and the client side (Ogawa) */
  var mtSay = function (a, us, them, usNak) {
    var on = '';
    if (us) { a.text('bjp-a-m6-bs', us); a.move('bjp-a-m6-bs', usNak ? 148 : 38, 100); on += ' bjp-a-m6-bs'; }
    if (them) { a.text('bjp-a-m6-bo', them); on += ' bjp-a-m6-bo'; }
    return on;
  };
  var mtReset = function (a) { mood(a, 'bjp-a-m6-sam bjp-a-m6-nak bjp-a-m6-oga bjp-a-m6-fuj', null); bow(a, 'bjp-a-m6-sam bjp-a-m6-nak bjp-a-m6-oga bjp-a-m6-fuj', false); };
  var mtStep = function (line, k, say, strip_, us, them, opts) {
    opts = opts || {};
    return { line: line, say: say, run: function (a) {
      mtReset(a); mtPhase(a, k);
      a.text('bjp-a-m6-st', strip_);
      paint(a, MT_ALL, MT_BASE + mtSay(a, us, them, opts.nak) + (opts.extra || ''));
      if (opts.run) opts.run(a);
    }, wait: opts.wait || 4200 };
  };
  S.push({
    level: 'mid', id: 'meeting-phrases', title: '会議で使うフレーズ', pillar: '会議', file: 'meeting-phrases.md',
    tag: '30 分の取引先との会議を段階ごとに：開始、意見を求める、<b>やわらかく反対する</b>、確認、決定、締めくくり。',
    code: mtCode.join('\n'),
    html: strip('bjp-a-m6-st', 110, 14, 580) +
      fig('bjp-a-m6-sam', 40, 250, 'Sam Lee', '司会', 'blue') +
      fig('bjp-a-m6-nak', 150, 250, 'Nakamura', '上司', 'blue bjp-a-mgr') +
      fig('bjp-a-m6-fuj', 590, 250, 'Fujita', '取引先', 'purple bjp-a-fl') +
      fig('bjp-a-m6-oga', 700, 250, 'Ogawa', '取引先 · 責任者', 'purple bjp-a-mgr bjp-a-fl') +
      bub('bjp-a-m6-bs', 38, 100, 360, 'bl', 'blue') +
      bub('bjp-a-m6-bo', 406, 100, 360, 'br', 'purple') +
      I('bjp-a-m6-ag', 290, 100, '<div class="hd">議題 gidai</div>' + MT_AGENDA.map(function (g, k) {
        return li('<b class="bjp-a-k">' + (k + 1) + '</b>' + jp(g[0], g[1], g[2]));
      }).join(''), { w: 230, cls: 'card blue hidden' }) +
      I('bjp-a-m6-dec', 228, 100, '<div class="hd">決定事項 kettei jikō</div><div class="bjp-a-dec">' + MT_DEC.map(function (d) {
        return '<div><span class="bjp-a-jp">' + d[0] + '</span><span class="bjp-a-en">' + d[1] + '</span></div><b>' + d[2] + '</b><em>' + d[3] + '</em>';
      }).join('') + '</div>', { w: 350, cls: 'card green hidden' }) +
      I('bjp-a-m6-x', 250, 214, '✗ 違います chigaimasu — “you are wrong”', { w: 330, cls: 'bjp-a-tag red hidden' }) +
      I('bjp-a-m6-bar', 20, 366, '<div class="bjp-a-bar">' + MT_PH.map(function (p, k) {
        return '<i id="bjp-a-m6-g' + k + '" class="' + p[2] + '" style="width:' + (p[1] * MT_PX).toFixed(1) + 'px">' + (p[1] >= 4 ? p[0] + ' ' : '') + p[1] + '′</i>';
      }).join('') + '</div>', { w: 640, cls: 'hidden' }) +
      I('bjp-a-m6-clk', 668, 372, '', { w: 112, cls: 'bjp-a-barl hidden' }) +
      moral('bjp-a-m6-moral', '言葉はやわらかく、決定は明確に。そして書面で確認する'),
    steps: [
      mtStep(mtAt('# 冒頭', 'それでは', '本日はお忙しい'), 0, '10:00 ちょうど。時間どおりに始め、来てくれたことに<b>お礼</b>を言います。',
        jp('それでは、始めます', 'sore dewa, hajimemasu', '“Well then, let’s begin.”'),
        jp('時間になりましたので始めます。本日はお忙しいところ、ありがとうございます。', 'jikan ni narimashita node hajimemasu. honjitsu wa o-isogashii tokoro, arigatō gozaimasu'), null,
        { run: function (a) { bow(a, 'bjp-a-m6-sam bjp-a-m6-oga bjp-a-m6-fuj', true); } }),
      mtStep(mtAt('# 議題', '議題は三点'), 1, '議題は<b>数を添えて</b>伝えます：議題は三点です。流れがわかると、参加者は安心します。',
        jp('本日の議題は三点です', 'honjitsu no gidai wa santen desu', '“We have three items today.”'), null, null, { extra: ' bjp-a-m6-ag' }),
      mtStep(mtAt('# 意見を求める', 'ご意見を伺えますか'), 2, '取引先に名前で呼びかけて意見を求めます：<b>ご意見を伺えますか</b>。聞かれるまで発言しない人は多いものです。',
        jp('ご意見を伺えますか', 'go-iken o ukagaemasu ka', '“May I ask your opinion?”'),
        jp('スケジュールについて、小川様のご意見を伺えますか。', 'sukejūru ni tsuite, Ogawa-sama no go-iken o ukagaemasu ka'),
        jp('3月末のリリースは、少し厳しいと思います。', 'sangatsu-matsu no rirīsu wa, sukoshi kibishii to omoimasu', '“A release at the end of March seems a little tight.”')),
      mtStep(mtAt('# 同意する', 'おっしゃるとおり'), 2, '温かく同意します：<b>おっしゃるとおりです</b>（ossharu tōri desu）、「あなたの言うとおり」という意味です。',
        jp('おっしゃるとおりです', 'ossharu tōri desu', '“Exactly as you say.”'),
        jp('おっしゃるとおりです。テストの時間も必要ですね。', 'ossharu tōri desu. tesuto no jikan mo hitsuyō desu ne', '“You are right. We also need time for testing.”'), null,
        { nak: true, run: function (a) { mood(a, 'bjp-a-m6-oga', 'hap'); } }),
      mtStep(mtAt('# やわらかく反対する', '確かにそうですね', '✗ 違います'), 2, '相手がテストを削ることを提案しました。<b>やわらかく</b>反対します：まず受け止め（確かに）、次に ただ + 懸念点。',
        jp('確かにそうですね。ただ…', 'tashika ni sō desu ne. tada…', '“That’s true. However…”'),
        jp('確かにそうですね。ただ、品質の面が少し気になります。', 'tashika ni sō desu ne. tada, hinshitsu no men ga sukoshi ki ni narimasu', '“That’s true. But I’m a little concerned about quality.”'),
        jp('テスト期間を短くしてはどうでしょう。', 'tesuto kikan o mijikaku shite wa dō deshō', '“How about shortening the test period?”'),
        { extra: ' bjp-a-m6-x', run: function (a) { a.flash('bjp-a-m6-x', 'shake'); } }),
      mtStep(mtAt('# 理解を確認する', 'もう一度', 'ということでよろしい'), 3, '聞き逃したら？ もう一度お願いし、要点を<b>言い換えて</b>確認します：〜ということでよろしいでしょうか。',
        jp('〜ということでよろしいでしょうか', 'to iu koto de yoroshii deshō ka', '“So …, is that right?”'),
        jp('では、リリースを4月中旬にずらす、ということでよろしいでしょうか。', 'dewa, rirīsu o shigatsu chūjun ni zurasu, to iu koto de yoroshii deshō ka', '“So we move the release to mid-April — is that right?”'),
        jp('はい、それで結構です。', 'hai, sore de kekkō desu', '“Yes, that’s fine.”'),
        { run: function (a) { mood(a, 'bjp-a-m6-oga', 'hap'); } }),
      mtStep(mtAt('# 決定する', 'では、〜で進めます'), 4, '決定を声に出して伝えます：<b>では、〜で進めます</b>。',
        jp('では、〜で進めます', 'dewa, … de susumemasu', '“Then we will go ahead with …”'),
        jp('では、4月中旬のリリースで進めます。', 'dewa, shigatsu chūjun no rirīsu de susumemasu', '“Then we go ahead with a mid-April release.”'), null,
        { nak: true, run: function (a) { mood(a, 'bjp-a-m6-oga bjp-a-m6-fuj bjp-a-m6-sam', 'hap'); } }),
      mtStep(mtAt('# 締めくくり', '決定事項を確認'), 5, '解散する前に、<b>決定事項</b>を読み上げます：何を、誰が、いつまでに。',
        jp('本日の決定事項を確認させてください', 'honjitsu no kettei jikō o kakunin sasete kudasai', '“Let me confirm today’s decisions.”'), null, null,
        { extra: ' bjp-a-m6-dec', wait: 4600 }),
      mtStep(mtAt('お時間をいただき', '- 議事録は'), 5, '時間をもらったことにお礼を言い、お辞儀をします。そして当日中に<b>議事録</b>（gijiroku）を送ります。',
        jp('お時間をいただき、ありがとうございました', 'o-jikan o itadaki, arigatō gozaimashita', '“Thank you for your time.”'),
        jp('本日はお時間をいただき、ありがとうございました。', 'honjitsu wa o-jikan o itadaki, arigatō gozaimashita'),
        jp('こちらこそ、ありがとうございました。', 'kochira koso, arigatō gozaimashita'),
        { extra: ' bjp-a-m6-moral', run: function (a) {
          bow(a, 'bjp-a-m6-sam bjp-a-m6-nak bjp-a-m6-oga bjp-a-m6-fuj', true);
          mood(a, 'bjp-a-m6-sam bjp-a-m6-nak bjp-a-m6-oga bjp-a-m6-fuj', 'hap');
          a.text('bjp-a-m6-clk', '<b>' + mtClock(MT_PH.length) + '</b> · 完了');
        } })
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'business-email': {
      facts: [
        ['件名 kenmei', 'メールの件名。用件と依頼内容を入れる人が多く、【】で囲むこともある。例：【ご確認のお願い】'],
        ['ご査収ください go-sashū kudasai', '「確認して受け取ってください」。添付ファイルや書類に使う改まった表現'],
        ['お手数ですが otesū desu ga', '「お手数をおかけしますが」。行動を求める依頼をやわらげる'],
        ['〜いただけますと幸いです', '「〜していただけるとありがたいです」。書き言葉でやわらかく頼む言い方'],
        ['ご無沙汰しております gobusata shite orimasu', 'しばらく連絡していなかった相手への書き出し']
      ],
      pitfalls: [
        '「お願い」や「Re: Re: Re:」のように、用件がわからない件名。',
        '改行のない長い段落：多くの読み手にとって流し読みしにくい。',
        '曜日のない日付や、誤読されうる日付（1/2 は 1 月 2 日？ 2 月 1 日？）。',
        '目上の人や取引先に 取り急ぎ toriisogi（「急いで」）を使う：少しくだけた印象を持つ読み手もいる。',
        '本文で触れた添付ファイルを付け忘れる。'
      ],
      uses: [
        '見積書や確認用の資料を送る。',
        '取引先に、期日までの返信やデータの送付を頼む。',
        'きちんと答えるのに時間が必要なとき、「受け取りました。水曜日までに返信します」と短く送る。'
      ],
      interview: [
        { q: '半年間連絡していなかった取引先あてに、メールの最初の 3 行を書いてください。', a: '「ミドリ商事株式会社　小川様」「ご無沙汰しております。」「ほしぞらテックのリーです。」 そのあとに用件：「〜の件でご連絡いたしました。」' },
        { q: '15 日（金）までの返信を頼むには、どう書きますか？', a: '「お手数ですが、1月15日（金）までにご返信いただけますと幸いです。」：クッション言葉、曜日付きの日付、やわらかい依頼の形。' }
      ]
    },

    'requests-refusals': {
      facts: [
        ['〜てもらえますか', '相手に何かをしてもらうよう頼む表現。親しみがあり、同僚向け'],
        ['〜ていただけますか', 'もらう の謙譲語（いただく）+「〜できますか？」。上司や取引先にも安心して使える'],
        ['〜ていただけないでしょうか', '否定形の控えめな疑問。よりやわらかく、大きな依頼向け'],
        ['〜いたしかねます itashikanemasu', '書き言葉の改まった「できません」。カスタマーサービスでよく使われる'],
        ['断り方 kotowarikata', '断り方：おわび → 短い理由 → やわらかい断り → 代案']
      ],
      pitfalls: [
        '取引先に 〜てください を使う：指示のように聞こえる。',
        '言い訳を長々と並べる：短い理由が 1 つあれば十分。',
        '代案のないやわらかい断り：相手は行き場がなくなる。',
        'やわらかすぎる断り：本当に「無理」なら、検討します と言って相手を待たせない。'
      ],
      uses: [
        '取引先にデータ、会議の枠、決定を頼む。',
        '会議の日時を断り、別の日時を提案する。',
        '上司からの追加の仕事に対し、現実的な時間を提案して押し返す。'
      ],
      interview: [
        { q: '取引先から納品を 1 週間早めてほしいと言われました。対応できません。何と言いますか？', a: '「大変申し訳ございませんが、テストの期間が必要なため、来週の納品は難しい状況です。一部の機能を先にお渡しする形でしたら可能ですが、いかがでしょうか。」：おわび、理由、やわらかい断り、代案。' },
        { q: 'なぜ 〜ていただけないでしょうか は 〜ていただけますか よりやわらかく聞こえるのですか？', a: '否定形の控えめな疑問なので、「はい」を前提にしていません。そのため、相手が断りやすくなります。' }
      ]
    },

    'meeting-phrases': {
      facts: [
        ['議題 gidai', '会議で話し合う項目。本日の議題は三点です =「今日の議題は 3 つです」'],
        ['おっしゃるとおりです', '「あなたの言うとおり」。おっしゃる は 言う の尊敬語'],
        ['確かに…ただ…', 'まず相手の意見を受け止め、それから懸念を加える。やわらかく反対する言い方'],
        ['決定事項 kettei jikō', '決まったこと。最後に担当者と期日とともに読み上げる'],
        ['議事録 gijiroku', '会議の記録。当日中に送り、修正を依頼するチームが多い']
      ],
      pitfalls: [
        '人前で取引先の案に 違います と言う。',
        '沈黙や「はい」を同意と受け取る：名前を呼んで意見を聞く。',
        '誰が何をいつまでにやるかを言わずに終える。',
        '記憶（と決定）があいまいになった数日後に議事録を送る。'
      ],
      uses: [
        'ファシリテーターとして、取引先との定例会議を進める。',
        'オンライン会議に参加する：話す前に名乗り、ということでよろしいでしょうか で確認する。',
        '社内レビュー：同じやわらかい反対の型が、目上の人にも使える。'
      ],
      interview: [
        { q: '取引先がテスト工程を省くことを提案しました。どう丁寧に反対しますか？', a: '「確かに、期間は短くなりますね。ただ、品質の面が少し気になります。重要な部分だけ先にテストする案はいかがでしょうか。」：受け止め、懸念、代案。' },
        { q: '会議をうまく締めくくるには？', a: '決定事項（何を、誰が、いつ）を読み上げ：「本日の決定事項を確認させてください」、全員にお礼を言い、当日中に 議事録 を送ります。' }
      ]
    }
  });
})();
