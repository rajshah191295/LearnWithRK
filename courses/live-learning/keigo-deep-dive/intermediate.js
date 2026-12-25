/* Keigo Deep Dive track: Intermediate lessons (level 'mid'): requests and asking permission, the phone when the
 * person is out, the shape of a business email. Uses the stage engine window.TKDD from core.js (loaded first).
 * Japanese is shown with a reading (Hepburn romaji with macrons; kana for headings) and an English meaning.
 * Every sentence, dialogue and email is original, written for this track.
 * People and companies (Aoba Logistics, Kawase Foods) are fictional; the phone number is a made-up example.
 * CSS: core.css (shared) + intermediate.css (every class and id starts with tkeigodeepd-). */
(function () {
  'use strict';
  var T = window.TKDD;
  if (!T) throw new Error('keigo-deep-dive intermediate: core.js must load first');
  var lesson = T.lesson, fail = T.fail, C = T.CAST;
  var S = [];

  /* ======================= 1. Requests and asking permission ======================= */
  /* させていただく forms: [verb, romaji, form, romaji]; godan verbs take せて, not させて */
  var SASE = [
    ['読む', 'yomu', '読ませていただく', 'yomasete itadaku'],
    ['使う', 'tsukau', '使わせていただく', 'tsukawasete itadaku'],
    ['帰る', 'kaeru', '帰らせていただく', 'kaerasete itadaku'],
    ['検討する', 'kentō suru', '検討させていただく', 'kentō sasete itadaku']
  ];
  SASE.forEach(function (r) { if (r[2].slice(-5) !== 'ていただく') fail('kdd-requests', 'form ' + r[0]); });
  if (SASE.filter(function (r) { return r[2].indexOf('させて') >= 0; }).length !== 1) fail('kdd-requests', 'only する takes させて here');
  S.push(lesson({
    level: 'mid', key: 'm1', id: 'kdd-requests', title: 'Requests and Asking Permission', pillar: 'Requests', file: 'requests.md',
    tag: 'Ask a client for something, ask to be allowed to do something, and use <b>させていただく</b> only where it belongs.',
    moral: 'Cushion, reason, then ask; keep させていただく for real permission',
    code: [
      '# Asking someone to do something',
      '〜ていただけますか · could you … (work default)',
      '〜ていただけないでしょうか · softer, for a big ask',
      'ご + noun + いただけますか · formal',
      '',
      '# Asking permission',
      '〜てもよろしいでしょうか · may I …?',
      '〜させていただけますか · would you let me …?',
      '',
      '# させていただく',
      'Use it when you act with their permission or for their benefit',
      'Overused, it sounds stiff and roundabout',
      'Godan verbs take せて: 読ませて, not 読まさせて',
      '',
      '# Build the request',
      'Cushion + reason + request',
      '恐れ入りますが、社内確認のため、〜ていただけますか',
      '',
      '# Takeaway',
      '- Cushion, reason, ask; させていただく only for real permission'
    ],
    cast: [C.alex, C.saeki],
    steps: [
      { at: ['# Asking someone to do something', '〜ていただけますか · could you … (work default)', '〜ていただけないでしょうか · softer, for a big ask', 'ご + noun + いただけますか · formal'],
        head: ['依頼の形', 'いらいのかたち', 'irai no katachi', 'three request shapes'],
        say: 'Three shapes cover most requests at work. They all ask to <b>receive a favour</b> with いただく.',
        v: 'cards', d: { items: [
          { h: 'work default', t: 'blue', s: ['書類を送っていただけますか。', '', 'shorui o okutte itadakemasu ka.', 'Could you send the documents?'] },
          { h: 'softer · big ask', t: 'amber', s: ['締め切りを延ばしていただけないでしょうか。', '', 'shimekiri o nobashite itadakenai deshō ka.', 'Could you possibly extend the deadline?'] },
          { h: 'formal · ご + noun', t: 'purple', s: ['会議にご出席いただけますか。', '', 'kaigi ni go-shusseki itadakemasu ka.', 'Could you attend the meeting?'] }] } },
      { at: ['〜ていただけないでしょうか · softer, for a big ask'], head: ['否定で聞く', 'ひていできく', 'hitei de kiku', 'asking in the negative'],
        say: 'Asking in the <b>negative</b>, “could you not…?”, leaves the other person room to say no. Save it for bigger asks.',
        v: 'flow', d: { from: ['送っていただけますか。', '', 'okutte itadakemasu ka.', 'Could you send it?'], via: ['ない + でしょうか', 'softer'],
          to: ['送っていただけないでしょうか。', '', 'okutte itadakenai deshō ka.', 'Could you possibly send it?'], t: 'amber',
          chips: ['leaves room for a no', 'for big or unusual asks'] } },
      { at: ['# Asking permission', '〜てもよろしいでしょうか · may I …?', '〜させていただけますか · would you let me …?'],
        head: ['許可を求める', 'きょかをもとめる', 'kyoka o motomeru', 'asking permission'],
        say: 'To ask for <b>permission</b>, ask whether it is all right (よろしい), or ask them to <b>let you</b> do it.',
        v: 'cards', d: { cols: 2, items: [
          { h: 'may I …?', t: 'green', s: ['こちらの資料をお借りしてもよろしいでしょうか。', '', 'kochira no shiryō o o-kari shite mo yoroshii deshō ka.', 'May I borrow this document?'] },
          { h: 'would you let me …?', t: 'purple', s: ['一度持ち帰って、検討させていただけますか。', '', 'ichido mochikaette, kentō sasete itadakemasu ka.', 'Could we take this back and think it over?'] }],
          note: '持ち帰って検討 is how a Japanese team says “we need to decide internally”.' } },
      { at: ['# させていただく', 'Use it when you act with their permission or for their benefit'], head: ['させていただく', '', 'sasete itadaku', 'I humbly do it, with your leave'],
        say: 'Take it apart: <b>させて</b> (you let me) + <b>いただく</b> (I receive). It fits when someone really allows you, or it is for their benefit.',
        v: 'flow', d: { from: ['担当する', 'たんとうする', 'tantō suru', 'to be in charge'], via: ['させて + いただく', 'let me · I receive'],
          to: ['担当させていただきます。', '', 'tantō sasete itadakimasu.', 'I am honoured to take charge of this.'], t: 'purple',
          chips: ['you were chosen or allowed', 'humble and grateful'] } },
      { at: ['Overused, it sounds stiff and roundabout', 'Godan verbs take せて: 読ませて, not 読まさせて'], head: ['使いすぎに注意', 'つかいすぎにちゅうい', 'tsukaisugi ni chūi', 'do not overuse it'],
        say: 'Two slips: させていただく in every sentence, and the extra さ (読まさせて). Plain humble forms are often cleaner.',
        v: 'pairs', d: { items: [
          [['説明させていただきます。資料を配らせていただきます。', '', 'setsumei sasete itadakimasu. shiryō o kubarasete itadakimasu.'], ['ご説明いたします。資料をお配りします。', '', 'go-setsumei itashimasu. shiryō o o-kubari shimasu.'], 'Nobody gave permission here; <b>ご〜いたします</b> is cleaner.'],
          [['資料を読まさせていただきます。', '', 'shiryō o yomasasete itadakimasu.'], ['資料を読ませていただきます。', '', 'shiryō o yomasete itadakimasu.'], 'Godan verbs take <b>せて</b>; the extra さ is a common slip.']] } },
      { at: ['Godan verbs take せて: 読ませて, not 読まさせて'], head: ['形の作り方', 'かたちのつくりかた', 'katachi no tsukurikata', 'building the form'],
        say: 'Build it from the <b>ない form</b>: 読まない → 読ませて. Only する verbs take させて.',
        v: 'rows', d: { cols: ['verb', 'させていただく form'], ct: ['gray', 'purple'], w: '260px 1fr', rows: SASE.map(function (r) { return [[r[0], r[1]], [r[2], r[3]]]; }) } },
      { at: ['# Build the request', 'Cushion + reason + request'], head: ['依頼の組み立て', 'いらいのくみたて', 'irai no kumitate', 'building a request'],
        say: 'A strong request has three parts: a <b>cushion</b>, a short <b>reason</b>, then the <b>ask</b>.',
        v: 'cards', d: { items: [
          { h: 'cushion', num: '1', t: 'amber', big: '恐れ入りますが', n: 'osoreirimasu ga · sorry to ask, but' },
          { h: 'reason', num: '2', t: 'blue', big: '社内確認のため', n: 'shanai kakunin no tame · to check internally' },
          { h: 'request', num: '3', t: 'purple', big: 'お待ちいただけますか', n: 'o-machi itadakemasu ka · could you wait?' }] } },
      { at: ['恐れ入りますが、社内確認のため、〜ていただけますか'], head: ['実際の会話', 'じっさいのかいわ', 'jissai no kaiwa', 'in a real call'],
        say: 'All three parts in one sentence. The client accepts with a humble <b>承知しました</b>.',
        v: 'talk', d: { fresh: 2, lines: [
          [0, ['恐れ入りますが、社内確認のため、お返事は金曜日までお待ちいただけますか。', '', 'osoreirimasu ga, shanai kakunin no tame, o-henji wa kin’yōbi made o-machi itadakemasu ka.', 'Sorry to ask, but we need to check internally. Could you wait until Friday for our answer?']],
          [1, ['承知しました。金曜日のご連絡をお待ちしております。', '', 'shōchi shimashita. kin’yōbi no go-renraku o o-machi shite orimasu.', 'Understood. I will look forward to hearing from you on Friday.'], 'hap']] } },
      { at: ['- Cushion, reason, ask; させていただく only for real permission'], head: ['やってみよう', '', 'yatte miyō', 'your turn'], wait: 5400,
        say: 'Try it: fill in each request.',
        v: 'gap', d: { items: [
          ['締め切りを延ばしていただけない', 'でしょうか', '。', 'しめきりをのばしていただけない＿＿。', 'shimekiri o nobashite itadakenai ___.', 'Could you possibly extend the deadline?'],
          ['こちらをお借りしても', 'よろしい', 'でしょうか。', 'こちらをおかりしても＿＿でしょうか。', 'kochira o o-kari shite mo ___ deshō ka.', 'May I borrow this?'],
          ['資料を読', 'ませて', 'いただきます。', 'しりょうをよ＿＿いただきます。', 'shiryō o yo___ itadakimasu.', 'I will read the materials.']] } }
    ]
  }));

  /* ======================= 2. Phone: when the person is out ======================= */
  var PHONE = '03-0000-1111';   /* a made-up number; the dialogue lines spell it out and are checked below */
  var MEMO_KEYS = {
    to: ['for', 'blue', 'who the message is for'],
    fr: ['from', 'purple', 'company and name, with 様'],
    wh: ['when', 'gray', 'date and time of the call'],
    act: ['action', 'amber', 'what to do: call back, wait, read mail'],
    tel: ['number', 'green', 'repeat it back while writing'],
    by: ['taken by', 'blue', 'your name, so Mori can ask you']
  };
  var PH_CHECK = ['03-0000-1111です。', '03-0000-1111、川瀬フーズの佐伯様でいらっしゃいますね。'];
  PH_CHECK.forEach(function (t) { if (t.indexOf(PHONE) !== 0) fail('kdd-phone-out', 'number drifted'); });
  S.push(lesson({
    level: 'mid', key: 'm2', id: 'kdd-phone-out', title: 'Phone: When the Person Is Out', pillar: 'Phone', file: 'phone-out.md',
    tag: 'A client calls for your boss and he is not there. Say <b>where he is</b> politely, offer a <b>call-back</b>, take the details, and give your name.',
    moral: 'Say where they are, offer a call-back, repeat the details, give your name',
    code: [
      '# Taking a call for someone else',
      'お電話ありがとうございます。青葉ロジスティクスでございます。',
      'いつもお世話になっております',
      '',
      '# Saying the person is out',
      'あいにく森は席を外しております · away from the desk',
      '外出しております · out of the office',
      '本日は休みを取っております · off today',
      'ただいま会議中でございます · in a meeting',
      '',
      '# Offering options',
      '戻り次第、折り返しお電話いたしましょうか',
      'よろしければ、ご用件を承ります',
      '',
      '# Taking the message',
      '念のため、お電話番号をお願いできますか',
      'Repeat names and numbers back',
      '私、アレックスが承りました',
      '',
      '# Bad line?',
      'お電話が少し遠いようです · blame the line, not the voice',
      '',
      '# Takeaway',
      '- Where they are, a call-back, the details, your name'
    ],
    cast: [C.alex, C.saeki],
    steps: [
      { at: ['# Taking a call for someone else', 'お電話ありがとうございます。青葉ロジスティクスでございます。'], head: ['電話に出る', 'でんわにでる', 'denwa ni deru', 'answering'],
        say: 'Alex answers with the company name and <b>でございます</b>. Ms Saeki names herself with <b>と申します</b> and asks for Mori.',
        v: 'talk', d: { fresh: 2, lines: [
          [0, ['お電話ありがとうございます。青葉ロジスティクスでございます。', '', 'o-denwa arigatō gozaimasu. Aoba Rojisutikusu de gozaimasu.', 'Thank you for calling. Aoba Logistics.']],
          [1, ['川瀬フーズの佐伯と申します。森部長はいらっしゃいますか。', '', 'Kawase Fūzu no Saeki to mōshimasu. Mori-buchō wa irasshaimasu ka.', 'This is Saeki from Kawase Foods. Is Mr Mori there?']]] } },
      { at: ['いつもお世話になっております', 'あいにく森は席を外しております · away from the desk'], head: ['不在を伝える', 'ふざいをつたえる', 'fuzai o tsutaeru', 'saying he is out'],
        say: 'Greet the client first, then soften the bad news with <b>あいにく</b> (unfortunately). Mori is on your side: no title, humble <b>おります</b>.',
        v: 'talk', d: { fresh: 1, lines: [
          [0, ['お電話ありがとうございます。青葉ロジスティクスでございます。', '', 'o-denwa arigatō gozaimasu. Aoba Rojisutikusu de gozaimasu.', 'Thank you for calling. Aoba Logistics.']],
          [1, ['川瀬フーズの佐伯と申します。森部長はいらっしゃいますか。', '', 'Kawase Fūzu no Saeki to mōshimasu. Mori-buchō wa irasshaimasu ka.', 'This is Saeki from Kawase Foods. Is Mr Mori there?']],
          [0, ['いつもお世話になっております。あいにく森は席を外しております。', '', 'itsumo o-sewa ni natte orimasu. ainiku Mori wa seki o hazushite orimasu.', 'Thank you for your support. Unfortunately, Mori is away from his desk.']]] } },
      { at: ['# Saying the person is out', 'あいにく森は席を外しております · away from the desk', '外出しております · out of the office', '本日は休みを取っております · off today', 'ただいま会議中でございます · in a meeting'],
        head: ['不在の言い方', 'ふざいのいいかた', 'fuzai no iikata', 'four ways to be out'],
        say: 'Four set phrases for “not here”. Say <b>where</b> he is in general terms; private reasons (a doctor, a family matter) stay private.',
        v: 'cards', d: { cols: 2, items: [
          { h: 'away from the desk', t: 'blue', s: ['席を外しております', '', 'seki o hazushite orimasu'] },
          { h: 'out of the office', t: 'green', s: ['外出しております', '', 'gaishutsu shite orimasu'] },
          { h: 'off today', t: 'amber', s: ['本日は休みを取っております', '', 'honjitsu wa yasumi o totte orimasu'] },
          { h: 'in a meeting', t: 'purple', s: ['ただいま会議中でございます', '', 'tadaima kaigichū de gozaimasu'] }] } },
      { at: ['# Offering options', '戻り次第、折り返しお電話いたしましょうか', 'よろしければ、ご用件を承ります'], head: ['折り返し', 'おりかえし', 'orikaeshi', 'calling back'],
        say: 'Never leave the caller stuck. Offer a <b>call-back</b> (折り返し) or to <b>take the message</b> (ご用件を承ります).',
        v: 'talk', d: { fresh: 2, lines: [
          [0, ['戻り次第、折り返しお電話いたしましょうか。', '', 'modori shidai, orikaeshi o-denwa itashimashō ka.', 'Shall he call you back as soon as he returns?']],
          [1, ['はい、お願いいたします。', '', 'hai, onegai itashimasu.', 'Yes, please.'], 'hap']] } },
      { at: ['戻り次第、折り返しお電話いたしましょうか'], head: ['お電話いたす', 'おでんわいたす', 'o-denwa itasu', 'I (humbly) call'],
        say: 'Look at the verb: <b>お + 電話 + いたす</b> is humble, because the call is made by your side.',
        v: 'flow', d: { from: ['電話する', 'でんわする', 'denwa suru', 'to phone'], via: ['お + noun + いたす', 'humble: our action'],
          to: ['折り返しお電話いたします。', '', 'orikaeshi o-denwa itashimasu.', 'We will call you back.'], t: 'amber',
          chips: ['折り返し = call back', '戻り次第 = as soon as he is back'] } },
      { at: ['# Taking the message', '念のため、お電話番号をお願いできますか', 'Repeat names and numbers back'], head: ['復唱する', 'ふくしょうする', 'fukushō suru', 'repeating back'],
        say: 'Ask for the number <b>just in case</b> (念のため), even if Mori has it, then <b>repeat it back</b>. でいらっしゃいますね checks the name politely.',
        v: 'talk', d: { fresh: 3, lines: [
          [0, ['念のため、お電話番号をお願いできますか。', '', 'nen no tame, o-denwa bangō o onegai dekimasu ka.', 'Just in case, may I have your number?']],
          [1, ['03-0000-1111です。', '', 'zero-san no zero-zero-zero-zero no ichi-ichi-ichi-ichi desu.', 'It is 03-0000-1111.']],
          [0, ['03-0000-1111、川瀬フーズの佐伯様でいらっしゃいますね。', '', '… Kawase Fūzu no Saeki-sama de irasshaimasu ne.', '03-0000-1111, Ms Saeki of Kawase Foods. Thank you.']]] } },
      { at: ['私、アレックスが承りました'], head: ['伝言メモ', 'でんごんめも', 'dengon memo', 'the message slip'],
        say: 'Close with <b>私、アレックスが承りました</b>, “I, Alex, took this”, and write a slip Mori can act on without asking you.',
        v: 'board', d: { title: '伝言メモ', on: ['to', 'fr', 'wh', 'act', 'tel', 'by'], keys: MEMO_KEYS, lines: [
          [['森部長へ', 'to']],
          [['川瀬フーズ 佐伯様より', 'fr']],
          [['12月3日 14時20分 お電話あり', 'wh']],
          [['折り返しお願いします', 'act']],
          [['TEL ' + PHONE, 'tel']],
          [['受付：アレックス', 'by']]] } },
      { at: ['# Bad line?', 'お電話が少し遠いようです · blame the line, not the voice'], head: ['よくある間違い', 'よくあるまちがい', 'yoku aru machigai', 'common slips'],
        say: 'Two slips: a blunt “he is not here”, and asking a client to repeat as if it were their fault.',
        v: 'pairs', d: { items: [
          [['森さんはいません。', '', 'Mori-san wa imasen.'], ['あいにく森は席を外しております。', '', 'ainiku Mori wa seki o hazushite orimasu.'], 'No さん for your boss, and a softer set phrase than いません.'],
          [['もう一回言ってください。', '', 'mō ikkai itte kudasai.'], ['恐れ入ります、お電話が少し遠いようです。', '', 'osoreirimasu, o-denwa ga sukoshi tōi yō desu.'], 'Blame <b>the line</b> (電話が遠い), not their voice.']] } },
      { at: ['- Where they are, a call-back, the details, your name'], head: ['やってみよう', '', 'yatte miyō', 'your turn'], wait: 5400,
        say: 'Try it: complete each line of the call.',
        v: 'gap', d: { items: [
          ['', 'あいにく', '森は席を外しております。', '＿＿もりはせきをはずしております。', '___ Mori wa seki o hazushite orimasu.', 'Unfortunately, Mori is away from his desk.'],
          ['戻り次第、', '折り返し', 'お電話いたしましょうか。', 'もどりしだい、＿＿おでんわいたしましょうか。', 'modori shidai, ___ o-denwa itashimashō ka.', 'Shall he call you back when he returns?'],
          ['私、アレックスが', '承りました', '。', 'わたくし、アレックスが＿＿。', 'watakushi, Arekkusu ga ___.', 'I, Alex, have taken your message.']] } }
    ]
  }));

  /* ======================= 3. The shape of a business email ======================= */
  var MAIL_KEYS = {
    sub: ['件名 · subject', 'amber', '【】 tags the purpose; the rest says the point'],
    to: ['宛名 · addressee', 'purple', 'full company name, department, name + 様'],
    greet: ['挨拶 · greeting', 'green', 'the standard opening line'],
    me: ['名乗り · who I am', 'blue', 'company + name, once'],
    body: ['本文 · body', 'gray', 'the point first, then the ask'],
    close: ['結び · closing', 'green', 'a fixed closing line'],
    sig: ['署名 · signature', 'blue', 'name, company, department']
  };
  var MAIL = [
    [['株式会社川瀬フーズ', 'to']],
    [['購買部 佐伯様', 'to']],
    [['いつもお世話になっております。', 'greet']],
    [['青葉ロジスティクスのアレックスです。', 'me']],
    [['12月分のお見積書を添付いたします。', 'body']],
    [['金曜日までにご確認いただけますと幸いです。', 'body']],
    [['何卒よろしくお願いいたします。', 'close']],
    [['アレックス　青葉ロジスティクス 営業部', 'sig']]
  ];
  var SUBJECT = [['【ご確認】12月分お見積書の送付', 'sub']];
  var mail = function (on, note) {
    return { mail: 'New message', title: '件名：' + '<span class="tkeigodeepd-mk ' + MAIL_KEYS.sub[1] + (on.indexOf('sub') >= 0 ? ' tkeigodeepd-on' : '') + '">' + SUBJECT[0][0] + '</span>',
      lines: MAIL, keys: MAIL_KEYS, on: on, note: note };
  };
  S.push(lesson({
    level: 'mid', key: 'm3', id: 'kdd-email-shape', title: 'Email: The Shape of a Business Mail', pillar: 'Email', file: 'email-shape.md',
    tag: 'Every Japanese business email has the same <b>seven parts</b> in the same order. Learn the frame once; only the body changes.',
    moral: 'Same frame every time: only the body changes',
    code: [
      '# Seven parts, always in this order',
      '件名 · a subject that says the point',
      '宛名 · company, department, name + 様',
      '挨拶 · いつもお世話になっております',
      '名乗り · 青葉ロジスティクスのアレックスです',
      '本文 · the point first, then the ask',
      '結び · 何卒よろしくお願いいたします',
      '署名 · name, company, department',
      '',
      '# Addressee words',
      '様 · one named person',
      '御中 · a company or department, no name',
      '各位 · everyone in a group',
      'Never 御中 and 様 together',
      '',
      '# Useful lines',
      'ご確認のほど、よろしくお願いいたします',
      'ご不明な点がございましたら、お知らせください',
      '',
      '# Replies',
      'Keep Re: in the subject so the thread stays together',
      '',
      '# Takeaway',
      '- Same frame every time; only the body changes'
    ],
    steps: [
      { at: ['# Seven parts, always in this order'], head: ['ビジネスメール', '', 'bijinesu mēru', 'a business email'],
        say: 'Here is a short, real-looking email to a client. Notice how much of it is <b>fixed</b> frame.',
        v: 'board', d: mail([]) },
      { at: ['件名 · a subject that says the point', '宛名 · company, department, name + 様'], head: ['件名と宛名', 'けんめいとあてな', 'kenmei to atena', 'subject and addressee'],
        say: 'The subject says the point, often with a <b>【】</b> tag. The addressee spells out the company, the department, then the name with <b>様</b>.',
        v: 'board', d: mail(['sub', 'to']) },
      { at: ['挨拶 · いつもお世話になっております', '名乗り · 青葉ロジスティクスのアレックスです'], head: ['挨拶と名乗り', 'あいさつとなのり', 'aisatsu to nanori', 'greeting and name'],
        say: 'Then the <b>greeting</b> line and who you are. In writing, です is fine for your own name; the frame already carries the politeness.',
        v: 'board', d: mail(['greet', 'me']) },
      { at: ['本文 · the point first, then the ask'], head: ['本文', 'ほんぶん', 'honbun', 'the body'],
        say: 'The body puts the <b>point first</b> (the quote is attached), then the <b>ask</b> on the softest rung: 〜と幸いです.',
        v: 'board', d: mail(['body']) },
      { at: ['結び · 何卒よろしくお願いいたします', '署名 · name, company, department'], head: ['結びと署名', 'むすびとしょめい', 'musubi to shomei', 'closing and signature'],
        say: 'Close with a <b>fixed line</b> and a signature. 何卒 (nanitozo) makes the closing a little more formal.',
        v: 'board', d: mail(['close', 'sig']) },
      { at: ['# Addressee words', '様 · one named person', '御中 · a company or department, no name', '各位 · everyone in a group'],
        head: ['宛名の敬称', 'あてなのけいしょう', 'atena no keishō', 'addressee titles'],
        say: 'Three words for the addressee line: <b>様</b> for a person, <b>御中</b> for an organisation, <b>各位</b> for a whole group.',
        v: 'rows', d: { cols: ['word', 'use it for', 'example'], ct: ['purple', 'gray', 'blue'], w: '130px 1fr 1fr', rows: [
          [['様', 'sama'], 'one named person', ['購買部 佐伯様', 'kōbaibu Saeki-sama']],
          [['御中', 'onchū'], 'a company or department', ['川瀬フーズ 購買部 御中', 'Kawase Fūzu kōbaibu onchū']],
          [['各位', 'kakui'], 'everyone in a group', ['関係者各位', 'kankeisha kakui']]] } },
      { at: ['# Useful lines', 'ご確認のほど、よろしくお願いいたします', 'ご不明な点がございましたら、お知らせください'], head: ['便利な一文', 'べんりないちぶん', 'benri na ichibun', 'useful lines'],
        say: 'A few lines appear in almost every work email. Use them as blocks, like the spoken set phrases.',
        v: 'cards', d: { items: [
          { h: 'ask them to check', t: 'green', s: ['ご確認のほど、よろしくお願いいたします。', '', 'go-kakunin no hodo, yoroshiku onegai itashimasu.', 'Please kindly check it.'] },
          { h: 'invite questions', t: 'blue', s: ['ご不明な点がございましたら、お知らせください。', '', 'go-fumei na ten ga gozaimashitara, o-shirase kudasai.', 'If anything is unclear, please let me know.'] },
          { h: 'first line of a reply', t: 'purple', s: ['ご連絡ありがとうございます。', '', 'go-renraku arigatō gozaimasu.', 'Thank you for your email.'] }] } },
      { at: ['Never 御中 and 様 together', 'Keep Re: in the subject so the thread stays together'], head: ['よくある間違い', 'よくあるまちがい', 'yoku aru machigai', 'common slips'],
        say: 'Two addressee slips. Each title is enough on its own; stacking them looks careless to a Japanese reader.',
        v: 'pairs', d: { items: [
          [['川瀬フーズ 御中 佐伯様', '', 'Kawase Fūzu onchū Saeki-sama'], ['川瀬フーズ 購買部 佐伯様', '', 'Kawase Fūzu kōbaibu Saeki-sama'], 'Never <b>御中</b> and <b>様</b> together: 様 alone, once you have a name.'],
          [['佐伯部長様', '', 'Saeki-buchō-sama'], ['部長 佐伯様', '', 'buchō Saeki-sama'], 'Title + 様 doubles the respect; put the title <b>before</b> the name.']] } },
      { at: ['- Same frame every time; only the body changes'], head: ['やってみよう', '', 'yatte miyō', 'your turn'], wait: 5400,
        say: 'Try it: fill in the fixed parts of the frame.',
        v: 'gap', d: { items: [
          ['いつもお世話に', 'なっております', '。', 'いつもおせわに＿＿。', 'itsumo o-sewa ni ___.', 'Thank you for your continued support.'],
          ['ご確認の', 'ほど', '、よろしくお願いいたします。', 'ごかくにんの＿＿、よろしくおねがいいたします。', 'go-kakunin no ___, yoroshiku onegai itashimasu.', 'Please kindly check it.'],
          ['川瀬フーズ 購買部 ', '御中', '', 'かわせふーず こうばいぶ ＿＿', 'Kawase Fūzu kōbaibu ___', 'To the Purchasing Department, Kawase Foods']] } }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'kdd-requests': {
      facts: [['〜ていただけますか', 'Everyday polite request'], ['〜ていただけないでしょうか', 'Softer request that leaves room for a no'],
        ['〜てもよろしいでしょうか', 'Polite “may I?”'], ['させていただく', 'Humble “I do it with your permission”; best when permission or benefit is real']],
      pitfalls: ['Adding させていただく to every verb in a presentation.', 'さ入れ言葉: 読まさせて, 行かさせて instead of 読ませて, 行かせて.', 'Making a big ask with no cushion and no reason.'],
      uses: ['Asking a client for more time.', 'Asking to take a proposal back for internal review.', 'Asking a senior for permission to leave early.'],
      interview: [{ q: 'When is させていただく natural, and when is it too much?', a: 'Natural when the other side really allows it or it benefits them (担当させていただきます, 休ませていただけますか). Too much for ordinary actions nobody approved, such as 説明させていただきます repeated in a talk; ご説明いたします is cleaner.' }]
    },
    'kdd-phone-out': {
      facts: [['席を外しております', 'Away from the desk, still in the building'], ['外出しております', 'Out of the office'],
        ['折り返し', 'A return call'], ['承りました', 'Humble “I have received (your message)”']],
      pitfalls: ['Calling your own boss 森さん to a client.', 'Giving private reasons for an absence.', 'Not repeating the number back.'],
      uses: ['Covering phones for your team.', 'Taking messages for a manager in meetings.', 'Leaving clear message slips or chat notes.'],
      interview: [{ q: 'A client calls for your manager who is in a meeting. What do you say?', a: 'いつもお世話になっております。あいにく森はただいま会議中でございます。終わり次第、折り返しお電話いたしましょうか。 Then take the name and number and repeat them back.' }]
    },
    'kdd-email-shape': {
      facts: [['件名', 'Subject line; 【】 tags like 【ご確認】【お詫び】 show the purpose'], ['様 / 御中 / 各位', 'Person / organisation / group'],
        ['いつもお世話になっております', 'Standard first line to anyone outside'], ['何卒よろしくお願いいたします', 'Formal closing line']],
      pitfalls: ['御中 and 様 on the same line.', 'Title + 様 (部長様).', 'Starting with the details before saying the point.'],
      uses: ['Sending quotes and documents.', 'Replying to client questions.', 'Notices to a group with 各位.'],
      interview: [{ q: 'You email the purchasing department of a client but have no contact name. How do you address it?', a: '株式会社〇〇 購買部 御中. Use 御中 for the department; switch to 様 once you have a named person.' }]
    }
  });
})();
