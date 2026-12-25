/* Japanese Grammar Visualized track: Intermediate lessons (level 'mid'): the a-i-u-e-o rows of Group 1 verbs,
 * the て form machine, and 〜ている on a timeline. Uses the engine in core.js (window.TGV).
 * Every example sentence is original, written for this track. People, companies and figures are fictional examples.
 * CSS: core.css (every class and id starts with tgrammarvis-). */
(function () {
  'use strict';
  var T = window.TGV, lesson = T.lesson, fail = T.fail;
  var S = [];

  /* ======================= 1. The vowel rows ======================= */
  /* Group 1 verbs: [stem, five kana of the row (a i u e o), romaji of the row] — forms are built and checked below */
  var ROWS = {
    kaku: ['書', ['か', 'き', 'く', 'け', 'こ'], ['ka', 'ki', 'ku', 'ke', 'ko']],
    nomu: ['飲', ['ま', 'み', 'む', 'め', 'も'], ['ma', 'mi', 'mu', 'me', 'mo']],
    hanasu: ['話', ['さ', 'し', 'す', 'せ', 'そ'], ['sa', 'shi', 'su', 'se', 'so']],
    matsu: ['待', ['た', 'ち', 'つ', 'て', 'と'], ['ta', 'chi', 'tsu', 'te', 'to']]
  };
  var ADD = ['ない', 'ます', '', 'ば', 'う'];
  var form = function (v, k) { return ROWS[v][0] + ROWS[v][1][k] + ADD[k]; };
  var EXPECT = { kaku: ['書かない', '書きます', '書く', '書けば', '書こう'], nomu: ['飲まない', '飲みます', '飲む', '飲めば', '飲もう'],
    hanasu: ['話さない', '話します', '話す', '話せば', '話そう'], matsu: ['待たない', '待ちます', '待つ', '待てば', '待とう'] };
  Object.keys(EXPECT).forEach(function (v) {
    EXPECT[v].forEach(function (f, k) { if (form(v, k) !== f) fail('gv-vowel-rows', 'form ' + v + ' ' + k + ': ' + form(v, k)); });
  });
  var ADDL = ['+ ない · not', '+ ます · polite', 'dictionary form', '+ ば · if  /  + る · can', '+ う · let’s'];
  var vw = function (on, prev, s, n) {
    return { stem: ROWS.kaku[0], row: ROWS.kaku[1], ro: ROWS.kaku[2], add: ADDL, on: on, prev: prev, s: s, note: n };
  };
  S.push(lesson({
    level: 'mid', key: 'm1', id: 'gv-vowel-rows', title: 'The Vowel Rows: One Verb, Five Forms', pillar: 'Verb forms', file: 'vowel-rows.md',
    tag: 'A Group 1 verb keeps its stem and slides its last sound along the <b>a · i · u · e · o</b> rows; each row opens a different form.',
    moral: 'Group 1: slide the last sound to the right row, then add the ending',
    code: [
      '# Group 1 verbs slide on the a-i-u-e-o rows',
      '書く: か き く け こ',
      'a-row + ない → 書かない (not write)',
      'i-row + ます → 書きます (polite)',
      'u-row = dictionary form → 書く',
      'e-row + ば → 書けば (if) · + る → 書ける (can)',
      'o-row + う → 書こう (let’s write)',
      '',
      '# Every Group 1 verb works the same way',
      '飲む: ま み む め も · 話す: さ し す せ そ',
      '',
      '# う-verbs use わ on the a-row',
      '買う → 買わない (not 買あない)',
      '',
      '# Group 2: drop る, add the ending',
      '食べる → 食べない · 食べます · 食べれば · 食べよう',
      '',
      '# Group 3: learn by heart',
      'する → しない · します · すれば · しよう',
      '来る → こない · きます · くれば · こよう'
    ],
    steps: [
      { at: ['# Group 1 verbs slide on the a-i-u-e-o rows', '書く: か き く け こ', 'u-row = dictionary form → 書く'], head: ['五つの段', 'いつつのだん', 'itsutsu no dan', 'five rows'],
        say: '書く ends in <b>く</b>, which lives in the か-column: <b>か き く け こ</b>. The dictionary form sits on the <b>u-row</b>.',
        v: 'vowel', d: vw(2, 2, ['書く', 'かく', 'kaku', 'write (dictionary form)'], 'The stem <b>書</b> never changes; only the last sound moves.') },
      { at: ['a-row + ない → 書かない (not write)'], head: ['あ段 ＋ ない', 'あだん ＋ ない', 'a-dan + nai', 'a-row + ない'],
        say: 'Slide up to the <b>a-row</b> and add ない: 書<b>か</b>ない, “do not write”.',
        v: 'vowel', d: vw(0, 2, ['書かない', 'かかない', 'kakanai', 'do not write']) },
      { at: ['i-row + ます → 書きます (polite)'], head: ['い段 ＋ ます', 'いだん ＋ ます', 'i-dan + masu', 'i-row + ます'],
        say: 'The <b>i-row</b> carries ます: 書<b>き</b>ます. The same stem form also builds 書きたい (want to write).',
        v: 'vowel', d: vw(1, 0, ['書きます', 'かきます', 'kakimasu', 'write (polite)']) },
      { at: ['e-row + ば → 書けば (if) · + る → 書ける (can)'], head: ['え段 ＋ ば／る', 'えだん ＋ ば／る', 'e-dan + ba / ru', 'e-row + ば / る'],
        say: 'The <b>e-row</b> does two jobs: + ば makes “if” (書けば), + る makes “can” (書ける).',
        v: 'vowel', d: vw(3, 1, ['書けば ・ 書ける', 'かけば ・ かける', 'kakeba · kakeru', 'if (I) write · can write']) },
      { at: ['o-row + う → 書こう (let’s write)'], head: ['お段 ＋ う', 'おだん ＋ う', 'o-dan + u', 'o-row + う'],
        say: 'The <b>o-row</b> + う is the volitional form: 書<b>こう</b>, “let’s write” (casual).',
        v: 'vowel', d: vw(4, 3, ['書こう', 'かこう', 'kakō', 'let’s write'], 'Polite version: 書きましょう.') },
      { at: ['# Every Group 1 verb works the same way', '飲む: ま み む め も · 話す: さ し す せ そ'], head: ['どの動詞も同じ', 'どのどうしもおなじ', 'dono dōshi mo onaji', 'every verb, same moves'],
        say: 'Every Group 1 verb makes the <b>same five moves</b>; only the column changes. Read across a row and the pattern jumps out.',
        v: 'rows', d: { cols: ['verb', 'a + ない', 'i + ます', 'e + ば', 'o + う'], ct: ['gray', 'red', 'blue', 'amber', 'green'], w: '1fr 1fr 1fr 1fr 1fr',
          rows: ['kaku', 'nomu', 'hanasu', 'matsu'].map(function (v) {
            return [[form(v, 2), v], [form(v, 0), ''], [form(v, 1), ''], [form(v, 3), ''], [form(v, 4), '']];
          }), note: 'Watch the irregular-looking sounds: 話<b>し</b>ます, 待<b>ち</b>ます, 待<b>つ</b>. They are just the spelling of that row.' } },
      { at: ['# う-verbs use わ on the a-row', '買う → 買わない (not 買あない)'], head: ['う → わ', 'う → わ', 'u → wa', 'う becomes わ'],
        say: 'One trap: verbs ending in <b>う</b> use <b>わ</b> on the a-row, not あ. 買う → 買<b>わ</b>ない.',
        v: 'machine', d: { a: ['買', 'う', 'kau', 'buy'], rule: ['う → わ', 'a-row of う-verbs'], b: ['買', 'わない', 'kawanai', 'do not buy'], t: 'red',
          chips: ['会う → 会わない', '言う → 言わない', '使う → 使わない'] } },
      { at: ['# Group 2: drop る, add the ending', '食べる → 食べない · 食べます · 食べれば · 食べよう', '# Group 3: learn by heart'], head: ['グループ2と3', 'グループにとさん', 'gurūpu ni to san', 'Groups 2 and 3'],
        say: '<b>Group 2</b> does not slide: drop る and add the ending. <b>Group 3</b> (する, 来る) are learned by heart.',
        v: 'rows', d: { cols: ['verb', 'ない', 'ます', 'ば', 'volitional'], ct: ['gray', 'red', 'blue', 'amber', 'green'], w: '1fr 1fr 1fr 1fr 1fr', rows: [
          [['食べる', 'G2 · eat'], '食べない', '食べます', '食べれば', '食べよう'],
          [['見る', 'G2 · see'], '見ない', '見ます', '見れば', '見よう'],
          [['する', 'G3 · do'], 'しない', 'します', 'すれば', 'しよう'],
          [['来る', 'G3 · come'], ['来ない', 'こない'], ['来ます', 'きます'], ['来れば', 'くれば'], ['来よう', 'こよう']]] } },
      { at: ['a-row + ない → 書かない (not write)', 'e-row + ば → 書けば (if) · + る → 書ける (can)', 'o-row + う → 書こう (let’s write)'], head: ['やってみよう', 'やってみよう', 'yatte miyō', 'your turn'], wait: 5600,
        say: 'Your turn: find the row, then the ending. Check each answer as it drops in.',
        v: 'gap', d: { items: [
          ['今日は雨だから、傘を', '持とう', '。', 'きょうはあめだから、かさを＿＿。', 'kyō wa ame da kara, kasa o ___.', 'It is raining today, so let’s take an umbrella. (持つ → volitional)'],
          ['急', 'げば', '、間に合います。', 'いそ＿＿、まにあいます。', 'iso___, ma ni aimasu.', 'If you hurry, you will make it. (急ぐ → ば)'],
          ['私はコーヒーを', '飲まない', '。', 'わたしはコーヒーを＿＿。', 'watashi wa kōhī o ___.', 'I don’t drink coffee. (飲む → ない)']] } }
    ]
  }));

  /* ======================= 2. The て form machine ======================= */
  /* [dictionary, て form, ending group] — every Group 1 ending is covered once, checked below */
  var TE = [['買う', '買って', 'utsuru'], ['待つ', '待って', 'utsuru'], ['帰る', '帰って', 'utsuru'], ['飲む', '飲んで', 'mubunu'], ['遊ぶ', '遊んで', 'mubunu'],
    ['死ぬ', '死んで', 'mubunu'], ['書く', '書いて', 'ku'], ['泳ぐ', '泳いで', 'gu'], ['話す', '話して', 'su']];
  var TE_END = { utsuru: 'って', mubunu: 'んで', ku: 'いて', gu: 'いで', su: 'して' };
  TE.forEach(function (r) { if (r[0].slice(0, -1) + TE_END[r[2]] !== r[1]) fail('gv-te-form', 'て form ' + r[0]); });
  S.push(lesson({
    level: 'mid', key: 'm2', id: 'gv-te-form', title: 'The て Form Machine', pillar: 'Verb forms', file: 'te-form.md',
    tag: 'The <b>て form</b> links actions, makes requests and builds 〜ている. For Group 1 verbs the <b>last sound</b> decides which of five changes you get.',
    moral: 'Sort by the last sound: って, んで, いて, いで or して',
    code: [
      '# て form = the linking form',
      'Group 1: the last sound decides',
      'う・つ・る → って  買って · 待って · 帰って',
      'む・ぶ・ぬ → んで  飲んで · 遊んで · 死んで',
      'く → いて · ぐ → いで  書いて · 泳いで',
      'す → して  話して',
      '行く → 行って (the one exception)',
      'Group 2: drop る + て  食べて',
      'Group 3: して · 来て (きて)',
      '',
      '# What て does',
      'Links actions in order: 起きて、顔を洗って、出かける',
      'Asks politely: 〜てください',
      'Builds 〜ている (next lesson)',
      '',
      '# た form = the same change with た',
      '飲んで → 飲んだ · 書いて → 書いた'
    ],
    steps: [
      { at: ['# て form = the linking form', 'Group 1: the last sound decides', 'う・つ・る → って  買って · 待って · 帰って'], head: ['う・つ・る → って', 'う・つ・る → って', 'u / tsu / ru → tte', 'small っ + て'],
        say: 'Feed in 待つ. The machine sees <b>つ</b> and outputs a small っ plus て: <b>待って</b>. う and る do the same.',
        v: 'machine', d: { a: ['待', 'つ', 'matsu', 'wait'], rule: ['つ → って', 'う · つ · る'], b: ['待', 'って', 'matte', 'wait and … / please wait'], t: 'blue',
          chips: ['買う → 買って', '帰る → 帰って', '作る → 作って'] } },
      { at: ['む・ぶ・ぬ → んで  飲んで · 遊んで · 死んで'], head: ['む・ぶ・ぬ → んで', 'む・ぶ・ぬ → んで', 'mu / bu / nu → nde', 'ん + で'],
        say: 'む, ぶ and ぬ turn into <b>んで</b>, with a voiced で: 飲む → <b>飲んで</b>.',
        v: 'machine', d: { a: ['飲', 'む', 'nomu', 'drink'], rule: ['む → んで', 'む · ぶ · ぬ'], b: ['飲', 'んで', 'nonde', 'drink and …'], t: 'purple',
          chips: ['遊ぶ → 遊んで', '読む → 読んで', '死ぬ → 死んで'] } },
      { at: ['く → いて · ぐ → いで  書いて · 泳いで'], head: ['く → いて ・ ぐ → いで', 'く → いて ・ ぐ → いで', 'ku → ite · gu → ide', 'い + て / で'],
        say: 'く becomes <b>いて</b>; its voiced twin ぐ becomes <b>いで</b>. 書く → 書いて, 泳ぐ → 泳いで.',
        v: 'machine', d: { a: ['書', 'く', 'kaku', 'write'], rule: ['く → いて', 'ぐ → いで'], b: ['書', 'いて', 'kaite', 'write and …'], t: 'amber',
          chips: ['聞く → 聞いて', '泳ぐ → 泳いで', '急ぐ → 急いで'] } },
      { at: ['す → して  話して'], head: ['す → して', 'す → して', 'su → shite', 'し + て'],
        say: 'す becomes <b>して</b>: 話す → 話して. That is the last regular change.',
        v: 'machine', d: { a: ['話', 'す', 'hanasu', 'speak'], rule: ['す → して', 'す only'], b: ['話', 'して', 'hanashite', 'speak and …'], t: 'green',
          chips: ['貸す → 貸して', '出す → 出して', '消す → 消して'] } },
      { at: ['行く → 行って (the one exception)', 'Group 2: drop る + て  食べて', 'Group 3: して · 来て (きて)'], head: ['例外', 'れいがい', 'reigai', 'the exception'],
        say: '<b>行く</b> ends in く but breaks the rule: <b>行って</b>, not 行いて. Group 2 drops る + て; する → して, 来る → きて.',
        v: 'machine', d: { a: ['行', 'く', 'iku', 'go'], rule: ['く → って', 'only 行く'], b: ['行', 'って', 'itte', 'go and …'], t: 'red',
          chips: ['食べる → 食べて', 'する → して', '来る → 来て (きて)'] } },
      { at: ['う・つ・る → って  買って · 待って · 帰って', 'む・ぶ・ぬ → んで  飲んで · 遊んで · 死んで', 'く → いて · ぐ → いで  書いて · 泳いで', 'す → して  話して'], head: ['五つのグループ', 'いつつのグループ', 'itsutsu no gurūpu', 'five sound groups'],
        say: 'The whole machine on one table: <b>five endings</b> for Group 1, sorted by the last sound.',
        v: 'rows', d: { cols: ['last sound', 'becomes', 'examples'], ct: ['gray', 'amber', 'blue'], w: '150px 130px 1fr', rows: [
          [['う・つ・る', 'u · tsu · ru'], ['って', 'tte'], [TE[0][1] + '・' + TE[1][1] + '・' + TE[2][1], 'katte · matte · kaette']],
          [['む・ぶ・ぬ', 'mu · bu · nu'], ['んで', 'nde'], [TE[3][1] + '・' + TE[4][1] + '・' + TE[5][1], 'nonde · asonde · shinde']],
          [['く', 'ku'], ['いて', 'ite'], [TE[6][1] + '・聞いて', 'kaite · kiite']],
          [['ぐ', 'gu'], ['いで', 'ide'], [TE[7][1] + '・急いで', 'oyoide · isoide']],
          [['す', 'su'], ['して', 'shite'], [TE[8][1] + '・貸して', 'hanashite · kashite']]] } },
      { at: ['# What て does', 'Links actions in order: 起きて、顔を洗って、出かける'], head: ['動作をつなぐ', 'どうさをつなぐ', 'dōsa o tsunagu', 'linking actions'],
        say: 'て <b>chains actions in order</b>: get up, then wash, then go out. Only the last verb shows the tense.',
        v: 'time', d: { ticks: [[8, '7:00'], [50, '7:15'], [92, '7:40']], bars: [[3, 30, 'blue', '起きて'], [36, 64, 'purple', '顔を洗って'], [70, 97, 'green', '出かけた']],
          s: ['七時に起きて、顔を洗って、出かけた。', 'しちじにおきて、かおをあらって、でかけた。', 'shichi-ji ni okite, kao o aratte, dekaketa.', 'I got up at seven, washed my face and went out.'],
          note: 'The final <b>出かけた</b> (past) makes the whole chain past.' } },
      { at: ['Asks politely: 〜てください', '# た form = the same change with た', '飲んで → 飲んだ · 書いて → 書いた'], head: ['てください ・ た形', 'てください ・ たけい', 'te kudasai · ta-kei', 'requests and the past'],
        say: 'Add <b>ください</b> for a polite request. And the plain past is the <b>same change</b> with た: 飲んで → 飲んだ.',
        v: 'cards', d: { items: [
          { h: 'て + ください · request', t: 'blue', s: ['ここに名前を書いてください。', 'ここになまえをかいてください。', 'koko ni namae o kaite kudasai.', 'Please write your name here.'] },
          { h: 'same change + た · past', t: 'green', s: ['昨日、ジュースを飲んだ。', 'きのう、ジュースをのんだ。', 'kinō, jūsu o nonda.', 'I drank juice yesterday.'] }],
          note: 'Learn the て machine once and you get the <b>た form for free</b>.' } },
      { at: ['Group 1: the last sound decides', '行く → 行って (the one exception)'], head: ['やってみよう', 'やってみよう', 'yatte miyō', 'your turn'], wait: 5600,
        say: 'Your turn: run each verb through the machine.',
        v: 'gap', d: { items: [
          ['ちょっと', '待って', 'ください。', 'ちょっと＿＿ください。', 'chotto ___ kudasai.', 'Please wait a moment. (待つ)'],
          ['駅まで', '歩いて', '行きます。', 'えきまで＿＿いきます。', 'eki made ___ ikimasu.', 'I walk to the station. (歩く)'],
          ['昨日は図書館に', '行って', '、本を借りた。', 'きのうはとしょかんに＿＿、ほんをかりた。', 'kinō wa toshokan ni ___, hon o karita.', 'Yesterday I went to the library and borrowed a book. (行く)']] } }
    ]
  }));

  /* ======================= 3. 〜ている on a timeline ======================= */
  S.push(lesson({
    level: 'mid', key: 'm3', id: 'gv-teiru', title: '〜ている on a Timeline', pillar: 'Verb forms', file: 'te-iru.md',
    tag: '〜ている draws two different pictures: an action <b>still going on</b>, or the <b>result of a change</b> that is still there. The verb decides which.',
    moral: 'Action verb + ている = going on; change verb + ている = the result is still there',
    code: [
      '# 〜ている has two pictures',
      'Action verbs: going on right now',
      '  雨が降っている · 本を読んでいる',
      'Change verbs: the result is still there',
      '  窓が開いている · 結婚している',
      '',
      '# Habits and jobs',
      '毎朝走っている · 銀行で働いている',
      '',
      '# Not yet: まだ〜ていない',
      'まだ食べていない = have not eaten yet',
      '',
      '# Casual speech: ている → てる',
      '読んでる · 知ってる',
      '',
      '# 知る is special',
      '知っている = know · 知らない = do not know'
    ],
    steps: [
      { at: ['# 〜ている has two pictures', 'Action verbs: going on right now', '  雨が降っている · 本を読んでいる'], head: ['進行中', 'しんこうちゅう', 'shinkōchū', 'in progress'],
        say: 'With an <b>action verb</b>, ている is a bar that started before <b>now</b> and runs past it: it is raining.',
        v: 'time', d: { ticks: [[15, 'started'], [90, 'later']], now: 55, bars: [[15, 88, 'blue', '降っている · raining']],
          s: ['雨が降っている。', 'あめがふっている。', 'ame ga futte iru.', 'It is raining (now).'], note: 'The red line is <b>now</b>; the bar covers it.' } },
      { at: ['  雨が降っている · 本を読んでいる'], head: ['今、読んでいる', 'いま、よんでいる', 'ima, yonde iru', 'reading now'],
        say: 'Same picture for any action that takes time: <b>読んでいる</b>, someone is in the middle of reading.',
        v: 'time', d: { ticks: [[20, '9:00'], [86, '10:30']], now: 52, bars: [[20, 86, 'purple', '読んでいる · reading']],
          s: ['妹は部屋で本を読んでいます。', 'いもうとはへやでほんをよんでいます。', 'imōto wa heya de hon o yonde imasu.', 'My sister is reading in her room.'] } },
      { at: ['Change verbs: the result is still there', '  窓が開いている · 結婚している'], head: ['結果の状態', 'けっかのじょうたい', 'kekka no jōtai', 'the result state'],
        say: 'With a <b>change verb</b> like 開く (open), the change is a single <b>dot</b>. ている is the state left behind: the window is (still) open.',
        v: 'time', d: { ticks: [[25, 'it opened']], now: 72, dots: [[25, 'amber', 'opened']], bars: [[26, 92, 'amber', '開いている · open (state)', 1]],
          s: ['窓が開いている。', 'まどがあいている。', 'mado ga aite iru.', 'The window is open.'], note: 'Nobody is opening it now: it <b>was opened</b>, and it <b>stays</b> open.' } },
      { at: ['  窓が開いている · 結婚している'], head: ['結婚している', 'けっこんしている', 'kekkon shite iru', 'is married'],
        say: '結婚する is a change: the wedding is one dot. <b>結婚している</b> = is married, the state since then. 結婚する alone would mean a <b>future</b> wedding.',
        v: 'time', d: { ticks: [[18, 'wedding'], [88, 'future']], now: 60, dots: [[18, 'red', '結婚した'], [88, 'gray', '結婚する?', 1]], bars: [[19, 86, 'red', '結婚している · married', 1]],
          s: ['兄は結婚しています。', 'あにはけっこんしています。', 'ani wa kekkon shite imasu.', 'My older brother is married.'] } },
      { at: ['# Habits and jobs', '毎朝走っている · 銀行で働いている'], head: ['習慣', 'しゅうかん', 'shūkan', 'habits'],
        say: 'Repeated dots across time are a <b>habit</b>: ている covers “these days I run every morning” and also your job.',
        v: 'time', d: { ticks: [[10, 'Mon'], [28, 'Tue'], [46, 'Wed'], [64, 'Thu'], [82, 'Fri']], now: 70, dotDelay: 200,
          dots: [[10, 'green', '走る'], [28, 'green', ''], [46, 'green', ''], [64, 'green', ''], [82, 'green', '', 1]],
          s: ['毎朝、公園で走っています。', 'まいあさ、こうえんではしっています。', 'maiasa, kōen de hashitte imasu.', 'I run in the park every morning (these days).'], note: 'Jobs too: 銀行で<b>働いています</b>, I work at a bank.' } },
      { at: ['# Not yet: まだ〜ていない', 'まだ食べていない = have not eaten yet'], head: ['まだ〜ていない', 'まだ〜ていない', 'mada … te inai', 'not yet'],
        say: '“Not yet” is a dot that has <b>not happened</b> before now: <b>まだ食べていない</b>. Plain まだ食べない sounds like “I won’t eat yet”.',
        v: 'time', d: { ticks: [[12, 'morning'], [86, 'later?']], now: 50, dots: [[80, 'gray', '食べる', 1]], bars: [[12, 50, 'gray', 'no lunch yet', 1]],
          s: ['まだ昼ご飯を食べていません。', 'まだひるごはんをたべていません。', 'mada hirugohan o tabete imasen.', 'I haven’t had lunch yet.'] } },
      { at: ['# Casual speech: ている → てる', '読んでる · 知ってる'], head: ['ている → てる', 'ている → てる', 'te iru → teru', 'casual short form'],
        say: 'In casual speech the い drops out: <b>読んでいる → 読んでる</b>. Same meaning, faster to say.',
        v: 'machine', d: { a: ['読んで', 'いる', 'yonde iru', 'is reading'], rule: ['い drops', 'casual speech'], b: ['読んで', 'る', 'yonderu', 'is reading (casual)'], t: 'purple',
          chips: ['何してる？', '知ってる', '待ってるね'] } },
      { at: ['# 知る is special', '知っている = know · 知らない = do not know'], head: ['知る', 'しる', 'shiru', 'to know'],
        say: '知る is a change (to get to know), so “I know” is <b>知っている</b>. But “I don’t know” is plain <b>知らない</b>, never 知っていない.',
        v: 'pairs', d: { items: [
          [['その店、知っていない。', 'そのみせ、しっていない。', 'sono mise, shitte inai.', 'that shop, I don’t know (wrong)'], ['その店、知らない。', 'そのみせ、しらない。', 'sono mise, shiranai.', 'I don’t know that shop.'], 'Negative of 知っている is 知らない (polite: 知りません).'],
          [['田中さんを知ります。', 'たなかさんをしります。', 'Tanaka-san o shirimasu.', 'I know Ms Tanaka (wrong)'], ['田中さんを知っています。', 'たなかさんをしっています。', 'Tanaka-san o shitte imasu.', 'I know Ms Tanaka.'], 'Knowing is a state, so it needs ている.']] } },
      { at: ['Action verbs: going on right now', 'Change verbs: the result is still there'], head: ['やってみよう', 'やってみよう', 'yatte miyō', 'your turn'], wait: 5600,
        say: 'Your turn: is it an ongoing action, a result, or not yet?',
        v: 'gap', d: { items: [
          ['見て、電気が', 'ついている', 'よ。', 'みて、でんきが＿＿よ。', 'mite, denki ga ___ yo.', 'Look, the light is on. (つく: change → result)'],
          ['ケンは今、電話で', '話している', '。', 'ケンはいま、でんわで＿＿。', 'Ken wa ima, denwa de ___.', 'Ken is talking on the phone now. (action)'],
          ['レポートはまだ', '書いていません', '。', 'レポートはまだ＿＿。', 'repōto wa mada ___.', 'I haven’t written the report yet.']] } }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'gv-vowel-rows': {
      facts: [['段 (dan)', 'A vowel row of the kana table: a, i, u, e, o'],
        ['Group 1 (五段動詞)', 'Verbs whose last sound moves through all five rows'],
        ['Group 2 (一段動詞)', 'Verbs ending in -eru / -iru that just drop る'],
        ['Group 3', 'する and 来る, plus nouns + する (勉強する)']],
      pitfalls: ['Treating look-alike Group 1 verbs (帰る, 入る, 走る, 知る) as Group 2: 帰らない, not 帰ない.',
        'Writing 買あない: う-verbs use わ on the a-row.',
        'Reading 来 the same way everywhere: こない, きます, くれば, こよう.'],
      uses: ['Reading the polite form you hear (書きます) and finding the dictionary form to look it up.',
        'Building negatives, invitations and conditions from one rule instead of memorising each form.'],
      interview: [{ q: 'Why is Japanese verb conjugation called 五段 (five-row) for Group 1?', a: 'Because the last sound of the verb moves through the a, i, u, e and o rows of the kana table, and each row carries different endings.' },
        { q: 'How do you tell 帰る (Group 1) from 変える (Group 2)?', a: 'You cannot always tell from the spelling; learn the group with the word. The ない form shows it: 帰らない vs 変えない.' }]
    },
    'gv-te-form': {
      facts: [['て形 (te-kei)', 'The linking form of a verb'],
        ['音便 (onbin)', 'The sound change in Group 1 て / た forms (って, んで, いて, いで)'],
        ['〜てください', 'Polite request: please do'],
        ['た形', 'Plain past: built with exactly the same change as て']],
      pitfalls: ['行く → 行いて: the only exception is 行って.',
        'Forgetting the voiced pair: 泳ぐ → 泳いで (not 泳いて).',
        'Putting the tense on every verb in a chain: only the last verb carries it.'],
      uses: ['Giving and following instructions at work: 確認して、送ってください.',
        'Telling what you did in order: 会社に行って、会議に出て、帰った.'],
      interview: [{ q: 'How do you form the て form of a Group 1 verb ending in む?', a: 'Replace む with んで: 飲む → 飲んで. The same goes for ぶ and ぬ.' },
        { q: 'Why is learning the て form also learning the た form?', a: 'Both use the same sound change; only the vowel differs: 書いて / 書いた, 飲んで / 飲んだ.' }]
    },
    'gv-teiru': {
      facts: [['継続動詞', 'Action verbs that take time (読む, 走る): ている = in progress'],
        ['瞬間動詞', 'Change verbs that happen in a moment (開く, 結婚する, 死ぬ): ている = resulting state'],
        ['まだ〜ていない', 'Not yet'],
        ['〜てる', 'Casual contraction of 〜ている']],
      pitfalls: ['Reading 窓が開いている as “someone is opening the window”: it means it is open.',
        'Saying 知っていない for “do not know”: use 知らない.',
        'Saying まだ食べない for “haven’t eaten yet”: use まだ食べていない.'],
      uses: ['Status updates at work: 今、資料を作っています; 会議室のドアが閉まっています.',
        'Talking about jobs and routines: 東京で働いています; 毎日日本語を勉強しています.'],
      interview: [{ q: 'Why does 死んでいる mean “is dead” and not “is dying”?', a: '死ぬ is a change verb; ている shows the state after the change. “Dying” would be 死にかけている.' },
        { q: 'How do you say “I have not done it yet” in Japanese?', a: 'まだ + て form + いない: まだしていない (polite: まだしていません).' }]
    }
  });
})();
