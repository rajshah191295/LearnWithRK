/* Japanese Listening Practice track: Intermediate lessons (level 'mid'): station announcements, taking a phone
 * message, casual talk between friends. Uses the stage engine window.TLP from core.js (loaded first).
 * Japanese is shown with a kana reading, Hepburn romaji and an English meaning.
 * Every dialogue and announcement is original, written for this track. Not JLPT material.
 * People, companies, stations and phone numbers are fictional examples.
 * CSS: core.css (shared; every class and id starts with tlisteningp-). */
(function () {
  'use strict';
  var T = window.TLP;
  if (!T) throw new Error('listening-practice intermediate: core.js must load first');
  var lesson = T.lesson, fail = T.fail;
  var S = [];

  /* ======================= 1. Station announcements ======================= */
  (function () {
    var PA = ['駅の放送', 'アナウンス', 'amber', 2, 0];
    var N1 = ['まもなく、2番線に、快速、星野町行きが参ります。', 'まもなく、にばんせんに、かいそく、ほしのちょうゆきがまいります。', 'mamonaku, ni-bansen ni, kaisoku, Hoshinochō-yuki ga mairimasu.', 'The rapid train for Hoshinochō will soon arrive at platform 2.'];
    var N2 = ['危ないですから、黄色い線の内側までお下がりください。', 'あぶないですから、きいろいせんのうちがわまでおさがりください。', 'abunai desu kara, kiiroi sen no uchigawa made osagari kudasai.', 'For your safety, please stand behind the yellow line.'];
    var N3 = ['ただいま、信号の確認を行っているため、電車が十分ほど遅れております。', 'ただいま、しんごうのかくにんをおこなっているため、でんしゃがじゅっぷんほどおくれております。', 'tadaima, shingō no kakunin o okonatte iru tame, densha ga juppun hodo okurete orimasu.', 'Trains are running about ten minutes late because of a signal check.'];
    var N4 = ['お急ぎのところ、ご迷惑をおかけしております。', 'おいそぎのところ、ごめいわくをおかけしております。', 'oisogi no tokoro, gomeiwaku o okake shite orimasu.', 'We apologise for the trouble when you are in a hurry.'];
    var W1 = [
      [['まもなく、', 'まもなく、', 'mamonaku', 'soon'], 'まもなく', 'gray'],
      [['2番線に、', 'にばんせんに、', 'ni-bansen ni', 'at platform 2'], '2番線', 'blue'],
      [['快速、星野町行きが', 'かいそく、ほしのちょうゆきが', 'kaisoku, Hoshinochō-yuki ga', 'the rapid for Hoshinochō'], '快速 · 星野町', 'purple'],
      [['参ります。', 'まいります。', 'mairimasu', 'is coming'], '到着', 'gray']];
    var W2 = [
      [['ただいま、', 'ただいま、', 'tadaima', 'right now'], 'ただいま', 'gray'],
      [['信号の確認を行っているため、', 'しんごうのかくにんをおこなっているため、', 'shingō no kakunin o okonatte iru tame', 'because of a signal check'], '理由：信号の確認', 'amber'],
      [['電車が十分ほど', 'でんしゃがじゅっぷんほど', 'densha ga juppun hodo', 'trains, about ten minutes'], '約10分', 'red'],
      [['遅れております。', 'おくれております。', 'okurete orimasu', 'are late'], '遅れ', 'gray']];
    if (W1.map(function (s) { return s[0][0]; }).join('') !== N1[0] || W2.map(function (s) { return s[0][0]; }).join('') !== N3[0]) fail('announcements', 'segments do not join into the announcement');
    var MEMO = [['番線', '2番線'], ['電車', '快速'], ['行き先', '星野町'], ['いつ', 'まもなく'], ['遅れ', '約10分', 'red'], ['理由', '信号の確認', 'amber']];
    var HEAD = ['駅のアナウンス', 'えきのアナウンス', 'eki no anaunsu', 'station announcements'];
    S.push(lesson({
      level: 'mid', key: 'm1', id: 'announcements', title: '駅のアナウンス', pillar: 'アナウンス', file: 'announcements.md',
      tag: '駅のアナウンスは決まった型です。4つの枠をつかみましょう：<b>番線</b>、<b>電車の種類</b>、<b>行き先</b>、<b>状況</b>。',
      moral: '4つの枠を埋める：番線、電車、行き先、状況。丁寧な動詞はただの包み紙です。',
      cast: [PA],
      code: [
        '# 4つの枠',
        '番線 〜番線 · 種類 快速 · 行き先 〜行き · 状況 遅れ',
        '',
        '# スクリプト · 駅の放送 (1)',
        N1[0],
        N2[0],
        '',
        '# スクリプト · 駅の放送 (2)',
        N3[0],
        N4[0],
        '',
        '# キーワード',
        'まもなく = もうすぐ · 〜番線 = ホームの番号 · 〜行き = 行き先',
        '参ります = 丁寧な「来ます」 · お下がりください = 後ろに下がってください',
        '',
        '# 電車の種類（呼び方は鉄道会社で違う）',
        '各駅停車 = 全部の駅に止まる · 快速 = 一部の駅を通過 · 特急 = 停車駅が少ない',
        '',
        '# 丁寧な動詞',
        '来ます → 参ります · 遅れています → 遅れております'
      ],
      steps: [
        { at: ['# 4つの枠', '番線 〜番線 · 種類 快速 · 行き先 〜行き · 状況 遅れ'], head: HEAD, t: 'amber',
          say: '駅のアナウンスは決まった型に沿っています。4つの枠を聞きましょう：<b>番線</b>、<b>電車の種類</b>、<b>行き先</b>、<b>状況</b>。',
          v: 'cards', d: { items: [
            { h: 'どこ', s: ['〜番線', '〜ばんせん', '-bansen', 'ホームの番号'], t: 'blue' },
            { h: 'どの電車', s: ['快速', 'かいそく', 'kaisoku', '快速'], t: 'purple' },
            { h: '行き先', s: ['〜行き', '〜ゆき', '-yuki', '〜方面へ行く'], t: 'green' },
            { h: '状況', s: ['遅れ', 'おくれ', 'okure', '遅れ'], t: 'red' }] } },
        { at: [N1[0]], head: HEAD, t: 'amber',
          say: '1回目はスクリプトなし：アナウンスはかたまりに分かれます。<b>2番線</b>、<b>快速</b>、<b>星野町行き</b>で3つの枠が一度に埋まります。',
          v: 'wave', d: { pass: 'アナウンス · スクリプトなし', segs: W1, caught: [[0, 'まもなく', 'gray'], [1, '2番線', 'blue'], [2, '快速', 'purple'], [2, '星野町行き', 'green']] } },
        { at: [N1[0]], head: HEAD, t: 'amber',
          say: '枠が聞こえたらすぐメモに書きます。<b>まもなく</b>は、電車がもうすぐ着くという意味です。',
          v: 'split', d: { lw: 440,
            l: { v: 'talk', d: { lines: [[0, N1, '', ['2番線', '快速', '星野町行き']]] } },
            r: { v: 'memo', d: { title: '駅メモ', fields: MEMO, filled: 4, fresh: 4 } } } },
        { at: ['# キーワード', 'まもなく = もうすぐ · 〜番線 = ホームの番号 · 〜行き = 行き先', '参ります = 丁寧な「来ます」 · お下がりください = 後ろに下がってください'],
          head: ['キーワード', '', 'kīwādo', 'key words'], t: 'amber',
          say: '駅のアナウンスの大部分は、この5つの言葉で運ばれます。耳で覚えれば、残りは背景になります。',
          v: 'rows', d: { cols: ['単語', '読み方', '意味'], ct: ['purple', 'gray', 'blue'], w: '190px 230px 1fr', rows: [
            ['まもなく', ['まもなく', 'mamonaku'], 'まもなく'], ['〜番線', ['〜ばんせん', '-bansen'], 'ホームの番号'], ['〜行き', ['〜ゆき', '-yuki'], '〜方面へ行く'],
            ['参ります', ['まいります', 'mairimasu'], '来ます（丁寧）'], ['お下がりください', ['おさがりください', 'osagari kudasai'], '後ろに下がってください']] } },
        { at: [N2[0]], head: ['安全のお願い', 'あんぜんのおねがい', 'anzen no onegai', 'a safety request'], t: 'amber',
          say: 'この文はほぼすべての到着のあとに流れます。<b>黄色い線の内側</b>は線の安全な側、つまり下がれという意味です。',
          v: 'talk', d: { lines: [[0, N2, '', ['黄色い線の内側', 'お下がりください']]],
            note: '駅によっては 黄色い線 の代わりに <b>点字ブロック</b> と言います。意味は同じです。' } },
        { at: [N3[0]], head: ['遅れのお知らせ', 'おくれのおしらせ', 'okure no oshirase', 'a delay notice'], t: 'red',
          say: '遅れのお知らせにも型があります：まず<b>理由</b>（〜ため）、次に<b>どのくらい</b>、そして<b>遅れております</b>。',
          v: 'wave', d: { pass: '遅れのお知らせ · スクリプトなし', segs: W2, caught: [[1, '信号', 'amber'], [2, '十分', 'red'], [3, '遅れて', 'gray']] } },
        { at: [N3[0], N4[0]], head: ['遅れのお知らせ', 'おくれのおしらせ', 'okure no oshirase', 'a delay notice'], t: 'red',
          say: '遅れとその理由をメモに加えます。そのあとのおわび（<b>ご迷惑をおかけしております</b>）には新しい情報はありません。',
          v: 'split', d: { lw: 440,
            l: { v: 'talk', d: { fresh: 2, lines: [[0, N3, '', ['十分ほど', '遅れております']], [0, N4, '', []]] } },
            r: { v: 'memo', d: { title: '駅メモ', fields: MEMO, filled: 6, fresh: 2 } } } },
        { at: ['# 電車の種類（呼び方は鉄道会社で違う）', '各駅停車 = 全部の駅に止まる · 快速 = 一部の駅を通過 · 特急 = 停車駅が少ない'],
          head: ['電車の種類', 'でんしゃのしゅるい', 'densha no shurui', 'train types'], t: 'purple',
          say: '電車の種類で、<b>自分の</b>駅に止まるかが決まります。快速や特急は駅を通過します。',
          v: 'cards', d: { on: 1, items: [
            { h: '全駅に停車', s: ['各駅停車', 'かくえきていしゃ', 'kakueki teisha', '普通列車'], t: 'gray', n: '全部の駅に止まります。' },
            { h: '快速', s: ['快速', 'かいそく', 'kaisoku', '快速電車'], t: 'purple', n: '一部の駅を通過します。' },
            { h: '特急', s: ['特急', 'とっきゅう', 'tokkyū', '特急'], t: 'amber', n: '停車駅が少ない。別の料金券が必要なことが多い。' }],
            note: '呼び方やルールは鉄道会社によって違います。駅の案内表示で確かめましょう。' } },
        { at: ['# 丁寧な動詞', '来ます → 参ります · 遅れています → 遅れております'], head: ['丁寧な言い方', 'ていねいないいかた', 'teinei na iikata', 'formal wording'], t: 'amber',
          say: 'アナウンスでは<b>丁寧な動詞</b>を使います：来ます の代わりに 参ります、〜ています の代わりに 〜ております。意味は同じで、より改まった響きです。',
          v: 'flow', d: { from: ['電車が来ます。', 'でんしゃがきます。', 'densha ga kimasu.', 'The train is coming.'], to: ['電車が参ります。', 'でんしゃがまいります。', 'densha ga mairimasu.', 'The train is coming (formal).'],
            fh: 'ふだんの言い方', th: 'アナウンス', via: ['来ます → 参ります', '丁寧'], t: 'amber', fm: ['来ます'], tm: ['参ります'], chips: ['遅れております', 'ございます', 'お下がりください'] } }
      ]
    }));
  })();

  /* ======================= 2. Taking a phone message ======================= */
  (function () {
    var YAMA = ['山下', '電話の相手', 'purple', 1, 0], AOI = ['あおい', '受付', 'blue', 0, 1];
    var TEL = '03-5550-0142', TEL_KANA = 'ゼロさんの、ごーごーごーゼロの、ゼロいちよんに';
    var Y1 = ['お世話になっております。ミナト物流の山下と申します。', 'おせわになっております。ミナトぶつりゅうのやましたともうします。', 'osewa ni natte orimasu. Minato Butsuryū no Yamashita to mōshimasu.', 'Thank you for your business. This is Yamashita from Minato Logistics.'];
    var Y2 = ['営業部の木村様はいらっしゃいますか。', 'えいぎょうぶのきむらさまはいらっしゃいますか。', 'eigyō-bu no Kimura-sama wa irasshaimasu ka.', 'Is Mr Kimura of the sales team there?'];
    var A1 = ['申し訳ございません。木村はただいま席を外しております。', 'もうしわけございません。きむらはただいませきをはずしております。', 'mōshiwake gozaimasen. Kimura wa tadaima seki o hazushite orimasu.', 'I’m sorry, Kimura is away from his desk right now.'];
    var Y3 = ['では、明日の打ち合わせを、二時から三時半に変更していただきたいとお伝えください。', 'では、あしたのうちあわせを、にじからさんじはんにへんこうしていただきたいとおつたえください。', 'dewa, ashita no uchiawase o, niji kara sanji-han ni henkō shite itadakitai to otsutae kudasai.', 'Then please tell him I’d like to move tomorrow’s meeting from 2:00 to 3:30.'];
    var A2 = ['かしこまりました。念のため、お電話番号をいただけますか。', 'かしこまりました。ねんのため、おでんわばんごうをいただけますか。', 'kashikomarimashita. nen no tame, odenwa bangō o itadakemasu ka.', 'Certainly. Just in case, may I have your phone number?'];
    var Y4 = [TEL + 'です。', TEL_KANA + 'です。', 'zero-san no, gō-gō-gō-zero no, zero-ichi-yon-ni desu.', 'It’s ' + TEL + '.'];
    var A3 = ['復唱いたします。' + TEL + '、ミナト物流の山下様ですね。', 'ふくしょういたします。' + TEL_KANA + '、ミナトぶつりゅうのやましたさまですね。', 'fukushō itashimasu. zero-san no, gō-gō-gō-zero no, zero-ichi-yon-ni, Minato Butsuryū no Yamashita-sama desu ne.', 'Let me repeat: ' + TEL + ', Mr Yamashita of Minato Logistics.'];
    var A4 = ['木村が戻りましたら、申し伝えます。', 'きむらがもどりましたら、もうしつたえます。', 'Kimura ga modorimashitara, mōshitsutaemasu.', 'I will give Kimura the message when he is back.'];
    var DIG = '0142'.split('').map(function (d) { return { 0: 'ゼロ', 1: 'いち', 2: 'に', 4: 'よん' }[d]; }).join('');
    if (DIG !== 'ゼロいちよんに' || TEL_KANA.indexOf(DIG) < 0) fail('phone-message', 'phone number reading drifted');
    var MEMO = [['あて先', '木村さん (営業部)'], ['相手', 'ミナト物流 · 山下様'], ['用件', '明日の打ち合わせ 2:00 → 3:30', 'amber'], ['折り返し', TEL, 'blue'], ['受けた人', 'あおい']];
    var HEAD = ['電話の伝言', 'でんわのでんごん', 'denwa no dengon', 'a phone message'];
    S.push(lesson({
      level: 'mid', key: 'm2', id: 'phone-message', title: '電話の伝言を受ける', pillar: '電話', file: 'phone-message.md',
      tag: '不在の人あての仕事の電話：伝言メモの<b>5つの枠</b>を埋め、番号を復唱します。',
      moral: '5つの枠：だれあて、だれから、何を、番号、そして自分。番号は復唱しよう。',
      cast: [YAMA, AOI],
      code: [
        '# 伝言メモ',
        'あて先 · 相手 · 用件 · 折り返し · 受けた人',
        '',
        '# スクリプト · 電話で',
        '山下: ' + Y1[0], '山下: ' + Y2[0], 'あおい: ' + A1[0], '山下: ' + Y3[0],
        'あおい: ' + A2[0], '山下: ' + Y4[0], 'あおい: ' + A3[0], 'あおい: ' + A4[0],
        '',
        '# ウチとソト',
        '外からの電話には：木村（さん なし）· 相手側の人：木村様',
        '',
        '# 電話番号',
        '0 = ゼロ · 2 = にー · 5 = ごー · “-” = の',
        '',
        '# 決まり文句',
        'お世話になっております · 席を外しております',
        '申し伝えます · 復唱いたします · 念のため'
      ],
      steps: [
        { at: ['# 伝言メモ', 'あて先 · 相手 · 用件 · 折り返し · 受けた人'], head: HEAD, t: 'blue',
          say: '電話が始まる前に、メモを思い浮かべましょう。5つの枠：<b>だれあて</b>、<b>だれから</b>、<b>用件</b>、<b>番号</b>、そして自分の名前。',
          v: 'memo', d: { title: '伝言メモ', fields: MEMO, filled: 0, note: '空いている枠が、何を聞けばいいかを教えてくれます。' } },
        { at: ['山下: ' + Y1[0], '山下: ' + Y2[0]], head: HEAD, t: 'blue',
          say: '電話の相手はまず<b>会社名</b>と<b>名前</b>を言い、それから話したい人を言います。両方をすぐに書きましょう。',
          v: 'talk', d: { fresh: 2, lines: [[0, Y1, '', ['ミナト物流', '山下']], [0, Y2, '', ['木村様']]] } },
        { at: ['あおい: ' + A1[0], '外からの電話には：木村（さん なし）· 相手側の人：木村様'], head: ['ウチとソト', '', 'uchi to soto', 'my side, their side'], t: 'purple',
          say: '注目：相手は<b>木村様</b>と言いますが、受付はただ<b>木村</b>と言います。社外の人に対して、自分の同僚に さん はつけません。',
          v: 'split', d: { lw: 440,
            l: { v: 'talk', d: { lines: [[1, A1, '', ['木村', '席を外しております']]] } },
            r: { v: 'memo', d: { title: '伝言メモ', fields: MEMO, filled: 2, fresh: 2 } } } },
        { at: ['山下: ' + Y3[0]], head: HEAD, t: 'amber',
          say: '用件そのもの：<b>変更</b>です。時間が2つ言われ、<b>から … に</b>の「に」の前が新しい時間です。',
          v: 'split', d: { lw: 460,
            l: { v: 'talk', d: { lines: [[0, Y3, '', ['二時から', '三時半に', '変更']]] } },
            r: { v: 'track', d: { items: [['2:00', '元の時間', 'gray', 1], ['3:30', '新しい時間', 'green', 0]] } } } },
        { at: ['あおい: ' + A2[0], '山下: ' + Y4[0], '# 電話番号', '0 = ゼロ · 2 = にー · 5 = ごー · “-” = の'], head: ['電話番号', 'でんわばんごう', 'denwa bangō', 'the phone number'], t: 'blue',
          say: '電話では短い数字をのばします：2 は<b>にー</b>、5 は<b>ごー</b>になり、ハイフンは<b>の</b>と読みます。',
          v: 'split', d: { lw: 450,
            l: { v: 'talk', d: { fresh: 2, lines: [[1, A2, '', ['お電話番号']], [0, Y4, '', [TEL]]] } },
            r: { v: 'rows', d: { cols: ['数字', '読み方'], ct: ['gray', 'blue'], w: '80px 1fr', rows: [['0', ['ゼロ', 'または れい']], ['2', ['にー', 'のばす']], ['5', ['ごー', 'のばす']], ['-', ['の', 'no']]] } } } },
        { at: ['あおい: ' + A3[0]], head: ['復唱', 'ふくしょう', 'fukushō', 'reading back'], t: 'green',
          say: '<b>復唱いたします</b>：番号と名前を読み返します。1けたでも違えば、明日ではなく今、相手が直せます。',
          v: 'split', d: { lw: 440,
            l: { v: 'talk', d: { lines: [[1, A3, 'hap', ['復唱いたします']]] } },
            r: { v: 'memo', d: { title: '伝言メモ', fields: MEMO, filled: 4, fresh: 2 } } } },
        { at: ['あおい: ' + A4[0]], head: HEAD, t: 'green',
          say: '<b>申し伝えます</b>は「伝えます」の謙譲語です。メモに自分の名前を書けば完成です。',
          v: 'split', d: { lw: 440,
            l: { v: 'talk', d: { lines: [[1, A4, '', ['申し伝えます']]] } },
            r: { v: 'memo', d: { title: '伝言メモ', fields: MEMO, filled: 5, fresh: 1 } } } },
        { at: ['# 決まり文句', 'お世話になっております · 席を外しております', '申し伝えます · 復唱いたします · 念のため'], head: ['電話の決まり文句', 'でんわのきまりもんく', 'denwa no kimari monku', 'set phone phrases'], t: 'purple',
          say: '仕事の電話では同じ<b>決まり文句</b>がくり返し使われます。すぐにわかれば、事実を聞くことに集中できます。',
          v: 'rows', d: { cols: ['表現', '意味'], ct: ['purple', 'blue'], w: '1.2fr 1fr', rows: [
            [['お世話になっております', 'osewa ni natte orimasu'], '仕事の決まったあいさつ'], [['席を外しております', 'seki o hazushite orimasu'], '席にいない'],
            [['申し伝えます', 'mōshitsutaemasu'], '伝えておきます'], [['復唱いたします', 'fukushō itashimasu'], '繰り返します'], [['念のため', 'nen no tame'], '念のため']] } },
        { at: ['# 伝言メモ', 'あて先 · 相手 · 用件 · 折り返し · 受けた人'], head: HEAD, t: 'green',
          say: '完成したメモ：5つの枠、1つの時間変更、復唱した番号。木村さんはあなたに聞かなくても対応できます。',
          v: 'memo', d: { title: '伝言メモ', fields: MEMO, filled: 5, fresh: 0 } }
      ]
    }));
  })();

  /* ======================= 3. Casual talk between friends ======================= */
  (function () {
    var KEN = ['ケン', '友だち', 'green', 0, 0], YUI = ['ユイ', '友だち', 'amber', 0, 1];
    var K1 = ['ねえ、今週末ひま？', 'ねえ、こんしゅうまつひま？', 'nē, konshūmatsu hima?', 'Hey, are you free this weekend?'];
    var Y1 = ['うん、土曜なら空いてるよ。どうしたの？', 'うん、どようならあいてるよ。どうしたの？', 'un, doyō nara aiteru yo. dō shita no?', 'Yeah, I’m free on Saturday. What’s up?'];
    var K2 = ['駅前に新しいラーメン屋ができたんだって。行ってみない？', 'えきまえにあたらしいラーメンやができたんだって。いってみない？', 'ekimae ni atarashii rāmen-ya ga dekita n datte. itte minai?', 'I heard a new ramen shop opened by the station. Want to try it?'];
    var Y2 = ['いいね！でも、すごく混んでるんじゃない？', 'いいね！でも、すごくこんでるんじゃない？', 'ii ne! demo, sugoku konderu n ja nai?', 'Sounds good! But won’t it be really crowded?'];
    var K3 = ['開店前に並べば大丈夫だと思う。十一時に駅で待ち合わせしよう。', 'かいてんまえにならべばだいじょうぶだとおもう。じゅういちじにえきでまちあわせしよう。', 'kaiten-mae ni narabeba daijōbu da to omou. jūichi-ji ni eki de machiawase shiyō.', 'If we queue before it opens, we’ll be fine. Let’s meet at the station at 11.'];
    var Y3 = ['わかった。じゃ、土曜ね！', 'わかった。じゃ、どようね！', 'wakatta. ja, doyō ne!', 'Got it. Saturday, then!'];
    var TOK = [['あのー', 0, 'あのー…'], ['えっと', 0, 'えっと…'], ['土曜なら', 1, '土曜日なら'], ['まあ', 0, 'まあ'], ['空いてる', 1, '空いてる'], ['けど', 1, 'けど…']];
    var kept = TOK.filter(function (t) { return t[1]; }).length;
    if (kept !== 3 || TOK.length - kept !== 3) fail('casual-friends', 'filler split drifted');
    var HEAD = ['友だちとの会話', 'ともだちとのかいわ', 'tomodachi to no kaiwa', 'talking with friends'];
    S.push(lesson({
      level: 'mid', key: 'm3', id: 'casual-friends', title: '友だちとのくだけた会話', pillar: 'カジュアル', file: 'casual-friends.md',
      tag: '友だちは です や か を落とし、<b>フィラー</b>を使い、<b>って</b>や<b>〜ない？</b>のような短い語尾に意味をつめこみます。',
      moral: 'くだけた会話では語尾が意味を運ぶ：って = 〜だそうだ、上がり調子の 〜ない？ = 誘い。',
      cast: [KEN, YUI],
      code: [
        '# 丁寧 → くだけた形',
        '暇ですか。 → ひま？（上がり調子）',
        '',
        '# スクリプト · 週末の約束',
        'ケン: ' + K1[0], 'ユイ: ' + Y1[0], 'ケン: ' + K2[0],
        'ユイ: ' + Y2[0], 'ケン: ' + K3[0], 'ユイ: ' + Y3[0],
        '',
        '# フィラー：聞き流す',
        'あのー · えっと · まあ',
        '',
        '# 語尾',
        '〜んだって = 〜だそうだ · 〜てみない？ = 〜してみない？（誘い）',
        '〜んじゃない？ = 〜じゃないかな？ · 〜の？ = 何・なぜ？',
        '',
        '# 反応 · あいづち',
        'うん · へえ · そうなんだ · なるほど'
      ],
      steps: [
        { at: ['# 丁寧 → くだけた形', '暇ですか。 → ひま？（上がり調子）'], head: HEAD, t: 'green',
          say: '友だちどうしでは<b>です と か が落ちます</b>。質問は<b>上がり調子</b>だけで伝わります：ひま？',
          v: 'flow', d: { from: ['今週末、暇ですか。', 'こんしゅうまつ、ひまですか。', 'konshūmatsu, hima desu ka.', 'Are you free this weekend?'], to: K1,
            fh: '丁寧', th: 'カジュアル', via: ['です・か が落ちる', '上がり調子 ↗'], t: 'green', fm: ['暇ですか'], tm: ['ひま？'], chips: ['行く？', '食べた？', '大丈夫？'] } },
        { at: ['ケン: ' + K1[0], 'ユイ: ' + Y1[0]], head: HEAD, t: 'green',
          say: '<b>空いてる</b>は 空いている の い が落ちた形。<b>どうしたの？</b>は「どうしたの」という質問で、の が問いをやわらげます。',
          v: 'talk', d: { fresh: 2, lines: [[0, K1, '', ['ひま？']], [1, Y1, 'hap', ['空いてる', 'どうしたの？']]] } },
        { at: ['# フィラー：聞き流す', 'あのー · えっと · まあ'], head: ['フィラー', '', 'firā', 'fillers'], t: 'gray',
          say: '実際の会話はフィラーだらけです。<b>フィラー</b>は聞き流しましょう。意味はほかの部分にあります。',
          v: 'sort', d: { tokens: TOK, keep: '残す：メッセージ', skip: '聞き流す：フィラー',
            note: 'あのー えっと 土曜なら まあ 空いてる けど → <b>土曜なら空いてるけど</b>' } },
        { at: ['ケン: ' + K2[0], 'ユイ: ' + Y2[0]], head: HEAD, t: 'green',
          say: '2つの語尾で意味が変わります：<b>〜んだって</b>は「〜だそうだ」、<b>〜んじゃない？</b>は「〜だと思うけど、そうじゃない？」という意味です。',
          v: 'talk', d: { fresh: 2, lines: [[0, K2, '', ['できたんだって', '行ってみない？']], [1, Y2, '', ['混んでるんじゃない？']]] } },
        { at: ['# 語尾', '〜んだって = 〜だそうだ · 〜てみない？ = 〜してみない？（誘い）', '〜んじゃない？ = 〜じゃないかな？ · 〜の？ = 何・なぜ？'], head: ['文末', 'ぶんまつ', 'bunmatsu', 'sentence endings'], t: 'purple',
          say: '<b>最後の2〜3拍</b>を聞きましょう。くだけた日本語では、話し手の気持ちが文のいちばん最後に来ます。',
          v: 'rows', d: { cols: ['語尾', '意味', '例'], ct: ['purple', 'blue', 'gray'], w: '170px 1fr 1fr', rows: [
            ['〜んだって', '〜だそうだ', ['できたんだって', 'dekita n datte']], ['〜てみない？', '〜してみない？', ['行ってみない？', 'itte minai?']],
            ['〜んじゃない？', '〜じゃない？（そう思う）', ['混んでるんじゃない？', 'konderu n ja nai?']], ['〜の？', '何・なぜと聞く', ['どうしたの？', 'dō shita no?']]] } },
        { at: ['ケン: ' + K2[0]], head: ['行ってみない', 'いってみない', 'itte minai', 'tone decides'], t: 'amber',
          say: '同じ言葉で、2つの意味。<b>上がり調子</b>なら 行ってみない？ は誘い。下がり調子なら、そっけない「行ってみない（行かない）」です。',
          v: 'flow', d: { from: ['行ってみない？ ↗', 'いってみない？', 'itte minai?', 'Want to try going?'], to: ['行ってみない。 ↘', 'いってみない。', 'itte minai.', 'I won’t try going.'],
            fh: '上がり調子：誘い', th: '下がり調子：ただの「しない」', via: ['調子', 'で決まる'], t: 'amber' } },
        { at: ['ケン: ' + K3[0], 'ユイ: ' + Y3[0]], head: HEAD, t: 'green',
          say: '予定は1行で届きます：<b>十一時</b>、<b>駅</b>、<b>待ち合わせしよう</b>。じゃ、土曜ね！ で締めくくります。',
          v: 'talk', d: { fresh: 2, lines: [[0, K3, '', ['十一時', '駅', '待ち合わせしよう']], [1, Y3, 'hap', ['土曜']]] } },
        { at: ['ケン: ' + K3[0], 'ユイ: ' + Y3[0]], head: ['予定', 'よてい', 'yotei', 'the plan'], t: 'green',
          say: '速いくだけたおしゃべりから、4つの事実：<b>曜日</b>、<b>時間</b>、<b>場所</b>、<b>何をするか</b>。ほかは仲のいい雑談でした。',
          v: 'memo', d: { title: '週末の予定', fields: [['曜日', '土曜（土曜日）'], ['時間', '11:00'], ['場所', '駅'], ['予定', '新しいラーメン屋']], filled: 4, fresh: 4 } },
        { at: ['# 反応 · あいづち', 'うん · へえ · そうなんだ · なるほど'], head: ['あいづち', '', 'aizuchi', 'listening reactions'], t: 'green',
          say: '友だちは相手が話している間も反応し続けます。この<b>あいづち</b>は「聞いているよ」という合図で、答えではありません。',
          v: 'cards', d: { cols: 4, items: [
            { s: ['うん', '', 'un', 'うん'], t: 'green' }, { s: ['へえ', '', 'hē', 'Oh, really?'], t: 'amber' },
            { s: ['そうなんだ', '', 'sō nan da', 'なるほど、そうなんだ'], t: 'blue' }, { s: ['なるほど', '', 'naruhodo', 'なるほど'], t: 'purple' }] } }
      ]
    }));
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'announcements': {
      facts: [['まもなく', 'まもなく：電車がもうすぐ着く'], ['〜番線', '番線：2番線 = 2番のホーム'], ['〜行き', '行き先：星野町行き'],
        ['参ります', '丁寧な「来ます」（駅員が使う謙譲語）'], ['〜ております', '丁寧な 〜ています：遅れております'], ['各駅停車 · 快速 · 特急', '各駅停車 · 快速 · 特急']],
      pitfalls: ['4つの枠を埋めずに、すべての言葉を理解しようとする。', '行き先だけを聞き、自分の駅を通過する快速に乗ってしまう。',
        'おわびの文を新しい情報だと思う。'],
      uses: ['混んだ駅でホームの変更を聞き取る。', '遅れの理由と、どのくらい待つかを理解する。', '同じ型を使う空港やバスのアナウンスを聞き取る。'],
      interview: [{ q: 'アナウンスが「3番線の電車は、二十分ほど遅れております」と言いました。何をメモしますか？', a: '3番線、約20分遅れ。理由（〜ため）が言われれば加えます。そのあとのおわびには新しい情報はありません。' }]
    },
    'phone-message': {
      facts: [['伝言メモ', '伝言メモ：あて先、相手、用件、番号、受けた人'], ['席を外しております', '席にいない（謙譲語）'], ['申し伝えます', '伝えておきます（謙譲語）'],
        ['復唱いたします', '読み返します'], ['ウチ・ソト', '社外の人に対して、自分の同僚に さん はつけない'], ['にー · ごー', '電話番号では 2 と 5 をのばして言う']],
      pitfalls: ['社外の相手に、自分の同僚のことを 木村さん と言う。', '〜から〜に のあと、新しい時間ではなく元の時間を書く。',
        '番号を復唱せずに電話を切る。'],
      uses: ['日本の会社の受付や職場の電話。', '会議中の上司あての伝言を受ける。', '仕入れ先とのアポを確認する。'],
      interview: [{ q: '受付はなぜ 木村さんは ではなく 木村は と言うのですか？', a: '社外の人と話すとき、自分の同僚は「ウチ」として扱い、上司であっても敬称をつけないからです。' }]
    },
    'casual-friends': {
      facts: [['です・か が落ちる', '上がり調子の ひま？ はそれだけで質問になる'], ['〜てる', '〜ている の短い形：空いてる'], ['〜んだって', '〜だそうだ'],
        ['〜てみない？', '誘い：〜してみない？'], ['〜んじゃない？', '〜じゃない？（話し手はそう思っている）'], ['あいづち', '反応：うん、へえ、そうなんだ']],
      pitfalls: ['行ってみない？ を否定の文だと受け取る。', 'うん などのあいづちを、何でも賛成という意味に取る。', 'フィラーを言葉のように書き取ってしまう。'],
      uses: ['友だちやクラスメートと予定を立てる。', 'ドラマ、Vlog、ポッドキャストを理解する。', '昼休みに同僚と雑談する。'],
      interview: [{ q: '混んでるんじゃない？ は、話し手について何を教えてくれますか？', a: 'たぶん混んでいると思っていて、こちらに同意を求めています。本当の質問ではなく、やわらかい意見です。' }]
    }
  });
})();
