/* Japanese Conversation Scenes track: Intermediate lessons (level 'mid'): the clinic and pharmacy, the city
 * office, returns and receipts. Uses the stage engine window.TCONV from core.js (loaded first).
 * Japanese is shown with a Hepburn romaji reading and an English meaning. Every sentence is original.
 * Health, money and paperwork lines are general education, not medical, legal or financial advice: rules
 * change, so learners are told to check the official source. People, clinics, offices and figures are fictional.
 * CSS: core.css (shared) + intermediate.css (every class and id starts with tconversati-). */
(function () {
  'use strict';
  var T = window.TCONV;
  if (!T) throw new Error('conversation-scenes intermediate: core.js must load first');
  var lesson = T.lesson, fail = T.fail, yen = T.yen;
  var S = [];

  /* ======================= 1. At the clinic ======================= */
  /* example bill: total medical fee and the share a patient with Japanese public insurance pays */
  var CL_FEE = 4000, CL_RATE = 0.3, CL_PAY = Math.round(CL_FEE * CL_RATE);
  if (CL_PAY !== 1200) fail('cs-clinic', 'copay drifted: ' + CL_PAY);
  var clCode = [
    '# At the clinic · クリニックで',
    '受付 = reception · 初診 = first visit',
    '保険証 / マイナ保険証 = health insurance card',
    '問診票 = medical questionnaire',
    '',
    '# Describing symptoms',
    '頭が痛いです = I have a headache',
    '熱があります = I have a fever',
    'せきが出ます = I have a cough',
    '気分が悪いです = I feel unwell',
    '',
    '# Since when',
    '昨日から = since yesterday',
    '三日前から = since three days ago',
    '',
    '# Paying',
    'Most adults under 70 pay 30% (example)',
    '',
    '# At the pharmacy · 薬局',
    '処方箋 = prescription',
    'お薬手帳 = medicine record book',
    '1日3回、食後 = 3 times a day, after meals',
    '',
    'General education, not medical advice'
  ];
  var clPath = [['受付', 'uketsuke', 'reception', 'blue'], ['問診票', 'monshinhyō', 'questionnaire', 'purple'], ['待合室', 'machiaishitsu', 'waiting room', 'gray'],
    ['診察', 'shinsatsu', 'the exam', 'green'], ['会計', 'kaikei', 'paying', 'amber'], ['薬局', 'yakkyoku', 'pharmacy', 'red']];
  S.push(lesson({
    level: 'mid', key: 'm1', id: 'cs-clinic', title: 'At the Clinic and the Pharmacy', pillar: 'Health', file: 'cs-clinic.md',
    tag: 'Check in at <b>reception</b>, fill in the <b>questionnaire</b>, describe your <b>symptoms and since when</b>, pay, and pick up medicine at the pharmacy.',
    moral: 'Symptom + since when: 昨日から熱があります. (General education, not medical advice)',
    code: clCode,
    cast: [['Sam', 'patient', 'blue'], ['Reception', 'clinic', 'green', 1], ['Doctor', 'clinic', 'purple', 1, 1], ['Pharmacist', 'pharmacy', 'red', 1, 1]],
    steps: [
      { at: ['# At the clinic · クリニックで', '受付 = reception · 初診 = first visit'], head: ['クリニックの流れ', 'kurinikku no nagare', 'a clinic visit'],
        say: 'A visit to a small clinic has six stages. Most of the talking happens at three of them: <b>reception</b>, the <b>exam</b> and the <b>pharmacy</b>.',
        v: 'path', d: { who: 0, on: 0, items: clPath, s: ['すみません、初めてなんですが。', 'sumimasen, hajimete na n desu ga.', 'Excuse me, this is my first visit.'] } },
      { at: ['受付 = reception · 初診 = first visit', '保険証 / マイナ保険証 = health insurance card', '問診票 = medical questionnaire'], head: ['受付', 'uketsuke', 'reception'],
        say: 'Reception asks if it is your <b>first visit</b> and for your <b>insurance card</b>. Then you get a <b>questionnaire</b> (問診票) to fill in.',
        v: 'talk', d: { fresh: 4, lines: [
          [1, ['こんにちは。初めてですか。', 'konnichiwa. hajimete desu ka.', 'Hello. Is this your first visit?']],
          [0, ['はい、初めてです。', 'hai, hajimete desu.', 'Yes, it is.']],
          [1, ['保険証をお願いします。', 'hokenshō o onegai shimasu.', 'Your insurance card, please.']],
          [1, ['こちらの問診票にご記入ください。', 'kochira no monshinhyō ni go-kinyū kudasai.', 'Please fill in this questionnaire.']]] } },
      { at: ['問診票 = medical questionnaire'], head: ['問診票', 'monshinhyō', 'the questionnaire'],
        say: 'Questionnaires look alike everywhere: tick your <b>symptoms</b>, write <b>since when</b>, and answer the questions on <b>allergies</b> and <b>medicine you take</b>.',
        v: 'board', d: { title: '問診票 · さくらクリニック',
          lines: [['氏名：サム・リー'], [['症状', 'sym'], '：☑ 熱　☑ のどの痛み　□ せき'], [['いつから', 'wh'], '：昨日の夜から'],
            [['アレルギー', 'all'], '：有 ・ ☑ 無'], [['服用中の薬', 'med'], '：なし']],
          keys: { sym: ['症状 shōjō', 'red', 'symptoms: tick every one you have'], wh: ['いつから itsu kara', 'amber', 'since when: 昨日から, 三日前から'],
            all: ['アレルギー arerugī', 'purple', 'allergies: 有 = yes, 無 = no'], med: ['服用中の薬 fukuyōchū no kusuri', 'blue', 'medicine you take now'] },
          on: ['sym', 'wh', 'all', 'med'] } },
      { at: ['# Describing symptoms', '頭が痛いです = I have a headache'], head: ['〜が痛いです', 'ga itai desu', '~ hurts'],
        say: 'For pain, name the body part + <b>が痛いです</b>. The same frame works for the head, throat, stomach and teeth.',
        v: 'cards', d: { cols: 4, items: [
          { h: 'head', t: 'red', big: '頭', s: ['頭が痛いです。', 'atama ga itai desu.', 'I have a headache.'] },
          { h: 'throat', t: 'red', big: 'のど', s: ['のどが痛いです。', 'nodo ga itai desu.', 'My throat hurts.'] },
          { h: 'stomach', t: 'red', big: 'おなか', s: ['おなかが痛いです。', 'onaka ga itai desu.', 'My stomach hurts.'] },
          { h: 'tooth', t: 'red', big: '歯', s: ['歯が痛いです。', 'ha ga itai desu.', 'I have a toothache.'] }],
          note: 'Add <b>少し</b> (a little) or <b>とても</b> (very): のどが少し痛いです.' } },
      { at: ['熱があります = I have a fever', 'せきが出ます = I have a cough', '気分が悪いです = I feel unwell'], head: ['ほかの症状', 'hoka no shōjō', 'other symptoms'],
        say: 'Other symptoms use fixed verbs: a fever <b>ある</b> (exists), a cough <b>出る</b> (comes out), and you feel <b>気分が悪い</b>. Learn each as one block.',
        v: 'rows', d: { cols: ['symptom', 'say', 'verb'], ct: ['gray', 'blue', 'purple'], w: '170px 1fr 170px', rows: [
          ['fever', ['熱があります。', 'netsu ga arimasu.'], ['ある', 'there is']],
          ['cough', ['せきが出ます。', 'seki ga demasu.'], ['出る', 'comes out']],
          ['runny nose', ['鼻水が出ます。', 'hanamizu ga demasu.'], ['出る', 'comes out']],
          ['feeling unwell', ['気分が悪いです。', 'kibun ga warui desu.'], ['悪い', 'bad']]],
          note: 'Write your symptoms down before you go: it is easier to show a note than to remember under stress.' } },
      { at: ['# Since when', '昨日から = since yesterday', '三日前から = since three days ago'], head: ['いつから', 'itsu kara', 'since when'],
        say: 'Doctors always ask <b>いつからですか</b>. Put a time word + <b>から</b> (from) at the start: 昨日から熱があります.',
        v: 'flow', d: { from: ['三日前', 'mikka mae', 'three days ago'], via: ['+ から', 'kara = from'], to: ['三日前からせきが出ます。', 'mikka mae kara seki ga demasu.', 'I’ve had a cough for three days.'], t: 'amber',
          chips: ['今朝から = since this morning', '昨日の夜から = since last night', '先週から = since last week'] } },
      { at: ['頭が痛いです = I have a headache', '熱があります = I have a fever', '昨日から = since yesterday'], head: ['診察', 'shinsatsu', 'the exam'],
        say: 'The doctor opens with <b>どうしましたか</b> (what seems to be the problem?). Join two symptoms with the て form: 熱があって、のどが痛いです.',
        v: 'talk', d: { fresh: 4, lines: [
          [2, ['どうしましたか。', 'dō shimashita ka.', 'What seems to be the problem?']],
          [0, ['昨日から熱があって、のどが痛いです。', 'kinō kara netsu ga atte, nodo ga itai desu.', 'I’ve had a fever since yesterday, and my throat hurts.'], 'sad'],
          [2, ['せきは出ますか。', 'seki wa demasu ka.', 'Do you have a cough?']],
          [0, ['いいえ、出ません。', 'iie, demasen.', 'No, I don’t.']]] } },
      { at: ['# Paying', 'Most adults under 70 pay 30% (example)'], head: ['会計', 'kaikei', 'paying'],
        say: 'With Japanese public health insurance, most adults under 70 pay <b>30%</b> of the fee. Here the fee is 4,000円, so you pay <b>1,200円</b>. Check your own insurer for details.',
        v: 'bill', d: { title: '領収書 · さくらクリニック (example)',
          rows: [['医療費（合計）', CL_FEE, 'gray'], ['自己負担 30%', CL_PAY, 'blue'], ['保険から', CL_FEE - CL_PAY, 'gray']], total: ['お支払い', CL_PAY],
          side: { h: 'at the desk · 受付で', t: 'amber', s: ['お会計は' + yen(CL_PAY) + 'です。', 'o-kaikei wa sen nihyaku-en desu.', 'Your total is 1,200 yen.'],
            chips: ['自己負担 = your share', '領収書 = receipt'] },
          note: 'Keep the receipt: medical receipts matter for tax claims and travel insurance.' } },
      { at: ['# At the pharmacy · 薬局', '処方箋 = prescription', 'お薬手帳 = medicine record book', '1日3回、食後 = 3 times a day, after meals'], head: ['薬局', 'yakkyoku', 'the pharmacy'], wait: 5200,
        say: 'Take the <b>prescription</b> to a pharmacy. They may ask for your <b>お薬手帳</b>, a booklet or app that records your medicines, and explain <b>how often</b> to take them.',
        v: 'talk', d: { fresh: 4, lines: [
          [3, ['お薬手帳はお持ちですか。', 'o-kusuri techō wa o-mochi desu ka.', 'Do you have a medicine record book?']],
          [0, ['いいえ、持っていません。', 'iie, motte imasen.', 'No, I don’t.']],
          [3, ['このお薬は1日3回、食後に飲んでください。', 'kono o-kusuri wa ichinichi sankai, shokugo ni nonde kudasai.', 'Take this three times a day, after meals.']],
          [0, ['わかりました。ありがとうございます。', 'wakarimashita. arigatō gozaimasu.', 'I see. Thank you.'], 'hap']] } }
    ]
  }));

  /* ======================= 2. At the city office ======================= */
  /* moving-in deadline: notify within 14 days of the move (check the official source) */
  var CO_LIMIT = 14, CO_MOVE = new Date(2026, 3, 1), CO_TODAY = new Date(2026, 3, 10);
  var CO_DAYS = Math.round((CO_TODAY - CO_MOVE) / 86400000);
  if (CO_DAYS !== 9 || CO_DAYS > CO_LIMIT) fail('cs-city-office', 'deadline drifted: ' + CO_DAYS);
  var coCode = [
    '# At the city office · 市役所・区役所',
    '窓口 = service counter · 番号札 = number ticket',
    '届 (todoke) = notification form',
    '',
    '# Common procedures',
    '転入届 = moving-in notice (within 14 days)',
    '転出届 = moving-out notice (before you move)',
    '住民票 = certificate of residence',
    'マイナンバー = My Number (12 digits)',
    '',
    '# Useful phrases',
    '転入の手続きをしたいんですが = I’d like to register my move',
    'どの窓口ですか = which counter?',
    'この書き方で大丈夫ですか = is this filled in right?',
    'もう一度ゆっくりお願いします = slower, please',
    '',
    '# What to bring',
    '在留カード = residence card (foreign residents)',
    'パスポート · 転出証明書 if you have them',
    'Rules change: check your city’s official site'
  ];
  var coPath = [['案内', 'annai', 'information', 'blue'], ['番号札', 'bangōfuda', 'take a ticket', 'purple'], ['記入', 'kinyū', 'fill in the form', 'amber'],
    ['窓口', 'madoguchi', 'at the counter', 'green'], ['完了', 'kanryō', 'done', 'gray']];
  S.push(lesson({
    level: 'mid', key: 'm2', id: 'cs-city-office', title: 'At the City Office', pillar: 'Paperwork', file: 'cs-city-office.md',
    tag: 'Register a move at the <b>city office</b>: find the right counter, take a <b>number ticket</b>, fill in the form, and ask for help when the words get hard.',
    moral: 'Say what you need (〜の手続きをしたいんですが), and ask again slowly when unsure',
    code: coCode,
    cast: [['Sam', 'resident', 'blue'], ['Staff', 'city office', 'purple', 1]],
    steps: [
      { at: ['# At the city office · 市役所・区役所', '窓口 = service counter · 番号札 = number ticket'], head: ['市役所の流れ', 'shiyakusho no nagare', 'a city office visit'],
        say: 'City offices run on <b>counters</b> (窓口) and <b>number tickets</b> (番号札). Start at the information desk and say what you need.',
        v: 'path', d: { who: 0, on: 0, items: coPath, s: ['すみません、転入の手続きをしたいんですが。', 'sumimasen, ten’nyū no tetsuzuki o shitai n desu ga.', 'Excuse me, I’d like to register my move.'] } },
      { at: ['転入の手続きをしたいんですが = I’d like to register my move', 'どの窓口ですか = which counter?'], head: ['案内で', 'annai de', 'at the information desk'],
        say: 'Name the procedure + <b>の手続きをしたいんですが</b>. Staff send you to a floor and counter and tell you to take a ticket.',
        v: 'talk', d: { fresh: 4, lines: [
          [0, ['転入の手続きをしたいんですが、どの窓口ですか。', 'ten’nyū no tetsuzuki o shitai n desu ga, dono madoguchi desu ka.', 'I’d like to register my move; which counter?']],
          [1, ['2階の市民課です。', 'nikai no shiminka desu.', 'The Residents Section on the second floor.']],
          [1, ['番号札を取って、お待ちください。', 'bangōfuda o totte, o-machi kudasai.', 'Please take a number and wait.']],
          [0, ['ありがとうございます。', 'arigatō gozaimasu.', 'Thank you.'], 'hap']] } },
      { at: ['窓口 = service counter · 番号札 = number ticket'], head: ['番号札', 'bangōfuda', 'the number ticket'],
        say: 'Watch the display: when it shows <b>your number</b> and a <b>counter number</b>, go to that counter. Your ticket is 042; the screen calls 042 to counter 3.',
        v: 'board', d: { title: '呼出番号 · ただいまの番号',
          lines: [[['042', 'num'], '番の方'], [['3番窓口', 'win'], 'へどうぞ'], ['─────────'], ['あなたの番号札：', ['042', 'num']], [['次の番号', 'next'], '：043 / 044']],
          keys: { num: ['番号 bangō', 'purple', 'your number: 042番'], win: ['窓口 madoguchi', 'green', 'go to counter 3'],
            next: ['次 tsugi', 'gray', 'the next numbers in line'] },
          on: ['num', 'win', 'next'] } },
      { at: ['# Common procedures', '転入届 = moving-in notice (within 14 days)', '転出届 = moving-out notice (before you move)', '住民票 = certificate of residence', 'マイナンバー = My Number (12 digits)'], head: ['主な手続き', 'omo na tetsuzuki', 'common procedures'],
        say: 'Four words cover most visits. <b>転入届</b> registers you at a new address; <b>転出届</b> tells your old city you are leaving; <b>住民票</b> is proof of your address.',
        v: 'rows', d: { cols: ['word', 'meaning', 'when'], ct: ['purple', 'blue', 'gray'], w: '200px 1fr 200px', rows: [
          [['転入届', 'ten’nyū todoke'], 'moving-in notice', 'within 14 days of moving'],
          [['転出届', 'tenshutsu todoke'], 'moving-out notice', 'before leaving a city'],
          [['住民票', 'jūminhyō'], 'certificate of residence', 'for banks, jobs, contracts'],
          [['マイナンバー', 'mai nanbā'], 'My Number (12 digits)', 'tax, social security']],
          note: 'Deadlines and documents can change: always check your city’s <b>official website</b>.' } },
      { at: ['届 (todoke) = notification form', '転入届 = moving-in notice (within 14 days)'], head: ['転入届の書き方', 'ten’nyū todoke no kakikata', 'filling in the form'],
        say: 'Forms use a few fixed words: <b>フリガナ</b> asks for your name in katakana, <b>世帯主</b> is the head of the household, and <b>異動日</b> is the date you moved.',
        v: 'board', d: { title: '住民異動届（転入）',
          lines: [['新しい住所：桜市緑町1-2-3'], ['前の住所：海辺市港町4-5'], [['フリガナ', 'kana'], '：サム・リー'], [['世帯主', 'hh'], '：本人'], [['異動日', 'date'], '：2026年4月1日']],
          keys: { kana: ['フリガナ furigana', 'blue', 'your name in katakana'], hh: ['世帯主 setainushi', 'amber', 'head of household; 本人 = yourself'],
            date: ['異動日 idōbi', 'green', 'the day you moved in'] },
          on: ['kana', 'hh', 'date'] } },
      { at: ['在留カード = residence card (foreign residents)', 'この書き方で大丈夫ですか = is this filled in right?'], head: ['窓口で', 'madoguchi de', 'at the counter'],
        say: 'At the counter, staff check your ID. Foreign residents show the <b>在留カード</b>. Ask <b>この書き方で大丈夫ですか</b> if you are unsure about the form.',
        v: 'talk', d: { fresh: 4, lines: [
          [1, ['在留カードをお持ちですか。', 'zairyū kādo o o-mochi desu ka.', 'Do you have your residence card?']],
          [0, ['はい、こちらです。この書き方で大丈夫ですか。', 'hai, kochira desu. kono kakikata de daijōbu desu ka.', 'Yes, here. Is the form filled in right?']],
          [1, ['はい、大丈夫です。異動日は4月1日ですね。', 'hai, daijōbu desu. idōbi wa shigatsu tsuitachi desu ne.', 'Yes, it’s fine. You moved on April 1, right?']],
          [0, ['はい、そうです。', 'hai, sō desu.', 'Yes, that’s right.']]] } },
      { at: ['転入届 = moving-in notice (within 14 days)'], head: ['期限', 'kigen', 'the deadline'],
        say: 'Moving-in notices are due <b>within 14 days</b> of the move. Sam moved on April 1 and came on April 10: <b>9 days</b>, in time.',
        v: 'cards', d: { cols: 3, items: [
          { h: 'moved in · 異動日', t: 'blue', big: '4月1日', s: ['4月1日に引っ越しました。', 'shigatsu tsuitachi ni hikkoshimashita.', 'I moved on April 1.'] },
          { h: 'today · 今日', t: 'purple', big: '4月10日', s: ['今日は4月10日です。', 'kyō wa shigatsu tōka desu.', 'Today is April 10.'] },
          { h: 'days so far', t: 'green', big: CO_DAYS + '日 ≤ ' + CO_LIMIT + '日', s: ['期限に間に合います。', 'kigen ni maniaimasu.', 'I’m within the deadline.'] }],
          note: 'Late? Go anyway and explain: 遅れてすみません. Check the official rules for your city.' } },
      { at: ['もう一度ゆっくりお願いします = slower, please', 'この書き方で大丈夫ですか = is this filled in right?'], head: ['聞き返す', 'kikikaesu', 'asking again'], wait: 5200,
        say: 'Office Japanese is fast and formal. Asking again is normal and polite; saying only <b>わかりません</b> stops the conversation.',
        v: 'pairs', d: { items: [
          [['わかりません。', 'wakarimasen.', 'I don’t understand.'], ['すみません、もう一度ゆっくりお願いします。', 'sumimasen, mō ichido yukkuri onegai shimasu.', 'Sorry, once more slowly, please.'], 'Tell them <b>what</b> would help: again, slowly.'],
          [['これ、いい？', 'kore, ii?', '(too casual)'], ['この書き方で大丈夫ですか。', 'kono kakikata de daijōbu desu ka.', 'Is this filled in right?'], 'Use です・ます with staff, and name the thing you are checking.'],
          [['その言葉、何？', 'sono kotoba, nani?', '(blunt)'], ['「世帯主」はどういう意味ですか。', '“setainushi” wa dō iu imi desu ka.', 'What does “setainushi” mean?'], '<b>〜はどういう意味ですか</b> asks for the meaning of a word.']] } },
      { at: ['転入の手続きをしたいんですが = I’d like to register my move', 'もう一度ゆっくりお願いします = slower, please'], head: ['やってみよう', 'yatte miyō', 'your turn'], wait: 5600,
        say: 'Try it: fill each gap, then check as the answer drops in.',
        v: 'gap', d: { items: [
          ['転入の', '手続き', 'をしたいんですが。', 'ten’nyū no ___ o shitai n desu ga.', 'I’d like to register my move.'],
          ['番号札を', '取って', '、お待ちください。', 'bangōfuda o ___, o-machi kudasai.', 'Please take a number and wait.'],
          ['もう一度', 'ゆっくり', 'お願いします。', 'mō ichido ___ onegai shimasu.', 'Once more slowly, please.']] } }
    ]
  }));

  /* ======================= 3. Returns, exchanges and receipts ======================= */
  var RT_BASE = 3000, RT_TAX = 0.1, RT_TOTAL = Math.round(RT_BASE * (1 + RT_TAX));
  if (RT_TOTAL !== 3300) fail('cs-returns', 'tax drifted: ' + RT_TOTAL);
  var rtCode = [
    '# Problems in a shop',
    '交換 = exchange · 返品 = return (refund)',
    'レシート = till receipt',
    '領収書 = formal receipt (for expenses)',
    '',
    '# Explaining the problem',
    'サイズが合わなかったんですが = it didn’t fit',
    '買ったときから壊れていたんですが = broken from the start',
    '〜んですが = softens and invites help',
    '',
    '# Asking',
    '交換できますか = can I exchange it?',
    '返品できますか = can I return it?',
    '',
    '# A formal receipt',
    '宛名 = name it is made out to',
    '但し書き = what it was for (お品代)',
    '',
    '# Tax on the receipt',
    '税抜 + 消費税 10% = 税込',
    'Each shop sets its own return rules: ask first'
  ];
  var rtPath = [['説明', 'setsumei', 'explain', 'blue'], ['レシート', 'reshīto', 'show the receipt', 'purple'], ['確認', 'kakunin', 'staff check', 'gray'],
    ['交換・返品', 'kōkan · henpin', 'exchange or return', 'green']];
  S.push(lesson({
    level: 'mid', key: 'm3', id: 'cs-returns', title: 'Returns, Exchanges and Receipts', pillar: 'Shopping', file: 'cs-returns.md',
    tag: 'Explain a problem with <b>〜んですが</b>, ask for an <b>exchange</b> or a <b>return</b>, and get a <b>領収書</b> made out to your company.',
    moral: 'Explain with 〜んですが, show the receipt, then ask: 交換できますか',
    code: rtCode,
    cast: [['Sam', 'customer', 'blue'], ['Staff', 'shop', 'amber', 1]],
    steps: [
      { at: ['# Problems in a shop', '交換 = exchange · 返品 = return (refund)', 'レシート = till receipt', '領収書 = formal receipt (for expenses)'], head: ['四つのことば', 'yottsu no kotoba', 'four words'],
        say: 'Two things you can ask for, <b>交換</b> (exchange) and <b>返品</b> (return), and two kinds of receipt: the till <b>レシート</b> and the formal <b>領収書</b>.',
        v: 'cards', d: { cols: 4, items: [
          { h: 'exchange', t: 'green', big: '交換', s: ['交換できますか。', 'kōkan dekimasu ka.', 'Can I exchange it?'] },
          { h: 'return', t: 'amber', big: '返品', s: ['返品できますか。', 'henpin dekimasu ka.', 'Can I return it?'] },
          { h: 'till receipt', t: 'blue', big: 'レシート', s: ['レシートはこれです。', 'reshīto wa kore desu.', 'Here is the receipt.'] },
          { h: 'formal receipt', t: 'purple', big: '領収書', s: ['領収書をください。', 'ryōshūsho o kudasai.', 'A formal receipt, please.'] }],
          note: 'Companies usually want the 領収書 or the till receipt for expense claims.' } },
      { at: ['# Explaining the problem', 'サイズが合わなかったんですが = it didn’t fit', '〜んですが = softens and invites help'], head: ['問題を説明する', 'mondai o setsumei suru', 'explaining the problem'],
        say: 'Start with what happened + <b>んですが</b>, and let the staff offer help. Show the receipt when they ask.',
        v: 'talk', d: { fresh: 4, lines: [
          [0, ['昨日これを買ったんですが、サイズが合わなかったんです。', 'kinō kore o katta n desu ga, saizu ga awanakatta n desu.', 'I bought this yesterday, but it didn’t fit.'], 'sad'],
          [1, ['レシートはお持ちですか。', 'reshīto wa o-mochi desu ka.', 'Do you have the receipt?']],
          [0, ['はい、これです。', 'hai, kore desu.', 'Yes, here it is.']],
          [1, ['では、交換でよろしいですか。', 'dewa, kōkan de yoroshii desu ka.', 'Then, is an exchange all right?']]] } },
      { at: ['〜んですが = softens and invites help', '買ったときから壊れていたんですが = broken from the start'], head: ['〜んですが', 'n desu ga', 'the soft opener'],
        say: 'Plain form + <b>んですが</b> explains a situation and leaves the sentence open, so it sounds like a request for help, not a complaint.',
        v: 'flow', d: { from: ['壊れていた', 'kowarete ita', 'was broken'], via: ['+ んですが', 'n desu ga'], to: ['壊れていたんですが…', 'kowarete ita n desu ga…', 'It was broken, so…'], t: 'blue',
          chips: ['動かないんですが', '色が違うんですが', '合わなかったんですが'] } },
      { at: ['サイズが合わなかったんですが = it didn’t fit', '買ったときから壊れていたんですが = broken from the start'], head: ['よくある問題', 'yoku aru mondai', 'common problems'],
        say: 'Four common problems, each with a ready sentence. Use the <b>past</b> for what you found when you got home.',
        v: 'rows', d: { cols: ['problem', 'say', 'meaning'], ct: ['gray', 'blue', 'green'], w: '150px 1fr 220px', rows: [
          ['wrong size', ['サイズが合わなかったんですが。', 'saizu ga awanakatta n desu ga.'], 'it didn’t fit'],
          ['broken', ['買ったときから壊れていたんですが。', 'katta toki kara kowarete ita n desu ga.'], 'broken from the start'],
          ['doesn’t work', ['電源が入らないんですが。', 'dengen ga hairanai n desu ga.'], 'it won’t switch on'],
          ['wrong colour', ['頼んだ色と違うんですが。', 'tanonda iro to chigau n desu ga.'], 'not the colour I ordered']] } },
      { at: ['交換できますか = can I exchange it?', '返品できますか = can I return it?', 'Each shop sets its own return rules: ask first'], head: ['交換・返品の流れ', 'kōkan · henpin no nagare', 'how a return goes'],
        say: 'Staff check the item and the receipt, then offer an <b>exchange</b> or a <b>return</b>. Each shop has its own rules, so ask rather than expect.',
        v: 'path', d: { who: 0, on: 3, from: 0, items: rtPath, s: ['返品できますか。', 'henpin dekimasu ka.', 'Can I return it?'],
          note: 'A refund usually goes back the same way you paid (cash, card, app).' } },
      { at: ['# A formal receipt', '宛名 = name it is made out to', '但し書き = what it was for (お品代)'], head: ['領収書', 'ryōshūsho', 'the formal receipt'],
        say: 'A <b>領収書</b> shows who it is made out to (<b>宛名</b>), the amount, and what it was for (<b>但し書き</b>). Expense rules often need all three.',
        v: 'board', d: { title: '領収書',
          lines: [[['株式会社ホシゾラテック', 'to'], ' 様'], [['¥3,300-', 'amt'], '（税込）'], [['但し お品代として', 'for'], ''], ['上記正に領収いたしました'], ['文具のミドリ 桜台店']],
          keys: { to: ['宛名 atena', 'blue', 'made out to: the company name'], amt: ['金額 kingaku', 'green', 'the amount, tax included'],
            for: ['但し書き tadashigaki', 'amber', 'what it was for: お品代 = goods'] },
          on: ['to', 'amt', 'for'] } },
      { at: ['宛名 = name it is made out to', '但し書き = what it was for (お品代)'], head: ['領収書をもらう', 'ryōshūsho o morau', 'asking for one'],
        say: 'Ask with <b>領収書をお願いできますか</b>. Staff ask for the <b>宛名</b>; give the company name clearly, and confirm the 但し書き.',
        v: 'talk', d: { fresh: 4, lines: [
          [0, ['領収書をお願いできますか。', 'ryōshūsho o onegai dekimasu ka.', 'Could I have a formal receipt?']],
          [1, ['宛名はいかがいたしましょうか。', 'atena wa ikaga itashimashō ka.', 'Who should it be made out to?']],
          [0, ['「株式会社ホシゾラテック」でお願いします。', '“kabushiki-gaisha Hoshizora Tekku” de onegai shimasu.', 'To Hoshizora Tech Co., Ltd., please.']],
          [1, ['但し書きはお品代でよろしいですか。', 'tadashigaki wa o-shinadai de yoroshii desu ka.', 'Is “for goods” fine for the description?']]] } },
      { at: ['# Tax on the receipt', '税抜 + 消費税 10% = 税込'], head: ['消費税', 'shōhizei', 'consumption tax'],
        say: 'Receipts split the price: <b>3,000円</b> before tax + 10% consumption tax = <b>3,300円</b>. Food bought to take away is taxed at a lower 8%.',
        v: 'bill', d: { title: 'レシート · 文具のミドリ',
          rows: [['ペンケース（税抜）', RT_BASE], ['消費税 10%', RT_TOTAL - RT_BASE, 'gray']], total: ['合計（税込）', RT_TOTAL],
          side: { h: 'reading a receipt', t: 'green', s: ['税込で' + yen(RT_TOTAL) + 'です。', 'zeikomi de sanzen sanbyaku-en desu.', 'It’s 3,300 yen including tax.'],
            chips: ['税抜 = before tax', '税込 = tax included', '消費税 = consumption tax'] } } },
      { at: ['サイズが合わなかったんですが = it didn’t fit', '買ったときから壊れていたんですが = broken from the start', '宛名 = name it is made out to'], head: ['よくある間違い', 'yoku aru machigai', 'common slips'], wait: 5600,
        say: 'Wording matters here: a blunt demand sounds like a complaint, and the plain past of 壊れる can sound as if <b>you</b> broke it.',
        v: 'pairs', d: { items: [
          [['返品したい！', 'henpin shitai!', '(sounds like a demand)'], ['返品したいんですが…', 'henpin shitai n desu ga…', 'I’d like to return this…'], '<b>んですが</b> turns a demand into a request for help.'],
          [['壊れました。', 'kowaremashita.', '(it broke: when? who broke it?)'], ['買ったときから壊れていたんですが。', 'katta toki kara kowarete ita n desu ga.', 'It was broken from the start.'], 'Say <b>when</b>: it was already broken when you bought it.'],
          [['領収書、名前はホシゾラ。', 'ryōshūsho, namae wa Hoshizora.', '(unclear)'], ['宛名は「ホシゾラテック」でお願いします。', 'atena wa “Hoshizora Tekku” de onegai shimasu.', 'Please make it out to Hoshizora Tech.'], 'Use the word <b>宛名</b> and spell the company name exactly.']] } }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'cs-clinic': {
      facts: [['初診', 'First visit to that clinic; reception asks for your insurance card'], ['問診票', 'Questionnaire: symptoms, since when, allergies, current medicine'],
        ['自己負担', 'Your share of the fee; most adults under 70 pay 30% under public insurance (check your insurer)'], ['処方箋 / お薬手帳', 'Prescription / record book or app of the medicine you get']],
      pitfalls: ['Answering “since when” with a past sentence: put the time word first + から.', 'Using 痛い for a fever or cough: those use 熱がある and せきが出る.',
        'Forgetting to mention medicine you already take: write it on the questionnaire.'],
      uses: ['Small clinics for colds, minor injuries and check-ups.', 'Pharmacies when you pick up a prescription.'],
      interview: [{ q: 'How do you say you have had a fever since yesterday?', a: '昨日から熱があります. Time word + から, then the symptom.' }]
    },
    'cs-city-office': {
      facts: [['転入届', 'Moving-in notice; due within 14 days of moving (check the official source)'], ['転出届', 'Moving-out notice to your old city before you move to another city'],
        ['住民票', 'Certificate of residence, often asked for by banks and employers'], ['マイナンバー', 'A 12-digit number used for tax and social security']],
      pitfalls: ['Waiting at a counter without a number ticket: take one first.', 'Guessing at a form: ask この書き方で大丈夫ですか instead.',
        'Relying on an old blog post: deadlines and documents can change, so check the city site.'],
      uses: ['Registering a new address after you move.', 'Getting a 住民票 for a bank, a job or a rental contract.'],
      interview: [{ q: 'You did not catch what the clerk said. What do you say?', a: 'すみません、もう一度ゆっくりお願いします. It asks for exactly what helps.' }]
    },
    'cs-returns': {
      facts: [['交換 / 返品', 'Exchange / return for a refund; each shop sets its own rules'], ['〜んですが', 'Explains a situation and invites help'],
        ['領収書', 'Formal receipt with 宛名 (made out to), amount and 但し書き (what for)'], ['消費税', '10% standard rate; 8% for food and drink taken away']],
      pitfalls: ['Saying 壊れました alone: it can sound as if you broke it.', 'Throwing away the receipt: most shops need it for a return.',
        'Giving a short or wrong company name for the 宛名: expense teams may reject it.'],
      uses: ['Returning clothes or electronics that do not fit or do not work.', 'Getting receipts for work purchases and expense claims.'],
      interview: [{ q: 'How do you ask for a receipt made out to your company?', a: '領収書をお願いできますか. Then 宛名は「株式会社〜」でお願いします.' }]
    }
  });
})();
