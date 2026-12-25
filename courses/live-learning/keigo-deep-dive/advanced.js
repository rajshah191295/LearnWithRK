/* Keigo Deep Dive track: Advanced lessons (level 'adv'): apologies sized to the mistake, saying no to a client,
 * double keigo and "manual" keigo. Uses the stage engine window.TKDD from core.js (loaded first).
 * Japanese is shown with a reading (Hepburn romaji with macrons; kana for headings) and an English meaning.
 * Every sentence and dialogue is original, written for this track.
 * People and companies (Aoba Logistics, Kawase Foods) are fictional examples.
 * CSS: core.css (shared) + advanced.css (every class and id starts with tkeigodeepd-). */
(function () {
  'use strict';
  var T = window.TKDD;
  if (!T) throw new Error('keigo-deep-dive advanced: core.js must load first');
  var lesson = T.lesson, fail = T.fail, C = T.CAST;
  var S = [];

  /* ======================= 1. Apologies sized to the mistake ======================= */
  var APO_STEPS = [
    [['apologise', '1'], ['申し訳ございません。', 'mōshiwake gozaimasen.'], 'say sorry first, no excuse before it'],
    [['own it', '2'], ['こちらの確認不足でした。', 'kochira no kakunin busoku deshita.'], 'name the cause as a fact, on your side'],
    [['fix it', '3'], ['本日中に正しい請求書を再送いたします。', 'honjitsu-chū ni tadashii seikyūsho o saisō itashimasu.'], 'what you will do, and by when'],
    [['prevent it', '4'], ['今後は送付前に二名で確認いたします。', 'kongo wa sōfu mae ni nimei de kakunin itashimasu.'], 'a concrete change, not “we will be careful”']
  ];
  if (APO_STEPS.length !== 4) fail('kdd-apology-size', 'four parts');
  var apoRows = function (n) {
    return { cols: ['part', 'say', 'why'], ct: ['amber', 'purple', 'gray'], w: '140px 1fr 230px', on: n - 1,
      rows: APO_STEPS.slice(0, n).map(function (r) { return [r[0][0], r[1], r[2]]; }) };
  };
  S.push(lesson({
    level: 'adv', key: 'a1', id: 'kdd-apology-size', title: 'Apologies Sized to the Mistake', pillar: 'Apologies', file: 'apology-size.md',
    tag: 'Japanese has an apology for every size of mistake. Pick the right <b>rung</b>, then build the apology in <b>four parts</b>: sorry, own it, fix it, prevent it.',
    moral: 'Match the size, then apologise, own it, fix it and prevent it',
    code: [
      '# The apology ladder',
      'すみません · a small slip, everyday',
      '失礼いたしました · a small lapse of manners',
      '申し訳ございません · real trouble for the other side',
      '大変申し訳ございません · serious trouble',
      '深くお詫び申し上げます · formal, written or public',
      '',
      '# Four parts of a work apology',
      '1 Apologise: 申し訳ございません',
      '2 Own it: こちらの確認不足でした',
      '3 Fix it: 本日中に再送いたします',
      '4 Prevent it: 今後は二名で確認いたします',
      '',
      '# Words that hurt an apology',
      'でも / だって · an excuse before the apology',
      'すみませんでした alone · too light for real trouble',
      '',
      '# Takeaway',
      '- Match the size, then apologise, own, fix and prevent'
    ],
    cast: [C.alex, C.saeki],
    steps: [
      { at: ['# The apology ladder', 'すみません · a small slip, everyday', '失礼いたしました · a small lapse of manners', '申し訳ございません · real trouble for the other side', '大変申し訳ございません · serious trouble', '深くお詫び申し上げます · formal, written or public'],
        head: ['お詫びのはしご', 'おわびのはしご', 'owabi no hashigo', 'the apology ladder'],
        say: 'Five rungs of “sorry”. The bigger the trouble you caused, the higher the rung.',
        v: 'ladder', d: { items: [
          [['すみません。', '', 'sumimasen.', 'Sorry.'], 'small slip', 'gray'],
          [['失礼いたしました。', 'しつれいいたしました。', 'shitsurei itashimashita.', 'Excuse me, that was rude of me.'], 'manners', 'blue'],
          [['申し訳ございません。', 'もうしわけございません。', 'mōshiwake gozaimasen.', 'I am very sorry.'], 'real trouble', 'amber'],
          [['大変申し訳ございません。', 'たいへんもうしわけございません。', 'taihen mōshiwake gozaimasen.', 'I am truly sorry.'], 'serious', 'red'],
          [['深くお詫び申し上げます。', 'ふかくおわびもうしあげます。', 'fukaku o-wabi mōshiagemasu.', 'We offer our deepest apologies.'], 'formal · written', 'purple']] } },
      { at: ['すみません · a small slip, everyday', '申し訳ございません · real trouble for the other side', '大変申し訳ございません · serious trouble'],
        head: ['大きさを合わせる', 'おおきさをあわせる', 'ōkisa o awaseru', 'match the size'],
        say: 'Match the rung to <b>what it cost the other side</b>, not to how bad you feel.',
        v: 'rows', d: { cols: ['what happened', 'apology'], ct: ['gray', 'amber'], w: '1fr 330px', rows: [
          ['you were one minute late to an internal meeting', ['失礼いたしました', 'shitsurei itashimashita']],
          ['the invoice you sent had the wrong amount', ['申し訳ございません', 'mōshiwake gozaimasen']],
          ['a shipment was three days late and the shelves stayed empty', ['大変申し訳ございません', 'taihen mōshiwake gozaimasen']]] } },
      { at: ['# Four parts of a work apology', '1 Apologise: 申し訳ございません'], head: ['①謝る', 'あやまる', 'ayamaru', '1 · apologise'],
        say: 'A work apology has four parts. Part 1: say sorry <b>first</b>, before any explanation.',
        v: 'rows', d: apoRows(1) },
      { at: ['2 Own it: こちらの確認不足でした'], head: ['②認める', 'みとめる', 'mitomeru', '2 · own it'],
        say: 'Part 2: own the cause in a few words, on <b>your side</b>: 確認不足 = we did not check enough.',
        v: 'rows', d: apoRows(2) },
      { at: ['3 Fix it: 本日中に再送いたします'], head: ['③直す', 'なおす', 'naosu', '3 · fix it'],
        say: 'Part 3: what you will do, and <b>by when</b>. A deadline turns sorry into action.',
        v: 'rows', d: apoRows(3) },
      { at: ['4 Prevent it: 今後は二名で確認いたします'], head: ['④防ぐ', 'ふせぐ', 'fusegu', '4 · prevent it'],
        say: 'Part 4: one <b>concrete change</b>, so it does not happen again. This is the part clients remember.',
        v: 'rows', d: apoRows(4) },
      { at: ['# Words that hurt an apology', 'でも / だって · an excuse before the apology', 'すみませんでした alone · too light for real trouble'],
        head: ['よくある間違い', 'よくあるまちがい', 'yoku aru machigai', 'common slips'],
        say: 'Two slips: an excuse before the apology, and a light すみません for real trouble.',
        v: 'pairs', d: { items: [
          [['でも、システムの問題で遅れたんです。', '', 'demo, shisutemu no mondai de okureta n desu.'], ['申し訳ございません。原因は弊社システムの不具合でした。', '', 'mōshiwake gozaimasen. gen’in wa heisha shisutemu no fuguai deshita.'], 'Sorry <b>first</b>; then the cause, as a fact on your side.'],
          [['(three days late) すみませんでした。', '', 'sumimasen deshita.'], ['大変ご迷惑をおかけし、申し訳ございません。', '', 'taihen go-meiwaku o okake shi, mōshiwake gozaimasen.'], 'Big trouble needs a higher rung and <b>ご迷惑をおかけし</b>.']] } },
      { at: ['1 Apologise: 申し訳ございません', '2 Own it: こちらの確認不足でした', '3 Fix it: 本日中に再送いたします'], head: ['電話で謝る', 'でんわであやまる', 'denwa de ayamaru', 'apologising by phone'],
        say: 'All of it in a real call: sorry, the cause, the fix with a time.',
        v: 'talk', d: { fresh: 3, lines: [
          [1, ['請求書の金額が違っているようなのですが。', '', 'seikyūsho no kingaku ga chigatte iru yō na no desu ga.', 'The amount on the invoice seems to be wrong.']],
          [0, ['大変申し訳ございません。こちらの確認不足でした。', '', 'taihen mōshiwake gozaimasen. kochira no kakunin busoku deshita.', 'I am truly sorry. We did not check it properly.']],
          [0, ['本日中に正しい請求書を再送いたします。', '', 'honjitsu-chū ni tadashii seikyūsho o saisō itashimasu.', 'We will send the correct invoice today.']]] } },
      { at: ['- Match the size, then apologise, own, fix and prevent'], head: ['やってみよう', '', 'yatte miyō', 'your turn'], wait: 5400,
        say: 'Try it: complete each part of the apology.',
        v: 'gap', d: { items: [
          ['大変ご迷惑をおかけし、', '申し訳', 'ございません。', 'たいへんごめいわくをおかけし、＿＿ございません。', 'taihen go-meiwaku o okake shi, ___ gozaimasen.', 'I am truly sorry for the trouble we caused.'],
          ['こちらの確認', '不足', 'でした。', 'こちらのかくにん＿＿でした。', 'kochira no kakunin ___ deshita.', 'We did not check it properly.'],
          ['', '本日中', 'に再送いたします。', '＿＿にさいそういたします。', '___ ni saisō itashimasu.', 'We will resend it today.']] } }
    ]
  }));

  /* ======================= 2. Saying no to a client ======================= */
  /* the ask: move delivery forward 7 days; the offer: 3 days */
  var ASK_DAYS = 7, OFFER_DAYS = 3;
  if (!(OFFER_DAYS > 0 && OFFER_DAYS < ASK_DAYS)) fail('kdd-saying-no', 'the offer must be smaller than the ask');
  S.push(lesson({
    level: 'adv', key: 'a2', id: 'kdd-saying-no', title: 'Saying No to a Client', pillar: 'Refusals', file: 'saying-no.md',
    tag: 'A flat できません can sound like a closed door. Say no with a <b>cushion</b>, a <b>reason</b>, a polite <b>cannot</b>, and always <b>another way</b>.',
    moral: 'Cushion, reason, a polite cannot, and always another way',
    code: [
      '# Why a flat no hurts',
      '- できません alone can sound like closing the door',
      '- Soften it, give the reason, offer another way',
      '',
      '# Cushion words',
      'あいにく · unfortunately',
      '大変恐縮ですが · I am very sorry to say',
      'せっかくですが · kind of you, but',
      '',
      '# A polite "cannot"',
      '〜いたしかねます · we are unable to',
      '〜は難しい状況です · it is difficult at the moment',
      '今回は見送らせていただきます · we will pass this time',
      '',
      '# Offer another way',
      '〜でしたら可能です · if it is …, we can',
      '代わりに〜はいかがでしょうか · how about … instead?',
      '',
      '# Be clear when it is a no',
      '検討いたします can sound like a maybe',
      'かねます = cannot; かねません = might well (the opposite)',
      '',
      '# Takeaway',
      '- Cushion, reason, polite cannot, another way'
    ],
    cast: [C.alex, C.saeki],
    steps: [
      { at: ['# Why a flat no hurts', '- できません alone can sound like closing the door'], head: ['依頼', 'いらい', 'irai', 'the request'],
        say: 'Ms Saeki asks to move a delivery <b>7 days</b> earlier. The factory cannot do it. A flat できません is true, but it shuts the door.',
        v: 'talk', d: { fresh: 2, lines: [
          [1, ['納品を一週間早めていただけますか。', '', 'nōhin o isshūkan hayamete itadakemasu ka.', 'Could you move the delivery a week earlier?']],
          [0, ['できません。', '', 'dekimasen.', 'We cannot.'], 'sad']] } },
      { at: ['# Cushion words', 'あいにく · unfortunately', '大変恐縮ですが · I am very sorry to say', 'せっかくですが · kind of you, but'],
        head: ['クッション言葉', 'くっしょんことば', 'kusshon kotoba', 'cushion words'],
        say: 'Start with a <b>cushion</b>. It tells the listener a no is coming, gently, before it arrives.',
        v: 'cards', d: { items: [
          { h: 'unfortunately', t: 'amber', big: 'あいにく', n: 'ainiku · bad timing, nobody’s fault' },
          { h: 'I am very sorry to say', t: 'amber', big: '大変恐縮ですが', n: 'taihen kyōshuku desu ga · strongest' },
          { h: 'kind of you, but', t: 'amber', big: 'せっかくですが', n: 'sekkaku desu ga · for an offer or invitation' }] } },
      { at: ['# A polite "cannot"', '〜いたしかねます · we are unable to', '〜は難しい状況です · it is difficult at the moment', '今回は見送らせていただきます · we will pass this time'],
        head: ['丁寧な「できません」', 'ていねいな「できません」', 'teinei na dekimasen', 'a polite “cannot”'],
        say: 'Three polite ways to say cannot. All are a clear no to a Japanese listener.',
        v: 'rows', d: { cols: ['phrase', 'meaning'], ct: ['purple', 'gray'], w: '1fr 300px', rows: [
          [['前倒しはいたしかねます', 'maedaoshi wa itashikanemasu'], 'we are unable to bring it forward'],
          [['今週中は難しい状況です', 'konshū-chū wa muzukashii jōkyō desu'], 'this week is difficult'],
          [['今回は見送らせていただきます', 'konkai wa miokurasete itadakimasu'], 'we will pass this time']] } },
      { at: ['〜いたしかねます · we are unable to'], head: ['いたしかねます', '', 'itashikanemasu', 'humble “unable to”'],
        say: '<b>いたしかねます</b> = humble いたす + かねる (cannot). It sounds soft but means a firm no.',
        v: 'flow', d: { from: ['できません。', '', 'dekimasen.', 'We cannot.'], via: ['いたす + かねる', 'humble · cannot'],
          to: ['いたしかねます。', '', 'itashikanemasu.', 'We are unable to.'], t: 'purple', chips: ['soft in sound', 'firm in meaning'] } },
      { at: ['# Offer another way', '〜でしたら可能です · if it is …, we can', '代わりに〜はいかがでしょうか · how about … instead?'],
        head: ['代わりの提案', 'かわりのていあん', 'kawari no teian', 'another way'],
        say: 'Then the most important part: <b>another way</b>. Not 7 days, but perhaps 3; or a part of the order now.',
        v: 'cards', d: { cols: 2, items: [
          { h: 'a smaller yes', t: 'green', s: ['三日でしたら前倒しが可能です。', '', 'mikka deshitara maedaoshi ga kanō desu.', 'Three days earlier is possible.'] },
          { h: 'a different yes', t: 'blue', s: ['代わりに、半分を先にお届けするのはいかがでしょうか。', '', 'kawari ni, hanbun o saki ni o-todoke suru no wa ikaga deshō ka.', 'How about we deliver half of it first instead?'] }] } },
      { at: ['- Soften it, give the reason, offer another way'], head: ['断り方の型', 'ことわりかたのかた', 'kotowarikata no kata', 'the shape of a good no'],
        say: 'Put together, a good no has <b>four parts</b>. Each one keeps the relationship open.',
        v: 'rows', d: { cols: ['part', 'say'], ct: ['amber', 'purple'], w: '200px 1fr', rows: [
          ['cushion', ['大変恐縮ですが、', 'taihen kyōshuku desu ga,']],
          ['reason', ['工場の稼働状況により、', 'kōjō no kadō jōkyō ni yori,']],
          ['polite cannot', ['一週間の前倒しはいたしかねます。', 'isshūkan no maedaoshi wa itashikanemasu.']],
          ['another way', ['三日でしたら可能ですが、いかがでしょうか。', 'mikka deshitara kanō desu ga, ikaga deshō ka.']]] } },
      { at: ['〜でしたら可能です · if it is …, we can'], head: ['もう一度', 'もういちど', 'mō ichido', 'take two'],
        say: 'The same answer, said well. Ms Saeki takes the smaller yes, and the deal stays alive.',
        v: 'talk', d: { fresh: 3, lines: [
          [0, ['大変恐縮ですが、工場の稼働状況により、一週間の前倒しはいたしかねます。', '', 'taihen kyōshuku desu ga, kōjō no kadō jōkyō ni yori, isshūkan no maedaoshi wa itashikanemasu.', 'I am very sorry, but because of the factory schedule we cannot bring it forward a week.']],
          [0, ['三日でしたら可能ですが、いかがでしょうか。', '', 'mikka deshitara kanō desu ga, ikaga deshō ka.', 'Three days earlier is possible. Would that work?']],
          [1, ['では、三日の前倒しでお願いします。', '', 'dewa, mikka no maedaoshi de onegai shimasu.', 'Then three days earlier, please.'], 'hap']] } },
      { at: ['# Be clear when it is a no', '検討いたします can sound like a maybe', 'かねます = cannot; かねません = might well (the opposite)'],
        head: ['よくある間違い', 'よくあるまちがい', 'yoku aru machigai', 'common slips'],
        say: 'Two slips: a vague “we will consider it” when the answer is already no, and かねません, which means the opposite.',
        v: 'pairs', d: { items: [
          [['(the answer is already no) 前向きに検討いたします。', '', 'maemuki ni kentō itashimasu.'], ['大変恐縮ですが、今回は見送らせていただきます。', '', 'taihen kyōshuku desu ga, konkai wa miokurasete itadakimasu.'], 'If it is a no, say so softly but <b>clearly</b>; a vague 検討 leaves the client waiting.'],
          [['対応いたしかねません。', '', 'taiō itashikanemasen.'], ['対応いたしかねます。', '', 'taiō itashikanemasu.'], '<b>かねます</b> = cannot. かねません means “might well”: the opposite.']] } },
      { at: ['- Cushion, reason, polite cannot, another way'], head: ['やってみよう', '', 'yatte miyō', 'your turn'], wait: 5400,
        say: 'Try it: complete the polite no.',
        v: 'gap', d: { items: [
          ['大変', '恐縮', 'ですが、今回は見送らせていただきます。', 'たいへん＿＿ですが、こんかいはみおくらせていただきます。', 'taihen ___ desu ga, konkai wa miokurasete itadakimasu.', 'I am very sorry, but we will pass this time.'],
          ['前倒しはいたし', 'かねます', '。', 'まえだおしはいたし＿＿。', 'maedaoshi wa itashi___.', 'We are unable to bring it forward.'],
          ['三日', 'でしたら', '可能です。', 'みっか＿＿かのうです。', 'mikka ___ kanō desu.', 'Three days would be possible.']] } }
    ]
  }));

  /* ======================= 3. Double keigo and manual keigo ======================= */
  S.push(lesson({
    level: 'adv', key: 'a3', id: 'kdd-double-keigo', title: 'Double Keigo and Manual Keigo', pillar: 'Accuracy', file: 'double-keigo.md',
    tag: 'More keigo is not more polite. Spot <b>double keigo</b>, the stiff <b>service-counter</b> phrases, and respect aimed at the wrong person.',
    moral: 'One layer of respect, aimed at the right person',
    code: [
      '# 二重敬語 · double keigo',
      'One verb, two layers of respect: avoid',
      'おっしゃられる → おっしゃる',
      'ご覧になられる → ご覧になる',
      'Accepted by custom: お伺いする, お召し上がりになる',
      '',
      '# マニュアル敬語 · service-counter phrases',
      'よろしかったでしょうか → よろしいでしょうか',
      'こちらのほうお持ちしました → こちらをお持ちしました',
      '1,000円からお預かりします → 1,000円お預かりします',
      '',
      '# Respect aimed at the wrong person',
      'Humble forms are for your side only',
      'お客様がお待ちしております → お待ちになっています',
      'ご利用できます → ご利用になれます / ご利用いただけます',
      '',
      '# Three checks',
      '- Whose action is it?',
      '- Only one layer of respect?',
      '- Any extra words (から, ほう, よろしかった)?',
      '',
      '# Takeaway',
      '- One layer, aimed at the right person'
    ],
    steps: [
      { at: ['# 二重敬語 · double keigo', 'One verb, two layers of respect: avoid', 'おっしゃられる → おっしゃる'], head: ['二重敬語', 'にじゅうけいご', 'nijū keigo', 'double keigo'],
        say: '<b>おっしゃる</b> is already sonkeigo. Adding the respect ending <b>られる</b> stacks a second layer: double keigo.',
        v: 'flow', d: { from: ['おっしゃる', '', 'ossharu', 'say (sonkeigo)'], fh: 'already respectful', via: ['+ (ら)れる', 'a second layer'],
          to: ['おっしゃられる', '', 'osshareru', '✗ double keigo'], th: 'two layers', t: 'red', chips: ['one layer is enough', 'sounds over-done'] } },
      { at: ['おっしゃられる → おっしゃる', 'ご覧になられる → ご覧になる'], head: ['一つに減らす', 'ひとつにへらす', 'hitotsu ni herasu', 'back to one layer'],
        say: 'The fix is always the same: drop the second layer and keep <b>one</b> respectful form.',
        v: 'rows', d: { cols: ['✗ double', '✓ single', 'means'], ct: ['red', 'green', 'gray'], w: '1fr 1fr 170px', rows: [
          [['おっしゃられました', 'osshararemashita'], ['おっしゃいました', 'osshaimashita'], 'said'],
          [['ご覧になられましたか', 'goran ni nararemashita ka'], ['ご覧になりましたか', 'goran ni narimashita ka'], 'did you see?'],
          [['お帰りになられました', 'o-kaeri ni nararemashita'], ['お帰りになりました', 'o-kaeri ni narimashita'], 'went home']] } },
      { at: ['Accepted by custom: お伺いする, お召し上がりになる'], head: ['慣用として定着', 'かんようとしてていちゃく', 'kan’yō to shite teichaku', 'accepted by custom'],
        say: 'A few double forms are so common they are <b>accepted by custom</b>; Japan’s 2007 keigo guidelines (敬語の指針) name these.',
        v: 'cards', d: { cols: 2, items: [
          { h: 'お + 伺う + する', t: 'green', s: ['明日、御社にお伺いします。', '', 'ashita, onsha ni o-ukagai shimasu.', 'I will visit your company tomorrow.'] },
          { h: 'お + 召し上がる + になる', t: 'green', s: ['どうぞお召し上がりください。', '', 'dōzo o-meshiagari kudasai.', 'Please, help yourself.'] }],
          note: 'Double in form, but fine to use. The single forms (伺います, 召し上がって) are fine too.' } },
      { at: ['# マニュアル敬語 · service-counter phrases', 'よろしかったでしょうか → よろしいでしょうか', 'こちらのほうお持ちしました → こちらをお持ちしました', '1,000円からお預かりします → 1,000円お預かりします'],
        head: ['マニュアル敬語', 'まにゅあるけいご', 'manyuaru keigo', 'service-counter phrases'],
        say: 'You will hear these at shops and restaurants every day. Many people find them odd, so use the cleaner form at work.',
        v: 'pairs', d: { items: [
          [['ご注文は以上でよろしかったでしょうか。', '', 'go-chūmon wa ijō de yoroshikatta deshō ka.'], ['ご注文は以上でよろしいでしょうか。', '', 'go-chūmon wa ijō de yoroshii deshō ka.'], 'The order is <b>now</b>: no past tense needed.'],
          [['こちらのほうお持ちしました。', '', 'kochira no hō o-mochi shimashita.'], ['こちらをお持ちしました。', '', 'kochira o o-mochi shimashita.'], 'ほう (“direction”) adds nothing here.'],
          [['1,000円からお預かりします。', '', 'sen-en kara o-azukari shimasu.'], ['1,000円お預かりします。', '', 'sen-en o-azukari shimasu.'], 'から is not needed: you simply receive 1,000 yen.']] } },
      { at: ['# Respect aimed at the wrong person', 'Humble forms are for your side only', 'お客様がお待ちしております → お待ちになっています'],
        head: ['敬意の向き', 'けいいのむき', 'keii no muki', 'which way respect points'],
        say: 'The commonest real error: a <b>humble</b> form for the customer’s action. お待ちする lowers the waiter, so it cannot be the guest.',
        v: 'flow', d: { from: ['お客様がお待ちしております。', '', 'o-kyakusama ga o-machi shite orimasu.', '✗ lowers the guest'], fh: 'humble form · wrong person',
          via: ['their action → sonkeigo', 'raise, do not lower'], to: ['お客様がお待ちになっています。', '', 'o-kyakusama ga o-machi ni natte imasu.', 'The customer is waiting.'], t: 'green',
          chips: ['お〜する = my action', 'お〜になる = their action'] } },
      { at: ['ご利用できます → ご利用になれます / ご利用いただけます'], head: ['ご利用できます？', 'ごりようできます？', 'go-riyō dekimasu?', 'can the customer use it?'],
        say: '<b>ご利用できます</b> is built on humble ご〜する. For the customer, use <b>ご利用になれます</b> or <b>ご利用いただけます</b>.',
        v: 'cards', d: { items: [
          { h: '✗ humble base', t: 'red', s: ['このカードはご利用できません。', '', 'kono kādo wa go-riyō dekimasen.', 'This card cannot be used.'] },
          { h: '✓ sonkeigo', t: 'green', s: ['このカードはご利用になれません。', '', 'kono kādo wa go-riyō ni naremasen.', 'You cannot use this card.'] },
          { h: '✓ receiving', t: 'green', s: ['このカードはご利用いただけません。', '', 'kono kādo wa go-riyō itadakemasen.', 'We cannot accept this card.'] }] } },
      { at: ['Humble forms are for your side only'], head: ['自分側に尊敬語？', 'じぶんがわにそんけいご？', 'jibungawa ni sonkeigo?', 'sonkeigo for your own side?'],
        say: 'And the mirror error: <b>sonkeigo</b> for your own side, or humble verbs made “respectful” with られる.',
        v: 'pairs', d: { items: [
          [['弊社の森がおっしゃっていました。', '', 'heisha no Mori ga osshatte imashita.'], ['弊社の森が申しておりました。', '', 'heisha no Mori ga mōshite orimashita.'], 'Mori is on your side: <b>申す</b>, not おっしゃる.'],
          [['佐伯様が参られました。', '', 'Saeki-sama ga mairaremashita.'], ['佐伯様がいらっしゃいました。', '', 'Saeki-sama ga irasshaimashita.'], '参る is humble; adding られる does not make it respectful.']] } },
      { at: ['# Three checks', '- Whose action is it?', '- Only one layer of respect?', '- Any extra words (から, ほう, よろしかった)?'], head: ['三つのチェック', 'みっつのちぇっく', 'mittsu no chekku', 'three checks'],
        say: 'Before you send or say it, run <b>three checks</b>. They catch almost every keigo error in this lesson.',
        v: 'cards', d: { items: [
          { h: 'whose action?', num: '1', t: 'purple', big: '誰の動作？', n: 'theirs → sonkeigo · mine → humble' },
          { h: 'one layer?', num: '2', t: 'amber', big: '一つだけ？', n: 'no られる on top of おっしゃる, ご覧になる' },
          { h: 'extra words?', num: '3', t: 'blue', big: 'から・ほう？', n: 'drop から, のほう, よろしかった' }] } },
      { at: ['- One layer, aimed at the right person'], head: ['やってみよう', '', 'yatte miyō', 'your turn'], wait: 5400,
        say: 'Try it: write the clean form.',
        v: 'gap', d: { items: [
          ['部長は何と', 'おっしゃいました', 'か。', 'ぶちょうはなんと＿＿か。', 'buchō wa nan to ___ ka.', 'What did the department head say?'],
          ['お客様がロビーでお待ちに', 'なっています', '。', 'おきゃくさまがろびーでおまちに＿＿。', 'o-kyakusama ga robī de o-machi ni ___.', 'The customer is waiting in the lobby.'],
          ['ご注文は以上で', 'よろしい', 'でしょうか。', 'ごちゅうもんはいじょうで＿＿でしょうか。', 'go-chūmon wa ijō de ___ deshō ka.', 'Will that be all for your order?']] } }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'kdd-apology-size': {
      facts: [['申し訳ございません', 'Standard apology for real trouble caused to a client'], ['ご迷惑をおかけし', '“Having caused you trouble”: names the impact'],
        ['確認不足', 'Not checking enough: a common way to own a mistake'], ['お詫び申し上げます', 'Formal written or public apology']],
      pitfalls: ['Explaining the cause before apologising.', 'Promising to “be careful” instead of naming a concrete change.', 'Using すみません for a mistake that cost the client money or time.'],
      uses: ['Invoice and data errors.', 'Late deliveries.', 'Missed meetings or deadlines.'],
      interview: [{ q: 'What are the four parts of a good work apology in Japanese?', a: 'Apologise first (申し訳ございません), own the cause (こちらの確認不足でした), give the fix with a time (本日中に再送いたします), and a concrete prevention step (今後は二名で確認いたします).' }]
    },
    'kdd-saying-no': {
      facts: [['あいにく', 'Unfortunately: bad timing, nobody’s fault'], ['いたしかねます', 'Humble and firm “we are unable to”'],
        ['見送らせていただきます', '“We will pass this time”: a clear, polite no'], ['〜でしたら可能です', 'Offers a smaller yes']],
      pitfalls: ['A flat できません with no cushion or reason.', '前向きに検討いたします when the answer is already no.', 'Writing いたしかねません, which means the opposite.'],
      uses: ['Delivery date and price requests.', 'Declining proposals from vendors.', 'Turning down invitations politely (せっかくですが).'],
      interview: [{ q: 'A client asks for a 10% discount you cannot give. How do you answer?', a: 'Cushion, reason, polite cannot, another way: 大変恐縮ですが、原価の状況により、10%のお値引きはいたしかねます。数量を増やしていただけましたら、5%でしたら可能ですが、いかがでしょうか。' }]
    },
    'kdd-double-keigo': {
      facts: [['二重敬語', 'Two respect layers on one word, e.g. おっしゃられる'], ['敬語の指針 (2007)', 'Government keigo guidelines; accept a few customary double forms such as お伺いする'],
        ['マニュアル敬語', 'Stock service phrases such as よろしかったでしょうか'], ['ご利用になれます', 'Correct “you can use it”, instead of ご利用できます']],
      pitfalls: ['Adding られる to verbs that are already respectful.', 'Using humble お〜する for a customer’s action.', 'Using sonkeigo for your own colleague in front of a client.'],
      uses: ['Checking customer emails and website text.', 'Training new staff on phone scripts.', 'Reviewing notices and signs (ご利用いただけます).'],
      interview: [{ q: 'What is wrong with お客様がお待ちしております?', a: 'お待ちする is humble, so it lowers the customer. Their action needs sonkeigo: お客様がお待ちになっています (or お待ちです).' }]
    }
  });
})();
