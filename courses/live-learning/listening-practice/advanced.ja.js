/* Japanese Listening Practice track: Advanced lessons (level 'adv'): changed plans and self-corrections,
 * hearing an indirect no, and keigo as a clue to who does what. Uses window.TLP from core.js (loaded first).
 * Japanese is shown with a kana reading, Hepburn romaji and an English meaning.
 * Every dialogue is original, written for this track. Not JLPT material.
 * People and companies are fictional examples.
 * CSS: core.css (shared; every class and id starts with tlisteningp-). */
(function () {
  'use strict';
  var T = window.TLP;
  if (!T) throw new Error('listening-practice advanced: core.js must load first');
  var lesson = T.lesson, fail = T.fail;
  var S = [];

  /* ======================= 1. Changed plans and self-corrections ======================= */
  (function () {
    var HARA = ['原', 'チームリーダー', 'purple', 1, 0], LEE = ['リー', '新メンバー', 'blue', 0, 1];
    var H1 = ['明日の会議ですが、三階の会議室Aで…あ、違った、五階のBでした。', 'あしたのかいぎですが、さんがいのかいぎしつエーで…あ、ちがった、ごかいのビーでした。', 'ashita no kaigi desu ga, sangai no kaigishitsu ē de… a, chigatta, gokai no bī deshita.', 'About tomorrow’s meeting: room A on the 3rd floor… oh, wrong, it was B on the 5th.'];
    var H2 = ['時間は十時から、いや、十時半からです。', 'じかんはじゅうじから、いや、じゅうじはんからです。', 'jikan wa jūji kara, iya, jūji-han kara desu.', 'It starts at ten, no, at half past ten.'];
    var H3 = ['資料は印刷じゃなくて、データで送ってください。', 'しりょうはいんさつじゃなくて、データでおくってください。', 'shiryō wa insatsu ja nakute, dēta de okutte kudasai.', 'Send the documents as files, not on paper.'];
    var H4 = ['あ、それと、参加者は八人と言いましたが、やっぱり十人になりました。', 'あ、それと、さんかしゃははちにんといいましたが、やっぱりじゅうにんになりました。', 'a, soreto, sankasha wa hachinin to iimashita ga, yappari jūnin ni narimashita.', 'Oh, and I said eight people, but in the end it will be ten.'];
    var L1 = ['確認します。五階のB、十時半から、データで、十人ですね。', 'かくにんします。ごかいのビー、じゅうじはんから、データで、じゅうにんですね。', 'kakunin shimasu. gokai no bī, jūji-han kara, dēta de, jūnin desu ne.', 'Let me check: room B on the 5th floor, from 10:30, as files, ten people.'];
    var W = [
      [['明日の会議ですが、', 'あしたのかいぎですが、', 'ashita no kaigi desu ga', 'about tomorrow’s meeting'], '話題', 'gray'],
      [['三階の会議室Aで…', 'さんがいのかいぎしつエーで…', 'sangai no kaigishitsu ē de…', 'in room A, 3rd floor…'], 'A室 · 3階', 'gray'],
      [['あ、違った、', 'あ、ちがった、', 'a, chigatta', 'oh, wrong'], '合図！', 'red'],
      [['五階のBでした。', 'ごかいのビーでした。', 'gokai no bī deshita', 'it was B, 5th floor'], 'B室 · 5階', 'green']];
    if (W.map(function (s) { return s[0][0]; }).join('') !== H1[0]) fail('changed-plans', 'segments do not join into the line');
    /* [item, first said, final] */
    var CH = [['部屋', '3階 · A', '5階 · B'], ['開始', '10:00', '10:30'], ['資料', '印刷（紙）', 'データ（ファイル）'], ['人数', '8人', '10人']];
    if (CH.some(function (c) { return c[1] === c[2]; })) fail('changed-plans', 'every item must change');
    var HEAD = ['予定の変更', 'よていのへんこう', 'yotei no henkō', 'a change of plan'];
    S.push(lesson({
      level: 'adv', key: 'a1', id: 'changed-plans', title: '予定変更と言い直し', pillar: '追跡', file: 'changed-plans.md',
      tag: '話し手は文の途中で言い直します。<b>合図の言葉</b>が聞こえたら、直前の値を消して新しい値を待ちます。',
      moral: '言い直しの合図は「直前の値を消せ」という意味です。最後の値を書き、最後に復唱します。',
      cast: [HARA, LEE],
      code: [
        '# 言い直しの合図',
        '違った / 違いました · いや · じゃなくて · やっぱり',
        '',
        '# スクリプト · 明日の会議',
        '原: ' + H1[0], '原: ' + H2[0], '原: ' + H3[0], '原: ' + H4[0], 'リー: ' + L1[0],
        '',
        '# X ではなく Y',
        'X じゃなくて Y（話し言葉）· X ではなく Y（改まった言い方）',
        '',
        '# 最初の値と最後の値',
        CH.map(function (c) { return c[1] + ' → ' + c[2]; }).join(' · '),
        '',
        '# 習慣',
        '最後の値だけを書く · 最後に復唱する'
      ],
      steps: [
        { at: ['# 言い直しの合図', '違った / 違いました · いや · じゃなくて · やっぱり'], head: ['言い直しの合図', 'いいなおしのあいず', 'iinaoshi no aizu', 'correction signals'], t: 'red',
          say: '人が言い直すときは、まず<b>合図の言葉</b>が来ます。それが聞こえたら、直前の値がこれから置き換わるとわかります。',
          v: 'cards', d: { cols: 4, items: [
            { s: ['違った', 'ちがった', 'chigatta', 'あ、違う'], t: 'red', n: '直前に言ったことを取り消します。' },
            { s: ['いや', '', 'iya', 'いや、つまり…'], t: 'red', n: '文の途中ですばやく直します。' },
            { s: ['じゃなくて', '', 'ja nakute', 'X ではなく…'], t: 'amber', n: 'X を Y に入れ替えます。' },
            { s: ['やっぱり', '', 'yappari', '結局…'], t: 'purple', n: '決定が変わりました。' }] } },
        { at: ['原: ' + H1[0]], head: HEAD, t: 'red',
          say: '1回目はスクリプトなしで。部屋の名前、<b>違った</b>、そして2つ目の部屋。合図が文を「古い値」と「新しい値」に分けます。',
          v: 'wave', d: { pass: '1行目 · スクリプトなし', segs: W, caught: [[1, '三階', 'gray'], [2, '違った', 'red'], [3, '五階', 'green']] } },
        { at: ['原: ' + H1[0]], head: HEAD, t: 'red',
          say: 'メモでは 3階 · A を<b>線で消し</b>、5階 · B を残します。合図のあとでは、最初の値を信じてはいけません。',
          v: 'split', d: { lw: 450,
            l: { v: 'talk', d: { lines: [[0, H1, '', ['三階の会議室A', '違った', '五階のB']]] } },
            r: { v: 'track', d: { items: [['3F · A', '最初の値', 'gray', 1], ['5F · B', '最後の値', 'green', 0]] } } } },
        { at: ['原: ' + H2[0]], head: HEAD, t: 'red',
          say: '<b>いや</b>はいちばん速い言い直しです。1拍のあとに新しい時間が来ます。十時が<b>十時半</b>になります。',
          v: 'split', d: { lw: 450,
            l: { v: 'talk', d: { lines: [[0, H2, '', ['十時から', 'いや', '十時半']]] } },
            r: { v: 'track', d: { items: [['10:00', '最初の値', 'gray', 1], ['10:30', '最後の値', 'green', 0]] } } } },
        { at: ['原: ' + H3[0], '# X ではなく Y', 'X じゃなくて Y（話し言葉）· X ではなく Y（改まった言い方）'], head: ['じゃなくて', '', 'ja nakute', 'not X, but Y'], t: 'amber',
          say: '<b>X じゃなくて Y</b>：X は<b>しない</b>ことです。改まった場面では「ではなく」になります。Y を書きましょう。',
          v: 'flow', d: { from: ['印刷じゃなくて', 'いんさつじゃなくて', 'insatsu ja nakute', 'not on paper'], to: ['データで送ってください', 'データでおくってください', 'dēta de okutte kudasai', 'please send it as files'],
            fh: 'X：これではない', th: 'Y：こちら', via: ['じゃなくて', 'not X, but Y'], t: 'amber', fm: ['じゃなくて'], chips: ['ではなく（改まった言い方）', 'じゃなくて（話し言葉）'] } },
        { at: ['原: ' + H4[0]], head: HEAD, t: 'purple',
          say: '<b>〜と言いましたが</b>は前に言ったことを示し、<b>やっぱり</b>で変更が来ます。8人が10人になります。',
          v: 'split', d: { lw: 450,
            l: { v: 'talk', d: { lines: [[0, H4, '', ['八人と言いましたが', 'やっぱり', '十人']]] } },
            r: { v: 'track', d: { items: [['8人', '最初の値', 'gray', 1], ['10人', '最後の値', 'green', 0]] } } } },
        { at: ['# 最初の値と最後の値', CH.map(function (c) { return c[1] + ' → ' + c[2]; }).join(' · ')], head: ['最初と最後', 'さいしょとさいご', 'saisho to saigo', 'first said vs final'], t: 'purple',
          say: '短い4行で、<b> ' + CH.length + ' つの事実がすべて変わりました</b>。最初の値を書いた人は、違う時間に違う部屋へ行ってしまいます。',
          v: 'rows', d: { cols: ['項目', '最初の値', '最後の値'], ct: ['gray', 'red', 'green'], w: '170px 1fr 1fr', rows: CH } },
        { at: ['リー: ' + L1[0]], head: ['確認', 'かくにん', 'kakunin', 'checking'], t: 'green',
          say: '最後は最後の値だけを<b>復唱</b>します。まだ間違いがあれば、相手がその場で直せます。',
          v: 'talk', d: { lines: [[1, L1, 'hap', ['確認します']], [0, ['はい、その通りです。', 'はい、そのとおりです。', 'hai, sono tōri desu.', 'Yes, that’s right.'], 'hap', []]], fresh: 2 } },
        { at: ['# 習慣', '最後の値だけを書く · 最後に復唱する'], head: ['言い直しの合図', 'いいなおしのあいず', 'iinaoshi no aizu', 'correction signals'], t: 'red',
          say: 'この表を覚えておきましょう。どの合図も意味は同じです。<b>次の値が直前の値に置き換わります</b>。',
          v: 'rows', d: { cols: ['合図', '読み方', 'はたらき'], ct: ['red', 'gray', 'blue'], w: '1fr 1fr 1.4fr', rows: [
            ['違った / 違いました', ['ちがった', 'chigatta'], '直前に言ったことを取り消す'], ['いや', ['いや', 'iya'], 'すばやい「いや、つまり…」'],
            ['じゃなくて / ではなく', ['じゃなくて', 'ja nakute'], 'X ではなく Y'], ['〜と言いましたが', ['といいましたが', 'to iimashita ga'], '前に言ったことを直す'],
            ['やっぱり', ['やっぱり', 'yappari'], '結局：予定が変わった']] } }
      ]
    }));
  })();

  /* ======================= 2. Hearing an indirect no ======================= */
  (function () {
    var SATO = ['佐藤', '同僚', 'green', 0, 0], EMMA = ['エマ', '同僚', 'blue', 0, 1];
    var KOBA = ['小林', 'お客様', 'purple', 1, 0], ME = ['エマ', '営業', 'blue', 0, 1];
    var E1 = ['佐藤さん、金曜日の夜、みんなで飲みに行きませんか。', 'さとうさん、きんようびのよる、みんなでのみにいきませんか。', 'Satō-san, kin’yōbi no yoru, minna de nomi ni ikimasen ka.', 'Satō-san, would you like to go for drinks with everyone on Friday night?'];
    var S1 = ['金曜日ですか…。金曜日はちょっと…。', 'きんようびですか…。きんようびはちょっと…。', 'kin’yōbi desu ka…. kin’yōbi wa chotto….', 'Friday…? Friday is a bit…'];
    var E2 = ['あ、そうですか。じゃあ、また今度。', 'あ、そうですか。じゃあ、またこんど。', 'a, sō desu ka. jā, mata kondo.', 'Oh, I see. Next time, then.'];
    var S2 = ['すみません。また誘ってください。', 'すみません。またさそってください。', 'sumimasen. mata sasotte kudasai.', 'Sorry. Please ask me again.'];
    var V1 = ['こちらのプランでいかがでしょうか。', 'こちらのプランでいかがでしょうか。', 'kochira no puran de ikaga deshō ka.', 'How does this plan look to you?'];
    var C1 = ['そうですね…。ちょっと予算的に厳しいかもしれません。', 'そうですね…。ちょっとよさんてきにきびしいかもしれません。', 'sō desu ne…. chotto yosan-teki ni kibishii kamo shiremasen.', 'Well… it may be a little hard on our budget.'];
    var C2 = ['一度、社内で検討させていただきます。', 'いちど、しゃないでけんとうさせていただきます。', 'ichido, shanai de kentō sasete itadakimasu.', 'We will discuss it internally first.'];
    var V2 = ['ありがとうございます。では、来週お電話してもよろしいでしょうか。', 'ありがとうございます。では、らいしゅうおでんわしてもよろしいでしょうか。', 'arigatō gozaimasu. dewa, raishū odenwa shite mo yoroshii deshō ka.', 'Thank you. Then may I call you next week?'];
    /* phrase, literally, usually means, yes-score (0 = no … 4 = yes) */
    var SCALE = [['ぜひ！', '喜んで！', 'はい', 4], ['いいですね', 'よさそう', 'たぶんはい', 3], ['考えておきます', 'あとで考える', 'はっきりしない、いいえ寄り', 2],
      ['検討します', '考えてみる', '次の一歩がなければ、たいていいいえ', 1], ['ちょっと…', '少し…', 'いいえ', 0]];
    SCALE.forEach(function (r, k) { if (k && r[3] >= SCALE[k - 1][3]) fail('indirect-no', 'scale not in order'); });
    var HEAD = ['遠回しの断り', 'とおまわしのことわり', 'tōmawashi no kotowari', 'an indirect no'];
    S.push(lesson({
      level: 'adv', key: 'a2', id: 'indirect-no', title: '遠回しの「いいえ」を聞き取る', pillar: 'ニュアンス', file: 'indirect-no.md',
      tag: '日本語では、<b>「いいえ」と言わずに</b>断ることがよくあります。手がかりを聞きましょう：言いかけの文、やわらかい言葉、次の一歩がないこと。',
      moral: '手がかりを聞く：言いかけの文、やわらかい言葉、次の一歩がない。そして優しく答えましょう。',
      cast: [SATO, EMMA, KOBA, ME],
      code: [
        '# 手がかり',
        '言いよどみ（…）· ためらい そうですね… · やわらかい言葉 ちょっと、厳しい',
        '',
        '# スクリプト1 · 飲み会の誘い',
        'エマ: ' + E1[0], '佐藤: ' + S1[0], 'エマ: ' + E2[0], '佐藤: ' + S2[0],
        '',
        '# スクリプト2 · お客様との打ち合わせ',
        'エマ: ' + V1[0], '小林: ' + C1[0], '小林: ' + C2[0], 'エマ: ' + V2[0],
        '',
        '# はいからいいえまで',
        SCALE.map(function (r) { return r[0]; }).join(' > '),
        '',
        '# 次の一歩を確かめる',
        '日付や名前が続く → 本当に関心あり · 何も続かない → たぶんいいえ'
      ],
      steps: [
        { at: ['# 手がかり', '言いよどみ（…）· ためらい そうですね… · やわらかい言葉 ちょっと、厳しい'], head: HEAD, t: 'amber',
          say: '丁寧な断りが「いいえ」という言葉になることはまれです。3つの<b>手がかり</b>を聞きましょう：途中で消える文、ためらい、やわらかい言葉。',
          v: 'cards', d: { items: [
            { h: '言いよどみ', s: ['金曜日はちょっと…', 'きんようびはちょっと…', 'kin’yōbi wa chotto…', 'Friday is a bit…'], t: 'amber', n: '「いいえ」の部分は言われません。' },
            { h: 'ためらい', s: ['そうですね…', '', 'sō desu ne…', 'Well…'], t: 'gray', n: '答える前の間。' },
            { h: 'やわらかい言葉', s: ['厳しい', 'きびしい', 'kibishii', 'きつい、難しい'], t: 'red', n: '「難しい」はたいてい「いいえ」です。' }] } },
        { at: ['エマ: ' + E1[0], '佐藤: ' + S1[0]], head: ['誘い', 'さそい', 'sasoi', 'an invitation'], t: 'green',
          say: '佐藤さんは曜日を繰り返し、間をおき、<b>ちょっと…</b>で止めます。「いいえ」とは言いませんが、答えは明らかです。',
          v: 'talk', d: { fresh: 2, lines: [[1, E1, 'hap', ['飲みに行きませんか']], [0, S1, 'sad', ['ちょっと']]] } },
        { at: ['佐藤: ' + S1[0]], head: ['金曜日はちょっと…', 'きんようびはちょっと…', 'kin’yōbi wa chotto…', 'Friday is a bit…'], t: 'amber',
          say: '手がかりを1つずつ読み解きます。1つ1つは小さくても、合わせると<b>金曜日はだめ</b>という意味になります。',
          v: 'rows', d: { cols: ['手がかり', '伝えていること'], ct: ['amber', 'blue'], w: '1.1fr 1fr', rows: [
            [['金曜日ですか…', '曜日を繰り返す'], 'やんわり答えるための時間かせぎ'], [['ちょっと…', '言いかけの文'], '言わずにおいた断り'],
            [['…。', '間と下がる調子'], '気が進まない']] } },
        { at: ['エマ: ' + E2[0], '佐藤: ' + S2[0]], head: ['上手な返し方', 'じょうずなかえしかた', 'jōzu na kaeshikata', 'a good reply'], t: 'green',
          say: 'いちばんよい返事はすぐに受け入れること：<b>また今度</b>。佐藤さんの<b>また誘ってください</b>は扉を開けたままにします。断ったのは金曜日のことです。',
          v: 'talk', d: { fresh: 2, lines: [[1, E2, '', ['また今度']], [0, S2, 'hap', ['また誘ってください']]],
            note: '「どうして？」と聞かないこと。理由を求めると、やわらかい断りが双方にとって気まずくなります。' } },
        { at: ['# スクリプト2 · お客様との打ち合わせ', 'エマ: ' + V1[0], '小林: ' + C1[0]], head: ['商談', 'しょうだん', 'shōdan', 'a business meeting'], t: 'purple',
          say: '仕事でも同じ手がかりが改まった言葉で出てきます：<b>そうですね…</b>、そして<b>厳しいかもしれません</b>（難しいかもしれない）。',
          v: 'talk', d: { fresh: 2, lines: [[3, V1, '', ['いかがでしょうか']], [2, C1, 'sad', ['そうですね…', '厳しいかもしれません']]] } },
        { at: ['小林: ' + C2[0], '# 次の一歩を確かめる', '日付や名前が続く → 本当に関心あり · 何も続かない → たぶんいいえ'], head: ['検討します', 'けんとうします', 'kentō shimasu', 'we will consider it'], t: 'purple',
          say: '<b>検討させていただきます</b>は丁寧な断りであることが多いですが、いつもではありません。見分け方：<b>次の一歩</b>（日付、名前）が続くかどうか。',
          v: 'talk', d: { lines: [[2, C2, '', ['検討させていただきます']]], note: '日付も名前も次の打ち合わせもない → <b>たぶんいいえ</b>と考え、穏やかなフォローを計画します。' } },
        { at: ['# はいからいいえまで', SCALE.map(function (r) { return r[0]; }).join(' > ')], head: ['はいからいいえまで', '', 'hai kara iie made', 'from yes to no'], t: 'amber',
          say: '表現を目盛りに並べます。はっきりした「はい」は一番上だけ。下の3つはたいてい<b>いいえ寄り</b>です。',
          v: 'rows', d: { cols: ['表現', '文字どおりには', 'ふつうの意味'], ct: ['purple', 'gray', 'amber'], w: '170px 1fr 1.2fr', rows: SCALE.map(function (r) { return [r[0], r[1], r[2]]; }) } },
        { at: ['エマ: ' + V2[0]], head: ['次の一歩', 'つぎのいっぽ', 'tsugi no ippo', 'the next step'], t: 'green',
          say: 'やわらかい断りには<b>やわらかいフォロー</b>で答えます：来週の電話を提案しましょう。その返事で、自分の立ち位置がわかります。',
          v: 'flow', d: { from: C2, to: V2, fh: 'お客様', th: 'あなた', via: ['求める', '次の一歩を'], t: 'green', fm: ['検討させていただきます'], tm: ['来週お電話してもよろしいでしょうか'],
            chips: ['日付あり → 本当に関心あり', '日付なし → たぶんいいえ'] } },
        { at: ['# 手がかり', '言いよどみ（…）· ためらい そうですね… · やわらかい言葉 ちょっと、厳しい'], head: HEAD, t: 'amber',
          say: 'よくある3つのパターンと、その読み方。慣れれば、文が終わる<b>前に</b>答えが聞こえるようになります。',
          v: 'cards', d: { on: 2, items: [
            { h: 'ちょっと…', big: 'いいえ', t: 'red', n: 'すぐに受け入れる：また今度。' },
            { h: '検討します + 何もなし', big: 'たぶんいいえ', t: 'amber', n: '一度だけ、穏やかにフォロー。' },
            { h: '検討します + 日付', big: '本当に関心あり', t: 'green', n: '次の打ち合わせの準備を。' }] } }
      ]
    }));
  })();

  /* ======================= 3. Keigo: who does what? ======================= */
  (function () {
    var GUEST = ['山田', '訪問者', 'purple', 1, 0], RECEP = ['受付', '受付', 'green', 0, 1],
      BOSS = ['森', 'マネージャー', 'amber', 1, 0], STAFF = ['リー', 'スタッフ', 'blue', 0, 1];
    var X1 = ['お客様がいらっしゃいました。', 'おきゃくさまがいらっしゃいました。', 'okyakusama ga irasshaimashita.', 'The customer has arrived.'];
    var X2 = ['明日、こちらから伺います。', 'あした、こちらからうかがいます。', 'ashita, kochira kara ukagaimasu.', 'We will come to see you tomorrow.'];
    var X3 = ['もう召し上がりましたか。', 'もうめしあがりましたか。', 'mō meshiagarimashita ka.', 'Have you eaten yet?'];
    var R1 = ['山田様でいらっしゃいますか。', 'やまださまでいらっしゃいますか。', 'Yamada-sama de irasshaimasu ka.', 'Are you Mr Yamada?'];
    var G1 = ['はい。三時に田中さんとお約束しております。', 'はい。さんじにたなかさんとおやくそくしております。', 'hai. sanji ni Tanaka-san to oyakusoku shite orimasu.', 'Yes. I have an appointment with Ms Tanaka at three.'];
    var R2 = ['お待ちしておりました。ただいま田中が参ります。', 'おまちしておりました。ただいまたなかがまいります。', 'omachi shite orimashita. tadaima Tanaka ga mairimasu.', 'We have been expecting you. Tanaka will be right with you.'];
    var R3 = ['こちらにお掛けになってお待ちください。', 'こちらにおかけになっておまちください。', 'kochira ni okake ni natte omachi kudasai.', 'Please have a seat here while you wait.'];
    /* [verb heard, type, who acts, line] */
    var WHO = [['いらっしゃいます', '尊敬語', '訪問者', R1], ['お約束しております', '謙譲語', '訪問者（自分のことを話す）', G1],
      ['お待ちしておりました', '謙譲語', '受付の会社', R2], ['参ります', '謙譲語', '田中（会社側）', R2], ['お掛けになって', '尊敬語', '訪問者', R3]];
    WHO.forEach(function (w) { if (w[3][0].indexOf(w[0]) < 0) fail('keigo-who', 'verb not in its line: ' + w[0]); });
    var HEAD = ['敬語を聞く', 'けいごをきく', 'keigo o kiku', 'listening to keigo'];
    var who = function (big, n, t) { return { v: 'cards', d: { items: [{ h: '誰がする？', big: big, n: n, t: t }] } }; };
    S.push(lesson({
      level: 'adv', key: 'a3', id: 'keigo-who', title: '敬語：誰が何をする？', pillar: '敬語', file: 'keigo-who.md',
      tag: '日本語ではよく主語が省かれます。その穴を<b>敬語</b>が埋めます。尊敬語なら<b>相手</b>が、謙譲語なら<b>自分の側</b>がする行為です。',
      moral: '敬語は誰がするかを教えてくれます。尊敬語 = 相手、謙譲語 = 話し手の側。主語がなくてもわかります。',
      cast: [GUEST, RECEP, BOSS, STAFF],
      code: [
        '# 2種類の敬語',
        '尊敬語：相手を高める → 相手がする',
        '謙譲語：自分の側を低める → 自分・自分の側がする',
        '',
        '# 動詞のペア',
        '行く・来る: いらっしゃる / 参る・伺う',
        '言う: おっしゃる / 申す · 見る: ご覧になる / 拝見する',
        '食べる: 召し上がる / いただく · する: なさる / いたす',
        '',
        '# 例',
        'リー: ' + X1[0], '森: ' + X2[0], 'リー: ' + X3[0],
        '',
        '# パターン',
        'お〜になる = 相手 · お〜する = 自分 · ご〜ください = お願い（相手に）',
        '',
        '# スクリプト · 受付で',
        '受付: ' + R1[0], '山田: ' + G1[0], '受付: ' + R2[0], '受付: ' + R3[0]
      ],
      steps: [
        { at: ['# 2種類の敬語', '尊敬語：相手を高める → 相手がする', '謙譲語：自分の側を低める → 自分・自分の側がする'], head: HEAD, t: 'purple',
          say: '2種類の敬語は逆の方向を向いています。<b>尊敬語</b>は相手を高め、<b>謙譲語</b>は話し手自身の側を低めます。',
          v: 'cards', d: { cols: 2, items: [
            { h: '尊敬語', s: ['いらっしゃる', '', 'irassharu', '目上の人が来る・いる'], t: 'purple', n: '<b>相手</b>がする行為。' },
            { h: '謙譲語', s: ['参る', 'まいる', 'mairu', '自分や自分の側が行く・来る'], t: 'green', n: '<b>自分や自分の側</b>がする行為。' }] } },
        { at: ['# 動詞のペア', '行く・来る: いらっしゃる / 参る・伺う', '言う: おっしゃる / 申す · 見る: ご覧になる / 拝見する', '食べる: 召し上がる / いただく · する: なさる / いたす'], head: ['特別な動詞', 'とくべつなどうし', 'tokubetsu na dōshi', 'special verbs'], t: 'purple',
          say: 'よく使う動詞には<b>特別な敬語の形</b>があります。元の動詞とまったく違う音なので、ペアで覚えましょう。',
          v: 'rows', d: { cols: ['普通の形', '尊敬語（相手）', '謙譲語（自分）'], ct: ['gray', 'purple', 'green'], w: '1fr 1.2fr 1.2fr', rows: [
            ['行く・来る', 'いらっしゃる', '参る・伺う'], ['言う', 'おっしゃる', '申す'], ['見る', 'ご覧になる', '拝見する'], ['食べる', '召し上がる', 'いただく'], ['する', 'なさる', 'いたす']] } },
        { at: ['リー: ' + X1[0]], head: HEAD, t: 'purple',
          say: '<b>いらっしゃいました</b>は尊敬語なので、到着したのは目上の人、つまりお客様です。',
          v: 'split', d: { lw: 460, l: { v: 'talk', d: { lines: [[3, X1, '', ['いらっしゃいました']]] } }, r: who('お客様', 'いらっしゃる = 尊敬語', 'purple') } },
        { at: ['森: ' + X2[0]], head: HEAD, t: 'green',
          say: 'ここでは主語が言われていません。<b>伺います</b>は謙譲語なので、訪問するのは話し手の側のはずです。',
          v: 'split', d: { lw: 460, l: { v: 'talk', d: { lines: [[2, X2, '', ['伺います']]] } }, r: who('私たち（話し手の側）', '伺う = 謙譲語の「訪ねる」', 'green') } },
        { at: ['リー: ' + X3[0]], head: HEAD, t: 'purple',
          say: '尊敬語を使った質問は<b>聞き手</b>のことです。召し上がりましたか は<b>あなた</b>が食べたかを聞いています。',
          v: 'split', d: { lw: 460, l: { v: 'talk', d: { lines: [[3, X3, '', ['召し上がりました']]] } }, r: who('あなた（聞き手）', '召し上がる = 尊敬語の「食べる」', 'purple') } },
        { at: ['# パターン', 'お〜になる = 相手 · お〜する = 自分 · ご〜ください = お願い（相手に）'], head: ['敬語の形', 'けいごのかたち', 'keigo no katachi', 'keigo patterns'], t: 'amber',
          say: 'ほかの多くの動詞は<b>パターン</b>を使います。お待ちになる と お待ちする は同じ語を含みますが、語尾で誰が待つかがわかります。',
          v: 'rows', d: { cols: ['パターン', '誰がする', '例'], ct: ['amber', 'blue', 'gray'], w: '170px 1fr 1.3fr', rows: [
            ['お〜になる', '相手（尊敬語）', ['お待ちになりますか', 'お待ちになりますか？']], ['お〜する', '自分・自分の側（謙譲語）', ['お待ちします', 'お待ちします']],
            ['ご〜ください', '相手へのお願い', ['ご確認ください', 'ご確認ください']]] } },
        { at: ['# スクリプト · 受付で', '受付: ' + R1[0], '山田: ' + G1[0], '受付: ' + R2[0], '受付: ' + R3[0]], head: ['受付で', 'うけつけで', 'uketsuke de', 'at reception'], t: 'green',
          say: '受付での訪問の場面：主語はほとんど言われません。敬語をたどって<b>誰が何をするか</b>を聞き取りましょう。',
          v: 'talk', d: { fresh: 4, lines: [[1, R1, '', ['いらっしゃいます']], [0, G1, '', ['お約束しております']], [1, R2, 'hap', ['お待ちしておりました', '参ります']], [1, R3, '', ['お掛けになって']]] } },
        { at: ['受付: ' + R1[0], '山田: ' + G1[0], '受付: ' + R2[0], '受付: ' + R3[0]], head: ['誰がする？', 'だれがする？', 'dare ga suru?', 'who does it?'], t: 'green',
          say: '5つの敬語動詞、5つの答え。訪問者は自分について<b>謙譲語</b>を使い、受付は「田中さん」ではなく「田中」と言っている点に注意。',
          v: 'rows', d: { cols: ['聞こえた動詞', '種類', '誰がする'], ct: ['amber', 'gray', 'blue'], w: '1.2fr 130px 1.3fr', rows: WHO.map(function (w) { return [w[0], w[1], w[2]]; }) } },
        { at: ['# 2種類の敬語', '尊敬語：相手を高める → 相手がする', '謙譲語：自分の側を低める → 自分・自分の側がする'], head: HEAD, t: 'purple',
          say: '3つのレベル、聞き手にとって3つの意味。尊敬語と謙譲語は<b>誰が</b>を教え、です・ます はただ丁寧なだけです。',
          v: 'cards', d: { items: [
            { h: '尊敬語', big: '相手がする', t: 'purple', n: 'いらっしゃる, おっしゃる, お〜になる' },
            { h: '謙譲語', big: '自分の側がする', t: 'green', n: '参る, 申す, お〜する' },
            { h: '丁寧語', big: 'ただ丁寧', t: 'gray', n: 'です、ます：誰がするかの手がかりなし' }] } }
      ]
    }));
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'changed-plans': {
      facts: [['違った / 違いました', 'あ、違う：直前に言ったことを取り消す'], ['いや', 'いや、つまり…：すばやい言い直し'], ['じゃなくて / ではなく', 'X ではなく Y'],
        ['〜と言いましたが', '〜と言いましたが：前に言ったことを直す'], ['やっぱり', '結局：予定が変わった'], ['確認します', '確認します：復唱の始まり']],
      pitfalls: ['最初の値を書き、そのあとの言い直しを聞きのがす。', 'X じゃなくて Y を「X と Y」と受け取る。', '古い値も含めて、すべての値を復唱してしまう。'],
      uses: ['チーム会議での部屋や時間の変更。', '電話で注文数を変えるお客様。', 'チャットや音声で同僚が旅行の予定を変えるとき。'],
      interview: [{ q: '数字を何度も言い直す早口の相手には、どう対応しますか？', a: '値が来るたびに書き、いや や 違った などの合図が続いたら線で消します。最後に最後の値だけを復唱して確認します。' }]
    },
    'indirect-no': {
      facts: [['ちょっと…', 'ちょっと…：たいてい、言わずにおいた断り'], ['厳しい', '厳しい：たいてい「無理」という意味'], ['検討します', '検討します：次の一歩がなければ、たいていいいえ'],
        ['考えておきます', '考えておきます：はっきりしない、いいえ寄り'], ['また今度', 'また今度：断りを優しく受け入れる言い方'], ['ぜひ', 'ぜひ：はっきりした「はい」']],
      pitfalls: ['ちょっと… のあとに「どうしてだめなの？」と聞く。', '検討します を「はい」と受け取り、プロジェクトを計画してしまう。', 'やわらかい断りのあと、何度も押す。'],
      uses: ['同僚どうしの誘い。', '日本での営業の打ち合わせや提案。', '他チームへの協力や時間のお願い。'],
      interview: [{ q: 'お客様が「検討させていただきます」と言いました。次に何をしますか？', a: 'お礼を言い、来週お電話してもよいかなど、やわらかいフォローをします。日付や名前が出れば本当に関心があり、出なければ、たぶんいいえと考えます。' }]
    },
    'keigo-who': {
      facts: [['尊敬語', '尊敬語：相手を高める。相手がする'], ['謙譲語', '謙譲語：自分の側を低める。自分・自分の側がする'], ['丁寧語', '丁寧語 です・ます：誰がするかの手がかりなし'],
        ['いらっしゃる / 参る', '来る・行く・いる：尊敬語 / 謙譲語'], ['おっしゃる / 申す', '言う：尊敬語 / 謙譲語'], ['お〜になる / お〜する', '相手がする / 自分がする']],
      pitfalls: ['参ります を聞いて、お客様が来ると思う。', 'お待ちになる（相手が待つ）と お待ちする（自分が待つ）を混同する。', 'どの文にも主語が言われると思っている。'],
      uses: ['受付、お店、ホテル。', 'お客様との電話や打ち合わせ。', '上司がお客様について報告する内容を理解する。'],
      interview: [{ q: '上司がお客様に「明日伺います」と言いました。誰がどこへ行きますか？', a: '伺う は謙譲語なので、上司の側です。主語は言われていませんが、明日上司たちがお客様を訪問します。' }]
    }
  });
})();
