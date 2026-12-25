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
  if (SASE.filter(function (r) { return r[2].indexOf('させて') >= 0; }).length !== 1) fail('kdd-requests', 'ここで させて をとるのは する だけ');
  S.push(lesson({
    level: 'mid', key: 'm1', id: 'kdd-requests', title: '依頼と許可を求める表現', pillar: '依頼', file: 'requests.md',
    tag: 'お客様に何かをお願いする、何かをする許可を求める、そして <b>させていただく</b> は合う場面だけで使いましょう。',
    moral: 'クッション、理由、それからお願い。させていただく は本当の許可のときに',
    code: [
      '# 人に何かを頼む',
      '〜ていただけますか · …していただけますか(仕事の基本)',
      '〜ていただけないでしょうか · よりやわらか、大きなお願いに',
      'ご + 名詞 + いただけますか · 改まった言い方',
      '',
      '# 許可を求める',
      '〜てもよろしいでしょうか · …してもいいですか?',
      '〜させていただけますか · …させてもらえますか?',
      '',
      '# させていただく',
      'Use it when you act with their permission or for their benefit',
      '使いすぎると堅く、回りくどく聞こえる',
      '五段動詞は せて:読ませて(読まさせて ではない)',
      '',
      '# 依頼を組み立てる',
      'クッション + 理由 + お願い',
      '恐れ入りますが、社内確認のため、〜ていただけますか',
      '',
      '# まとめ',
      '- クッション、理由、お願い。させていただく は本当の許可のときだけ'
    ],
    cast: [C.alex, C.saeki],
    steps: [
      { at: ['# 人に何かを頼む', '〜ていただけますか · …していただけますか(仕事の基本)', '〜ていただけないでしょうか · よりやわらか、大きなお願いに', 'ご + 名詞 + いただけますか · 改まった言い方'],
        head: ['依頼の形', 'いらいのかたち', 'irai no katachi', '依頼の三つの形'],
        say: '仕事の依頼のほとんどは三つの形でまかなえます。どれも いただく で<b>好意を受ける</b>形です。',
        v: 'cards', d: { items: [
          { h: '仕事の基本', t: 'blue', s: ['書類を送っていただけますか。', '', 'shorui o okutte itadakemasu ka.', '書類を送ってもらえますか。'] },
          { h: 'よりやわらか · 大きなお願い', t: 'amber', s: ['締め切りを延ばしていただけないでしょうか。', '', 'shimekiri o nobashite itadakenai deshō ka.', '締め切りを延ばしてもらうことはできますか。'] },
          { h: '改まった言い方 · ご + 名詞', t: 'purple', s: ['会議にご出席いただけますか。', '', 'kaigi ni go-shusseki itadakemasu ka.', '会議に出席していただけますか。'] }] } },
      { at: ['〜ていただけないでしょうか · よりやわらか、大きなお願いに'], head: ['否定で聞く', 'ひていできく', 'hitei de kiku', '否定形で聞く'],
        say: '<b>否定形</b>で聞く(「〜していただけないか」)と、相手に断る余地が残ります。大きなお願いのときに使いましょう。',
        v: 'flow', d: { from: ['送っていただけますか。', '', 'okutte itadakemasu ka.', '送ってもらえますか。'], via: ['ない + でしょうか', 'よりやわらか'],
          to: ['送っていただけないでしょうか。', '', 'okutte itadakenai deshō ka.', '送っていただくことはできますか。'], t: 'amber',
          chips: ['断る余地を残す', '大きなお願い、いつもと違うお願いに'] } },
      { at: ['# 許可を求める', '〜てもよろしいでしょうか · …してもいいですか?', '〜させていただけますか · …させてもらえますか?'],
        head: ['許可を求める', 'きょかをもとめる', 'kyoka o motomeru', '許可を求める'],
        say: '<b>許可</b>を求めるには、よいかどうか(よろしい)を聞くか、自分に<b>させてもらう</b>よう頼みます。',
        v: 'cards', d: { cols: 2, items: [
          { h: '…してもいいですか?', t: 'green', s: ['こちらの資料をお借りしてもよろしいでしょうか。', '', 'kochira no shiryō o o-kari shite mo yoroshii deshō ka.', 'この資料をお借りしてもいいですか。'] },
          { h: '…させてもらえますか?', t: 'purple', s: ['一度持ち帰って、検討させていただけますか。', '', 'ichido mochikaette, kentō sasete itadakemasu ka.', '一度持ち帰って検討してもいいですか。'] }],
          note: '持ち帰って検討 は、日本のチームが「社内で決める必要がある」と伝えるときの言い方です。' } },
      { at: ['# させていただく', 'Use it when you act with their permission or for their benefit'], head: ['させていただく', '', 'sasete itadaku', 'お許しを得て、謙虚にする'],
        say: '分解すると:<b>させて</b>(させてもらう)+ <b>いただく</b>(受ける)。本当に許可をもらうとき、または相手のためになるときに合います。',
        v: 'flow', d: { from: ['担当する', 'たんとうする', 'tantō suru', '担当する'], via: ['させて + いただく', 'let me · I receive'],
          to: ['担当させていただきます。', '', 'tantō sasete itadakimasu.', '担当させていただき、光栄です。'], t: 'purple',
          chips: ['選ばれた、許された', '謙虚で感謝を込めて'] } },
      { at: ['使いすぎると堅く、回りくどく聞こえる', '五段動詞は せて:読ませて(読まさせて ではない)'], head: ['使いすぎに注意', 'つかいすぎにちゅうい', 'tsukaisugi ni chūi', '使いすぎに注意'],
        say: '間違いは二つ:どの文にも させていただく をつけることと、余計な さ(読まさせて)。普通の謙譲語のほうがすっきりすることも多いです。',
        v: 'pairs', d: { items: [
          [['説明させていただきます。資料を配らせていただきます。', '', 'setsumei sasete itadakimasu. shiryō o kubarasete itadakimasu.'], ['ご説明いたします。資料をお配りします。', '', 'go-setsumei itashimasu. shiryō o o-kubari shimasu.'], 'ここでは誰も許可していないので、<b>ご〜いたします</b> のほうがすっきりします。'],
          [['資料を読まさせていただきます。', '', 'shiryō o yomasasete itadakimasu.'], ['資料を読ませていただきます。', '', 'shiryō o yomasete itadakimasu.'], '五段動詞は <b>せて</b>。余計な さ はよくある間違いです。']] } },
      { at: ['五段動詞は せて:読ませて(読まさせて ではない)'], head: ['形の作り方', 'かたちのつくりかた', 'katachi no tsukurikata', '形の作り方'],
        say: '<b>ない形</b>から作ります:読まない → 読ませて。させて になるのは する 動詞だけです。',
        v: 'rows', d: { cols: ['動詞', 'させていただく の形'], ct: ['gray', 'purple'], w: '260px 1fr', rows: SASE.map(function (r) { return [[r[0], r[1]], [r[2], r[3]]]; }) } },
      { at: ['# 依頼を組み立てる', 'クッション + 理由 + お願い'], head: ['依頼の組み立て', 'いらいのくみたて', 'irai no kumitate', '依頼の組み立て'],
        say: 'しっかりした依頼には三つの部分があります:<b>クッション</b>、短い<b>理由</b>、そして<b>お願い</b>。',
        v: 'cards', d: { items: [
          { h: 'クッション', num: '1', t: 'amber', big: '恐れ入りますが', n: 'osoreirimasu ga · 恐縮ですが' },
          { h: '理由', num: '2', t: 'blue', big: '社内確認のため', n: 'shanai kakunin no tame · 社内で確認するため' },
          { h: 'お願い', num: '3', t: 'purple', big: 'お待ちいただけますか', n: 'o-machi itadakemasu ka · 待っていただけますか?' }] } },
      { at: ['恐れ入りますが、社内確認のため、〜ていただけますか'], head: ['実際の会話', 'じっさいのかいわ', 'jissai no kaiwa', '実際の電話で'],
        say: '三つの部分を一文に。お客様は謙譲の <b>承知しました</b> で受けます。',
        v: 'talk', d: { fresh: 2, lines: [
          [0, ['恐れ入りますが、社内確認のため、お返事は金曜日までお待ちいただけますか。', '', 'osoreirimasu ga, shanai kakunin no tame, o-henji wa kin’yōbi made o-machi itadakemasu ka.', '恐縮ですが、社内で確認する必要があります。お返事を金曜日まで待っていただけますか。']],
          [1, ['承知しました。金曜日のご連絡をお待ちしております。', '', 'shōchi shimashita. kin’yōbi no go-renraku o o-machi shite orimasu.', 'わかりました。金曜日のご連絡を楽しみにしています。'], 'hap']] } },
      { at: ['- クッション、理由、お願い。させていただく は本当の許可のときだけ'], head: ['やってみよう', '', 'yatte miyō', 'やってみよう'], wait: 5400,
        say: 'やってみよう:それぞれの依頼を完成させましょう。',
        v: 'gap', d: { items: [
          ['締め切りを延ばしていただけない', 'でしょうか', '。', 'しめきりをのばしていただけない＿＿。', 'shimekiri o nobashite itadakenai ___.', '締め切りを延ばしてもらうことはできますか。'],
          ['こちらをお借りしても', 'よろしい', 'でしょうか。', 'こちらをおかりしても＿＿でしょうか。', 'kochira o o-kari shite mo ___ deshō ka.', 'これをお借りしてもいいですか。'],
          ['資料を読', 'ませて', 'いただきます。', 'しりょうをよ＿＿いただきます。', 'shiryō o yo___ itadakimasu.', '資料を読ませていただきます。']] } }
    ]
  }));

  /* ======================= 2. Phone: when the person is out ======================= */
  var PHONE = '03-0000-1111';   /* a made-up number; the dialogue lines spell it out and are checked below */
  var MEMO_KEYS = {
    to: ['あて先', 'blue', '誰あての伝言か'],
    fr: ['相手', 'purple', '会社名と名前、様 をつけて'],
    wh: ['日時', 'gray', '電話の日時'],
    act: ['対応', 'amber', 'すること:折り返し、待つ、メールを読む'],
    tel: ['番号', 'green', '書きながら復唱する'],
    by: ['受けた人', 'blue', '自分の名前。森が確認できるように']
  };
  var PH_CHECK = ['03-0000-1111です。', '03-0000-1111、川瀬フーズの佐伯様でいらっしゃいますね。'];
  PH_CHECK.forEach(function (t) { if (t.indexOf(PHONE) !== 0) fail('kdd-phone-out', 'number drifted'); });
  S.push(lesson({
    level: 'mid', key: 'm2', id: 'kdd-phone-out', title: '電話:相手が不在のとき', pillar: '電話', file: 'phone-out.md',
    tag: 'お客様から上司に電話があり、上司はいません。<b>どこにいるか</b>を丁寧に伝え、<b>折り返し</b>を申し出て、詳細を聞き、自分の名前を伝えます。',
    moral: 'どこにいるかを伝え、折り返しを申し出て、詳細を復唱し、名乗る',
    code: [
      '# 他の人あての電話を受ける',
      'お電話ありがとうございます。青葉ロジスティクスでございます。',
      'いつもお世話になっております',
      '',
      '# 不在を伝える',
      'あいにく森は席を外しております · 席にいない',
      '外出しております · 社外にいる',
      '本日は休みを取っております · 今日は休み',
      'ただいま会議中でございます · 会議中',
      '',
      '# 選択肢を示す',
      '戻り次第、折り返しお電話いたしましょうか',
      'よろしければ、ご用件を承ります',
      '',
      '# 伝言を受ける',
      '念のため、お電話番号をお願いできますか',
      '名前と番号を復唱する',
      '私、アレックスが承りました',
      '',
      '# 電話が聞き取りにくい?',
      'お電話が少し遠いようです · 相手の声ではなく電話のせいにする',
      '',
      '# まとめ',
      '- どこにいるか、折り返し、詳細、自分の名前'
    ],
    cast: [C.alex, C.saeki],
    steps: [
      { at: ['# 他の人あての電話を受ける', 'お電話ありがとうございます。青葉ロジスティクスでございます。'], head: ['電話に出る', 'でんわにでる', 'denwa ni deru', '電話に出る'],
        say: 'アレックスは会社名と <b>でございます</b> で電話に出ます。佐伯さんは <b>と申します</b> で名乗り、森を呼びます。',
        v: 'talk', d: { fresh: 2, lines: [
          [0, ['お電話ありがとうございます。青葉ロジスティクスでございます。', '', 'o-denwa arigatō gozaimasu. Aoba Rojisutikusu de gozaimasu.', 'お電話ありがとうございます。青葉ロジスティクスです。']],
          [1, ['川瀬フーズの佐伯と申します。森部長はいらっしゃいますか。', '', 'Kawase Fūzu no Saeki to mōshimasu. Mori-buchō wa irasshaimasu ka.', '川瀬フーズの佐伯です。森部長はいますか。']]] } },
      { at: ['いつもお世話になっております', 'あいにく森は席を外しております · 席にいない'], head: ['不在を伝える', 'ふざいをつたえる', 'fuzai o tsutaeru', '不在を伝える'],
        say: 'まずお客様にあいさつし、悪い知らせは <b>あいにく</b> でやわらげます。森は自分側なので、役職なしで謙譲の <b>おります</b>。',
        v: 'talk', d: { fresh: 1, lines: [
          [0, ['お電話ありがとうございます。青葉ロジスティクスでございます。', '', 'o-denwa arigatō gozaimasu. Aoba Rojisutikusu de gozaimasu.', 'お電話ありがとうございます。青葉ロジスティクスです。']],
          [1, ['川瀬フーズの佐伯と申します。森部長はいらっしゃいますか。', '', 'Kawase Fūzu no Saeki to mōshimasu. Mori-buchō wa irasshaimasu ka.', '川瀬フーズの佐伯です。森部長はいますか。']],
          [0, ['いつもお世話になっております。あいにく森は席を外しております。', '', 'itsumo o-sewa ni natte orimasu. ainiku Mori wa seki o hazushite orimasu.', 'いつもありがとうございます。あいにく、森は席にいません。']]] } },
      { at: ['# 不在を伝える', 'あいにく森は席を外しております · 席にいない', '外出しております · 社外にいる', '本日は休みを取っております · 今日は休み', 'ただいま会議中でございます · 会議中'],
        head: ['不在の言い方', 'ふざいのいいかた', 'fuzai no iikata', '不在の四つの言い方'],
        say: '「いない」を伝える四つの決まり文句。どこにいるかは<b>大まかに</b>伝え、私的な理由(病院、家庭の事情)は言いません。',
        v: 'cards', d: { cols: 2, items: [
          { h: '席を外している', t: 'blue', s: ['席を外しております', '', 'seki o hazushite orimasu'] },
          { h: '外出中', t: 'green', s: ['外出しております', '', 'gaishutsu shite orimasu'] },
          { h: '本日休み', t: 'amber', s: ['本日は休みを取っております', '', 'honjitsu wa yasumi o totte orimasu'] },
          { h: '会議中', t: 'purple', s: ['ただいま会議中でございます', '', 'tadaima kaigichū de gozaimasu'] }] } },
      { at: ['# 選択肢を示す', '戻り次第、折り返しお電話いたしましょうか', 'よろしければ、ご用件を承ります'], head: ['折り返し', 'おりかえし', 'orikaeshi', '折り返し'],
        say: '電話の相手を困らせたままにしないこと。<b>折り返し</b>を申し出るか、<b>伝言を受け</b>ます(ご用件を承ります)。',
        v: 'talk', d: { fresh: 2, lines: [
          [0, ['戻り次第、折り返しお電話いたしましょうか。', '', 'modori shidai, orikaeshi o-denwa itashimashō ka.', '戻ったらすぐ折り返し電話しましょうか。']],
          [1, ['はい、お願いいたします。', '', 'hai, onegai itashimasu.', 'はい、お願いします。'], 'hap']] } },
      { at: ['戻り次第、折り返しお電話いたしましょうか'], head: ['お電話いたす', 'おでんわいたす', 'o-denwa itasu', '(謙譲の)電話する'],
        say: '動詞に注目:<b>お + 電話 + いたす</b> は謙譲語です。電話をかけるのは自分側だからです。',
        v: 'flow', d: { from: ['電話する', 'でんわする', 'denwa suru', '電話する'], via: ['お + 名詞 + いたす', 'humble: our action'],
          to: ['折り返しお電話いたします。', '', 'orikaeshi o-denwa itashimasu.', 'こちらから折り返し電話します。'], t: 'amber',
          chips: ['折り返し = かけ直す', '戻り次第 = 戻ったらすぐ'] } },
      { at: ['# 伝言を受ける', '念のため、お電話番号をお願いできますか', '名前と番号を復唱する'], head: ['復唱する', 'ふくしょうする', 'fukushō suru', '復唱する'],
        say: '森が番号を知っていても<b>念のため</b>番号を聞き、<b>復唱</b>します。でいらっしゃいますね で名前を丁寧に確認します。',
        v: 'talk', d: { fresh: 3, lines: [
          [0, ['念のため、お電話番号をお願いできますか。', '', 'nen no tame, o-denwa bangō o onegai dekimasu ka.', '念のため、電話番号を教えていただけますか。']],
          [1, ['03-0000-1111です。', '', 'zero-san no zero-zero-zero-zero no ichi-ichi-ichi-ichi desu.', '03-0000-1111です。']],
          [0, ['03-0000-1111、川瀬フーズの佐伯様でいらっしゃいますね。', '', '… Kawase Fūzu no Saeki-sama de irasshaimasu ne.', '03-0000-1111、川瀬フーズの佐伯様ですね。ありがとうございます。']]] } },
      { at: ['私、アレックスが承りました'], head: ['伝言メモ', 'でんごんめも', 'dengon memo', '伝言メモ'],
        say: '<b>私、アレックスが承りました</b>(私アレックスが受けました)で締め、森があなたに聞かなくても動けるメモを書きます。',
        v: 'board', d: { title: '伝言メモ', on: ['to', 'fr', 'wh', 'act', 'tel', 'by'], keys: MEMO_KEYS, lines: [
          [['森部長へ', 'to']],
          [['川瀬フーズ 佐伯様より', 'fr']],
          [['12月3日 14時20分 お電話あり', 'wh']],
          [['折り返しお願いします', 'act']],
          [['TEL ' + PHONE, 'tel']],
          [['受付：アレックス', 'by']]] } },
      { at: ['# 電話が聞き取りにくい?', 'お電話が少し遠いようです · 相手の声ではなく電話のせいにする'], head: ['よくある間違い', 'よくあるまちがい', 'yoku aru machigai', 'よくある間違い'],
        say: '間違いは二つ:そっけない「いません」と、お客様のせいのように聞き返すことです。',
        v: 'pairs', d: { items: [
          [['森さんはいません。', '', 'Mori-san wa imasen.'], ['あいにく森は席を外しております。', '', 'ainiku Mori wa seki o hazushite orimasu.'], '上司に さん はつけず、いません よりやわらかい決まり文句を。'],
          [['もう一回言ってください。', '', 'mō ikkai itte kudasai.'], ['恐れ入ります、お電話が少し遠いようです。', '', 'osoreirimasu, o-denwa ga sukoshi tōi yō desu.'], '相手の声ではなく<b>電話</b>のせいに(電話が遠い)。']] } },
      { at: ['- どこにいるか、折り返し、詳細、自分の名前'], head: ['やってみよう', '', 'yatte miyō', 'やってみよう'], wait: 5400,
        say: 'やってみよう:電話の各行を完成させましょう。',
        v: 'gap', d: { items: [
          ['', 'あいにく', '森は席を外しております。', '＿＿もりはせきをはずしております。', '___ Mori wa seki o hazushite orimasu.', 'あいにく、森は席を外しています。'],
          ['戻り次第、', '折り返し', 'お電話いたしましょうか。', 'もどりしだい、＿＿おでんわいたしましょうか。', 'modori shidai, ___ o-denwa itashimashō ka.', '戻ったら折り返し電話しましょうか。'],
          ['私、アレックスが', '承りました', '。', 'わたくし、アレックスが＿＿。', 'watakushi, Arekkusu ga ___.', '私アレックスが伝言を承りました。']] } }
    ]
  }));

  /* ======================= 3. The shape of a business email ======================= */
  var MAIL_KEYS = {
    sub: ['件名 · けんめい', 'amber', '【】 tags the purpose; the rest says the point'],
    to: ['宛名 · あてな', 'purple', '正式な会社名、部署、名前 + 様'],
    greet: ['挨拶 · あいさつ', 'green', 'the standard opening line'],
    me: ['名乗り · なのり', 'blue', 'company + name, once'],
    body: ['本文 · ほんぶん', 'gray', 'the point first, then the ask'],
    close: ['結び · むすび', 'green', 'a fixed closing line'],
    sig: ['署名 · しょめい', 'blue', 'name, company, department']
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
    return { mail: '新規メッセージ', title: '件名：' + '<span class="tkeigodeepd-mk ' + MAIL_KEYS.sub[1] + (on.indexOf('sub') >= 0 ? ' tkeigodeepd-on' : '') + '">' + SUBJECT[0][0] + '</span>',
      lines: MAIL, keys: MAIL_KEYS, on: on, note: note };
  };
  S.push(lesson({
    level: 'mid', key: 'm3', id: 'kdd-email-shape', title: 'メール:ビジネスメールの型', pillar: 'メール', file: 'email-shape.md',
    tag: '日本のビジネスメールは、どれも同じ<b>七つの部分</b>が同じ順で並びます。型を一度覚えれば、変わるのは本文だけです。',
    moral: 'いつも同じ型。変わるのは本文だけ',
    code: [
      '# 七つの部分、いつもこの順番',
      '件名 · 要点がわかる件名',
      '宛名 · 会社、部署、名前 + 様',
      '挨拶 · いつもお世話になっております',
      '名乗り · 青葉ロジスティクスのアレックスです',
      '本文 · 要点を先に、次にお願い',
      '結び · 何卒よろしくお願いいたします',
      '署名 · 名前、会社、部署',
      '',
      '# 宛名の敬称',
      '様 · 名前のわかる一人',
      '御中 · 会社や部署、名前なし',
      '各位 · グループの全員',
      '御中 と 様 は一緒に使わない',
      '',
      '# 便利な一文',
      'ご確認のほど、よろしくお願いいたします',
      'ご不明な点がございましたら、お知らせください',
      '',
      '# 返信',
      'Keep Re: in the subject so the thread stays together',
      '',
      '# まとめ',
      '- いつも同じ型。変わるのは本文だけ'
    ],
    steps: [
      { at: ['# 七つの部分、いつもこの順番'], head: ['ビジネスメール', '', 'bijinesu mēru', 'ビジネスメール'],
        say: 'お客様への短いメールの例です。どれだけの部分が<b>決まった</b>型かに注目しましょう。',
        v: 'board', d: mail([]) },
      { at: ['件名 · 要点がわかる件名', '宛名 · 会社、部署、名前 + 様'], head: ['件名と宛名', 'けんめいとあてな', 'kenmei to atena', '件名と宛名'],
        say: '件名は要点を伝え、よく<b>【】</b>をつけます。宛名は会社、部署、そして名前に <b>様</b> をつけて書きます。',
        v: 'board', d: mail(['sub', 'to']) },
      { at: ['挨拶 · いつもお世話になっております', '名乗り · 青葉ロジスティクスのアレックスです'], head: ['挨拶と名乗り', 'あいさつとなのり', 'aisatsu to nanori', '挨拶と名乗り'],
        say: '次に<b>あいさつ</b>の一文と、自分が誰か。書き言葉では自分の名前に です で問題ありません。型がすでに丁寧さを担っています。',
        v: 'board', d: mail(['greet', 'me']) },
      { at: ['本文 · 要点を先に、次にお願い'], head: ['本文', 'ほんぶん', 'honbun', '本文'],
        say: '本文は<b>要点を先に</b>(見積書を添付)、次に最もやわらかい段で<b>お願い</b>します:〜と幸いです。',
        v: 'board', d: mail(['body']) },
      { at: ['結び · 何卒よろしくお願いいたします', '署名 · 名前、会社、部署'], head: ['結びと署名', 'むすびとしょめい', 'musubi to shomei', '結びと署名'],
        say: '<b>決まった一文</b>と署名で締めます。何卒(なにとぞ)をつけると、少し改まった結びになります。',
        v: 'board', d: mail(['close', 'sig']) },
      { at: ['# 宛名の敬称', '様 · 名前のわかる一人', '御中 · 会社や部署、名前なし', '各位 · グループの全員'],
        head: ['宛名の敬称', 'あてなのけいしょう', 'atena no keishō', '宛名の敬称'],
        say: '宛名に使う三つの言葉:人には<b>様</b>、組織には<b>御中</b>、グループ全体には<b>各位</b>。',
        v: 'rows', d: { cols: ['言葉', '使う相手', '例'], ct: ['purple', 'gray', 'blue'], w: '130px 1fr 1fr', rows: [
          [['様', 'sama'], '名前のわかる一人', ['購買部 佐伯様', 'kōbaibu Saeki-sama']],
          [['御中', 'onchū'], '会社や部署', ['川瀬フーズ 購買部 御中', 'Kawase Fūzu kōbaibu onchū']],
          [['各位', 'kakui'], 'グループの全員', ['関係者各位', 'kankeisha kakui']]] } },
      { at: ['# 便利な一文', 'ご確認のほど、よろしくお願いいたします', 'ご不明な点がございましたら、お知らせください'], head: ['便利な一文', 'べんりないちぶん', 'benri na ichibun', '便利な一文'],
        say: '仕事のメールにはほぼ毎回出てくる文があります。話し言葉の決まり文句と同じく、ひとかたまりで使いましょう。',
        v: 'cards', d: { items: [
          { h: '確認をお願いする', t: 'green', s: ['ご確認のほど、よろしくお願いいたします。', '', 'go-kakunin no hodo, yoroshiku onegai itashimasu.', '確認をお願いします。'] },
          { h: '質問を促す', t: 'blue', s: ['ご不明な点がございましたら、お知らせください。', '', 'go-fumei na ten ga gozaimashitara, o-shirase kudasai.', 'わからないことがあれば知らせてください。'] },
          { h: '返信の最初の一文', t: 'purple', s: ['ご連絡ありがとうございます。', '', 'go-renraku arigatō gozaimasu.', 'メールをありがとうございます。'] }] } },
      { at: ['御中 と 様 は一緒に使わない', 'Keep Re: in the subject so the thread stays together'], head: ['よくある間違い', 'よくあるまちがい', 'yoku aru machigai', 'よくある間違い'],
        say: '宛名の間違い二つ。敬称はそれぞれ一つで十分で、重ねると日本人の読み手には雑に見えます。',
        v: 'pairs', d: { items: [
          [['川瀬フーズ 御中 佐伯様', '', 'Kawase Fūzu onchū Saeki-sama'], ['川瀬フーズ 購買部 佐伯様', '', 'Kawase Fūzu kōbaibu Saeki-sama'], '<b>御中</b> と <b>様</b> は一緒に使いません。名前がわかれば 様 だけにします。'],
          [['佐伯部長様', '', 'Saeki-buchō-sama'], ['部長 佐伯様', '', 'buchō Saeki-sama'], '役職 + 様 は敬意が二重になります。役職は名前の<b>前</b>に置きます。']] } },
      { at: ['- いつも同じ型。変わるのは本文だけ'], head: ['やってみよう', '', 'yatte miyō', 'やってみよう'], wait: 5400,
        say: 'やってみよう:型の決まった部分を埋めましょう。',
        v: 'gap', d: { items: [
          ['いつもお世話に', 'なっております', '。', 'いつもおせわに＿＿。', 'itsumo o-sewa ni ___.', 'いつもありがとうございます。'],
          ['ご確認の', 'ほど', '、よろしくお願いいたします。', 'ごかくにんの＿＿、よろしくおねがいいたします。', 'go-kakunin no ___, yoroshiku onegai itashimasu.', '確認をお願いします。'],
          ['川瀬フーズ 購買部 ', '御中', '', 'かわせふーず こうばいぶ ＿＿', 'Kawase Fūzu kōbaibu ___', '川瀬フーズ 購買部あて']] } }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'kdd-requests': {
      facts: [['〜ていただけますか', 'Everyday polite request'], ['〜ていただけないでしょうか', 'Softer request that leaves room for a no'],
        ['〜てもよろしいでしょうか', 'Polite “may I?”'], ['させていただく', 'Humble “I do it with your permission”; best when permission or benefit is real']],
      pitfalls: ['プレゼンのすべての動詞に させていただく をつける。', 'さ入れ言葉:読ませて、行かせて の代わりに 読まさせて、行かさせて と言う。', 'Making a big ask with no cushion and no reason.'],
      uses: ['お客様に時間の猶予をお願いする。', '提案を社内検討のために持ち帰らせてもらう。', '目上の人に早退の許可をもらう。'],
      interview: [{ q: 'させていただく が自然なのはいつ、多すぎるのはいつ?', a: '相手が本当に許可してくれる、または相手のためになるときは自然です(担当させていただきます、休ませていただけますか)。誰も許可していない普通の動作には多すぎます。たとえば発表の中で何度も 説明させていただきます と言う場合は、ご説明いたします のほうがすっきりします。' }]
    },
    'kdd-phone-out': {
      facts: [['席を外しております', 'Away from the desk, still in the building'], ['外出しております', 'Out of the office'],
        ['折り返し', 'A return call'], ['承りました', 'Humble “I have received (your message)”']],
      pitfalls: ['お客様に自分の上司を 森さん と呼ぶ。', '不在の私的な理由を伝える。', 'Not repeating the number back.'],
      uses: ['チームの電話を代わりに受ける。', '会議中の上司あての伝言を受ける。', 'わかりやすい伝言メモやチャットのメモを残す。'],
      interview: [{ q: '会議中の上司あてにお客様から電話がありました。何と言いますか?', a: 'いつもお世話になっております。あいにく森はただいま会議中でございます。終わり次第、折り返しお電話いたしましょうか。そのあと名前と番号を聞き、復唱します。' }]
    },
    'kdd-email-shape': {
      facts: [['件名', '件名。【ご確認】【お詫び】などの【】で目的を示す'], ['様 / 御中 / 各位', 'Person / organisation / group'],
        ['いつもお世話になっております', 'Standard first line to anyone outside'], ['何卒よろしくお願いいたします', 'Formal closing line']],
      pitfalls: ['同じ行に 御中 と 様。', '役職 + 様(部長様)。', 'Starting with the details before saying the point.'],
      uses: ['見積書や書類を送る。', 'お客様の質問に返信する。', '各位 を使ったグループへのお知らせ。'],
      interview: [{ q: 'お客様の購買部にメールしますが、担当者の名前がわかりません。宛名はどうしますか?', a: '株式会社〇〇 購買部 御中。部署には 御中 を使い、担当者の名前がわかったら 様 に切り替えます。' }]
    }
  });
})();
