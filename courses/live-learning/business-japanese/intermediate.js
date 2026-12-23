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
    '# Subject · topic + action (+ date)',
    '✗ お願い',
    '✓ ' + EM_SUBJ,
    '',
    '# Opening · pick by relationship',
    'First contact: 初めてご連絡いたします',
    'Regular contact: いつもお世話になっております',
    'After a long gap: ご無沙汰しております',
    'Inside the company: お疲れ様です',
    '',
    '# Purpose in the first lines',
    '〜の件でご連絡いたしました',
    '',
    '# Attachments',
    '〜を添付いたしましたので、ご査収ください',
    '',
    '# Asking for a reply by a date',
    'お手数ですが、' + EM_JD + 'までに',
    'ご返信いただけますと幸いです',
    '',
    '# Closing',
    'ご不明な点がございましたら、お知らせください',
    'よろしくお願いいたします',
    '',
    '# Layout',
    '- Break lines at about 30–35 characters',
    '- A blank line between blocks',
    '- Dates with the weekday',
    '',
    '# Replying',
    '- Keep “Re:” and the subject line',
    '- ご連絡ありがとうございます',
    '- Reply within one business day',
    '(The basic frame: Japanese Culture › Email)'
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
    ['初めてご連絡', 'first contact', '初めてご連絡いたします。', 'hajimete go-renraku itashimasu', 'This is my first time writing to you.'],
    ['いつもお世話に', 'regular contact', 'いつもお世話になっております。', 'itsumo osewa ni natte orimasu', 'Thank you for your continued support.'],
    ['ご無沙汰', 'after a long gap', 'ご無沙汰しております。', 'gobusata shite orimasu', 'It has been a long time.'],
    ['お疲れ様です', 'inside the company', 'お疲れ様です。', 'otsukaresama desu', 'Hello (to colleagues).']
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
      a.text('bjp-a-e4-n' + j, len ? EM_LEN[j] + ' ch' : '');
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
    level: 'mid', id: 'business-email', title: 'Writing Business Email', pillar: 'Email', file: 'business-email.md',
    tag: 'Beyond the basic frame: a subject that says what and when, the right opening, attachments, a polite <b>deadline</b>, and replies.',
    code: emCode.join('\n'),
    html: I('bjp-a-e4-mail', 20, 8, '<div class="bjp-a-mailh"><span>To: ogawa@midori-trading.example</span>' +
        '<span>件名 Subject: <b id="bjp-a-e4-subj"></b></span></div>' +
        EM_ROWS.map(function (r, k) {
          return (k && r[2] !== EM_ROWS[k - 1][2] ? '<div class="bjp-a-gap"></div>' : '') +
            '<div id="bjp-a-e4-r' + k + '" class="bjp-a-mrow"><span class="bjp-a-mj">' + r[0] + '</span><em id="bjp-a-e4-n' + k + '" class="bjp-a-mn"></em>' +
            '<span class="bjp-a-me">' + r[1] + '</span></div>';
        }).join('') +
        '<div class="bjp-a-sig">ほしぞらテック株式会社　開発部　サム・リー</div>', { w: 470, cls: 'bjp-a-mail hidden' }) +
      I('bjp-a-e4-side', 510, 56, '', { w: 270, cls: 'card purple hidden' }) +
      I('bjp-a-e4-moral', 510, 330, '<span>Say what you need and by when — politely, in short lines</span>', { w: 270, cls: 'moral hidden' }),
    steps: [
      { line: emAt('# Subject', '✗ お願い', '✓ '), say: 'Start with the <b>subject</b>: topic + action (+ date). “お願い” alone tells the reader nothing.', run: function (a) {
        emHead(a, false); emRows(a, -1, [], false);
        emSide(a, 'subject line', li('✗ ' + jp('お願い', 'onegai', '“A request” — about what?'), 'bjp-a-no') +
          li('✓ ' + jp(EM_SUBJ, 'mitsumorisho go-kakunin no onegai', '“Please check the estimate (by 1/15)”'), 'bjp-a-yes'));
        paint(a, EM_ALL, 'bjp-a-e4-mail bjp-a-e4-side');
        a.flash('bjp-a-e4-subj');
      }, wait: 4200 },
      { line: emAt('# Opening', 'Regular contact'), say: 'Choose the <b>opening</b> by relationship. Ogawa-sama is a regular client: <b>いつもお世話になっております</b>.', run: function (a) {
        emHead(a, false); emRows(a, 1, [0, 1], false);
        emSide(a, 'opening · by relationship', EM_OPEN.map(function (o, k) {
          return li('<b class="bjp-a-k bjp-a-kb">' + o[1] + '</b>' + jp(o[2], o[3]), k === EM_PICK ? 'bjp-a-on' : '');
        }).join(''));
        paint(a, EM_ALL, 'bjp-a-e4-mail bjp-a-e4-side');
      }, wait: 4400 },
      emStep(emAt('# Purpose', '〜の件で'), [2, 3], 'Name yourself, then the <b>purpose</b> in the first lines: 〜の件でご連絡いたしました.',
        'purpose first', li(jp('〜の件でご連絡いたしました', 'no ken de go-renraku itashimashita', '“I am writing about …”')) +
          li('Readers decide in two lines whether to act now.')),
      emStep(emAt('# Attachments', 'ご査収'), 4, 'Attachments: <b>ご査収ください</b> (go-sashū kudasai) — “please check and accept”.',
        'attachments', li(jp('ご査収ください', 'go-sashū kudasai', '“please check and accept” (formal)')) +
          li(jp('ご確認ください', 'go-kakunin kudasai', '“please check” (neutral)')) + li('Say what is attached, and attach it!')),
      emStep(emAt('# Asking for a reply', 'お手数ですが', 'ご返信いただけますと'), [5, 6], 'A deadline, softly: <b>お手数ですが</b> + a date <b>with the weekday</b> + いただけますと幸いです.',
        'a polite deadline', li(jp('お手数ですが', 'otesū desu ga', '“sorry for the trouble, but”')) +
          li(jp(EM_JD + 'までに', EM_DATE.m + '-gatsu ' + EM_DATE.d + '-nichi (kin) made ni', '“by Friday, January 15”')) +
          li(jp('いただけますと幸いです', 'itadakemasu to saiwai desu', '“I would be grateful if you could”')), 'amber'),
      emStep(emAt('# Closing', 'ご不明な点', 'よろしくお願いいたします'), [7, 8], 'Close with an offer to help and the standard <b>よろしくお願いいたします</b>.',
        'closing', li(jp('ご不明な点がございましたら…', 'go-fumei na ten ga gozaimashitara…', '“If anything is unclear …”')) +
          li(jp('よろしくお願いいたします。', 'yoroshiku onegai itashimasu', '“Thank you in advance.”')), 'green'),
      { line: emAt('# Layout', '- Break lines', '- A blank line'), say: 'Layout: short lines (the longest here is <b>' + EM_LONG + '</b> characters, under ' + EM_MAX + '), and a blank line between blocks.', run: function (a) {
        emHead(a, false); emRows(a, EM_ROWS.length, [], true);
        emSide(a, 'layout check', li('longest line: <b>' + EM_LONG + '</b> characters ≤ ' + EM_MAX, 'bjp-a-yes') +
          li('blank line between blocks') + li('date with weekday: ' + EM_JD), 'green');
        paint(a, EM_ALL, 'bjp-a-e4-mail bjp-a-e4-side');
      }, wait: 4200 },
      { line: emAt('Inside the company'), say: 'To a <b>colleague</b>, the same email is shorter: お疲れ様です, your name, the point.', run: function (a) {
        emHead(a, false); emRows(a, -1, [], false);
        emSide(a, 'internal version', li(jp('中村さん', 'Nakamura-san', '(inside: name + さん)')) +
          li(jp('お疲れ様です。リーです。', 'otsukaresama desu. Rī desu')) +
          li(jp('見積書を作成しました。ご確認をお願いします。', 'mitsumorisho o sakusei shimashita. go-kakunin o onegai shimasu', '“I made the estimate. Please check it.”')), 'blue');
        paint(a, EM_ALL, 'bjp-a-e4-mail bjp-a-e4-side');
      }, wait: 4400 },
      { line: emAt('# Replying', '- Keep “Re:”', '- ご連絡ありがとう', '- Reply within'), say: 'Replying: keep <b>Re:</b> and the subject, thank them first, and answer within one business day.', run: function (a) {
        emHead(a, true); emRows(a, EM_ROWS.length, [], false);
        emSide(a, 'their reply → your answer', li(jp('ご連絡ありがとうございます。', 'go-renraku arigatō gozaimasu', '“Thank you for your email.”'), 'bjp-a-on') +
          li('Same subject, with Re: — keeps the thread easy to find.') + li('No time for a full answer? Send a short “received, I will reply by …”.'));
        paint(a, EM_ALL, 'bjp-a-e4-mail bjp-a-e4-side bjp-a-e4-moral');
      }, wait: 4400 }
    ]
  });

  /* ======================= 5. Requests & polite refusals ======================= */
  var rqCode = [
    '# The request ladder · bigger ask → higher rung',
    '① 確認してください · an instruction',
    '② 確認してもらえますか · peers',
    '③ 確認していただけますか · boss, client',
    '④ ご確認いただけないでしょうか · big asks',
    '⑤ ご確認いただけますと幸いです · writing',
    '- A negative question (〜ない) sounds softer',
    '- Big ask? Add a cushion first:',
    '  お忙しいところ恐れ入りますが',
    '(More cushions: the Cushion Words lesson)',
    '',
    '# Refusing politely · four parts',
    '✗ できません。(too blunt for a client)',
    '1. Apology: 申し訳ございませんが、',
    '2. Short reason: 〜が入っておりまして、',
    '3. Soft no: 〜は難しい状況です',
    '4. Alternative: 〜でしたら、いかがでしょうか',
    '',
    '# Refusing your boss',
    '- Same shape, shorter; offer a time',
    '明日の午前中まででもよろしいでしょうか',
    '',
    '# Formal written “cannot”',
    '〜いたしかねます (お受けいたしかねます)'
  ];
  var rqAt = finder(rqCode, 'requests-refusals');
  /* rungs, bottom to top: Japanese, reading, English, who */
  var RQ_R = [
    ['確認してください', 'kakunin shite kudasai', '“Please check.”', 'an instruction'],
    ['確認してもらえますか', 'kakunin shite moraemasu ka', '“Can you check?”', 'peers'],
    ['確認していただけますか', 'kakunin shite itadakemasu ka', '“Could you check?”', 'boss, client'],
    ['ご確認いただけないでしょうか', 'go-kakunin itadakenai deshō ka', '“Might you possibly check?”', 'big asks'],
    ['ご確認いただけますと幸いです', 'go-kakunin itadakemasu to saiwai desu', '“I’d be grateful if you checked.”', 'writing']
  ];
  RQ_R.forEach(function (r) { rqAt(r[0]); });
  /* scenarios: who, relation, the ask, size 1..3, rung, Japanese, reading, English */
  var RQ_S = [
    { who: 'Aoki', rel: 'teammate', ask: 'review a short pull request', size: 1, rung: 1, t: 'green',
      j: 'このコード、確認してもらえますか。', r: 'kono kōdo, kakunin shite moraemasu ka', e: '“Could you check this code?”' },
    { who: 'Nakamura', rel: 'your manager', ask: 'check a report today', size: 2, rung: 2, t: 'blue',
      j: '報告書を今日中に確認していただけますか。', r: 'hōkokusho o kyō-jū ni kakunin shite itadakemasu ka', e: '“Could you check the report today?”' },
    { who: 'Ogawa', rel: 'client', ask: 'send extra data by Friday', size: 3, rung: 3, t: 'purple',
      j: 'お忙しいところ恐れ入りますが、金曜日までにデータをお送りいただけないでしょうか。', r: 'o-isogashii tokoro osoreirimasu ga, kin’yōbi made ni dēta o o-okuri itadakenai deshō ka', e: '“Sorry to trouble you when you are busy, but might you send the data by Friday?”' }
  ];
  /* check: a bigger ask never sits on a lower rung */
  RQ_S.forEach(function (s, k) { if (k && !(s.size > RQ_S[k - 1].size && s.rung > RQ_S[k - 1].rung)) throw new Error('requests-refusals: ladder data'); });
  /* the four-part refusal */
  var RQ_NO = [
    ['① apology', '申し訳ございませんが、', 'mōshiwake gozaimasen ga,', 'red', '“I am very sorry, but”'],
    ['② short reason', 'その日は別の打ち合わせが入っておりまして、', 'sono hi wa betsu no uchiawase ga haitte orimashite,', 'amber', '“I have another meeting that day,”'],
    ['③ soft no', '伺うのが難しい状況です。', 'ukagau no ga muzukashii jōkyō desu.', 'blue', '“so visiting would be difficult.”'],
    ['④ alternative', '翌日の午前でしたら伺えますが、いかがでしょうか。', 'yokujitsu no gozen deshitara ukagaemasu ga, ikaga deshō ka.', 'green', '“I could come the next morning — would that work?”']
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
    a.text('bjp-a-q5-sc', '<div class="hd">ask ' + s.who + ' (' + s.rel + ')</div>' +
      '<div class="bjp-a-size">size of the ask: ' + '<b>' + '●'.repeat(s.size) + '</b>' + '○'.repeat(3 - s.size) + '</div>' +
      '<div class="bjp-a-p">to ' + s.ask + '</div>' +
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
    level: 'mid', id: 'requests-refusals', title: 'Requests & Polite Refusals', pillar: 'Requests', file: 'requests-refusals.md',
    tag: 'Climb the <b>request ladder</b> as the ask gets bigger — and say no in four parts: sorry, reason, soft no, <b>alternative</b>.',
    code: rqCode.join('\n'),
    html: I('bjp-a-q5-lad', 20, 0, RQ_R.map(function (r, k) {
        return '<div class="bjp-a-rung" id="bjp-a-q5-r' + k + '" style="top:' + RQ_Y(k) + 'px"><i>' + (k + 1) + '</i>' + jp(r[0], r[1]) + '<small>' + r[3] + '</small></div>';
      }).join(''), { w: 322, h: 400, cls: 'bjp-a-lad hidden' }) +
      I('bjp-a-q5-ax', 22, 20, '↑ more polite · more distance', { cls: 'bjp-a-lab hidden' }) +
      I('bjp-a-q5-pin', 346, RQ_Y(0) + 14, '◀', { cls: 'bjp-a-pin hidden' }) +
      I('bjp-a-q5-sc', 372, 60, '', { w: 408, cls: 'card gray hidden' }) +
      /* refusal view */
      strip('bjp-a-q5-st', 110, 14, 580) +
      fig('bjp-a-q5-sam', 60, 300, 'Sam Lee', 'Hoshizora Tech', 'blue') +
      fig('bjp-a-q5-oth', 676, 300, 'Ogawa', 'client', 'purple bjp-a-mgr bjp-a-fl') +
      bub('bjp-a-q5-bo', 342, 96, 400, 'br', 'purple') +
      bub('bjp-a-q5-bs', 58, 96, 400, 'bl', 'blue') +
      I('bjp-a-q5-no', 150, 104, RQ_NO.map(function (p, k) {
        return '<div class="bjp-a-part ' + p[3] + '" id="bjp-a-q5-n' + k + '"><b>' + p[0] + '</b>' + jp(p[1], p[2], p[4]) + '</div>';
      }).join(''), { w: 500, cls: 'bjp-a-parts hidden' }) +
      I('bjp-a-q5-x', 250, 326, '✗ できません。 dekimasen — true, but it closes the door', { w: 300, cls: 'bjp-a-tag red hidden' }) +
      moral('bjp-a-q5-moral', 'Match the rung to the ask; when you must say no, offer another way'),
    steps: [
      { line: rqAt('# The request ladder', '① 確認', '⑤ ご確認'), say: 'The same request — “please check” — on <b>five rungs</b>. The bigger the ask and the higher the person, the higher you climb.', run: function (a) {
        rqRung(a, -1);
        paint(a, RQ_ALL, 'bjp-a-q5-lad bjp-a-q5-ax');
        RQ_R.forEach(function (r, k) { a.later(200 + k * 220, function () { a.flash('bjp-a-q5-r' + k); }); });
      }, wait: 4000 },
      { line: rqAt('② 確認してもらえますか'), say: 'A small favour from a teammate: <b>〜てもらえますか</b> is friendly and still polite.', run: function (a) { rqScene(a, 0); }, wait: 4000 },
      { line: rqAt('③ 確認していただけますか'), say: 'Your manager, a time-bound request: <b>〜ていただけますか</b>.', run: function (a) { rqScene(a, 1); }, wait: 4000 },
      { line: rqAt('④ ご確認いただけないでしょうか', '- Big ask', 'お忙しいところ'), say: 'Extra work for a client is a <b>big</b> ask: add a cushion and use the softer negative <b>〜いただけないでしょうか</b>.', run: function (a) { rqScene(a, 2); }, wait: 4600 },
      { line: rqAt('⑤ ご確認いただけますと幸いです', '- A negative question'), say: 'The top rung, <b>〜いただけますと幸いです</b>, is mostly for <b>writing</b>. Spoken aloud for a small favour, it can sound stiff.', run: function (a) {
        rqRung(a, 4);
        a.text('bjp-a-q5-sc', '<div class="hd">why the higher rungs feel softer</div>' +
          li(jp('いただけますか', 'itadakemasu ka', 'asks “can you?” — expects yes')) +
          li(jp('いただけないでしょうか', 'itadakenai deshō ka', 'asks “might you not?” — leaves room for no')) +
          li(jp('いただけますと幸いです', 'itadakemasu to saiwai desu', 'states your gratitude — no question at all'), 'bjp-a-on'));
        tone(a, 'bjp-a-q5-sc', 'amber');
        paint(a, RQ_ALL, 'bjp-a-q5-lad bjp-a-q5-ax bjp-a-q5-pin bjp-a-q5-sc');
      }, wait: 4600 },
      { line: rqAt('# Refusing politely', '✗ できません'), say: 'Now the client asks <b>you</b>: a visit on Thursday afternoon, when you are booked. A flat <b>できません</b> is true — and cold.', run: function (a) {
        rqPeople(a, 'Ogawa', 'client', 'purple');
        a.text('bjp-a-q5-st', RQ_ASK);
        a.text('bjp-a-q5-bs', jp('できません。', 'dekimasen', '“I can’t.”'));
        paint(a, RQ_ALL, 'bjp-a-q5-st bjp-a-q5-sam bjp-a-q5-oth bjp-a-q5-bs bjp-a-q5-x');
        mood(a, 'bjp-a-q5-oth', 'sad'); mood(a, 'bjp-a-q5-sam', null); bow(a, 'bjp-a-q5-sam', false);
        a.flash('bjp-a-q5-x', 'shake');
      }, wait: 4200 },
      { line: rqAt('1. Apology', '2. Short reason'), say: 'Instead, build it: ① an <b>apology</b>, ② a <b>short</b> reason — no long excuses.', run: function (a) {
        rqPeople(a, 'Ogawa', 'client', 'purple');
        a.text('bjp-a-q5-st', RQ_ASK);
        rqNo(a, 2);
        paint(a, RQ_ALL, 'bjp-a-q5-st bjp-a-q5-sam bjp-a-q5-oth bjp-a-q5-no');
        mood(a, 'bjp-a-q5-oth', null); bow(a, 'bjp-a-q5-sam', true);
      }, wait: 4400 },
      { line: rqAt('3. Soft no', '4. Alternative'), say: '③ A <b>soft no</b> (難しい状況です), ④ an <b>alternative</b> — the conversation stays open.', run: function (a) {
        rqPeople(a, 'Ogawa', 'client', 'purple');
        a.text('bjp-a-q5-st', RQ_ASK);
        rqNo(a, 4);
        paint(a, RQ_ALL, 'bjp-a-q5-st bjp-a-q5-sam bjp-a-q5-oth bjp-a-q5-no');
        mood(a, 'bjp-a-q5-oth', 'hap'); bow(a, 'bjp-a-q5-sam', false);
      }, wait: 4600 },
      { line: rqAt('# Refusing your boss', '- Same shape', '明日の午前中'), say: 'With your <b>manager</b>: same shape, shorter, and propose a time you can keep.', run: function (a) {
        rqPeople(a, 'Nakamura', 'your manager', 'purple');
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
    '# Opening',
    'それでは、時間になりましたので始めます',
    '本日はお忙しいところ、ありがとうございます',
    '',
    '# Agenda',
    '本日の議題は三点です',
    '',
    '# Asking for views',
    '〜について、いかがでしょうか',
    '小川様のご意見を伺えますか',
    '',
    '# Agreeing',
    'おっしゃるとおりです',
    'なるほど、そうですね',
    '',
    '# Disagreeing softly',
    '確かにそうですね。ただ、〜が気になります',
    '✗ 違います (too direct in a meeting)',
    '',
    '# Checking you understood',
    '恐れ入りますが、もう一度お願いできますか',
    '〜ということでよろしいでしょうか',
    '',
    '# Deciding',
    'では、〜で進めます',
    '',
    '# Closing',
    '本日の決定事項を確認させてください',
    'お時間をいただき、ありがとうございました',
    '- Send the minutes (議事録) the same day'
  ];
  var mtAt = finder(mtCode, 'meeting-phrases');
  /* the meeting plan: phase, minutes, tone */
  var MT_PH = [['open', 2, 'blue'], ['agenda', 3, 'blue'], ['discuss', 15, 'purple'], ['check', 4, 'amber'], ['decide', 3, 'green'], ['close', 3, 'green']];
  var MT_START = 10 * 60;
  var MT_TOTAL = MT_PH.reduce(function (s, p) { return s + p[1]; }, 0);
  var mtClock = function (k) { var m = MT_START; for (var j = 0; j < k; j++) m += MT_PH[j][1]; return Math.floor(m / 60) + ':' + ('0' + (m % 60)).slice(-2); };
  if (MT_TOTAL !== 30 || mtClock(MT_PH.length) !== '10:30' || mtClock(2) !== '10:05') throw new Error('meeting-phrases: plan data');
  var MT_PX = 640 / MT_TOTAL;
  var MT_AGENDA = [['スケジュール', 'sukejūru', 'schedule'], ['費用', 'hiyō', 'cost'], ['次のステップ', 'tsugi no suteppu', 'next steps']];
  /* decisions: what, owner, due */
  var MT_DEC = [['リリースを4月中旬に変更', 'release moves to mid-April', 'Lee', '1/20'], ['見積もりを更新', 'update the estimate', 'Nakamura', '1/22'], ['次回定例', 'next regular meeting', 'all', '1/27']];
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
    level: 'mid', id: 'meeting-phrases', title: 'Phrases for Meetings', pillar: 'Meetings', file: 'meeting-phrases.md',
    tag: 'A 30-minute client meeting, phase by phase: open, ask for views, <b>disagree softly</b>, check, decide and close.',
    code: mtCode.join('\n'),
    html: strip('bjp-a-m6-st', 110, 14, 580) +
      fig('bjp-a-m6-sam', 40, 250, 'Sam Lee', 'facilitator', 'blue') +
      fig('bjp-a-m6-nak', 150, 250, 'Nakamura', 'manager', 'blue bjp-a-mgr') +
      fig('bjp-a-m6-fuj', 590, 250, 'Fujita', 'client', 'purple bjp-a-fl') +
      fig('bjp-a-m6-oga', 700, 250, 'Ogawa', 'client · lead', 'purple bjp-a-mgr bjp-a-fl') +
      bub('bjp-a-m6-bs', 38, 100, 360, 'bl', 'blue') +
      bub('bjp-a-m6-bo', 406, 100, 360, 'br', 'purple') +
      I('bjp-a-m6-ag', 290, 100, '<div class="hd">議題 gidai · agenda</div>' + MT_AGENDA.map(function (g, k) {
        return li('<b class="bjp-a-k">' + (k + 1) + '</b>' + jp(g[0], g[1], g[2]));
      }).join(''), { w: 230, cls: 'card blue hidden' }) +
      I('bjp-a-m6-dec', 228, 100, '<div class="hd">決定事項 kettei jikō · decisions</div><div class="bjp-a-dec">' + MT_DEC.map(function (d) {
        return '<div><span class="bjp-a-jp">' + d[0] + '</span><span class="bjp-a-en">' + d[1] + '</span></div><b>' + d[2] + '</b><em>' + d[3] + '</em>';
      }).join('') + '</div>', { w: 350, cls: 'card green hidden' }) +
      I('bjp-a-m6-x', 250, 214, '✗ 違います chigaimasu — “you are wrong”', { w: 330, cls: 'bjp-a-tag red hidden' }) +
      I('bjp-a-m6-bar', 20, 366, '<div class="bjp-a-bar">' + MT_PH.map(function (p, k) {
        return '<i id="bjp-a-m6-g' + k + '" class="' + p[2] + '" style="width:' + (p[1] * MT_PX).toFixed(1) + 'px">' + (p[1] >= 4 ? p[0] + ' ' : '') + p[1] + '′</i>';
      }).join('') + '</div>', { w: 640, cls: 'hidden' }) +
      I('bjp-a-m6-clk', 668, 372, '', { w: 112, cls: 'bjp-a-barl hidden' }) +
      moral('bjp-a-m6-moral', 'Soft words, clear decisions — and confirm them in writing'),
    steps: [
      mtStep(mtAt('# Opening', 'それでは', '本日はお忙しい'), 0, '10:00 sharp. Open on time and <b>thank them</b> for coming.',
        jp('それでは、始めます', 'sore dewa, hajimemasu', '“Well then, let’s begin.”'),
        jp('時間になりましたので始めます。本日はお忙しいところ、ありがとうございます。', 'jikan ni narimashita node hajimemasu. honjitsu wa o-isogashii tokoro, arigatō gozaimasu'), null,
        { run: function (a) { bow(a, 'bjp-a-m6-sam bjp-a-m6-oga bjp-a-m6-fuj', true); } }),
      mtStep(mtAt('# Agenda', '議題は三点'), 1, 'Say the agenda <b>with a number</b>: 議題は三点です. People relax when they know the plan.',
        jp('本日の議題は三点です', 'honjitsu no gidai wa santen desu', '“We have three items today.”'), null, null, { extra: ' bjp-a-m6-ag' }),
      mtStep(mtAt('# Asking for views', 'ご意見を伺えますか'), 2, 'Invite the client by name: <b>ご意見を伺えますか</b>. Many people wait to be asked.',
        jp('ご意見を伺えますか', 'go-iken o ukagaemasu ka', '“May I ask your opinion?”'),
        jp('スケジュールについて、小川様のご意見を伺えますか。', 'sukejūru ni tsuite, Ogawa-sama no go-iken o ukagaemasu ka'),
        jp('3月末のリリースは、少し厳しいと思います。', 'sangatsu-matsu no rirīsu wa, sukoshi kibishii to omoimasu', '“A release at the end of March seems a little tight.”')),
      mtStep(mtAt('# Agreeing', 'おっしゃるとおり'), 2, 'Agree warmly: <b>おっしゃるとおりです</b> (ossharu tōri desu) — “just as you say”.',
        jp('おっしゃるとおりです', 'ossharu tōri desu', '“Exactly as you say.”'),
        jp('おっしゃるとおりです。テストの時間も必要ですね。', 'ossharu tōri desu. tesuto no jikan mo hitsuyō desu ne', '“You are right. We also need time for testing.”'), null,
        { nak: true, run: function (a) { mood(a, 'bjp-a-m6-oga', 'hap'); } }),
      mtStep(mtAt('# Disagreeing softly', '確かにそうですね', '✗ 違います'), 2, 'They suggest cutting tests. Disagree <b>softly</b>: accept first (確かに), then ただ + your concern.',
        jp('確かにそうですね。ただ…', 'tashika ni sō desu ne. tada…', '“That’s true. However…”'),
        jp('確かにそうですね。ただ、品質の面が少し気になります。', 'tashika ni sō desu ne. tada, hinshitsu no men ga sukoshi ki ni narimasu', '“That’s true. But I’m a little concerned about quality.”'),
        jp('テスト期間を短くしてはどうでしょう。', 'tesuto kikan o mijikaku shite wa dō deshō', '“How about shortening the test period?”'),
        { extra: ' bjp-a-m6-x', run: function (a) { a.flash('bjp-a-m6-x', 'shake'); } }),
      mtStep(mtAt('# Checking you understood', 'もう一度', 'ということでよろしい'), 3, 'Missed something? Ask again — then <b>restate</b> the point: 〜ということでよろしいでしょうか.',
        jp('〜ということでよろしいでしょうか', 'to iu koto de yoroshii deshō ka', '“So …, is that right?”'),
        jp('では、リリースを4月中旬にずらす、ということでよろしいでしょうか。', 'dewa, rirīsu o shigatsu chūjun ni zurasu, to iu koto de yoroshii deshō ka', '“So we move the release to mid-April — is that right?”'),
        jp('はい、それで結構です。', 'hai, sore de kekkō desu', '“Yes, that’s fine.”'),
        { run: function (a) { mood(a, 'bjp-a-m6-oga', 'hap'); } }),
      mtStep(mtAt('# Deciding', 'では、〜で進めます'), 4, 'Say the decision out loud: <b>では、〜で進めます</b> — “we’ll go ahead with …”.',
        jp('では、〜で進めます', 'dewa, … de susumemasu', '“Then we will go ahead with …”'),
        jp('では、4月中旬のリリースで進めます。', 'dewa, shigatsu chūjun no rirīsu de susumemasu', '“Then we go ahead with a mid-April release.”'), null,
        { nak: true, run: function (a) { mood(a, 'bjp-a-m6-oga bjp-a-m6-fuj bjp-a-m6-sam', 'hap'); } }),
      mtStep(mtAt('# Closing', '決定事項を確認'), 5, 'Before anyone leaves, read back the <b>decisions</b>: what, who, by when.',
        jp('本日の決定事項を確認させてください', 'honjitsu no kettei jikō o kakunin sasete kudasai', '“Let me confirm today’s decisions.”'), null, null,
        { extra: ' bjp-a-m6-dec', wait: 4600 }),
      mtStep(mtAt('お時間をいただき', '- Send the minutes'), 5, 'Thank them for their time, bow — and send the <b>minutes</b> (議事録 gijiroku) the same day.',
        jp('お時間をいただき、ありがとうございました', 'o-jikan o itadaki, arigatō gozaimashita', '“Thank you for your time.”'),
        jp('本日はお時間をいただき、ありがとうございました。', 'honjitsu wa o-jikan o itadaki, arigatō gozaimashita'),
        jp('こちらこそ、ありがとうございました。', 'kochira koso, arigatō gozaimashita'),
        { extra: ' bjp-a-m6-moral', run: function (a) {
          bow(a, 'bjp-a-m6-sam bjp-a-m6-nak bjp-a-m6-oga bjp-a-m6-fuj', true);
          mood(a, 'bjp-a-m6-sam bjp-a-m6-nak bjp-a-m6-oga bjp-a-m6-fuj', 'hap');
          a.text('bjp-a-m6-clk', '<b>' + mtClock(MT_PH.length) + '</b> · done');
        } })
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'business-email': {
      facts: [
        ['件名 kenmei', 'the subject line; many writers put the topic and the action in it, sometimes in 【】 brackets, e.g. 【ご確認のお願い】'],
        ['ご査収ください go-sashū kudasai', '“please check and accept” — a formal phrase used with attachments and documents'],
        ['お手数ですが otesū desu ga', '“sorry for the trouble, but” — softens a request for action'],
        ['〜いただけますと幸いです', '“I would be grateful if you could …” — a soft way to ask in writing'],
        ['ご無沙汰しております gobusata shite orimasu', 'the opening for someone you have not contacted for a while']
      ],
      pitfalls: [
        'A subject like “お願い” or “Re: Re: Re:” that hides the topic.',
        'Long paragraphs with no line breaks — many readers find them hard to scan.',
        'A date without the weekday, or one that can be misread (1/2 = Jan 2 or Feb 1?).',
        '取り急ぎ toriisogi (“in haste”) to a senior person or client: some readers find it a little casual.',
        'Forgetting the attachment you just mentioned.'
      ],
      uses: [
        'Sending an estimate or a document for review.',
        'Asking a client for a reply or data by a date.',
        'A short “received, I will reply by Wednesday” when you need time to answer properly.'
      ],
      interview: [
        { q: 'Write the first three lines of an email to a client you have not contacted for six months.', a: '「ミドリ商事株式会社　小川様」「ご無沙汰しております。」「ほしぞらテックのリーです。」 — then the purpose: 「〜の件でご連絡いたしました。」' },
        { q: 'How do you ask for a reply by Friday the 15th?', a: '「お手数ですが、1月15日（金）までにご返信いただけますと幸いです。」 — a cushion, a date with the weekday, and a soft request form.' }
      ]
    },

    'requests-refusals': {
      facts: [
        ['〜てもらえますか', 'asking someone to do something for you; friendly, for peers'],
        ['〜ていただけますか', 'the humble form of もらう (いただく) + “can you?”; safe for bosses and clients'],
        ['〜ていただけないでしょうか', 'a negative, tentative question; softer, for bigger asks'],
        ['〜いたしかねます itashikanemasu', 'a formal written “we are unable to”, common in customer service'],
        ['断り方 kotowarikata', 'how to refuse: apology → short reason → soft no → alternative']
      ],
      pitfalls: [
        'Using 〜てください with a client: it sounds like an instruction.',
        'A long list of excuses: one short reason is enough.',
        'A soft no with no alternative: the other person has nowhere to go.',
        'A soft no that is too soft: if it is really “no”, do not say 検討します and leave them waiting.'
      ],
      uses: [
        'Asking a client for data, a meeting slot or a decision.',
        'Declining a meeting time and proposing another.',
        'Pushing back on extra work from your manager by offering a realistic time.'
      ],
      interview: [
        { q: 'A client asks you to deliver one week earlier. You cannot. What do you say?', a: '「大変申し訳ございませんが、テストの期間が必要なため、来週の納品は難しい状況です。一部の機能を先にお渡しする形でしたら可能ですが、いかがでしょうか。」 — sorry, reason, soft no, alternative.' },
        { q: 'Why does 〜ていただけないでしょうか sound softer than 〜ていただけますか?', a: 'It is a negative, tentative question: it does not assume a yes, so it is easier for the other person to decline.' }
      ]
    },

    'meeting-phrases': {
      facts: [
        ['議題 gidai', 'the agenda items; 本日の議題は三点です = “we have three items today”'],
        ['おっしゃるとおりです', '“exactly as you say”; おっしゃる is the respect form of 言う'],
        ['確かに…ただ…', 'accept a point first, then add a concern — a soft way to disagree'],
        ['決定事項 kettei jikō', 'decisions; read them back at the end with owners and dates'],
        ['議事録 gijiroku', 'meeting minutes; many teams send them the same day and ask for corrections']
      ],
      pitfalls: [
        'Saying 違います to a client’s idea in front of others.',
        'Taking silence or “hai” as agreement — ask people by name.',
        'Ending without saying who does what by when.',
        'Sending the minutes days later, when memories (and decisions) have drifted.'
      ],
      uses: [
        'Running a weekly client meeting as the facilitator.',
        'Joining an online meeting: say your name before you speak, and use ということでよろしいでしょうか to check.',
        'Internal reviews: the same soft-disagree pattern works with seniors.'
      ],
      interview: [
        { q: 'A client suggests skipping a test phase. How do you disagree politely?', a: '「確かに、期間は短くなりますね。ただ、品質の面が少し気になります。重要な部分だけ先にテストする案はいかがでしょうか。」 — accept, concern, alternative.' },
        { q: 'How do you close a meeting well?', a: 'Read back the decisions (what, who, when): 「本日の決定事項を確認させてください」, thank everyone, and send the 議事録 the same day.' }
      ]
    }
  });
})();
