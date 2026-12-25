/* Idioms & Yojijukugo track: Real-world lessons (level 'pro'): idioms in meetings and email, in speeches
 * (kick-offs, New Year, farewells), and in headlines and ads — and when to choose plain words instead.
 * Uses window.TYJ from core.js. Idioms are shared language (facts); every explanation, example, email,
 * speech, headline and dialogue is original. People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var T = window.TYJ, lesson = T.lesson, fail = T.fail;
  var S = [];

  /* ======================= 1. Idioms in meetings and email ======================= */
  var WK = {
    shikou: { k: '試行錯誤', r: ['し', 'こう', 'さく', 'ご'], ro: 'shikō sakugo', lit: 'try, act, err, mistake', mean: '<b>trial and error</b>: trying, failing and improving' },
    itchou: { k: '一朝一夕', r: ['いっ', 'ちょう', 'いっ', 'せき'], ro: 'itchō isseki', lit: 'one morning, one evening', mean: 'a <b>very short time</b> (mostly: “cannot be done overnight”)' },
    tekizai: { k: '適材適所', r: ['てき', 'ざい', 'てき', 'しょ'], ro: 'tekizai tekisho', lit: 'right material, right place', mean: 'the <b>right person in the right role</b>' }
  };
  Object.keys(WK).forEach(function (k) { T.checkY(WK[k], 'yj-at-work ' + k); });
  S.push(lesson({
    level: 'pro', key: 'p1', id: 'yj-at-work', title: 'Idioms in Meetings and Email', pillar: 'Work', file: 'yj-at-work.md', t: 'blue',
    tag: 'A few idioms are everyday tools at a Japanese workplace: <b>試行錯誤</b>, <b>一朝一夕</b>, <b>適材適所</b>, <b>臨機応変</b>. Use them to report, set expectations and staff a project.',
    moral: 'At work, idioms report effort, set expectations and staff teams — never use them to label a person',
    code: [
      '# Four work idioms',
      '試行錯誤 = trial and error (report effort)',
      '一朝一夕 = overnight (set expectations)',
      '適材適所 = right person, right role (staffing)',
      '臨機応変 = flexibly (customer response)',
      '',
      '# Meetings',
      '試行錯誤しています = we are still testing options',
      '',
      '# Setting expectations',
      '一朝一夕には解決できません',
      '',
      '# Risky at work',
      'Criticism idioms about people: 八方美人 · 優柔不断',
      'Use them about ideas or yourself, if at all',
      '',
      '# Email',
      'One idiom per email is plenty'
    ],
    cast: [['Ms Kudo', 'project lead', 'purple', 'K', 0], ['Leo', 'engineer', 'blue', 'L', 1], ['Mr Abe', 'client', 'amber', 'A', 1]],
    steps: [
      { at: ['# Four work idioms', '試行錯誤 = trial and error (report effort)', '一朝一夕 = overnight (set expectations)', '適材適所 = right person, right role (staffing)', '臨機応変 = flexibly (customer response)'], head: ['仕事の四字熟語', 'しごとのよじじゅくご', 'shigoto no yojijukugo', 'idioms at work'],
        say: 'Four idioms you will hear at a Japanese company, each with a <b>job</b>: reporting effort, setting expectations, staffing, and responding to customers.',
        v: 'cards', d: { cols: 4, items: [
          { h: 'report effort', t: 'blue', big: '試行錯誤', n: 'trial and error' },
          { h: 'set expectations', t: 'amber', big: '一朝一夕', n: 'not overnight' },
          { h: 'staffing', t: 'green', big: '適材適所', n: 'right person, right role' },
          { h: 'customers', t: 'purple', big: '臨機応変', n: 'flexibly' }] } },
      { at: ['試行錯誤 = trial and error (report effort)', '# Meetings', '試行錯誤しています = we are still testing options'], head: ['試行錯誤', 'しこうさくご', 'shikō sakugo', 'trial and error'],
        say: '<b>試行錯誤</b> shows honest effort: we tried things, some failed, we learned. With している it means “we are still testing options”.',
        v: 'yoji', d: { y: WK.shikou, pairs: ['trying it', 'getting it wrong'], t: 'blue',
          ex: ['表示速度の改善は、まだ試行錯誤しています。', 'ひょうじそくどのかいぜんは、まだしこうさくごしています。', 'hyōji sokudo no kaizen wa, mada shikō sakugo shite imasu.', 'We are still trying options to speed up the screen.'] } },
      { at: ['# Meetings', '試行錯誤しています = we are still testing options'], head: ['朝会で', 'ちょうかいで', 'chōkai de', 'at the morning meeting'],
        say: 'At a fictional software company’s morning meeting, Leo reports progress with an idiom and the lead replies with another.',
        v: 'talk', d: { fresh: 3, lines: [
          [0, ['検索が遅い件、どうですか。', 'けんさくがおそいけん、どうですか。', 'kensaku ga osoi ken, dō desu ka.', 'How is the slow search issue going?']],
          [1, ['キャッシュを三つ試しました。まだ試行錯誤中です。', 'キャッシュをみっつためしました。まだしこうさくごちゅうです。', 'kyasshu o mittsu tameshimashita. mada shikō sakugo-chū desu.', 'I tried three caching ideas. Still at the trial-and-error stage.']],
          [0, ['わかりました。データの担当は森さんが適材適所ですね。', 'わかりました。データのたんとうはもりさんがてきざいてきしょですね。', 'wakarimashita. dēta no tantō wa Mori-san ga tekizai tekisho desu ne.', 'OK. Mori is the right person for the data side.']]] } },
      { at: ['# Setting expectations', '一朝一夕には解決できません', '一朝一夕 = overnight (set expectations)'], head: ['期待を調整する', 'きたいをちょうせいする', 'kitai o chōsei suru', 'setting expectations'],
        say: '<b>一朝一夕には〜ない</b> is a polite way to say “this cannot be done overnight” — then offer a plan right away.',
        v: 'flow', d: { fh: 'client asks', from: ['明日までに直せますか。', 'あしたまでになおせますか。', 'ashita made ni naosemasu ka.', 'Can you fix it by tomorrow?'], via: ['一朝一夕', 'not overnight'],
          th: 'we answer', to: ['一朝一夕には難しいですが、金曜までに対策案をお送りします。', 'いっちょういっせきにはむずかしいですが、きんようまでにたいさくあんをおおくりします。', 'itchō isseki ni wa muzukashii desu ga, kin’yō made ni taisakuan o ookuri shimasu.', 'It can’t be done overnight, but we’ll send a fix plan by Friday.'], t: 'amber',
          note: 'Pattern: <b>idiom (limit)</b> + が + <b>a concrete next step</b>.' } },
      { at: ['適材適所 = right person, right role (staffing)'], head: ['適材適所', 'てきざいてきしょ', 'tekizai tekisho', 'the right person in the right place'],
        say: '<b>適材適所</b> is the language of staffing: put each person where their strengths fit. You will see it in HR plans and team reviews.',
        v: 'yoji', d: { y: WK.tekizai, pairs: ['suitable talent', 'suitable place'], t: 'green',
          ex: ['適材適所でチームを組み直した。', 'てきざいてきしょでチームをくみなおした。', 'tekizai tekisho de chīmu o kuminaoshita.', 'We rebuilt the team, matching people to roles.'] } },
      { at: ['# Risky at work', 'Criticism idioms about people: 八方美人 · 優柔不断', 'Use them about ideas or yourself, if at all'], head: ['職場で危ない', 'しょくばであぶない', 'shokuba de abunai', 'risky at work'],
        say: 'Some idioms are <b>risky</b> at work because they judge a person. Keep them for yourself, or describe the behaviour instead.',
        v: 'rows', d: { cols: ['idiom', 'why risky', 'say instead'], ct: ['red', 'gray', 'green'], w: '170px 1fr 1fr', rows: [
          [['八方美人', 'happō bijin'], 'judges someone’s character', ['皆さんの意見を大事にする', 'values everyone’s views']],
          [['優柔不断', 'yūjū fudan'], 'calls someone weak', ['慎重に検討している', 'is considering carefully']],
          [['我田引水', 'gaden insui'], 'accuses someone of bias', ['別の視点も見てみましょう', 'let’s look at other views']],
          [['三日坊主', 'mikka bōzu'], 'teasing, fine among friends', ['続けるのが難しかった', 'it was hard to keep up']]] } },
      { at: ['# Email', 'One idiom per email is plenty', '臨機応変 = flexibly (customer response)'], head: ['メールの例', 'メールのれい', 'mēru no rei', 'an email'],
        say: 'A short reply to a client: <b>one</b> idiom, in the line that matters most. More would make the email feel stiff.',
        v: 'cards', d: { cols: 1, items: [
          { h: 'to: Mr Abe · subject: about the change in schedule', t: 'blue', s: ['阿部様　ご連絡ありがとうございます。日程変更の件、承知しました。当日は現場の状況に合わせて、臨機応変に対応いたします。', 'あべさま…りんきおうへんにたいおういたします。', 'Abe-sama… rinki ōhen ni taiō itashimasu.', 'Dear Mr Abe, thank you for your message. We understand the change of date. On the day, we will adapt flexibly to the situation on site.'] }],
          note: 'The idiom sits in the <b>promise</b> line: that is where it carries weight.' } },
      { at: ['# Four work idioms'], head: ['やってみよう', '', 'yatte miyō', 'your turn'], wait: 5600,
        say: 'Your turn: choose the work idiom for each sentence.',
        v: 'gap', d: { t: 'blue', items: [
          ['品質の改善は', '一朝一夕', 'にはできません。', 'ひんしつのかいぜんは＿＿にはできません。', 'hinshitsu no kaizen wa ___ ni wa dekimasen.', 'Quality cannot be improved overnight.'],
          ['新しい画面は、', '試行錯誤', 'を重ねて完成しました。', 'あたらしいがめんは、＿＿をかさねてかんせいしました。', 'atarashii gamen wa, ___ o kasanete kansei shimashita.', 'The new screen was finished after lots of trial and error.'],
          ['それぞれの得意分野を生かして、', '適材適所', 'で配置した。', '…＿＿ではいちした。', '… ___ de haichi shita.', 'We placed each person where their strengths fit.']] } }
    ]
  }));

  /* ======================= 2. Speeches ======================= */
  var SP = {
    shinki: { k: '心機一転', r: ['しん', 'き', 'いっ', 'てん'], ro: 'shinki itten', lit: 'the heart’s workings turn once', mean: '<b>a fresh start</b> with a new attitude' },
    itchi: { k: '一致団結', r: ['いっ', 'ち', 'だん', 'けつ'], ro: 'itchi danketsu', lit: 'agree as one, band together', mean: '<b>uniting</b> as one team toward a goal' },
    sessa: { k: '切磋琢磨', r: ['せっ', 'さ', 'たく', 'ま'], ro: 'sessa takuma', lit: 'cut, file, chisel, polish', mean: '<b>improving each other</b> through friendly rivalry' }
  };
  Object.keys(SP).forEach(function (k) { T.checkY(SP[k], 'yj-speeches ' + k); });
  /* a one-minute kick-off speech by a fictional manager: [part, text]. Characters are counted here;
     a common rule of thumb for clear speech is about 300 Japanese characters a minute. */
  var PER_MIN = 300;
  var SPEECH = [
    ['opening', '皆さん、おはようございます。今日から新しい年度が始まります。'],
    ['theme', '今年のテーマは「心機一転」です。去年の反省を生かし、新しい気持ちでスタートしましょう。'],
    ['story', '去年はシステムの移行で大変な時期もありましたが、全員が一致団結して乗り越えました。あの経験は私たちの財産です。'],
    ['close', '今年も互いに切磋琢磨し、お客様に喜ばれる仕事をしていきましょう。よろしくお願いします。']
  ];
  var SP_LEN = SPEECH.map(function (p) { return p[1].length; });
  var SP_TOTAL = SP_LEN.reduce(function (a, b) { return a + b; }, 0);
  var SP_SEC = Math.round(SP_TOTAL / PER_MIN * 60);
  if (SP_TOTAL > PER_MIN || SP_TOTAL < 120) fail('yj-speeches', 'the speech must fit in one minute (' + SP_TOTAL + ' characters)');
  if (SPEECH[1][1].indexOf(SP.shinki.k) < 0 || SPEECH[2][1].indexOf(SP.itchi.k) < 0 || SPEECH[3][1].indexOf(SP.sessa.k) < 0) fail('yj-speeches', 'speech must use the three idioms');
  var PART_EN = { opening: 'greeting + occasion', theme: 'the theme idiom', story: 'a short shared story', close: 'the ask + thanks' };
  S.push(lesson({
    level: 'pro', key: 'p2', id: 'yj-speeches', title: 'Speeches: Kick-offs, New Year and Farewells', pillar: 'Speeches', file: 'yj-speeches.md', t: 'green',
    tag: 'Japanese workplace speeches love a theme idiom: <b>心機一転</b> in April, <b>一致団結</b> before a big push, <b>一期一会</b> at a farewell. Build a one-minute speech around one.',
    moral: 'One theme idiom, one shared story, one ask: a one-minute speech that people remember',
    code: [
      '# Occasions and idioms',
      'New fiscal year (April) · 心機一転',
      'Big project kick-off · 一致団結',
      'Team awards · 切磋琢磨',
      'Farewell · 一期一会',
      '',
      '# One-minute speech skeleton',
      'Greeting + occasion',
      'Theme idiom + what it means for us',
      'A short shared story',
      'The ask + thanks',
      '',
      '# Length',
      'Rule of thumb: about 300 characters a minute',
      '',
      '# Style',
      'One theme idiom; the others support it'
    ],
    steps: [
      { at: ['# Occasions and idioms', 'New fiscal year (April) · 心機一転', 'Big project kick-off · 一致団結', 'Team awards · 切磋琢磨', 'Farewell · 一期一会'], head: ['場面と四字熟語', 'ばめんとよじじゅくご', 'bamen to yojijukugo', 'occasions and idioms'],
        say: 'In Japan the business year usually starts in <b>April</b>, and every season has speeches. Each occasion has a favourite idiom.',
        v: 'rows', d: { cols: ['occasion', 'idiom', 'message'], ct: ['gray', 'green', 'blue'], w: '1fr 200px 1fr', rows: [
          [['new fiscal year', 'April, new hires join'], ['心機一転', 'shinki itten'], 'a fresh start'],
          [['project kick-off', 'a big push ahead'], ['一致団結', 'itchi danketsu'], 'one team, one goal'],
          [['team awards', 'end of the year'], ['切磋琢磨', 'sessa takuma'], 'we grow by pushing each other'],
          [['farewell party', 'someone moves on'], ['一期一会', 'ichigo ichie'], 'thank you for this time together']] } },
      { at: ['New fiscal year (April) · 心機一転'], head: ['心機一転', 'しんきいってん', 'shinki itten', 'a fresh start'],
        say: '<b>心機一転</b>: your state of mind turns over once. It is the classic April idiom — new year, new team, new attitude.',
        v: 'yoji', d: { y: SP.shinki, pairs: ['state of mind', 'turns once'], t: 'green',
          ex: ['部署が変わったので、心機一転がんばります。', 'ぶしょがかわったので、しんきいってんがんばります。', 'busho ga kawatta node, shinki itten ganbarimasu.', 'I’ve moved departments, so I’ll start fresh and do my best.'] } },
      { at: ['Big project kick-off · 一致団結', 'Team awards · 切磋琢磨'], head: ['一致団結・切磋琢磨', '', 'itchi danketsu · sessa takuma', 'unite and sharpen'],
        say: '<b>一致団結</b> pulls the team <b>together</b>; <b>切磋琢磨</b> (cut, file, chisel, polish) means colleagues <b>sharpen each other</b> like stone and jade.',
        v: 'cards', d: { items: [
          { h: 'unite · 団結', t: 'blue', big: SP.itchi.k, n: 'itchi danketsu · everyone moves <b>as one</b> toward a goal' },
          { h: 'polish · 磨く', t: 'purple', big: SP.sessa.k, n: 'sessa takuma · <b>friendly rivals</b> who make each other better' }],
          note: 'Both are <b>positive</b> and safe to use about the whole team.' } },
      { at: ['# One-minute speech skeleton', 'Greeting + occasion', 'Theme idiom + what it means for us', 'A short shared story', 'The ask + thanks'], head: ['一分スピーチの型', 'いっぷんスピーチのかた', 'ippun supīchi no kata', 'a one-minute skeleton'],
        say: 'A one-minute speech has <b>four parts</b>. The theme idiom comes second, so the story can prove it.',
        v: 'cards', d: { cols: 4, items: SPEECH.map(function (p, k) {
          return { h: (k + 1) + ' · ' + PART_EN[p[0]], t: ['gray', 'green', 'blue', 'purple'][k], n: p[1] };
        }) } },
      { at: ['# Length', 'Rule of thumb: about 300 characters a minute'], head: ['長さを数える', 'ながさをかぞえる', 'nagasa o kazoeru', 'count the length'],
        say: 'Count the characters. At about <b>' + PER_MIN + ' characters a minute</b>, this speech of <b>' + SP_TOTAL + '</b> characters takes about <b>' + SP_SEC + ' seconds</b> — room to pause and smile.',
        v: 'rows', d: { cols: ['part', 'characters', 'share'], ct: ['gray', 'blue', 'green'], w: '1fr 160px 160px', rows: SPEECH.map(function (p, k) {
          return [[PART_EN[p[0]], ''], [String(SP_LEN[k]), ''], [Math.round(SP_LEN[k] / SP_TOTAL * 100) + '%', '']];
        }).concat([[['total', ''], [String(SP_TOTAL), 'about ' + SP_SEC + ' sec'], ['100%', '']]]), on: 4 } },
      { at: ['Farewell · 一期一会'], head: ['送別会で', 'そうべつかいで', 'sōbetsukai de', 'at a farewell party'],
        say: 'At a farewell, <b>一期一会</b> turns a goodbye into thanks: this time together was special and will not come back.',
        v: 'flow', d: { fh: 'plain', from: ['今までありがとうございました。', 'いままでありがとうございました。', 'ima made arigatō gozaimashita.', 'Thank you for everything.'], via: ['＋ 一期一会', 'deeper thanks'],
          th: 'with the idiom', to: ['皆さんとの出会いは一期一会の宝物です。', 'みなさんとのであいはいちごいちえのたからものです。', 'minasan to no deai wa ichigo ichie no takaramono desu.', 'Meeting you all is a once-in-a-lifetime treasure.'], t: 'amber' } },
      { at: ['# Style', 'One theme idiom; the others support it'], head: ['使いすぎない', 'つかいすぎない', 'tsukaisuginai', 'don’t overdo it'],
        say: 'Stacking idioms sounds like a slogan list. Keep <b>one theme idiom</b> and say the rest in plain words.',
        v: 'pairs', d: { items: [
          [['心機一転、一致団結、切磋琢磨、有言実行でがんばりましょう。', '', 'shinki itten, itchi danketsu, sessa takuma, yūgen jikkō de ganbarimashō.', 'four idioms in one breath'], ['今年は心機一転。新しい気持ちで、一緒にがんばりましょう。', 'ことしはしんきいってん。あたらしいきもちで、いっしょにがんばりましょう。', 'kotoshi wa shinki itten. atarashii kimochi de, issho ni ganbarimashō.', 'one idiom, then plain words'], 'One idiom <b>lands</b>; four blur together.']] } },
      { at: ['# Occasions and idioms'], head: ['やってみよう', '', 'yatte miyō', 'your turn'], wait: 5600,
        say: 'Your turn: pick the idiom for each occasion.',
        v: 'gap', d: { t: 'green', items: [
          ['新年度です。', '心機一転', '、新しい目標に挑戦しましょう。', 'しんねんどです。＿＿、あたらしいもくひょうに…', 'shinnendo desu. ___, atarashii mokuhyō ni…', 'It’s a new fiscal year: let’s start fresh and take on new goals.'],
          ['この大型案件は、全員で', '一致団結', 'して進めます。', 'このおおがたあんけんは、ぜんいんで＿＿してすすめます。', 'kono ōgata anken wa, zen’in de ___ shite susumemasu.', 'We’ll take on this big project united as one team.'],
          ['同期の仲間と', '切磋琢磨', 'してきました。', 'どうきのなかまと＿＿してきました。', 'dōki no nakama to ___ shite kimashita.', 'I’ve grown by pushing myself alongside the colleagues who joined with me.']] } }
    ]
  }));

  /* ======================= 3. Headlines, ads and choosing wisely ======================= */
  var MD = {
    kishi: { k: '起死回生', r: ['き', 'し', 'かい', 'せい'], ro: 'kishi kaisei', lit: 'wake the dead, return to life', mean: 'a <b>dramatic comeback</b> from near defeat' },
    isshin: { k: '一進一退', r: ['いっ', 'しん', 'いっ', 'たい'], ro: 'isshin ittai', lit: 'one step forward, one step back', mean: '<b>see-sawing</b>: no clear progress either way' },
    zendai: { k: '前代未聞', r: ['ぜん', 'だい', 'み', 'もん'], ro: 'zendai mimon', lit: 'never heard in earlier ages', mean: '<b>unheard-of</b>, unprecedented' }
  };
  Object.keys(MD).forEach(function (k) { T.checkY(MD[k], 'yj-headlines ' + k); });
  /* a headline saves space: the idiom replaces a longer phrase with the same meaning */
  var LONG = 'これまで誰も聞いたことがない';
  if (LONG.length <= MD.zendai.k.length * 3) fail('yj-headlines', 'the long phrase should be much longer than the idiom');
  var SAVE = LONG.length - MD.zendai.k.length;
  /* casual -> formal scale for the same idea (tried many things); alternate up / down */
  var REG = [[8, 'いろいろやってみた', 'casual talk', 'green'], [36, 'あれこれ試した', 'everyday', 'blue'], [62, '工夫を重ねた', 'neutral writing', 'purple'], [90, '試行錯誤を重ねた', 'formal report', 'amber']];
  for (var rk = 2; rk < REG.length; rk++) if (REG[rk][0] - REG[rk - 2][0] < 25) fail('yj-headlines', 'labels too close');
  S.push(lesson({
    level: 'pro', key: 'p3', id: 'yj-headlines', title: 'Headlines, Ads and Choosing Wisely', pillar: 'Media', file: 'yj-headlines.md', t: 'amber',
    tag: 'News headlines and ads use four-kanji idioms because <b>four characters carry a whole clause</b>. Learn to read them fast — and to choose plain words when they fit better.',
    moral: 'Idioms save space and add punch; plain words win when the reader needs warmth or clarity',
    code: [
      '# Why headlines love them',
      'Four kanji carry a whole clause',
      '',
      '# Read them fast',
      '起死回生 = dramatic comeback',
      '一進一退 = see-sawing, no clear progress',
      '前代未聞 = unheard-of',
      '',
      '# Ads and wordplay',
      'Made-up four-kanji words (創作四字熟語) are a popular pun',
      '',
      '# Choosing the register',
      'casual · everyday · neutral · formal',
      '',
      '# Don’t overdo it',
      'One idiom per headline or paragraph'
    ],
    steps: [
      { at: ['# Why headlines love them', 'Four kanji carry a whole clause'], head: ['見出しの四字熟語', 'みだしのよじじゅくご', 'midashi no yojijukugo', 'idioms in headlines'],
        say: 'Headlines have little room. A four-kanji idiom replaces a <b>whole clause</b>: here it saves <b>' + SAVE + '</b> characters.',
        v: 'flow', d: { fh: LONG.length + ' characters · the long phrase', from: [LONG, '', 'kore made dare mo kiita koto ga nai', 'nobody has ever heard of it'], via: ['→ 4', 'characters'],
          th: MD.zendai.k.length + ' characters · the idiom', to: [MD.zendai.k, 'ぜんだいみもん', MD.zendai.ro, 'unheard-of, unprecedented'], t: 'amber' } },
      { at: ['# Read them fast', '起死回生 = dramatic comeback', '一進一退 = see-sawing, no clear progress', '前代未聞 = unheard-of'], head: ['見出しの例', 'みだしのれい', 'midashi no rei', 'sample headlines'],
        say: 'Three made-up headlines. Spot the idiom first: it tells you the <b>story type</b> before you read the article.',
        v: 'rows', d: { cols: ['headline (fictional)', 'idiom', 'story type'], ct: ['gray', 'amber', 'blue'], w: '1fr 160px 200px', rows: [
          [['老舗旅館、起死回生の新プラン', 'an old inn’s comeback plan'], ['起死回生', 'kishi kaisei'], 'a comeback story'],
          [['賃上げ交渉、一進一退', 'wage talks see-saw'], ['一進一退', 'isshin ittai'], 'no result yet'],
          [['前代未聞の大雪、交通に影響', 'record snow hits transport'], ['前代未聞', 'zendai mimon'], 'something unprecedented']] } },
      { at: ['起死回生 = dramatic comeback'], head: ['起死回生', 'きしかいせい', 'kishi kaisei', 'back from the brink'],
        say: '<b>起死回生</b>: wake the dying, return to life. Sports and business news use it for a comeback from almost certain defeat.',
        v: 'yoji', d: { y: MD.kishi, pairs: ['raise the dying', 'return to life'], t: 'amber',
          ex: ['九回裏の起死回生のホームラン。', 'きゅうかいうらのきしかいせいのホームラン。', 'kyūkai ura no kishi kaisei no hōmuran.', 'A comeback home run in the bottom of the ninth.'] } },
      { at: ['一進一退 = see-sawing, no clear progress'], head: ['一進一退', 'いっしんいったい', 'isshin ittai', 'one step forward, one back'],
        say: '<b>一進一退</b> describes talks, illnesses or markets that move forward and back with <b>no clear direction</b>.',
        v: 'yoji', d: { y: MD.isshin, pairs: ['one forward', 'one back'], t: 'blue',
          ex: ['新サービスの売上は一進一退が続いている。', 'しんサービスのうりあげはいっしんいったいがつづいている。', 'shin sābisu no uriage wa isshin ittai ga tsuzuite iru.', 'Sales of the new service keep going up and down.'] } },
      { at: ['# Ads and wordplay', 'Made-up four-kanji words (創作四字熟語) are a popular pun'], head: ['広告と言葉遊び', 'こうこくとことばあそび', 'kōkoku to kotoba asobi', 'ads and wordplay'],
        say: 'Ads and contests play with the form: <b>made-up four-kanji words</b> that sound like real idioms. Readers enjoy them because they know the originals.',
        v: 'flow', d: { fh: 'real idiom', from: ['一石二鳥', 'いっせきにちょう', 'isseki nichō', 'one stone, two birds'], via: ['もじる', 'twist it'],
          th: 'made-up ad copy (fictional)', to: ['一缶二鳥', 'いっかんにちょう', 'ikkan nichō', 'one can, two benefits — a fictional drink ad'], t: 'purple',
          note: 'Wordplay only works when the reader knows the <b>original</b> idiom.' } },
      { at: ['# Choosing the register', 'casual · everyday · neutral · formal'], head: ['硬さを選ぶ', 'かたさをえらぶ', 'katasa o erabu', 'choosing the register'],
        say: 'The same idea at four levels of formality. The idiom sits at the <b>formal</b> end: great in a report, stiff in a chat.',
        v: 'meter', d: { left: 'casual', right: 'formal', items: REG, note: 'All four mean “we tried many things”. Match the <b>reader</b>, not your vocabulary.' } },
      { at: ['# Don’t overdo it', 'One idiom per headline or paragraph'], head: ['使いすぎ', 'つかいすぎ', 'tsukaisugi', 'overuse'],
        say: 'Two idioms in one headline fight for attention. Keep the <b>stronger</b> one and say the rest plainly.',
        v: 'pairs', d: { items: [
          [['起死回生！前代未聞の一石二鳥プラン', '', 'kishi kaisei! zendai mimon no isseki nichō puran', 'three idioms: noisy'], ['売上を立て直す、新しい定額プラン', 'うりあげをたてなおす、あたらしいていがくプラン', 'uriage o tatenaosu, atarashii teigaku puran', 'plain and clear'], 'For customers, a <b>clear benefit</b> beats a stack of idioms.'],
          [['一進一退で五里霧中', '', 'isshin ittai de gori muchū', 'two idioms, vague'], ['交渉は一進一退', 'こうしょうはいっしんいったい', 'kōshō wa isshin ittai', 'one idiom, one fact'], 'One idiom plus <b>one fact</b> reads fastest.']] } },
      { at: ['# Read them fast'], head: ['やってみよう', '', 'yatte miyō', 'your turn'], wait: 5600,
        say: 'Your turn: complete each headline with the right idiom.',
        v: 'gap', d: { t: 'amber', items: [
          ['最下位チーム、', '起死回生', 'の逆転勝利', 'さいかいいチーム、＿＿のぎゃくてんしょうり', 'saikai-i chīmu, ___ no gyakuten shōri', 'Bottom team snatches a comeback win'],
          ['株価は', '一進一退', 'の展開', 'かぶかは＿＿のてんかい', 'kabuka wa ___ no tenkai', 'Share prices see-saw'],
          ['', '前代未聞', 'のシステム障害、全店で決済停止', '＿＿のシステムしょうがい…', '___ no shisutemu shōgai…', 'Unprecedented system outage stops payments at every store']] } }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'yj-at-work': {
      facts: [['試行錯誤', 'Trial and error: honest report of effort'], ['一朝一夕', 'Overnight; mostly in 一朝一夕には〜ない'], ['適材適所', 'The right person in the right role'],
        ['臨機応変', 'Adapting flexibly; common in customer service'], ['〜中 (ちゅう)', '試行錯誤中 = in the middle of trial and error']],
      pitfalls: ['Using 一朝一夕 without offering a next step: it sounds like an excuse.', 'Labelling a colleague 八方美人 or 優柔不断 in a meeting.', 'Packing several idioms into one email.'],
      uses: ['Stand-up and status reports: 試行錯誤しています.', 'Expectation management with clients: 一朝一夕には難しいですが….', 'Staffing plans and HR reviews: 適材適所.'],
      interview: [{ q: 'A client wants a big fix by tomorrow. How do you answer politely?', a: 'Say it cannot be done overnight (一朝一夕には難しいですが) and immediately give a concrete next step and date.' },
        { q: 'Why avoid 優柔不断 when talking about a colleague?', a: 'It judges their character. Describe the behaviour instead, for example 慎重に検討している.' }]
    },
    'yj-speeches': {
      facts: [['心機一転', 'A fresh start; the classic April idiom'], ['一致団結', 'Uniting as one team'], ['切磋琢磨', 'Improving each other through friendly rivalry'],
        ['一期一会', 'Treasure this once-only meeting; common at farewells'], ['300 characters a minute', 'A common rule of thumb for clear speaking speed']],
      pitfalls: ['Listing several idioms in a row like slogans.', 'Choosing an idiom with no story to back it up.', 'Running long: a one-minute speech that takes three minutes.'],
      uses: ['Kick-off meetings and 朝礼 (morning assemblies).', 'New fiscal year and New Year greetings.', 'Farewell parties (送別会) and award ceremonies.'],
      interview: [{ q: 'How would you structure a one-minute speech?', a: 'Greeting and occasion, a theme idiom and what it means for us, a short shared story, then the ask and thanks.' },
        { q: 'How long is one minute of spoken Japanese?', a: 'A common rule of thumb is about 300 characters; leave room for pauses.' }]
    },
    'yj-headlines': {
      facts: [['起死回生', 'Dramatic comeback'], ['一進一退', 'See-sawing, no clear progress'], ['前代未聞', 'Unheard-of, unprecedented'],
        ['創作四字熟語', 'Made-up four-kanji words used as puns in ads and contests'], ['Register', 'Idioms sit at the formal end of the scale']],
      pitfalls: ['Stacking idioms in one headline.', 'Using a formal idiom in friendly customer copy where warmth matters.', 'Wordplay on an idiom your audience does not know.'],
      uses: ['Reading news headlines quickly.', 'Writing reports and press releases.', 'Ad copy and campaign names (with plain-language support).'],
      interview: [{ q: 'Why are four-kanji idioms common in headlines?', a: 'Four characters can carry the meaning of a whole clause, which saves space and signals the story type at a glance.' },
        { q: 'When would you choose plain words instead?', a: 'When the reader needs warmth or clarity, such as customer messages or casual chat; idioms can sound stiff there.' }]
    }
  });
})();
