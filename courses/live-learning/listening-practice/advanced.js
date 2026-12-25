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
    var HARA = ['原', 'Team lead', 'purple', 1, 0], LEE = ['リー', 'New member', 'blue', 0, 1];
    var H1 = ['明日の会議ですが、三階の会議室Aで…あ、違った、五階のBでした。', 'あしたのかいぎですが、さんがいのかいぎしつエーで…あ、ちがった、ごかいのビーでした。', 'ashita no kaigi desu ga, sangai no kaigishitsu ē de… a, chigatta, gokai no bī deshita.', 'About tomorrow’s meeting: room A on the 3rd floor… oh, wrong, it was B on the 5th.'];
    var H2 = ['時間は十時から、いや、十時半からです。', 'じかんはじゅうじから、いや、じゅうじはんからです。', 'jikan wa jūji kara, iya, jūji-han kara desu.', 'It starts at ten, no, at half past ten.'];
    var H3 = ['資料は印刷じゃなくて、データで送ってください。', 'しりょうはいんさつじゃなくて、データでおくってください。', 'shiryō wa insatsu ja nakute, dēta de okutte kudasai.', 'Send the documents as files, not on paper.'];
    var H4 = ['あ、それと、参加者は八人と言いましたが、やっぱり十人になりました。', 'あ、それと、さんかしゃははちにんといいましたが、やっぱりじゅうにんになりました。', 'a, soreto, sankasha wa hachinin to iimashita ga, yappari jūnin ni narimashita.', 'Oh, and I said eight people, but in the end it will be ten.'];
    var L1 = ['確認します。五階のB、十時半から、データで、十人ですね。', 'かくにんします。ごかいのビー、じゅうじはんから、データで、じゅうにんですね。', 'kakunin shimasu. gokai no bī, jūji-han kara, dēta de, jūnin desu ne.', 'Let me check: room B on the 5th floor, from 10:30, as files, ten people.'];
    var W = [
      [['明日の会議ですが、', 'あしたのかいぎですが、', 'ashita no kaigi desu ga', 'about tomorrow’s meeting'], 'Topic', 'gray'],
      [['三階の会議室Aで…', 'さんがいのかいぎしつエーで…', 'sangai no kaigishitsu ē de…', 'in room A, 3rd floor…'], 'Room A · 3F', 'gray'],
      [['あ、違った、', 'あ、ちがった、', 'a, chigatta', 'oh, wrong'], 'Signal!', 'red'],
      [['五階のBでした。', 'ごかいのビーでした。', 'gokai no bī deshita', 'it was B, 5th floor'], 'Room B · 5F', 'green']];
    if (W.map(function (s) { return s[0][0]; }).join('') !== H1[0]) fail('changed-plans', 'segments do not join into the line');
    /* [item, first said, final] */
    var CH = [['Room', '3階 · A', '5階 · B'], ['Start', '10:00', '10:30'], ['Documents', '印刷 (paper)', 'データ (files)'], ['People', '8人', '10人']];
    if (CH.some(function (c) { return c[1] === c[2]; })) fail('changed-plans', 'every item must change');
    var HEAD = ['予定の変更', 'よていのへんこう', 'yotei no henkō', 'a change of plan'];
    S.push(lesson({
      level: 'adv', key: 'a1', id: 'changed-plans', title: 'Changed Plans and Self-Corrections', pillar: 'Tracking', file: 'changed-plans.md',
      tag: 'Speakers correct themselves mid-sentence. <b>Signal words</b> tell you to cross out the last value and wait for the new one.',
      moral: 'Correction signals mean “cross out the last value”: write down the final one, then read it back.',
      cast: [HARA, LEE],
      code: [
        '# Correction signals',
        '違った / 違いました · いや · じゃなくて · やっぱり',
        '',
        '# Script · 明日の会議',
        '原: ' + H1[0], '原: ' + H2[0], '原: ' + H3[0], '原: ' + H4[0], 'リー: ' + L1[0],
        '',
        '# Not X but Y',
        'X じゃなくて Y (spoken) · X ではなく Y (formal)',
        '',
        '# First said vs final',
        CH.map(function (c) { return c[1] + ' → ' + c[2]; }).join(' · '),
        '',
        '# Habit',
        'Write only the final value · read it back at the end'
      ],
      steps: [
        { at: ['# Correction signals', '違った / 違いました · いや · じゃなくて · やっぱり'], head: ['言い直しの合図', 'いいなおしのあいず', 'iinaoshi no aizu', 'correction signals'], t: 'red',
          say: 'When people correct themselves, a <b>signal word</b> comes first. Hear it, and you know the value before it is about to be replaced.',
          v: 'cards', d: { cols: 4, items: [
            { s: ['違った', 'ちがった', 'chigatta', 'Oh, wrong'], t: 'red', n: 'Cancels what came just before.' },
            { s: ['いや', '', 'iya', 'No, I mean…'], t: 'red', n: 'A quick fix mid-sentence.' },
            { s: ['じゃなくて', '', 'ja nakute', 'Not X, but…'], t: 'amber', n: 'Swaps X for Y.' },
            { s: ['やっぱり', '', 'yappari', 'After all…'], t: 'purple', n: 'A decision has changed.' }] } },
        { at: ['原: ' + H1[0]], head: HEAD, t: 'red',
          say: 'First listen: the room comes, then <b>違った</b>, then a second room. The signal splits the line into “old” and “new”.',
          v: 'wave', d: { pass: 'Line 1 · script hidden', segs: W, caught: [[1, '三階', 'gray'], [2, '違った', 'red'], [3, '五階', 'green']] } },
        { at: ['原: ' + H1[0]], head: HEAD, t: 'red',
          say: 'On your memo, <b>cross out</b> 3階 · A and keep 5階 · B. Never trust the first value once a signal follows.',
          v: 'split', d: { lw: 450,
            l: { v: 'talk', d: { lines: [[0, H1, '', ['三階の会議室A', '違った', '五階のB']]] } },
            r: { v: 'track', d: { items: [['3F · A', 'First said', 'gray', 1], ['5F · B', 'Final', 'green', 0]] } } } },
        { at: ['原: ' + H2[0]], head: HEAD, t: 'red',
          say: '<b>いや</b> is the fastest correction: one beat, then the new time. 十時 becomes <b>十時半</b>.',
          v: 'split', d: { lw: 450,
            l: { v: 'talk', d: { lines: [[0, H2, '', ['十時から', 'いや', '十時半']]] } },
            r: { v: 'track', d: { items: [['10:00', 'First said', 'gray', 1], ['10:30', 'Final', 'green', 0]] } } } },
        { at: ['原: ' + H3[0], '# Not X but Y', 'X じゃなくて Y (spoken) · X ではなく Y (formal)'], head: ['じゃなくて', '', 'ja nakute', 'not X, but Y'], t: 'amber',
          say: '<b>X じゃなくて Y</b>: X is what you should <b>not</b> do. In formal speech it becomes ではなく. Write Y.',
          v: 'flow', d: { from: ['印刷じゃなくて', 'いんさつじゃなくて', 'insatsu ja nakute', 'not on paper'], to: ['データで送ってください', 'データでおくってください', 'dēta de okutte kudasai', 'please send it as files'],
            fh: 'X: not this', th: 'Y: this one', via: ['じゃなくて', 'not X, but Y'], t: 'amber', fm: ['じゃなくて'], chips: ['ではなく (formal)', 'じゃなくて (spoken)'] } },
        { at: ['原: ' + H4[0]], head: HEAD, t: 'purple',
          say: '<b>〜と言いましたが</b> flags an earlier statement, and <b>やっぱり</b> brings the change: eight people becomes ten.',
          v: 'split', d: { lw: 450,
            l: { v: 'talk', d: { lines: [[0, H4, '', ['八人と言いましたが', 'やっぱり', '十人']]] } },
            r: { v: 'track', d: { items: [['8人', 'First said', 'gray', 1], ['10人', 'Final', 'green', 0]] } } } },
        { at: ['# First said vs final', CH.map(function (c) { return c[1] + ' → ' + c[2]; }).join(' · ')], head: ['最初と最後', 'さいしょとさいご', 'saisho to saigo', 'first said vs final'], t: 'purple',
          say: 'In four short lines, <b>all ' + CH.length + ' facts changed</b>. A listener who wrote the first values would go to the wrong room at the wrong time.',
          v: 'rows', d: { cols: ['Item', 'First said', 'Final'], ct: ['gray', 'red', 'green'], w: '170px 1fr 1fr', rows: CH } },
        { at: ['リー: ' + L1[0]], head: ['確認', 'かくにん', 'kakunin', 'checking'], t: 'green',
          say: 'Close with a <b>read-back</b> of the final values only. If anything is still wrong, the speaker can fix it now.',
          v: 'talk', d: { lines: [[1, L1, 'hap', ['確認します']], [0, ['はい、その通りです。', 'はい、そのとおりです。', 'hai, sono tōri desu.', 'Yes, that’s right.'], 'hap', []]], fresh: 2 } },
        { at: ['# Habit', 'Write only the final value · read it back at the end'], head: ['言い直しの合図', 'いいなおしのあいず', 'iinaoshi no aizu', 'correction signals'], t: 'red',
          say: 'Keep this table in your head. Each signal word means the same thing: <b>the next value replaces the last one</b>.',
          v: 'rows', d: { cols: ['Signal', 'Reading', 'What it does'], ct: ['red', 'gray', 'blue'], w: '1fr 1fr 1.4fr', rows: [
            ['違った / 違いました', ['ちがった', 'chigatta'], 'Cancels what came just before'], ['いや', ['いや', 'iya'], 'A quick “no, I mean…”'],
            ['じゃなくて / ではなく', ['じゃなくて', 'ja nakute'], 'Not X, but Y'], ['〜と言いましたが', ['といいましたが', 'to iimashita ga'], 'Fixes something said earlier'],
            ['やっぱり', ['やっぱり', 'yappari'], 'After all: the plan changed']] } }
      ]
    }));
  })();

  /* ======================= 2. Hearing an indirect no ======================= */
  (function () {
    var SATO = ['佐藤', 'Colleague', 'green', 0, 0], EMMA = ['エマ', 'Colleague', 'blue', 0, 1];
    var KOBA = ['小林', 'Client', 'purple', 1, 0], ME = ['エマ', 'Sales', 'blue', 0, 1];
    var E1 = ['佐藤さん、金曜日の夜、みんなで飲みに行きませんか。', 'さとうさん、きんようびのよる、みんなでのみにいきませんか。', 'Satō-san, kin’yōbi no yoru, minna de nomi ni ikimasen ka.', 'Satō-san, would you like to go for drinks with everyone on Friday night?'];
    var S1 = ['金曜日ですか…。金曜日はちょっと…。', 'きんようびですか…。きんようびはちょっと…。', 'kin’yōbi desu ka…. kin’yōbi wa chotto….', 'Friday…? Friday is a bit…'];
    var E2 = ['あ、そうですか。じゃあ、また今度。', 'あ、そうですか。じゃあ、またこんど。', 'a, sō desu ka. jā, mata kondo.', 'Oh, I see. Next time, then.'];
    var S2 = ['すみません。また誘ってください。', 'すみません。またさそってください。', 'sumimasen. mata sasotte kudasai.', 'Sorry. Please ask me again.'];
    var V1 = ['こちらのプランでいかがでしょうか。', 'こちらのプランでいかがでしょうか。', 'kochira no puran de ikaga deshō ka.', 'How does this plan look to you?'];
    var C1 = ['そうですね…。ちょっと予算的に厳しいかもしれません。', 'そうですね…。ちょっとよさんてきにきびしいかもしれません。', 'sō desu ne…. chotto yosan-teki ni kibishii kamo shiremasen.', 'Well… it may be a little hard on our budget.'];
    var C2 = ['一度、社内で検討させていただきます。', 'いちど、しゃないでけんとうさせていただきます。', 'ichido, shanai de kentō sasete itadakimasu.', 'We will discuss it internally first.'];
    var V2 = ['ありがとうございます。では、来週お電話してもよろしいでしょうか。', 'ありがとうございます。では、らいしゅうおでんわしてもよろしいでしょうか。', 'arigatō gozaimasu. dewa, raishū odenwa shite mo yoroshii deshō ka.', 'Thank you. Then may I call you next week?'];
    /* phrase, literally, usually means, yes-score (0 = no … 4 = yes) */
    var SCALE = [['ぜひ！', 'By all means!', 'Yes', 4], ['いいですね', 'Sounds good', 'Probably yes', 3], ['考えておきます', 'I’ll think about it', 'Unclear, leaning no', 2],
      ['検討します', 'We will consider it', 'Often no, unless next steps follow', 1], ['ちょっと…', 'A little…', 'No', 0]];
    SCALE.forEach(function (r, k) { if (k && r[3] >= SCALE[k - 1][3]) fail('indirect-no', 'scale not in order'); });
    var HEAD = ['遠回しの断り', 'とおまわしのことわり', 'tōmawashi no kotowari', 'an indirect no'];
    S.push(lesson({
      level: 'adv', key: 'a2', id: 'indirect-no', title: 'Hearing an Indirect No', pillar: 'Nuance', file: 'indirect-no.md',
      tag: 'Japanese often says no <b>without the word no</b>. Hear the clues: unfinished sentences, soft words and missing next steps.',
      moral: 'Hear the clues: unfinished sentences, soft words, no next step. Then answer kindly.',
      cast: [SATO, EMMA, KOBA, ME],
      code: [
        '# Clues',
        'Trailing off (…) · hesitation そうですね… · soft words ちょっと, 厳しい',
        '',
        '# Script 1 · 飲み会の誘い',
        'エマ: ' + E1[0], '佐藤: ' + S1[0], 'エマ: ' + E2[0], '佐藤: ' + S2[0],
        '',
        '# Script 2 · お客様との打ち合わせ',
        'エマ: ' + V1[0], '小林: ' + C1[0], '小林: ' + C2[0], 'エマ: ' + V2[0],
        '',
        '# From yes to no',
        SCALE.map(function (r) { return r[0]; }).join(' > '),
        '',
        '# Check the next step',
        'A date or a name follows → real interest · nothing follows → likely no'
      ],
      steps: [
        { at: ['# Clues', 'Trailing off (…) · hesitation そうですね… · soft words ちょっと, 厳しい'], head: HEAD, t: 'amber',
          say: 'A polite no is rarely the word いいえ. Listen for three <b>clues</b>: a sentence that trails off, a hesitation, and soft words.',
          v: 'cards', d: { items: [
            { h: 'Trailing off', s: ['金曜日はちょっと…', 'きんようびはちょっと…', 'kin’yōbi wa chotto…', 'Friday is a bit…'], t: 'amber', n: 'The “no” part is never said.' },
            { h: 'Hesitation', s: ['そうですね…', '', 'sō desu ne…', 'Well…'], t: 'gray', n: 'A pause before the answer.' },
            { h: 'Soft words', s: ['厳しい', 'きびしい', 'kibishii', 'Tough, difficult'], t: 'red', n: 'Difficult often means no.' }] } },
        { at: ['エマ: ' + E1[0], '佐藤: ' + S1[0]], head: ['誘い', 'さそい', 'sasoi', 'an invitation'], t: 'green',
          say: 'Satō repeats the day, pauses, and stops at <b>ちょっと…</b>. She never says no, but the answer is clear.',
          v: 'talk', d: { fresh: 2, lines: [[1, E1, 'hap', ['飲みに行きませんか']], [0, S1, 'sad', ['ちょっと']]] } },
        { at: ['佐藤: ' + S1[0]], head: ['金曜日はちょっと…', 'きんようびはちょっと…', 'kin’yōbi wa chotto…', 'Friday is a bit…'], t: 'amber',
          say: 'Decode the line clue by clue. Each piece on its own is small; together they say <b>no, not on Friday</b>.',
          v: 'rows', d: { cols: ['Clue', 'What it signals'], ct: ['amber', 'blue'], w: '1.1fr 1fr', rows: [
            [['金曜日ですか…', 'Repeating the day'], 'Buying time to answer gently'], [['ちょっと…', 'An unfinished sentence'], 'The refusal, left unsaid'],
            [['…。', 'A pause, a falling tone'], 'Reluctance']] } },
        { at: ['エマ: ' + E2[0], '佐藤: ' + S2[0]], head: ['上手な返し方', 'じょうずなかえしかた', 'jōzu na kaeshikata', 'a good reply'], t: 'green',
          say: 'The best reply accepts at once: <b>また今度</b>. Satō’s <b>また誘ってください</b> keeps the door open: the no was about Friday.',
          v: 'talk', d: { fresh: 2, lines: [[1, E2, '', ['また今度']], [0, S2, 'hap', ['また誘ってください']]],
            note: 'Do not ask “why?”. Pushing for a reason makes a soft no awkward for both sides.' } },
        { at: ['# Script 2 · お客様との打ち合わせ', 'エマ: ' + V1[0], '小林: ' + C1[0]], head: ['商談', 'しょうだん', 'shōdan', 'a business meeting'], t: 'purple',
          say: 'At work the same clues appear in formal words: <b>そうですね…</b>, then <b>厳しいかもしれません</b> (it may be difficult).',
          v: 'talk', d: { fresh: 2, lines: [[3, V1, '', ['いかがでしょうか']], [2, C1, 'sad', ['そうですね…', '厳しいかもしれません']]] } },
        { at: ['小林: ' + C2[0], '# Check the next step', 'A date or a name follows → real interest · nothing follows → likely no'], head: ['検討します', 'けんとうします', 'kentō shimasu', 'we will consider it'], t: 'purple',
          say: '<b>検討させていただきます</b> is often a polite no, but not always. The test: does a <b>next step</b> (a date, a name) follow?',
          v: 'talk', d: { lines: [[2, C2, '', ['検討させていただきます']]], note: 'No date, no name, no next meeting → treat it as a <b>likely no</b>, and plan a gentle follow-up.' } },
        { at: ['# From yes to no', SCALE.map(function (r) { return r[0]; }).join(' > ')], head: ['はいからいいえまで', '', 'hai kara iie made', 'from yes to no'], t: 'amber',
          say: 'Put the phrases on a scale. Only the top one is a clear yes; the bottom three usually <b>lean toward no</b>.',
          v: 'rows', d: { cols: ['Phrase', 'Literally', 'Usually means'], ct: ['purple', 'gray', 'amber'], w: '170px 1fr 1.2fr', rows: SCALE.map(function (r) { return [r[0], r[1], r[2]]; }) } },
        { at: ['エマ: ' + V2[0]], head: ['次の一歩', 'つぎのいっぽ', 'tsugi no ippo', 'the next step'], t: 'green',
          say: 'Answer a soft no with a <b>soft follow-up</b>: offer a call next week. The client’s reply to that tells you where you stand.',
          v: 'flow', d: { from: C2, to: V2, fh: 'Client', th: 'You', via: ['Ask for', 'a next step'], t: 'green', fm: ['検討させていただきます'], tm: ['来週お電話してもよろしいでしょうか'],
            chips: ['A date → real interest', 'No date → likely no'] } },
        { at: ['# Clues', 'Trailing off (…) · hesitation そうですね… · soft words ちょっと, 厳しい'], head: HEAD, t: 'amber',
          say: 'Three common patterns, three readings. With practice you hear the answer <b>before</b> the sentence ends.',
          v: 'cards', d: { on: 2, items: [
            { h: 'ちょっと…', big: 'No', t: 'red', n: 'Accept it at once: また今度.' },
            { h: '検討します + nothing', big: 'Likely no', t: 'amber', n: 'Follow up once, gently.' },
            { h: '検討します + a date', big: 'Real interest', t: 'green', n: 'Prepare for the next meeting.' }] } }
      ]
    }));
  })();

  /* ======================= 3. Keigo: who does what? ======================= */
  (function () {
    var GUEST = ['山田', 'Visitor', 'purple', 1, 0], RECEP = ['受付', 'Reception', 'green', 0, 1],
      BOSS = ['森', 'Manager', 'amber', 1, 0], STAFF = ['リー', 'Staff', 'blue', 0, 1];
    var X1 = ['お客様がいらっしゃいました。', 'おきゃくさまがいらっしゃいました。', 'okyakusama ga irasshaimashita.', 'The customer has arrived.'];
    var X2 = ['明日、こちらから伺います。', 'あした、こちらからうかがいます。', 'ashita, kochira kara ukagaimasu.', 'We will come to see you tomorrow.'];
    var X3 = ['もう召し上がりましたか。', 'もうめしあがりましたか。', 'mō meshiagarimashita ka.', 'Have you eaten yet?'];
    var R1 = ['山田様でいらっしゃいますか。', 'やまださまでいらっしゃいますか。', 'Yamada-sama de irasshaimasu ka.', 'Are you Mr Yamada?'];
    var G1 = ['はい。三時に田中さんとお約束しております。', 'はい。さんじにたなかさんとおやくそくしております。', 'hai. sanji ni Tanaka-san to oyakusoku shite orimasu.', 'Yes. I have an appointment with Ms Tanaka at three.'];
    var R2 = ['お待ちしておりました。ただいま田中が参ります。', 'おまちしておりました。ただいまたなかがまいります。', 'omachi shite orimashita. tadaima Tanaka ga mairimasu.', 'We have been expecting you. Tanaka will be right with you.'];
    var R3 = ['こちらにお掛けになってお待ちください。', 'こちらにおかけになっておまちください。', 'kochira ni okake ni natte omachi kudasai.', 'Please have a seat here while you wait.'];
    /* [verb heard, type, who acts, line] */
    var WHO = [['いらっしゃいます', 'Honorific', 'The visitor', R1], ['お約束しております', 'Humble', 'The visitor (about himself)', G1],
      ['お待ちしておりました', 'Humble', 'The receptionist’s company', R2], ['参ります', 'Humble', 'Tanaka (the company’s side)', R2], ['お掛けになって', 'Honorific', 'The visitor', R3]];
    WHO.forEach(function (w) { if (w[3][0].indexOf(w[0]) < 0) fail('keigo-who', 'verb not in its line: ' + w[0]); });
    var HEAD = ['敬語を聞く', 'けいごをきく', 'keigo o kiku', 'listening to keigo'];
    var who = function (big, n, t) { return { v: 'cards', d: { items: [{ h: 'Who acts?', big: big, n: n, t: t }] } }; };
    S.push(lesson({
      level: 'adv', key: 'a3', id: 'keigo-who', title: 'Keigo: Who Does What?', pillar: 'Keigo', file: 'keigo-who.md',
      tag: 'Japanese often drops the subject. <b>Keigo</b> fills the gap: honorific verbs mean <b>they</b> act, humble verbs mean <b>my side</b> acts.',
      moral: 'Keigo tells you who acts: honorific = they, humble = the speaker’s side, even with no subject.',
      cast: [GUEST, RECEP, BOSS, STAFF],
      code: [
        '# Two kinds of keigo',
        '尊敬語 (honorific): raises the other person → THEY act',
        '謙譲語 (humble): lowers my side → I / MY SIDE act',
        '',
        '# Verb pairs',
        '行く・来る: いらっしゃる / 参る・伺う',
        '言う: おっしゃる / 申す · 見る: ご覧になる / 拝見する',
        '食べる: 召し上がる / いただく · する: なさる / いたす',
        '',
        '# Examples',
        'リー: ' + X1[0], '森: ' + X2[0], 'リー: ' + X3[0],
        '',
        '# Patterns',
        'お〜になる = they · お〜する = I · ご〜ください = please (you)',
        '',
        '# Script · 受付で',
        '受付: ' + R1[0], '山田: ' + G1[0], '受付: ' + R2[0], '受付: ' + R3[0]
      ],
      steps: [
        { at: ['# Two kinds of keigo', '尊敬語 (honorific): raises the other person → THEY act', '謙譲語 (humble): lowers my side → I / MY SIDE act'], head: HEAD, t: 'purple',
          say: 'Two kinds of keigo point in opposite directions. <b>Honorific</b> raises the other person; <b>humble</b> lowers the speaker’s own side.',
          v: 'cards', d: { cols: 2, items: [
            { h: '尊敬語 · Honorific', s: ['いらっしゃる', '', 'irassharu', 'Someone respected comes or is here'], t: 'purple', n: 'The <b>other</b> person acts.' },
            { h: '謙譲語 · Humble', s: ['参る', 'まいる', 'mairu', 'I or my side come or go'], t: 'green', n: '<b>I or my side</b> acts.' }] } },
        { at: ['# Verb pairs', '行く・来る: いらっしゃる / 参る・伺う', '言う: おっしゃる / 申す · 見る: ご覧になる / 拝見する', '食べる: 召し上がる / いただく · する: なさる / いたす'], head: ['特別な動詞', 'とくべつなどうし', 'tokubetsu na dōshi', 'special verbs'], t: 'purple',
          say: 'Common verbs have <b>special keigo forms</b>. They sound nothing like the plain verb, so learn them in pairs.',
          v: 'rows', d: { cols: ['Plain', 'Honorific (they)', 'Humble (I)'], ct: ['gray', 'purple', 'green'], w: '1fr 1.2fr 1.2fr', rows: [
            ['行く・来る', 'いらっしゃる', '参る・伺う'], ['言う', 'おっしゃる', '申す'], ['見る', 'ご覧になる', '拝見する'], ['食べる', '召し上がる', 'いただく'], ['する', 'なさる', 'いたす']] } },
        { at: ['リー: ' + X1[0]], head: HEAD, t: 'purple',
          say: '<b>いらっしゃいました</b> is honorific, so the one who arrived is someone respected: the customer.',
          v: 'split', d: { lw: 460, l: { v: 'talk', d: { lines: [[3, X1, '', ['いらっしゃいました']]] } }, r: who('The customer', 'いらっしゃる = honorific', 'purple') } },
        { at: ['森: ' + X2[0]], head: HEAD, t: 'green',
          say: 'No subject is said here. <b>伺います</b> is humble, so it must be the speaker’s side that will visit.',
          v: 'split', d: { lw: 460, l: { v: 'talk', d: { lines: [[2, X2, '', ['伺います']]] } }, r: who('We (the speaker’s side)', '伺う = humble “visit”', 'green') } },
        { at: ['リー: ' + X3[0]], head: HEAD, t: 'purple',
          say: 'A question with an honorific verb is about the <b>listener</b>: 召し上がりましたか asks if <b>you</b> have eaten.',
          v: 'split', d: { lw: 460, l: { v: 'talk', d: { lines: [[3, X3, '', ['召し上がりました']]] } }, r: who('You (the listener)', '召し上がる = honorific “eat”', 'purple') } },
        { at: ['# Patterns', 'お〜になる = they · お〜する = I · ご〜ください = please (you)'], head: ['敬語の形', 'けいごのかたち', 'keigo no katachi', 'keigo patterns'], t: 'amber',
          say: 'Most other verbs use <b>patterns</b>. お待ちになる and お待ちする share a word, but the ending tells you who waits.',
          v: 'rows', d: { cols: ['Pattern', 'Who acts', 'Example'], ct: ['amber', 'blue', 'gray'], w: '170px 1fr 1.3fr', rows: [
            ['お〜になる', 'They (honorific)', ['お待ちになりますか', 'Will you wait?']], ['お〜する', 'I or my side (humble)', ['お待ちします', 'I will wait']],
            ['ご〜ください', 'A request to them', ['ご確認ください', 'Please check']]] } },
        { at: ['# Script · 受付で', '受付: ' + R1[0], '山田: ' + G1[0], '受付: ' + R2[0], '受付: ' + R3[0]], head: ['受付で', 'うけつけで', 'uketsuke de', 'at reception'], t: 'green',
          say: 'A visit at reception: almost no subjects are spoken. Follow the keigo to know <b>who does what</b>.',
          v: 'talk', d: { fresh: 4, lines: [[1, R1, '', ['いらっしゃいます']], [0, G1, '', ['お約束しております']], [1, R2, 'hap', ['お待ちしておりました', '参ります']], [1, R3, '', ['お掛けになって']]] } },
        { at: ['受付: ' + R1[0], '山田: ' + G1[0], '受付: ' + R2[0], '受付: ' + R3[0]], head: ['誰がする？', 'だれがする？', 'dare ga suru?', 'who does it?'], t: 'green',
          say: 'Five keigo verbs, five answers. Note that the visitor uses <b>humble</b> forms about himself, and reception says 田中, not 田中さん.',
          v: 'rows', d: { cols: ['Verb heard', 'Type', 'Who acts'], ct: ['amber', 'gray', 'blue'], w: '1.2fr 130px 1.3fr', rows: WHO.map(function (w) { return [w[0], w[1], w[2]]; }) } },
        { at: ['# Two kinds of keigo', '尊敬語 (honorific): raises the other person → THEY act', '謙譲語 (humble): lowers my side → I / MY SIDE act'], head: HEAD, t: 'purple',
          say: 'Three levels, three meanings for a listener. Honorific and humble tell you <b>who</b>; です・ます is just polite.',
          v: 'cards', d: { items: [
            { h: '尊敬語 · Honorific', big: 'They act', t: 'purple', n: 'いらっしゃる, おっしゃる, お〜になる' },
            { h: '謙譲語 · Humble', big: 'My side acts', t: 'green', n: '参る, 申す, お〜する' },
            { h: '丁寧語 · Polite', big: 'Just polite', t: 'gray', n: 'です, ます: no clue about who' }] } }
      ]
    }));
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'changed-plans': {
      facts: [['違った / 違いました', 'Oh, wrong: cancels what came just before'], ['いや', 'No, I mean…: a quick fix'], ['じゃなくて / ではなく', 'Not X, but Y'],
        ['〜と言いましたが', 'I said …, but: fixes an earlier statement'], ['やっぱり', 'After all: the plan changed'], ['確認します', 'Let me check: the start of a read-back']],
      pitfalls: ['Writing the first value and missing the correction after it.', 'Reading X じゃなくて Y as “X and Y”.', 'Reading back every value, old ones included.'],
      uses: ['Room and time changes in team meetings.', 'Clients changing order quantities on the phone.', 'Travel plans changed by a colleague in chat or voice.'],
      interview: [{ q: 'How do you handle a fast speaker who keeps correcting numbers?', a: 'I write each value as it comes and cross it out when a signal like いや or 違った follows. At the end I read back only the final values to confirm.' }]
    },
    'indirect-no': {
      facts: [['ちょっと…', 'A little…: usually a refusal left unsaid'], ['厳しい', 'Tough: often means “not possible”'], ['検討します', 'We will consider it: often no, unless next steps follow'],
        ['考えておきます', 'I’ll think about it: unclear, leaning no'], ['また今度', 'Next time: a kind way to accept a no'], ['ぜひ', 'By all means: a clear yes']],
      pitfalls: ['Asking “why not?” after ちょっと…', 'Treating 検討します as a yes and planning the project.', 'Pushing again and again after a soft no.'],
      uses: ['Invitations between colleagues.', 'Sales meetings and proposals in Japan.', 'Requests to other teams for help or time.'],
      interview: [{ q: 'A client says 検討させていただきます. What do you do next?', a: 'I thank them and ask a soft follow-up, such as whether I may call next week. If they offer a date or a name, there is real interest; if not, I treat it as a likely no.' }]
    },
    'keigo-who': {
      facts: [['尊敬語', 'Honorific: raises the other person; they act'], ['謙譲語', 'Humble: lowers my side; I or my side act'], ['丁寧語', 'Polite です・ます: no clue about who'],
        ['いらっしゃる / 参る', 'Come, go, be: honorific / humble'], ['おっしゃる / 申す', 'Say: honorific / humble'], ['お〜になる / お〜する', 'They do / I do']],
      pitfalls: ['Hearing 参ります and thinking a customer is coming.', 'Mixing up お待ちになる (they wait) and お待ちする (I wait).', 'Expecting a spoken subject in every sentence.'],
      uses: ['Reception desks, shops and hotels.', 'Calls and meetings with clients.', 'Understanding what your manager reports about a customer.'],
      interview: [{ q: 'Your manager tells a client 「明日伺います」. Who is going where?', a: '伺う is humble, so it is the manager’s side: they will visit the client tomorrow, even though no subject was said.' }]
    }
  });
})();
