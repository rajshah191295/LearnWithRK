/* Keigo Deep Dive track: Real world lessons (level 'pro'): three cases from Japanese work life — a first visit
 * to a client, a late delivery apologised for by phone and email, an angry customer on a support line.
 * Uses the stage engine window.TKDD from core.js (loaded first).
 * Japanese is shown with a reading (Hepburn romaji with macrons; kana for headings) and an English meaning.
 * Every dialogue and email is original, written for this track. Business-card and seating customs are common
 * practice, and they vary by company.
 * People and companies (Aoba Logistics, Kawase Foods, Midorino Online) and every figure are fictional.
 * CSS: core.css (shared) + realworld.css (every class and id starts with tkeigodeepd-). */
(function () {
  'use strict';
  var T = window.TKDD;
  if (!T) throw new Error('keigo-deep-dive realworld: core.js must load first');
  var lesson = T.lesson, fail = T.fail, C = T.CAST;
  var S = [];

  /* ======================= 1. Case: first visit to a client ======================= */
  var RECEP = ['受付', '川瀬フーズ', 'green', 0, 1];
  var ALEX = C.alex.concat([0, 0]), MORI = [C.mori[0], C.mori[1], C.mori[2], 1, 0], SAEKI = C.saeki.concat([0, 1]);
  S.push(lesson({
    level: 'pro', key: 'p1', id: 'kdd-first-visit', title: 'ケース:お客様への初訪問', pillar: 'ケース', file: 'first-visit.md',
    tag: 'アレックスと森部長が川瀬フーズを初めて訪問します。受付、<b>名刺交換</b>、上司を<b>謙譲語で</b>紹介すること、そしてお礼。',
    moral: 'アポイント、名刺、自分側は謙譲で紹介、時間へのお礼',
    code: [
      '# ケース · 川瀬フーズへの初訪問',
      'アレックスと森(青葉ロジスティクス)が佐伯様を訪ねる',
      '',
      '# 受付で',
      '本日14時に佐伯様とお約束をいただいております',
      '',
      '# 名刺交換',
      '- 立って相手に向き合う',
      '- Hold the card with both hands, text facing them',
      '- 会社名と名前を言う。ふつうは訪問した側から先に渡す',
      '- 受け取るとき:頂戴いたします',
      '- 会議中は相手の名刺を机の上に置いておく',
      '',
      '# 上司を紹介する',
      'こちらは弊社部長の森でございます',
      '',
      '# 席',
      '上座 kamiza · ドアから遠い、お客様の席',
      '下座 shimoza · ドアに近い、迎える側の席',
      '席を案内されるまで待つ',
      '',
      '# 始めと終わり',
      '本日はお時間をいただき、ありがとうございます',
      '今後ともよろしくお願いいたします',
      '',
      '# まとめ',
      '- アポイント、名刺、謙譲での紹介、お礼'
    ],
    cast: [ALEX, RECEP, MORI, SAEKI],
    steps: [
      { at: ['# ケース · 川瀬フーズへの初訪問', 'アレックスと森(青葉ロジスティクス)が佐伯様を訪ねる', '# 受付で', '本日14時に佐伯様とお約束をいただいております'],
        head: ['受付で', 'うけつけで', 'uketsuke de', '受付で'],
        say: '受付では、会社名、名前、<b>時間</b>、<b>誰と</b>会うかを伝えます。お約束をいただいております = アポイントがあります。',
        v: 'talk', d: { fresh: 2, lines: [
          [0, ['青葉ロジスティクスのアレックスと申します。本日14時に佐伯様とお約束をいただいております。', '', 'Aoba Rojisutikusu no Arekkusu to mōshimasu. honjitsu jūyo-ji ni Saeki-sama to o-yakusoku o itadaite orimasu.', '青葉ロジスティクスのアレックスです。14時に佐伯様と約束があります。']],
          [1, ['青葉ロジスティクスのアレックス様ですね。少々お待ちくださいませ。', '', 'Aoba Rojisutikusu no Arekkusu-sama desu ne. shōshō o-machi kudasaimase.', '青葉ロジスティクスのアレックス様ですね。少々お待ちください。']]] } },
      { at: ['# 名刺交換', '- 立って相手に向き合う', '- Hold the card with both hands, text facing them', '- 会社名と名前を言う。ふつうは訪問した側から先に渡す'],
        head: ['名刺交換', 'めいしこうかん', 'meishi kōkan', '名刺交換'],
        say: '名刺交換はあいさつの一部です。ふつうは訪問した側から先に、立って、両手で、文字を相手に向けて渡します。',
        v: 'cards', d: { cols: 4, items: [
          { h: '立つ', num: '1', t: 'blue', big: '立つ', n: '机越しや座ったままではしない' },
          { h: '両手で', num: '2', t: 'green', big: '両手で', n: '文字を相手に向ける' },
          { h: '名乗る', num: '3', t: 'amber', big: '名乗る', n: '会社名、それから名前' },
          { h: '机の上の名刺', num: '4', t: 'purple', big: '机の上', n: '会議中、ポケットにはしまわない' }] } },
      { at: ['- 会社名と名前を言う。ふつうは訪問した側から先に渡す', '- 受け取るとき:頂戴いたします'], head: ['名刺を渡す・受け取る', 'めいしをわたす・うけとる', 'meishi o watasu · uketoru', '渡す・受け取る'],
        say: 'アレックスは名乗りながら名刺を渡し、佐伯さんも名刺を渡します。アレックスは謙譲の「ありがたく受け取ります」、<b>頂戴いたします</b> で受け取ります。',
        v: 'talk', d: { fresh: 3, lines: [
          [0, ['青葉ロジスティクスのアレックスと申します。よろしくお願いいたします。', '', 'Aoba Rojisutikusu no Arekkusu to mōshimasu. yoroshiku onegai itashimasu.', '青葉ロジスティクスのアレックスです。よろしくお願いします。']],
          [3, ['川瀬フーズの佐伯と申します。よろしくお願いいたします。', '', 'Kawase Fūzu no Saeki to mōshimasu. yoroshiku onegai itashimasu.', '川瀬フーズの佐伯です。よろしくお願いします。']],
          [0, ['頂戴いたします。', 'ちょうだいいたします。', 'chōdai itashimasu.', 'ありがとうございます。(ありがたく受け取ります)'], 'hap']] } },
      { at: ['# 上司を紹介する', 'こちらは弊社部長の森でございます'], head: ['上司を紹介する', 'じょうしをしょうかいする', 'jōshi o shōkai suru', '上司を紹介する'],
        say: '今度はアレックスがお客様に自分の上司を紹介します。森は<b>アレックス側</b>なので、役職を先に、呼び捨て、でございます。',
        v: 'zones', d: { left: ['ウチ · 青葉ロジスティクス', [C.alex, C.mori]], right: ['ソト · 川瀬フーズ', [C.saeki]], mid: ['相手を上げる →', '← 自分を下げる'], t: 'amber',
          s: ['こちらは弊社部長の森でございます。', '', 'kochira wa heisha buchō no Mori de gozaimasu.', 'こちらは弊社の部長、森です。'] } },
      { at: ['本日はお時間をいただき、ありがとうございます'], head: ['お礼から始める', 'おれいからはじめる', 'o-rei kara hajimeru', 'お礼から始める'],
        say: '森は佐伯さんに<b>時間</b>をとってもらったお礼を言い、佐伯さんは<b>遠くから来てくれた</b>お礼を言います。お互いに相手を上げています。',
        v: 'talk', d: { fresh: 2, lines: [
          [2, ['森でございます。本日はお時間をいただき、ありがとうございます。', '', 'Mori de gozaimasu. honjitsu wa o-jikan o itadaki, arigatō gozaimasu.', '森です。本日はお時間をありがとうございます。']],
          [3, ['こちらこそ、遠いところをお越しいただき、ありがとうございます。', '', 'kochira koso, tōi tokoro o o-koshi itadaki, arigatō gozaimasu.', '遠いところをありがとうございます。'], 'hap']] } },
      { at: ['# 席', '上座 kamiza · ドアから遠い、お客様の席', '下座 shimoza · ドアに近い、迎える側の席', '席を案内されるまで待つ'],
        head: ['上座と下座', 'かみざとしもざ', 'kamiza to shimoza', '上座'],
        say: '席にも順位があります。お客様にはふつう<b>ドアから遠い</b>席をすすめます。案内を待ちましょう。ホストが 奥へどうぞ と言います。',
        v: 'rows', d: { cols: ['席', '場所', '座る人'], ct: ['purple', 'gray', 'blue'], w: '200px 1fr 1fr', rows: [
          [['上座', 'kamiza'], 'ドアから遠い', 'お客様、役職の高い人から'],
          [['下座', 'shimoza'], 'ドアに近い', '迎える側、若手ほどドア寄り'],
          [['奥へどうぞ', 'oku e dōzo'], 'ホストの合図', '「どうぞ奥の席へ」']] } },
      { at: ['本日はお時間をいただき、ありがとうございます'], head: ['本題へ', 'ほんだいへ', 'hondai e', '本題へ'],
        say: 'アレックスは謙譲の <b>ご説明いたします</b> で本題に入ります。説明するのは自分側の動作だからです。',
        v: 'talk', d: { fresh: 2, lines: [
          [0, ['本日は、新しい配送プランについてご説明いたします。', '', 'honjitsu wa, atarashii haisō puran ni tsuite go-setsumei itashimasu.', '本日は新しい配送プランについて説明します。']],
          [3, ['はい、よろしくお願いします。', '', 'hai, yoroshiku onegai shimasu.', 'はい、お願いします。']]] } },
      { at: ['今後ともよろしくお願いいたします', '- 受け取るとき:頂戴いたします', 'こちらは弊社部長の森でございます'], head: ['よくある間違い', 'よくあるまちがい', 'yoku aru machigai', 'よくある間違い'],
        say: '初訪問でよくある間違い二つ:自分の上司を上げることと、名刺を受け取るときのくだけた一言です。',
        v: 'pairs', d: { items: [
          [['森部長がご説明なさいます。', '', 'Mori-buchō ga go-setsumei nasaimasu.'], ['部長の森がご説明いたします。', '', 'buchō no Mori ga go-setsumei itashimasu.'], '上司は<b>自分側</b>:謙譲の いたします。'],
          [['(名刺を受け取って) どうも。', '', 'dōmo.'], ['頂戴いたします。', '', 'chōdai itashimasu.'], '名刺は両手で受け取り、<b>頂戴いたします</b> と言います。']] } },
      { at: ['# 始めと終わり', '今後ともよろしくお願いいたします', '- アポイント、名刺、謙譲での紹介、お礼'], head: ['締めくくり', 'しめくくり', 'shimekukuri', '訪問を締めくくる'],
        say: '一日のお礼と <b>今後とも</b>(これからも)で締めます。初訪問の本当の目的は関係づくりです。',
        v: 'talk', d: { fresh: 2, lines: [
          [2, ['本日はありがとうございました。今後ともよろしくお願いいたします。', '', 'honjitsu wa arigatō gozaimashita. kongo tomo yoroshiku onegai itashimasu.', '本日はありがとうございました。今後ともよろしくお願いします。']],
          [3, ['こちらこそ、よろしくお願いいたします。', '', 'kochira koso, yoroshiku onegai itashimasu.', 'こちらこそ、ありがとうございました。'], 'hap']] } }
    ]
  }));

  /* ======================= 2. Case: a late delivery ======================= */
  var ORDERED = 1200, DELIVERED = 1000, LATE = ORDERED - DELIVERED;
  if (LATE !== 200) fail('kdd-late-delivery', 'numbers drifted');
  var N = function (n) { return n.toLocaleString('en-US'); };
  var LMAIL_KEYS = {
    sub: ['件名 · けんめい', 'amber', '【お詫び】で最初に開いてもらう'],
    apo: ['お詫び', 'red', 'お詫びが最初'],
    why: ['原因', 'gray', '自分側の事実として'],
    fx: ['対応', 'green', '何を、いつ'],
    pre: ['再発防止', 'blue', '具体的な変更'],
    end: ['結び', 'purple', '改めて正式にお詫び']
  };
  var LMAIL = [
    [['株式会社川瀬フーズ 購買部 佐伯様', '']],
    [['このたびは納品の遅延により、', 'apo']],
    [['大変ご迷惑をおかけしております。', 'apo']],
    [['原因は弊社倉庫のシステム不具合です。', 'why']],
    [['残りの200ケースは12月6日午前に', 'fx']],
    [['お届けいたします。', 'fx']],
    [['出荷前の数量確認を二名体制にいたしました。', 'pre']],
    [['重ねて深くお詫び申し上げます。', 'end']]
  ];
  if (LMAIL[4][0][0].indexOf(String(LATE)) < 0) fail('kdd-late-delivery', 'email number drifted');
  var lmail = function (on) {
    return { mail: '宛先:川瀬フーズ', title: '件名：<span class="tkeigodeepd-mk amber' + (on.indexOf('sub') >= 0 ? ' tkeigodeepd-on' : '') + '">【お詫び】12月5日納品分の遅延について</span>',
      lines: LMAIL, keys: LMAIL_KEYS, on: on };
  };
  S.push(lesson({
    level: 'pro', key: 'p2', id: 'kdd-late-delivery', title: 'ケース:納品の遅れ', pillar: 'ケース', file: 'late-delivery.md',
    tag: '川瀬フーズは1,200ケースを注文しましたが、届いたのは1,000ケースだけ。アレックスは<b>まず電話</b>で事実と対応を伝え、その日のうちに<b>お詫び</b>メールを送ります。',
    moral: 'まず電話、事実と対応、その日のうちに文書でお詫び、本当の再発防止策',
    code: [
      '# ケース · 200ケースが遅れる',
      '注文 1,200ケース · 納品 1,000 · 遅れ 200',
      '原因:倉庫のシステム不具合(自分側)',
      '',
      '# 1 まず電話、すぐに',
      '大変ご迷惑をおかけしており、誠に申し訳ございません',
      '',
      '# 2 事実と対応',
      'おっしゃるとおりです · おっしゃる通りです',
      '残りの200ケースは明日午前中にお届けいたします',
      '',
      '# 3 その日のうちにメール',
      '件名：【お詫び】12月5日納品分の遅延について',
      '',
      '# 4 本当の再発防止策',
      '出荷前の数量確認を二名体制にいたしました',
      '',
      '# まとめ',
      '- まず電話、期限つきの対応、その日のうちにメール、本当の変更'
    ],
    cast: [C.alex, C.saeki],
    steps: [
      { at: ['# ケース · 200ケースが遅れる', '注文 1,200ケース · 納品 1,000 · 遅れ 200', '原因:倉庫のシステム不具合(自分側)'],
        head: ['何が起きたか', 'なにがおきたか', 'nani ga okita ka', '起きたこと'],
        say: 'まず事実から。川瀬フーズは店頭キャンペーン用に<b>' + N(ORDERED) + '</b>ケースを注文し、<b>' + N(DELIVERED) + '</b>ケースが届き、<b>' + N(LATE) + '</b>ケースが倉庫のシステム不具合で届いていません。',
        v: 'cards', d: { items: [
          { h: '注文', t: 'blue', big: N(ORDERED), n: 'ケース、12月5日納品分' },
          { h: '納品', t: 'green', big: N(DELIVERED), n: 'ケース、予定どおり' },
          { h: '遅れ', t: 'red', big: N(LATE), n: 'ケース、自社のミス' }] } },
      { at: ['# 1 まず電話、すぐに', '大変ご迷惑をおかけしており、誠に申し訳ございません'], head: ['まず電話で', 'まずでんわで', 'mazu denwa de', 'まず電話'],
        say: '悪い知らせは、お客様が気づく前に<b>まず電話</b>で。アレックスは相手を確認してから、最上段のお詫びをします。',
        v: 'talk', d: { fresh: 2, lines: [
          [0, ['川瀬フーズの佐伯様でいらっしゃいますか。青葉ロジスティクスのアレックスでございます。', '', 'Kawase Fūzu no Saeki-sama de irasshaimasu ka. Aoba Rojisutikusu no Arekkusu de gozaimasu.', '川瀬フーズの佐伯様ですか。青葉ロジスティクスのアレックスです。']],
          [0, ['このたびは納品の遅れで大変ご迷惑をおかけしており、誠に申し訳ございません。', '', 'kono tabi wa nōhin no okure de taihen go-meiwaku o okake shite ori, makoto ni mōshiwake gozaimasen.', '納品の遅れで大変なご迷惑をおかけし、心からお詫びします。']]] } },
      { at: ['# 2 事実と対応', 'おっしゃるとおりです · おっしゃる通りです'], head: ['相手の言葉を受け止める', 'あいてのことばをうけとめる', 'aite no kotoba o uketomeru', '相手の言葉を受け止める'],
        say: '佐伯さんは困っています。アレックスはまず<b>同意し</b>(おっしゃるとおりです)、それから原因を自分側の事実として伝えます。',
        v: 'talk', d: { fresh: 2, lines: [
          [1, ['店頭に並べる予定だったので、本当に困っています。', '', 'tentō ni naraberu yotei datta node, hontō ni komatte imasu.', '店頭に並べる予定だったので、本当に困っています。'], 'sad'],
          [0, ['おっしゃるとおりです。原因は弊社倉庫のシステム不具合でございます。', '', 'ossharu tōri desu. gen’in wa heisha sōko no shisutemu fuguai de gozaimasu.', 'おっしゃる通りです。原因は弊社倉庫のシステムの不具合です。']]] } },
      { at: ['残りの200ケースは明日午前中にお届けいたします'], head: ['対応を約束する', 'たいおうをやくそくする', 'taiō o yakusoku suru', '対応を約束する'],
        say: '次に<b>時間</b>つきの対応と、終わったら改めて電話するという約束です。',
        v: 'talk', d: { fresh: 3, lines: [
          [0, ['残りの200ケースは、明日の午前中にお届けいたします。', '', 'nokori no nihyaku kēsu wa, ashita no gozen-chū ni o-todoke itashimasu.', '残りの200ケースは明日の午前中にお届けします。']],
          [1, ['必ずお願いしますね。', '', 'kanarazu onegai shimasu ne.', '必ずお願いします。']],
          [0, ['承知いたしました。お届け後、改めてご連絡いたします。', '', 'shōchi itashimashita. o-todoke go, aratamete go-renraku itashimasu.', '承知しました。お届け後、改めてご連絡します。']]] } },
      { at: ['# 3 その日のうちにメール', '件名：【お詫び】12月5日納品分の遅延について'], head: ['お詫びメール', 'おわびめーる', 'owabi mēru', 'お詫びメール'],
        say: '同じ日のうちに<b>文書で</b>。件名は【お詫び】で始めて最初に開いてもらい、本文もお詫びから始めます。',
        v: 'board', d: lmail(['sub', 'apo']) },
      { at: ['# 4 本当の再発防止策', '出荷前の数量確認を二名体制にいたしました'], head: ['原因・対応・再発防止', 'げんいん・たいおう・さいはつぼうし', 'gen’in · taiō · saihatsu bōshi', '原因、対応、再発防止'],
        say: '次に原因、日付つきの対応、そして<b>再発防止</b>策。最後にもう一度正式にお詫びします。',
        v: 'board', d: lmail(['why', 'fx', 'pre', 'end']) },
      { at: ['# まとめ', '- まず電話、期限つきの対応、その日のうちにメール、本当の変更'], head: ['時系列', 'じけいれつ', 'jikeiretsu', '時系列'],
        say: 'スピードもお詫びの一部です。問題の発見から確認の電話まで、対応全体が約一日に収まります。',
        v: 'rows', d: { cols: ['日時', 'アレックスがすること'], ct: ['gray', 'purple'], w: '170px 1fr', rows: [
          ['5日 · 10:00', '200ケースの不足に気づく'],
          ['5日 · 10:15', '佐伯様に電話:お詫び、原因、対応'],
          ['5日 · 12:00', '【お詫び】メールを送る'],
          ['6日 · 午前', '200ケースが届く'],
          ['6日 · 13:00', '確認の電話を入れる']] } },
      { at: ['原因:倉庫のシステム不具合(自分側)', '出荷前の数量確認を二名体制にいたしました'], head: ['よくある間違い', 'よくあるまちがい', 'yoku aru machigai', 'よくある間違い'],
        say: '間違いは二つ:人ごとのようにシステムのせいにすることと、本当の変更ではなく曖昧な約束をすることです。',
        v: 'pairs', d: { items: [
          [['システムのせいで遅れました。', '', 'shisutemu no sei de okuremashita.'], ['弊社システムの不具合により、遅延が発生いたしました。', '', 'heisha shisutemu no fuguai ni yori, chien ga hassei itashimashita.'], '<b>自社の</b>システムです。事実として認めましょう。'],
          [['今後は気をつけます。', '', 'kongo wa ki o tsukemasu.'], ['出荷前の数量確認を二名体制にいたしました。', '', 'shukka mae no sūryō kakunin o nimei taisei ni itashimashita.'], '「気をつけます」ではなく<b>具体的な策</b>を。']] } },
      { at: ['- まず電話、期限つきの対応、その日のうちにメール、本当の変更'], head: ['四つの要素', 'よっつのようそ', 'yottsu no yōso', 'このケースでの四つの要素'],
        say: '上級レベルで学んだお詫びの四つの要素を、実際のケースで。',
        v: 'cards', d: { cols: 4, items: [
          { h: '謝る', num: '1', t: 'red', s: ['誠に申し訳ございません', '', 'makoto ni mōshiwake gozaimasen'] },
          { h: '認める', num: '2', t: 'gray', s: ['弊社倉庫の不具合', '', 'heisha sōko no fuguai'] },
          { h: '直す', num: '3', t: 'green', s: ['明日午前にお届け', '', 'ashita gozen ni o-todoke'] },
          { h: '防ぐ', num: '4', t: 'blue', s: ['二名体制で確認', '', 'nimei taisei de kakunin'] }] } }
    ]
  }));

  /* ======================= 3. Case: an angry customer on the phone ======================= */
  var ORDER_NO = 'A-2041', SIZE_ORDERED = 26.5, SIZE_SENT = 27;
  if (SIZE_ORDERED === SIZE_SENT) fail('kdd-angry-customer', 'sizes must differ');
  var AGENT = ['アレックス', 'ミドリノオンライン · サポート', 'blue', 0, 0], CUST = ['石田さん', 'お客様', 'amber', 0, 1];
  S.push(lesson({
    level: 'pro', key: 'p3', id: 'kdd-angry-customer', title: 'ケース:電話で怒っているお客様', pillar: 'ケース', file: 'angry-customer.md',
    tag: '石田さんはネットショップで26.5cmの靴を注文しましたが、27cmが届きました。サポート窓口のアレックスは<b>話を聞き</b>、迷惑をかけたことを謝り、<b>確認し</b>、対応し、正直にエスカレーションします。',
    moral: '聞く、迷惑を謝る、確認する、対応する、正直にエスカレーションする',
    code: [
      '# ケース · 違うサイズが届いた',
      '電話の相手:ネットショップのお客様、石田さん',
      '26.5cmを注文、27cmが届いた · 注文番号 A-2041',
      '',
      '# 1 聞いて受け止める',
      'さようでございますか · そうですか(改まった言い方)',
      'ご不便をおかけし、申し訳ございません',
      '',
      '# 2 事実を確認する',
      'ご注文番号をお伺いしてもよろしいでしょうか',
      '',
      '# 3 対応を示す',
      '正しいサイズを本日発送いたします',
      'お手元の商品は着払いでご返送いただけますでしょうか',
      '',
      '# 4 自分で決められないとき',
      '私の一存では決めかねます',
      '上の者に確認し、本日中に折り返しご連絡いたします',
      '',
      '# 5 気持ちよく締める',
      '貴重なご意見をありがとうございます',
      '',
      '# まとめ',
      '- 聞く、謝る、確認する、対応する、正直にエスカレーション'
    ],
    cast: [AGENT, CUST],
    steps: [
      { at: ['# ケース · 違うサイズが届いた', '電話の相手:ネットショップのお客様、石田さん', '# 1 聞いて受け止める', 'さようでございますか · そうですか(改まった言い方)', 'ご不便をおかけし、申し訳ございません'],
        head: ['受け止める', 'うけとめる', 'uketomeru', '聞いて受け止める'],
        say: 'お客様は怒っています。アレックスはまだ反論も説明もせず、受け止めて(<b>さようでございますか</b>)、<b>迷惑</b>をかけたことを謝ります。',
        v: 'talk', d: { fresh: 2, lines: [
          [1, ['届いた靴のサイズが違うんですけど！', '', 'todoita kutsu no saizu ga chigau n desu kedo!', '届いた靴のサイズが違うんですけど!'], 'sad'],
          [0, ['さようでございますか。ご不便をおかけし、大変申し訳ございません。', '', 'sayō de gozaimasu ka. go-fuben o okake shi, taihen mōshiwake gozaimasen.', 'そうですか。ご不便をおかけして本当に申し訳ありません。']]] } },
      { at: ['さようでございますか · そうですか(改まった言い方)'], head: ['相づち', 'あいづち', 'aizuchi', '相づち'],
        say: '電話では、沈黙は聞いていないように聞こえます。短い<b>相づち</b>で、ちゃんと聞いていることを伝えます。',
        v: 'cards', d: { items: [
          { h: 'はい、聞いています', t: 'blue', big: 'はい', n: 'hai · 短く、こまめに' },
          { h: 'そうですか(改まった言い方)', t: 'green', big: 'さようでございますか', n: 'sayō de gozaimasu ka' },
          { h: 'おっしゃる通り', t: 'purple', big: 'おっしゃるとおりです', n: 'ossharu tōri desu · 相手が正しいときに' }] } },
      { at: ['# 2 事実を確認する', 'ご注文番号をお伺いしてもよろしいでしょうか', '26.5cmを注文、27cmが届いた · 注文番号 A-2041'], head: ['事実を確認する', 'じじつをかくにんする', 'jijitsu o kakunin suru', '事実を確認する'],
        say: '次に事実:<b>注文番号</b>を聞き、何があったかを復唱して、理解したことを伝えます。',
        v: 'talk', d: { fresh: 3, lines: [
          [0, ['恐れ入りますが、ご注文番号をお伺いしてもよろしいでしょうか。', '', 'osoreirimasu ga, go-chūmon bangō o o-ukagai shite mo yoroshii deshō ka.', '恐れ入りますが、注文番号を教えていただけますか。']],
          [1, ['A-2041です。', '', 'ē, ni-zero-yon-ichi desu.', 'A-2041です。']],
          [0, ['A-2041、26.5センチのご注文で、27センチが届いたということですね。', '', '… nijūroku-ten-go senchi no go-chūmon de, nijūnana senchi ga todoita to iu koto desu ne.', '注文番号A-2041で、26.5cmを注文し、27cmが届いたということですね。']]] } },
      { at: ['# 3 対応を示す', '正しいサイズを本日発送いたします', 'お手元の商品は着払いでご返送いただけますでしょうか'], head: ['解決策', 'かいけつさく', 'kaiketsusaku', '対応'],
        say: 'すぐに対応を示します。正しいサイズを<b>今日</b>送り、間違った靴は<b>お店の負担で</b>返送してもらいます(着払い = 受け取る側が送料を払う)。',
        v: 'talk', d: { fresh: 2, lines: [
          [0, ['正しいサイズを本日発送いたします。', '', 'tadashii saizu o honjitsu hassō itashimasu.', '正しいサイズを今日発送します。']],
          [0, ['お手元の商品は、着払いでご返送いただけますでしょうか。', '', 'o-temoto no shōhin wa, chakubarai de go-hensō itadakemasu deshō ka.', 'お手元の靴を、送料こちら負担で返送していただけますか。']]] } },
      { at: ['# 4 自分で決められないとき', '私の一存では決めかねます', '上の者に確認し、本日中に折り返しご連絡いたします'], head: ['判断できないとき', 'はんだんできないとき', 'handan dekinai toki', '判断できないとき'],
        say: '石田さんが補償を求めます。アレックスは一人では決められないので、そう<b>正直に</b>伝え、誰が決めるかを言い、<b>時間</b>を約束します。',
        v: 'talk', d: { fresh: 2, lines: [
          [1, ['時間を無駄にしたんだから、何かしてもらえないんですか。', '', 'jikan o muda ni shita n da kara, nanika shite moraenai n desu ka.', '時間を無駄にしたんだから、何かしてもらえないんですか。'], 'sad'],
          [0, ['お気持ちはごもっともです。私の一存では決めかねますので、上の者に確認し、本日中に折り返しご連絡いたします。', '', 'o-kimochi wa gomottomo desu. watakushi no ichizon de wa kimekanemasu node, ue no mono ni kakunin shi, honjitsu-chū ni orikaeshi go-renraku itashimasu.', 'お気持ちはよくわかります。私一人では決められないので、上司に確認し、今日中に折り返し連絡します。']]] } },
      { at: ['上の者に確認し、本日中に折り返しご連絡いたします'], head: ['上の者', 'うえのもの', 'ue no mono', '自分の上司(謙譲)'],
        say: '「わかりません」が、はっきりした計画に変わります。<b>上の者</b> は、お客様に自分の上司を指す謙譲の言い方です。',
        v: 'flow', d: { from: ['わかりません。', '', 'wakarimasen.', 'わかりません。'], via: ['誰が · 何を · いつ', '壁ではなく計画'],
          to: ['上の者に確認し、本日中に折り返しご連絡いたします。', '', 'ue no mono ni kakunin shi, honjitsu-chū ni orikaeshi go-renraku itashimasu.', '上司に確認して、今日中に折り返し連絡します。'], t: 'green',
          chips: ['上の者 = 自分の上司(謙譲)', '本日中 = 今日中、時間の約束'] } },
      { at: ['ご不便をおかけし、申し訳ございません', 'ご注文番号をお伺いしてもよろしいでしょうか'], head: ['よくある間違い', 'よくあるまちがい', 'yoku aru machigai', 'よくある間違い'],
        say: '怒りの電話をクレームに変えてしまう二つの間違い:お客様を責めることと、上司をくだけて呼ぶことです。',
        v: 'pairs', d: { items: [
          [['お客様の勘違いだと思います。', '', 'o-kyakusama no kanchigai da to omoimasu.'], ['念のため、ご注文内容を一緒に確認させていただけますか。', '', 'nen no tame, go-chūmon naiyō o issho ni kakunin sasete itadakemasu ka.'], 'お客様が間違っていても<b>一緒に確認</b>します。決して責めません。'],
          [['上司の森さんに聞いてみます。', '', 'jōshi no Mori-san ni kiite mimasu.'], ['上の者に確認いたします。', '', 'ue no mono ni kakunin itashimasu.'], 'お客様には、上司は<b>上の者</b>、動詞は謙譲語で。']] } },
      { at: ['# 5 気持ちよく締める', '貴重なご意見をありがとうございます'], head: ['感謝で締める', 'かんしゃでしめる', 'kansha de shimeru', 'お礼で締める'],
        say: '知らせてくれたことに<b>お礼</b>を言い、改善を約束して締めます。話を聞いてもらえたお客様は、お客様であり続けることが多いです。',
        v: 'talk', d: { fresh: 2, lines: [
          [0, ['貴重なご意見をありがとうございます。今後このようなことがないよう努めてまいります。', '', 'kichō na go-iken o arigatō gozaimasu. kongo kono yō na koto ga nai yō tsutomete mairimasu.', 'お知らせいただきありがとうございます。今後このようなことがないよう努めます。']],
          [1, ['わかりました。じゃあ、連絡を待っています。', '', 'wakarimashita. jā, renraku o matte imasu.', 'わかりました。では、連絡を待っています。']]] } },
      { at: ['- 聞く、謝る、確認する、対応する、正直にエスカレーション'], head: ['やってみよう', '', 'yatte miyō', 'やってみよう'], wait: 5400,
        say: 'やってみよう:電話の大事な一言を完成させましょう。',
        v: 'gap', d: { items: [
          ['ご不便をおかけし、', '申し訳', 'ございません。', 'ごふべんをおかけし、＿＿ございません。', 'go-fuben o okake shi, ___ gozaimasen.', 'ご迷惑をおかけしてすみません。'],
          ['ご注文番号を', 'お伺い', 'してもよろしいでしょうか。', 'ごちゅうもんばんごうを＿＿してもよろしいでしょうか。', 'go-chūmon bangō o ___ shite mo yoroshii deshō ka.', '注文番号を伺ってもいいですか。'],
          ['', '上の者', 'に確認し、折り返しご連絡いたします。', '＿＿にかくにんし、おりかえしごれんらくいたします。', '___ ni kakunin shi, orikaeshi go-renraku itashimasu.', '上司に確認して、折り返し連絡します。']] } }
    ]
  }));
  /* the dialogue repeats the order data: check it did not drift */
  if ([ORDER_NO, String(SIZE_ORDERED), String(SIZE_SENT)].some(function (v) { return S[2].code.indexOf(v) < 0; })) fail('kdd-angry-customer', 'order data drifted');

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'kdd-first-visit': {
      facts: [['お約束をいただいております', 'We have an appointment (humble)'], ['頂戴いたします', 'Said when you receive a business card'],
        ['弊社部長の森でございます', 'Introducing your own boss to a client'], ['上座 / 下座', 'Seat of honour far from the door / seats near the door']],
      pitfalls: ['上司を 森部長 と尊敬語で紹介する。', '受け取った名刺をすぐにポケットにしまう。', 'Sitting down before the host shows you a seat.'],
      uses: ['初めての営業訪問。', 'お客様先でのプロジェクトのキックオフ会議。', '自社で来客を迎えるとき(自分は 下座 に)。'],
      interview: [{ q: '部長の森さんをお客様にどう紹介しますか?', a: 'こちらは弊社部長の森でございます。役職を名前の前に、さん はつけず、でございます。森は自分側だからです。' }]
    },
    'kdd-late-delivery': {
      facts: [['【お詫び】', 'Subject tag for an apology email'], ['ご迷惑をおかけし', 'Names the trouble you caused'],
        ['再発防止', 'Prevention of recurrence: the concrete change'], ['おっしゃるとおりです', 'You are quite right: accept the point first']],
      pitfalls: ['まずメールを送り、苦情が来たら電話する。', '変更ではなく「気をつけます」と約束する。', 'システムを他人のもののように話す。'],
      uses: ['物流や供給の遅れ。', 'ITベンダーのサービス障害。', '企業間取引での誤配や欠品。'],
      interview: [{ q: '日本のお客様への出荷が自社のミスで遅れました。まず何をしますか?', a: 'お客様が気づく前に電話します:謝り、原因を事実として伝え、期限つきで対応を示し、その日のうちに具体的な再発防止策を入れた【お詫び】メールを送ります。' }]
    },
    'kdd-angry-customer': {
      facts: [['さようでございますか', 'Formal “I see”: shows you are listening'], ['着払い', 'Shipping paid by the receiver; the shop pays for a return'],
        ['一存では決めかねます', 'I cannot decide that on my own'], ['上の者', 'Humble way to refer to your superior to a customer']],
      pitfalls: ['受け止める前に説明や弁解をする。', '承認できない補償を約束する。', '次の行動なしに わかりません と言う。'],
      uses: ['カスタマーサポート窓口やコールセンター。', 'ネット通販の返品。', '日本での接客・最前線の仕事すべて。'],
      interview: [{ q: 'お客様が、許されていない補償を求めています。何と言いますか?', a: '受け止めたうえで正直に、計画を伝えます:お気持ちはごもっともです。私の一存では決めかねますので、上の者に確認し、本日中に折り返しご連絡いたします。' }]
    }
  });
})();
