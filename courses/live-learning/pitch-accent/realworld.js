/* Japanese Pronunciation & Pitch Accent track: Real-world lessons (level 'pro'): numbers on the phone,
 * words that get misheard at work, and preparing a client presentation in Japanese.
 * Uses the stage engine window.TPA from core.js (loaded first). Every number is fixed data checked in code.
 * All people, companies, phone numbers and products are fictional. CSS: core.css + realworld.css. */
(function () {
  'use strict';
  var T = window.TPA;
  if (!T) throw new Error('pitch-accent realworld: core.js must load first');
  var lesson = T.lesson, fail = T.fail, count = T.count;
  var S = [];

  /* ======================= 10. Numbers on the phone ======================= */
  /* digit readings used for phone numbers: [digit, kana, romaji by mora] — every one must be 2 morae */
  var DIG = [['0', 'ゼロ', 'ze-ro'], ['1', 'いち', 'i-chi'], ['2', 'にい', 'ni-i'], ['3', 'さん', 'sa-n'], ['4', 'よん', 'yo-n'],
    ['5', 'ごお', 'go-o'], ['6', 'ろく', 'ro-ku'], ['7', 'なな', 'na-na'], ['8', 'はち', 'ha-chi'], ['9', 'きゅう', 'kyu-u']];
  DIG.forEach(function (r, i) { if (r[0] !== String(i) || count(r[1]) !== 2 || r[2].split('-').length !== 2) fail('pa-phone-numbers', 'digit ' + r[0]); });
  /* a fictional number: 03-6812-4579 → read in chunks */
  var PHONE = '03-6812-4579';
  var read = function (g) { return g.split('').map(function (c) { return DIG[+c][1]; }).join(''); };
  var roOf = function (g) { return g.split('').map(function (c) { return DIG[+c][2]; }).join('-'); };
  var GROUPS = PHONE.split('-');
  if (GROUPS.length !== 3 || GROUPS.join('').length !== 10) fail('pa-phone-numbers', 'phone data');
  var TOTAL = GROUPS.reduce(function (s, g) { return s + count(read(g)); }, 0);
  if (TOTAL !== 20) fail('pa-phone-numbers', 'beat total ' + TOTAL);
  S.push(lesson({
    level: 'pro', key: 'r1', id: 'pa-phone-numbers', title: 'Numbers on the Phone: Even Beats', pillar: 'At work', file: 'pa-phone-numbers.md',
    tag: 'Japanese speakers read phone numbers digit by digit with <b>two beats per digit</b>, lengthening 2 and 5 so the rhythm stays even.',
    moral: 'Two beats per digit, の at each hyphen, then read it back',
    code: [
      '# Reading phone numbers',
      'Digit by digit, in groups, with の for each hyphen',
      '',
      '# Two beats per digit',
      '2 = にい and 5 = ごお: stretched to two beats',
      '4 = よん and 7 = なな: never し or しち here',
      '0 = ゼロ (or まる)',
      '',
      '# Read it in chunks',
      '03 の 6812 の 4579',
      'A short pause at each の',
      '',
      '# Confirm',
      'Repeat the number back, same rhythm',
      '',
      '# Takeaway',
      'Two beats per digit, の at each hyphen, then read back'
    ],
    steps: [
      { at: ['# Reading phone numbers', 'Digit by digit, in groups, with の for each hyphen'], head: ['電話番号', 'でんわばんごう', 'denwa bangō', 'phone numbers'],
        say: 'A client from fictional Minato Print leaves a number: <b>' + PHONE + '</b>. Japanese speakers read it digit by digit and say <b>の</b> for each hyphen.',
        v: 'cards', d: { cols: 3, items: GROUPS.map(function (g, i) {
          return { h: 'group ' + (i + 1), t: ['blue', 'green', 'purple'][i], big: g, n: read(g) };
        }), note: 'Fictional number. Tokyo landlines start with 03.' } },
      { at: ['# Two beats per digit', '2 = にい and 5 = ごお: stretched to two beats'], head: ['一桁二拍', 'ひとけたにはく', 'hitoketa nihaku', 'two beats per digit'],
        say: 'Most digit names are two morae. に and ご are one, so on the phone people stretch them to <b>にい</b> and <b>ごお</b>. Every digit becomes two beats.',
        v: 'rows', d: { cols: ['digit', 'reading', 'Beats', 'digit', 'reading', 'Beats'], ct: ['gray', 'blue', 'green', 'gray', 'blue', 'green'], w: '0.5fr 1fr 0.5fr 0.5fr 1fr 0.5fr',
          rows: [0, 1, 2, 3, 4].map(function (i) { var a = DIG[i], b = DIG[i + 5]; return [a[0], [a[1], a[2]], String(count(a[1])), b[0], [b[1], b[2]], String(count(b[1]))]; }) } },
      { at: ['4 = よん and 7 = なな: never し or しち here'], head: ['4と7', 'よんとなな', 'yon to nana', 'four and seven'],
        say: 'For 4 and 7, use <b>よん</b> and <b>なな</b>. し (4) and しち (7) are easy to confuse with each other and with いち (1).',
        v: 'cards', d: { cols: 2, items: [
          { h: '✗ easy to mishear', t: 'red', s: ['しち · いち · し', '', 'shichi · ichi · shi', '7, 1 and 4 sound alike on a bad line'] },
          { h: '✓ clear', t: 'green', s: ['なな · いち · よん', '', 'nana · ichi · yon', 'three different shapes'] }],
          note: 'The same habit helps with times: 7時 is often said ななじ to avoid confusion with 1時.' } },
      { at: ['0 = ゼロ (or まる)', '# Read it in chunks', '03 の 6812 の 4579'], head: ['区切って読む', 'くぎってよむ', 'kugitte yomu', 'reading in chunks'],
        say: 'Now the whole number, one row per group. Count the boxes: every digit fills exactly <b>two</b>.',
        v: 'beats', d: { rows: GROUPS.map(function (g, i) {
          return { k: read(g), ro: roOf(g), jp: g, en: i < 2 ? '+ の' : 'end', t: ['blue', 'green', 'purple'][i] };
        }), note: TOTAL + ' beats for 10 digits: a steady, easy-to-write rhythm.' } },
      { at: ['A short pause at each の'], head: ['「の」で区切る', 'のでくぎる', 'no de kugiru', 'pause at の'],
        say: 'Each <b>の</b> gives the listener a short pause to write. Do not rush the groups together.',
        v: 'cards', d: { cols: 3, items: GROUPS.map(function (g, i) {
          return { h: i < 2 ? g + ' + の' : g, t: ['blue', 'green', 'purple'][i], big: i < 2 ? '… ‖' : '。', n: read(g) + (i < 2 ? 'の' : '') + (i < 2 ? ' · pause' : ' · done') };
        }), note: 'Keep the beats even inside a group and leave a clear gap at each の.' } },
      { at: ['# Confirm', 'Repeat the number back, same rhythm'], head: ['復唱する', 'ふくしょうする', 'fukushō suru', 'reading it back'],
        say: 'Always <b>read the number back</b>. In Japanese offices this is normal and polite, not a sign of doubt.',
        v: 'cards', d: { cols: 1, items: [
          { h: 'you', t: 'blue', s: ['復唱いたします。ゼロさんの、ろくはちいちにいの、よんごおななきゅうですね。', 'ふくしょういたします。', 'fukushō itashimasu. zero san no, roku hachi ichi nii no, yon gō nana kyū desu ne.', 'Let me read it back: 03-6812-4579, correct?'] }],
          note: 'ですね with a light fall asks for a quick “yes”.' } },
      { at: ['Two beats per digit, の at each hyphen, then read back'], head: ['お客様', 'おきゃくさま', 'okyakusama', 'the client'],
        say: 'The client confirms, and you have the number right the first time. No second call, no lost order.',
        v: 'cards', d: { cols: 2, items: [
          { h: 'client · Ms Ono (fictional)', t: 'green', s: ['はい、そうです。', '', 'hai, sō desu.', 'Yes, that’s right.'] },
          { h: 'you', t: 'blue', s: ['ありがとうございます。担当の者から折り返しお電話いたします。', 'たんとうのものからおりかえし…', 'tantō no mono kara orikaeshi odenwa itashimasu.', 'Thank you. The person in charge will call you back.'] }] } },
      { at: ['# Reading phone numbers', '# Two beats per digit', '# Confirm'], head: ['チェックリスト', '', 'chekku risuto', 'checklist'],
        say: 'Your phone checklist: two beats per digit, よん and なな, の at hyphens, and <b>read it back</b>.',
        v: 'rows', d: { cols: ['do', 'why'], ct: ['green', 'gray'], w: '1fr 1.4fr', rows: [
          [['にい · ごお', 'stretch 2 and 5'], 'every digit is two beats'],
          [['よん · なな', 'not し · しち'], 'no confusion with いち'],
          [['の at each hyphen', 'short pause'], 'time to write'],
          [['復唱', 'read it back'], 'catches errors at once']] } }
    ]
  }));

  /* ======================= 11. Misheard at work ======================= */
  var MH = [['よやく', '予約', 'yo-ya-ku', 'booking'], ['ようやく', '要約', 'yo-o-ya-ku', 'summary']];
  if (count(MH[0][0]) !== 3 || count(MH[1][0]) !== 4) fail('pa-misheard-at-work', 'pair data');
  S.push(lesson({
    level: 'pro', key: 'r2', id: 'pa-misheard-at-work', title: 'Words That Get Misheard at Work', pillar: 'At work', file: 'pa-misheard-at-work.md',
    tag: 'At work, a missing beat or a wrong vowel can send a file, a booking or a meeting in the wrong direction. Know the risky pairs and <b>confirm</b>.',
    moral: 'Know the risky pairs, hold every beat, and confirm with a kanji or a reword',
    code: [
      '# Why it matters at work',
      'A misheard word costs time, money and trust',
      '',
      '# One beat apart',
      '予約 yoyaku (booking) ≠ 要約 yōyaku (summary)',
      '',
      '# One vowel apart',
      '書類 shorui (documents) ≠ 種類 shurui (types)',
      '',
      '# Times and numbers',
      '1時 / 7時: say ななじ for seven',
      '',
      '# Confirm the kanji',
      'Name the kanji with a common word',
      'Reword it: “the summary, the short version”',
      '',
      '# Takeaway',
      'Hold every beat, then confirm with a kanji or a reword'
    ],
    steps: [
      { at: ['# Why it matters at work', 'A misheard word costs time, money and trust'], head: ['聞き間違い', 'ききまちがい', 'kikimachigai', 'mishearing'],
        say: 'At fictional Kawase Systems, a new engineer asks for the <b>要約</b> (summary) of a report. Her team lead hears <b>予約</b> and books a meeting room.',
        v: 'beats', d: { rows: [
          { k: MH[1][0], jp: MH[1][1], ro: MH[1][2], en: 'summary (what she meant)', t: 'green' },
          { k: MH[0][0], jp: MH[0][1], ro: MH[0][2], en: 'booking (what he heard)', t: 'red' }],
          note: 'She rushed the long vowel よう, so 4 beats became 3.' } },
      { at: ['# One beat apart', '予約 yoyaku (booking) ≠ 要約 yōyaku (summary)'], head: ['一拍の差', 'いっぱくのさ', 'ippaku no sa', 'one beat apart'],
        say: 'Hold <b>よう</b> for two full beats: よ・う・や・く. The extra beat is the whole difference.',
        v: 'line', d: { ph: [{ k: 'ようやくを', ro: 'yo-o-ya-ku-o', n: 4, a: 0 }], s: ['要約をお願いします。', 'ようやくをおねがいします。', 'yōyaku o onegai shimasu.', 'A summary, please.'], t: 'green',
          note: 'Shown flat for rhythm only. Check the accent of key words in a dictionary.' } },
      { at: ['# One vowel apart', '書類 shorui (documents) ≠ 種類 shurui (types)'], head: ['しょ・しゅ', 'しょ・しゅ', 'sho · shu', 'sho or shu'],
        say: 'Same beats, one vowel: <b>書類</b> (documents) and <b>種類</b> (types). Round the lips for <b>o</b>; keep them tight for <b>u</b>.',
        v: 'beats', d: { rows: [
          { k: 'しょるい', jp: '書類', ro: 'sho-ru-i', en: 'documents', t: 'blue' },
          { k: 'しゅるい', jp: '種類', ro: 'shu-ru-i', en: 'types, kinds', t: 'purple' }],
          note: '「書類を三つ」 vs 「種類を三つ」: three files or three options.' } },
      { at: ['# Times and numbers', '1時 / 7時: say ななじ for seven'], head: ['時間の確認', 'じかんのかくにん', 'jikan no kakunin', 'confirming times'],
        say: '<b>いちじ</b> (1:00) and <b>しちじ</b> (7:00) differ by one sound. Many speakers say <b>ななじ</b> for 7:00, or add 午前 / 午後.',
        v: 'beats', d: { rows: [
          { k: 'いちじ', jp: '1時', ro: 'i-chi-ji', en: '1:00', t: 'blue' },
          { k: 'しちじ', jp: '7時', ro: 'shi-chi-ji', en: '7:00 (risky)', t: 'red' },
          { k: 'ななじ', jp: '7時', ro: 'na-na-ji', en: '7:00 (clear)', t: 'green' }],
          note: 'For a meeting time, 24-hour style (19時) is also common in writing.' } },
      { at: ['# Confirm the kanji', 'Name the kanji with a common word'], head: ['漢字で確認', 'かんじでかくにん', 'kanji de kakunin', 'confirm with kanji'],
        say: 'Japanese speakers often confirm a word by naming its kanji through a <b>common word</b>: “the 要 of 必要”.',
        v: 'cards', d: { cols: 2, items: [
          { h: 'you', t: 'blue', s: ['必要の「要」に、約束の「約」です。', 'ひつようの「よう」に、やくそくの「やく」です。', 'hitsuyō no “yō” ni, yakusoku no “yaku” desu.', '要 as in 必要 (need), 約 as in 約束 (promise).'] },
          { h: 'team lead', t: 'green', s: ['ああ、要約ですね。', 'ああ、ようやくですね。', 'ā, yōyaku desu ne.', 'Ah, the summary.'] }],
          note: 'You only need this for a few words you use often in your job.' } },
      { at: ['Reword it: “the summary, the short version”'], head: ['言い換える', 'いいかえる', 'iikaeru', 'rewording'],
        say: 'Or just <b>reword</b>: add a short, plain phrase that cannot be misheard.',
        v: 'rows', d: { cols: ['risky word', 'add this', 'meaning'], ct: ['red', 'green', 'gray'], w: '1fr 1.4fr 1fr', rows: [
          [['要約', 'yōyaku'], ['短いまとめ', 'mijikai matome'], 'a short summary'],
          [['書類', 'shorui'], ['ファイル・資料', 'fairu · shiryō'], 'files, materials'],
          [['7時', 'shichiji'], ['夜の7時・19時', 'yoru no shichiji · jūkuji'], '7 p.m.']] } },
      { at: ['Hold every beat, then confirm with a kanji or a reword'], head: ['確認の一言', 'かくにんのひとこと', 'kakunin no hitokoto', 'one line to confirm'],
        say: 'When in doubt, a quick check costs five seconds. A wrong booking costs much more.',
        v: 'cards', d: { cols: 1, items: [
          { h: 'a safe check', t: 'green', s: ['すみません、「要約」、つまり短いまとめのことでよろしいでしょうか。', 'すみません、「ようやく」、つまりみじかいまとめのことで…', 'sumimasen, “yōyaku”, tsumari mijikai matome no koto de yoroshii deshō ka.', 'Sorry, by “yōyaku” you mean a short summary, correct?'] }],
          note: 'つまり (in other words) + a plain reword: polite and clear.' } },
      { at: ['# One beat apart', '# One vowel apart', '# Times and numbers'], head: ['自分のリスト', 'じぶんのリスト', 'jibun no risuto', 'your own list'], wait: 5200,
        say: 'Build your own list: the <b>five or six</b> words in your job that sound close to another word. Practise them first.',
        v: 'rows', d: { cols: ['type', 'example pair', 'what to practise'], ct: ['blue', 'amber', 'green'], w: '0.9fr 1.5fr 1.3fr', rows: [
          [['one beat', 'long vowel · っ · ん'], ['予約 / 要約', 'yoyaku / yōyaku'], 'hold the long vowel'],
          [['one vowel', 'o / u'], ['書類 / 種類', 'shorui / shurui'], 'round lips for o'],
          [['one sound', 'numbers'], ['いちじ / しちじ', 'ichiji / shichiji'], 'say ななじ'],
          [['one beat', 'small ょ'], ['病院 / 美容院', 'byōin / biyōin'], 'clap the beats']] } }
    ]
  }));

  /* ======================= 12. Client presentation ======================= */
  /* a fictional 4-week practice plan: minutes per day, 5 days a week */
  var PLAN = [['Week 1', 'record yourself + mark beats', 10], ['Week 2', 'minimal pairs + accent numbers', 15], ['Week 3', 'shadow the script', 20], ['Week 4', 'full run-through, then feedback', 20]];
  var DAYS = 5;
  var MIN = PLAN.reduce(function (s, r) { return s + r[2] * DAYS; }, 0);
  if (MIN !== 325) fail('pa-presentation', 'plan total ' + MIN);
  var TERMS = [['クラウド', 'ku-ra-u-do', 'cloud'], ['セキュリティ', 'se-kyu-ri-ti', 'security'], ['導入', 'do-o-nyu-u', 'introduction (of a system)']];
  if (count('どうにゅう') !== 4 || count('セキュリティ') !== 4) fail('pa-presentation', 'term data');
  S.push(lesson({
    level: 'pro', key: 'r3', id: 'pa-presentation', title: 'Preparing a Client Presentation in Japanese', pillar: 'At work', file: 'pa-presentation.md',
    tag: 'A demo for a Japanese client: mark the key terms, chunk the script into phrases, and <b>shadow</b> it for four weeks.',
    moral: 'Prepare the words that matter most: key terms, numbers and the opening',
    code: [
      '# The situation',
      'A fictional Kumo Data engineer demos to a client in Yokohama',
      '',
      '# Mark the key terms',
      'Look up the accent of 10 key terms',
      'Clap the morae of every katakana word',
      '',
      '# Chunk the script',
      'Mark phrase breaks with |',
      'Mark whispered vowels: です · ます',
      '',
      '# Shadow it',
      'Shadowing: speak along a model a moment behind',
      'Record, compare, fix one thing at a time',
      '',
      '# A four-week plan',
      '5 days a week, 10 to 20 minutes a day',
      '',
      '# Takeaway',
      'Prepare key terms, numbers and the opening first'
    ],
    steps: [
      { at: ['# The situation', 'A fictional Kumo Data engineer demos to a client in Yokohama'], head: ['顧客向けデモ', 'こきゃくむけデモ', 'kokyaku muke demo', 'a client demo'],
        say: 'Ravi, an engineer at fictional <b>Kumo Data</b>, will demo a product to a client in Yokohama in four weeks. The talk is in Japanese.',
        v: 'cards', d: { cols: 3, items: [
          { h: 'goal', t: 'blue', big: '15 min', n: 'A short demo, then questions.' },
          { h: 'risk', t: 'red', big: 'key terms', n: 'Product words said with English rhythm.' },
          { h: 'time to prepare', t: 'green', big: '4 weeks', n: 'A little practice every day.' }] } },
      { at: ['# Mark the key terms', 'Clap the morae of every katakana word'], head: ['キーワード', '', 'kīwādo', 'key terms'],
        say: 'Step 1: list the key terms and <b>clap the morae</b>. Katakana words are where English rhythm sneaks in.',
        v: 'beats', d: { rows: TERMS.map(function (r, i) {
          return { k: i === 2 ? 'どうにゅう' : r[0], jp: r[0], ro: r[1], en: r[2], t: ['blue', 'green', 'purple'][i] };
        }), note: 'セキュリティ: ティ is one mora, like a small ゃ.' } },
      { at: ['Look up the accent of 10 key terms'], head: ['アクセントを調べる', 'アクセントをしらべる', 'akusento o shiraberu', 'looking up accents'],
        say: 'Look up each term in an accent dictionary and write the number next to it. Some loanwords have <b>two</b> accepted accents: pick one and stay consistent.',
        v: 'rows', d: { cols: ['term', 'morae', 'accent', 'source'], ct: ['blue', 'gray', 'amber', 'green'], w: '1.2fr 0.6fr 0.9fr 1.3fr', rows: [
          [['導入', 'dōnyū'], '4', '[0] flat', 'accent dictionary'],
          [['クラウド', 'kuraudo'], '4', 'look it up', 'dictionary · ask a colleague'],
          [['セキュリティ', 'sekyuriti'], '4', 'look it up', 'dictionary · ask a colleague']],
          note: 'Leave a cell open rather than guess; ask a Japanese colleague to say it once.' } },
      { at: ['# Chunk the script', 'Mark phrase breaks with |', 'Mark whispered vowels: です · ます'], head: ['原稿に印をつける', 'げんこうにしるしをつける', 'genkō ni shirushi o tsukeru', 'marking the script'],
        say: 'Step 2: mark the script. A <b>|</b> at each phrase break, and brackets for whispered vowels like (す).',
        v: 'cards', d: { cols: 1, items: [
          { h: 'script line, marked', t: 'blue', s: ['本日は｜新しい｜サービスを｜ご紹介しま(す)。', 'ほんじつは｜あたらしい｜サービスを｜ごしょうかいしま(す)。', 'honjitsu wa | atarashii | sābisu o | goshōkai shima(su).', 'Today I will introduce our new service.'] }],
          note: 'One rise per chunk, and a light, whispered です or ます at the end.' } },
      { at: ['# Shadow it', 'Shadowing: speak along a model a moment behind'], head: ['シャドーイング', '', 'shadōingu', 'shadowing'],
        say: 'Step 3: <b>shadowing</b>. Ask a Japanese colleague to record the script, then speak along with it, a moment behind, copying the melody.',
        v: 'line', d: { ph: [{ k: 'ほんじつは', ro: 'ho-n-ji-tsu-wa', n: 4, a: 1 }, { k: 'あたらしい', ro: 'a-ta-ra-shi-i', n: 5, a: 4 }],
          s: ['本日は、新しい…', 'ほんじつは、あたらしい…', 'honjitsu wa, atarashii…', 'Today, a new…'], t: 'green',
          note: 'Copy the model’s stairs, not this diagram: their voice is the reference.' } },
      { at: ['Record, compare, fix one thing at a time'], head: ['録音して比べる', 'ろくおんしてくらべる', 'rokuon shite kuraberu', 'record and compare'],
        say: 'Record yourself, play it next to the model, and fix <b>one thing</b> per session: a beat, a fall, or a final rise.',
        v: 'rows', d: { cols: ['session', 'listen for', 'fix'], ct: ['gray', 'blue', 'green'], w: '0.7fr 1.4fr 1.4fr', rows: [
          ['1', ['beats', 'long vowels, っ, ん'], 'clap the slow version'],
          ['2', ['falls', 'key terms'], 'match the number you wrote'],
          ['3', ['sentence ends', 'statement vs question'], 'no rise on statements']] } },
      { at: ['# A four-week plan', '5 days a week, 10 to 20 minutes a day'], head: ['四週間の計画', 'よんしゅうかんのけいかく', 'yonshūkan no keikaku', 'a four-week plan'], wait: 5200,
        say: 'Ravi’s plan: ' + DAYS + ' days a week, building from 10 to 20 minutes. In total that is <b>' + MIN + ' minutes</b>, under an hour and a half a week.',
        v: 'rows', d: { cols: ['week', 'focus', 'min / day', 'min / week'], ct: ['gray', 'blue', 'amber', 'green'], w: '0.8fr 1.9fr 0.8fr 0.8fr',
          rows: PLAN.map(function (r) { return [r[0], r[1], String(r[2]), String(r[2] * DAYS)]; }),
          note: 'Total: <b>' + MIN + ' minutes</b> over four weeks.' } },
      { at: ['Prepare key terms, numbers and the opening first'], head: ['本番', 'ほんばん', 'honban', 'the day'],
        say: 'On the day, the opening, the key terms and the numbers are solid. The client follows easily, and the questions are about the product, not the words.',
        v: 'cards', d: { cols: 3, items: [
          { h: 'opening', t: 'blue', s: ['本日はよろしくお願いいたします。', 'ほんじつはよろしくおねがいいたします。', 'honjitsu wa yoroshiku onegai itashimasu.', 'Thank you for your time today.'] },
          { h: 'key terms', t: 'green', big: '10 / 10', n: 'Beats clapped, accents looked up.' },
          { h: 'numbers', t: 'purple', big: '2 beats', n: 'Every digit even and clear.' }] } }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'pa-phone-numbers': {
      facts: [['にい · ごお', '2 and 5 stretched to two beats when reading digit strings'], ['よん · なな', 'Preferred for 4 and 7 to avoid し / しち / いち confusion'],
        ['の', 'Said for each hyphen in a phone number'], ['復唱 fukushō', 'Reading information back to confirm it']],
      pitfalls: ['Reading digits in one rushed stream with no pauses.', 'Using しち for 7, which is easily misheard as いち.', 'Not reading the number back because it feels rude: in Japan it is expected.'],
      uses: ['Taking a callback number from a client.', 'Reading order, invoice or room numbers aloud.', 'Leaving a voicemail with your own number.'],
      interview: [{ q: 'Why do Japanese speakers say にい for 2 in phone numbers?', a: 'に is one mora while most digits are two. Stretching it keeps every digit at two beats, so the number has an even, clear rhythm.' }]
    },
    'pa-misheard-at-work': {
      facts: [['予約 / 要約', 'yoyaku (booking) vs yōyaku (summary): one beat apart'], ['書類 / 種類', 'shorui (documents) vs shurui (types): one vowel apart'],
        ['ななじ', 'A clear way to say 7:00'], ['〜の「X」', 'Naming a kanji through a common word to confirm it']],
      pitfalls: ['Shortening long vowels when speaking fast.', 'Guessing instead of confirming a word you did not catch.', 'Over-correcting with loud, slow speech, which can sound rude.'],
      uses: ['Requests to colleagues: summaries, documents, bookings.', 'Setting meeting times by phone or video call.', 'Confirming names and kanji in customer calls.'],
      interview: [{ q: 'A colleague might mishear your word. What two quick fixes do you have?', a: 'Name the kanji through a common word (必要の「要」), or reword it with a plain phrase (つまり短いまとめ).' }]
    },
    'pa-presentation': {
      facts: [['Shadowing', 'Speaking along with a model recording, a moment behind'], ['Accent number', 'Looked up per key term; some loanwords have two accepted accents'],
        ['Phrase marks', '| at phrase breaks, (す) for whispered vowels'], ['Plan', '5 days × 10–20 min = ' + MIN + ' min over 4 weeks']],
      pitfalls: ['Trying to perfect every word instead of the key terms, numbers and opening.', 'Shadowing without listening back to your own recording.', 'Copying a diagram instead of a real voice; the model speaker is the reference.'],
      uses: ['Client demos, sales pitches and internal presentations in Japan.', 'Preparing a self-introduction for a new team.', 'Recording a product video narration.'],
      interview: [{ q: 'You have four weeks before a Japanese presentation. Where do you start?', a: 'List the key terms and numbers, clap their morae, look up their accents, mark the script into phrases, then shadow a native recording a little every day.' }]
    }
  });
})();
