/* Japanese Listening Practice track: Real world lessons (level 'pro'): following a team meeting, catching a
 * client's requirements on a call, and handling a customer support call. Uses window.TLP from core.js.
 * Japanese is shown with a kana reading, Hepburn romaji and an English meaning.
 * Every dialogue is original, written for this track. Not JLPT material.
 * People, companies, order numbers, dates and budgets are fictional examples.
 * CSS: core.css (shared; every class and id starts with tlisteningp-). */
(function () {
  'use strict';
  var T = window.TLP;
  if (!T) throw new Error('listening-practice realworld: core.js must load first');
  var lesson = T.lesson, fail = T.fail;
  var S = [];
  var DAY = function (s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s); return Date.UTC(+m[1], +m[2] - 1, +m[3]) / 864e5; };

  /* ======================= 1. Following a team meeting ======================= */
  (function () {
    var NAKA = ['中村', 'Manager', 'purple', 1, 0], SATO = ['佐藤', 'Developer', 'blue', 0, 1], HAYA = ['林', 'Project lead', 'green', 0, 1];
    var N1 = ['では、定例を始めます。まず、リリースの状況からお願いします。', 'では、ていれいをはじめます。まず、リリースのじょうきょうからおねがいします。', 'dewa, teirei o hajimemasu. mazu, rirīsu no jōkyō kara onegai shimasu.', 'Let’s start the weekly meeting. First, the release status, please.'];
    var S1 = ['はい。テストが予定より一週間遅れています。', 'はい。テストがよていよりいっしゅうかんおくれています。', 'hai. tesuto ga yotei yori isshūkan okurete imasu.', 'Testing is one week behind schedule.'];
    var S2 = ['原因は、決済画面の不具合です。修正はほぼ終わっています。', 'げんいんは、けっさいがめんのふぐあいです。しゅうせいはほぼおわっています。', 'gen’in wa, kessai gamen no fuguai desu. shūsei wa hobo owatte imasu.', 'The cause is a bug on the payment screen. The fix is almost done.'];
    var N2 = ['リリース日はどうなりますか。', 'リリースびはどうなりますか。', 'rirīsu-bi wa dō narimasu ka.', 'What happens to the release date?'];
    var S3 = ['一月十五日から二十二日に変更したいと考えています。', 'いちがつじゅうごにちからにじゅうににちにへんこうしたいとかんがえています。', 'ichigatsu jūgo-nichi kara nijūni-nichi ni henkō shitai to kangaete imasu.', 'We would like to move it from 15 January to the 22nd.'];
    var N3 = ['わかりました。お客様への連絡は、林さん、お願いできますか。', 'わかりました。おきゃくさまへのれんらくは、はやしさん、おねがいできますか。', 'wakarimashita. okyakusama e no renraku wa, Hayashi-san, onegai dekimasu ka.', 'Understood. Hayashi-san, could you contact the client?'];
    var H1 = ['承知しました。今日中にメールでご連絡します。', 'しょうちしました。きょうじゅうにメールでごれんらくします。', 'shōchi shimashita. kyō-jū ni mēru de gorenraku shimasu.', 'Certainly. I will email them before the end of today.'];
    var N4 = ['では、佐藤さんは修正の確認を水曜までにお願いします。', 'では、さとうさんはしゅうせいのかくにんをすいようまでにおねがいします。', 'dewa, Satō-san wa shūsei no kakunin o suiyō made ni onegai shimasu.', 'Then, Satō-san, please confirm the fix by Wednesday.'];
    var OLD = '2027-01-15', NEW = '2027-01-22', SLIP = 1;
    var BARS = [['Testing · plan', '2027-01-04', '2027-01-10', 'gray', 1], ['Testing · now', '2027-01-04', '2027-01-17', 'amber', 1 + SLIP], ['Release prep', '2027-01-18', '2027-01-21', 'blue']];
    if (DAY(NEW) - DAY(OLD) !== SLIP * 7) fail('team-meeting', 'release slip does not match the test delay');
    if (DAY(BARS[1][2]) - DAY(BARS[0][2]) !== SLIP * 7) fail('team-meeting', 'test bars do not show the delay');
    var MIN = [['Status', 'テスト 1週間遅れ (決済画面の不具合)', 'amber'], ['Decision', 'リリース 1/15 → 1/22', 'blue'], ['Action 1', '林: お客様にメール · 今日中'], ['Action 2', '佐藤: 修正の確認 · 水曜まで']];
    var HEAD = ['定例会議', 'ていれいかいぎ', 'teirei kaigi', 'the weekly team meeting'];
    S.push(lesson({
      level: 'pro', key: 'p1', id: 'team-meeting', title: 'Following a Team Meeting', pillar: 'Meeting', file: 'team-meeting.md',
      tag: 'A weekly meeting at Sakura Systems: catch the <b>status and cause</b>, the <b>decision</b>, and <b>who does what by when</b>.',
      moral: 'In a meeting, catch the status and cause, the decision, and who does what by when.',
      cast: [NAKA, SATO, HAYA],
      code: [
        '# Who is who',
        '中村 = manager, runs the meeting · 佐藤 = developer · 林 = project lead (client contact)',
        '',
        '# Script · 定例会議',
        '中村: ' + N1[0], '佐藤: ' + S1[0], '佐藤: ' + S2[0], '中村: ' + N2[0],
        '佐藤: ' + S3[0], '中村: ' + N3[0], '林: ' + H1[0], '中村: ' + N4[0],
        '',
        '# Schedule',
        'Release ' + OLD + ' → ' + NEW + ' (testing +' + SLIP + ' week)',
        '',
        '# Minutes · 議事録',
        'Status · Decision · Action (who / what / by when)',
        '',
        '# Meeting phrases',
        '〜と考えています = a proposal · お願いできますか = a task is given',
        '承知しました = accepted · 今日中に = by the end of today · 〜までに = by …'
      ],
      steps: [
        { at: ['# Who is who', '中村 = manager, runs the meeting · 佐藤 = developer · 林 = project lead (client contact)'], head: HEAD, t: 'purple',
          say: 'Before the meeting, know <b>who reports what</b>. It tells you where to listen for status, decisions and tasks.',
          v: 'cards', d: { items: [
            { h: 'Manager', big: '中村', t: 'purple', n: 'Runs the meeting, makes decisions.' },
            { h: 'Developer', big: '佐藤', t: 'blue', n: 'Reports the status of testing.' },
            { h: 'Project lead', big: '林', t: 'green', n: 'Talks to the client.' }] } },
        { at: ['中村: ' + N1[0], '佐藤: ' + S1[0]], head: HEAD, t: 'blue',
          say: 'The manager opens with the agenda item, and the developer gives the <b>status</b> first: testing is <b>one week late</b>.',
          v: 'talk', d: { fresh: 2, lines: [[0, N1, '', ['リリースの状況']], [1, S1, 'sad', ['一週間遅れています']]] } },
        { at: ['佐藤: ' + S2[0]], head: ['状況報告', 'じょうきょうほうこく', 'jōkyō hōkoku', 'a status report'], t: 'blue',
          say: 'A good report runs <b>status → cause → fix</b>. 原因は introduces the cause; ほぼ終わっています says the fix is nearly done.',
          v: 'talk', d: { lines: [[1, S2, '', ['原因', '不具合', 'ほぼ終わっています']]], note: 'Listen for <b>原因は</b> (the cause is) and <b>修正</b> (the fix).' } },
        { at: ['中村: ' + N2[0], '佐藤: ' + S3[0]], head: ['リリース日', 'リリースび', 'rirīsu-bi', 'the release date'], t: 'amber',
          say: 'The date moves from the 15th to the 22nd. <b>〜と考えています</b> marks it as a <b>proposal</b>, not yet a decision.',
          v: 'split', d: { lw: 460,
            l: { v: 'talk', d: { fresh: 2, lines: [[0, N2, '', ['リリース日']], [1, S3, '', ['十五日', '二十二日', '考えています']]] } },
            r: { v: 'track', d: { items: [['1/15', 'Old date', 'gray', 1], ['1/22', 'New date', 'green', 0]] } } } },
        { at: ['# Schedule', 'Release ' + OLD + ' → ' + NEW + ' (testing +' + SLIP + ' week)'], head: ['スケジュール', '', 'sukejūru', 'the schedule'], t: 'amber',
          say: 'Check that the numbers fit: testing grows from one week to two, so the release slips by <b>exactly one week</b>.',
          v: 'bars', d: { start: '2027-01-04', end: '2027-01-31', bars: BARS, ticks: [[OLD, '15 Jan · old release'], [NEW, '22 Jan · new release']] } },
        { at: ['中村: ' + N3[0], '林: ' + H1[0]], head: ['タスクの割り当て', 'タスクのわりあて', 'tasuku no wariate', 'assigning a task'], t: 'green',
          say: '<b>お願いできますか</b> gives a task; <b>承知しました</b> accepts it. 今日中に sets the deadline: before the day ends.',
          v: 'talk', d: { fresh: 2, lines: [[0, N3, '', ['お願いできますか']], [2, H1, 'hap', ['承知しました', '今日中に']]] } },
        { at: ['中村: ' + N4[0]], head: ['タスクの割り当て', 'タスクのわりあて', 'tasuku no wariate', 'assigning a task'], t: 'green',
          say: 'A second task, with <b>〜までに</b> (by): Satō confirms the fix by Wednesday. Every task needs a name and a deadline.',
          v: 'talk', d: { lines: [[0, N4, '', ['佐藤さん', '水曜までに']]] } },
        { at: ['# Minutes · 議事録', 'Status · Decision · Action (who / what / by when)'], head: ['議事録', 'ぎじろく', 'gijiroku', 'meeting minutes'], t: 'purple',
          say: 'Your <b>minutes</b> in four lines: the status with its cause, the decision, and two actions with owner and deadline.',
          v: 'memo', d: { title: '議事録 · Weekly meeting', fields: MIN, filled: 4, fresh: 4 } },
        { at: ['# Meeting phrases', '〜と考えています = a proposal · お願いできますか = a task is given', '承知しました = accepted · 今日中に = by the end of today · 〜までに = by …'],
          head: ['会議の表現', 'かいぎのひょうげん', 'kaigi no hyōgen', 'meeting phrases'], t: 'purple',
          say: 'These five phrases mark the <b>structure</b> of a Japanese meeting. Hear them and you know which slot of the minutes to fill.',
          v: 'rows', d: { cols: ['Phrase', 'What it tells you'], ct: ['purple', 'blue'], w: '1fr 1.2fr', rows: [
            [['〜と考えています', 'to kangaete imasu'], 'A proposal, not final yet'], [['お願いできますか', 'onegai dekimasu ka'], 'A task is being given'],
            [['承知しました', 'shōchi shimashita'], 'The task is accepted'], [['今日中に', 'kyō-jū ni'], 'Before the end of today'], [['〜までに', 'made ni'], 'A deadline: by …']] } }
      ]
    }));
  })();

  /* ======================= 2. A client call: requirements ======================= */
  (function () {
    var MORI = ['森', 'Client', 'purple', 1, 0], EMMA = ['エマ', 'Sales', 'blue', 0, 1];
    var C1 = ['今回のサイトのリニューアルですが、スマホ対応は必ずお願いします。', 'こんかいのサイトのリニューアルですが、スマホたいおうはかならずおねがいします。', 'konkai no saito no rinyūaru desu ga, sumaho taiō wa kanarazu onegai shimasu.', 'For this website renewal, smartphone support is a must.'];
    var C2 = ['それから、できれば英語のページもあると助かります。', 'それから、できればえいごのページもあるとたすかります。', 'sorekara, dekireba eigo no pēji mo aru to tasukarimasu.', 'Also, English pages would help, if possible.'];
    var C3 = ['公開は年度内、つまり三月末までにお願いしたいです。', 'こうかいはねんどない、つまりさんがつまつまでにおねがいしたいです。', 'kōkai wa nendo-nai, tsumari sangatsu-matsu made ni onegai shitai desu.', 'We’d like it to go live within the fiscal year, that is, by the end of March.'];
    var C4 = ['予算は、上限三百万円で考えています。', 'よさんは、じょうげんさんびゃくまんえんでかんがえています。', 'yosan wa, jōgen sanbyaku-man en de kangaete imasu.', 'For the budget, we are thinking of 3 million yen at most.'];
    var E1 = ['確認させてください。スマホ対応は必須、英語ページは可能であれば、ですね。', 'かくにんさせてください。スマホたいおうはひっす、えいごページはかのうであれば、ですね。', 'kakunin sasete kudasai. sumaho taiō wa hissu, eigo pēji wa kanō de areba, desu ne.', 'Let me confirm: smartphone support is required, English pages if possible.'];
    var E2 = ['公開は三月末まで、ご予算は三百万円までですね。', 'こうかいはさんがつまつまで、ごよさんはさんびゃくまんえんまでですね。', 'kōkai wa sangatsu-matsu made, goyosan wa sanbyaku-man en made desu ne.', 'Go-live by the end of March, and a budget of up to 3 million yen.'];
    var C5 = ['はい、その通りです。よろしくお願いします。', 'はい、そのとおりです。よろしくおねがいします。', 'hai, sono tōri desu. yoroshiku onegai shimasu.', 'Yes, exactly. Thank you.'];
    var MAN = 10000;
    var AMOUNTS = [['三百万円', 300], ['五十万円', 50], ['千二百万円', 1200]];
    var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
    if (AMOUNTS[0][1] * MAN !== 3000000) fail('client-call', 'budget drifted');
    var REQ = [['Must', 'スマホ対応 (必ず)', 'red'], ['Nice to have', '英語ページ (できれば)', 'amber'], ['Deadline', '3月末 (年度内)', 'blue'], ['Budget', '上限 300万円', 'purple']];
    var HEAD = ['要件を聞く', 'ようけんをきく', 'yōken o kiku', 'hearing requirements'];
    var req = function (n, f) { return { v: 'memo', d: { title: 'Requirements · ひかり食品', fields: REQ, filled: n, fresh: f === undefined ? 1 : f } }; };
    S.push(lesson({
      level: 'pro', key: 'p2', id: 'client-call', title: 'A Client Call: Catching Requirements', pillar: 'Client', file: 'client-call.md',
      tag: 'A client describes a website renewal. Sort what you hear by <b>priority words</b>: must, nice to have, deadline, budget.',
      moral: 'Sort by priority words: 必ず = must, できれば = nice to have, までに = deadline. Then read back.',
      cast: [MORI, EMMA],
      code: [
        '# Priority words',
        '必ず / 必須 = must · できれば / 可能であれば = nice to have',
        '〜までに = deadline · 上限 = upper limit',
        '',
        '# Script · ひかり食品 森さんとの電話',
        '森: ' + C1[0], '森: ' + C2[0], '森: ' + C3[0], '森: ' + C4[0],
        'エマ: ' + E1[0], 'エマ: ' + E2[0], '森: ' + C5[0],
        '',
        '# 年度 (fiscal year)',
        'Many Japanese companies and the government: April → March',
        '年度内 = within this fiscal year · 年度末 = its end (March)',
        '',
        '# 万 = 10,000',
        AMOUNTS.map(function (a) { return a[0] + ' = ' + fmt(a[1] * MAN) + ' 円'; }).join(' · ')
      ],
      steps: [
        { at: ['# Priority words', '必ず / 必須 = must · できれば / 可能であれば = nice to have', '〜までに = deadline · 上限 = upper limit'], head: HEAD, t: 'purple',
          say: 'Clients rarely say “priority one”. They use <b>priority words</b>; each one tells you which column a requirement goes in.',
          v: 'cards', d: { cols: 4, items: [
            { h: 'Must', s: ['必ず', 'かならず', 'kanarazu', 'Without fail'], t: 'red' },
            { h: 'Nice to have', s: ['できれば', '', 'dekireba', 'If possible'], t: 'amber' },
            { h: 'Deadline', s: ['〜までに', '', 'made ni', 'By …'], t: 'blue' },
            { h: 'Limit', s: ['上限', 'じょうげん', 'jōgen', 'Upper limit'], t: 'purple' }] } },
        { at: ['森: ' + C1[0]], head: HEAD, t: 'red',
          say: '<b>必ず</b> (without fail) makes smartphone support a <b>must</b>. It goes at the top of your list.',
          v: 'split', d: { lw: 430, l: { v: 'talk', d: { lines: [[0, C1, '', ['スマホ対応', '必ず']]] } }, r: req(1) } },
        { at: ['森: ' + C2[0]], head: HEAD, t: 'amber',
          say: '<b>できれば</b> and <b>助かります</b> (it would help) make English pages a <b>nice to have</b>: wanted, but not a condition.',
          v: 'split', d: { lw: 430, l: { v: 'talk', d: { lines: [[0, C2, '', ['できれば', '助かります']]] } }, r: req(2) } },
        { at: ['森: ' + C3[0]], head: HEAD, t: 'blue',
          say: '<b>年度内</b> is a deadline in Japanese business time. The client explains it at once: <b>三月末まで</b>.',
          v: 'split', d: { lw: 430, l: { v: 'talk', d: { lines: [[0, C3, '', ['年度内', '三月末までに']]] } }, r: req(3) } },
        { at: ['# 年度 (fiscal year)', 'Many Japanese companies and the government: April → March', '年度内 = within this fiscal year · 年度末 = its end (March)'], head: ['年度', 'ねんど', 'nendo', 'the fiscal year'], t: 'blue',
          say: 'In Japan the government and many companies run their <b>fiscal year from April to March</b>, so 年度内 usually means “by 31 March”.',
          v: 'cards', d: { items: [
            { h: '年度 · Fiscal year', big: 'April → March', t: 'blue', n: 'Government and many companies.' },
            { h: '年度内', big: 'By 31 March', t: 'amber', n: 'Within this fiscal year.' },
            { h: '年度末', big: 'March', t: 'gray', n: 'Budgets close; deadlines bunch up.' }],
            note: 'Not every company uses April to March: if in doubt, ask for the date.' } },
        { at: ['森: ' + C4[0], '# 万 = 10,000', AMOUNTS.map(function (a) { return a[0] + ' = ' + fmt(a[1] * MAN) + ' 円'; }).join(' · ')], head: HEAD, t: 'purple',
          say: '<b>上限三百万円</b>: an upper limit of 300 万 yen. Say it in 万 in your head; write it as digits on paper.',
          v: 'split', d: { lw: 430, l: { v: 'talk', d: { lines: [[0, C4, '', ['上限三百万円']]], note: '300万円 = 300 × 10,000 = <b>' + fmt(AMOUNTS[0][1] * MAN) + '</b> yen' } }, r: req(4) } },
        { at: ['# 万 = 10,000', AMOUNTS.map(function (a) { return a[0] + ' = ' + fmt(a[1] * MAN) + ' 円'; }).join(' · ')], head: ['万で数える', 'まんでかぞえる', 'man de kazoeru', 'counting in 万'], t: 'purple',
          say: 'Budgets are said in <b>万</b>. Count the 万, then add four zeros: 千二百万 is 1,200 万, so 12,000,000 yen.',
          v: 'rows', d: { cols: ['Heard', 'In 万', 'Digits'], ct: ['purple', 'gray', 'blue'], w: '1fr 1fr 1.2fr', rows: AMOUNTS.map(function (a) { return [a[0], fmt(a[1]) + ' 万', fmt(a[1] * MAN) + ' 円']; }) } },
        { at: ['エマ: ' + E1[0], 'エマ: ' + E2[0], '森: ' + C5[0]], head: ['確認', 'かくにん', 'kakunin', 'confirming'], t: 'green',
          say: 'Read the four points back in <b>the client’s own priority words</b>. その通りです confirms your list is right.',
          v: 'talk', d: { fresh: 3, lines: [[1, E1, '', ['必須', '可能であれば']], [1, E2, '', ['三月末まで', '三百万円まで']], [0, C5, 'hap', ['その通りです']]] } },
        { at: ['# Priority words', '必ず / 必須 = must · できれば / 可能であれば = nice to have', '〜までに = deadline · 上限 = upper limit'], head: HEAD, t: 'green',
          say: 'The requirement sheet, each line traced to the <b>word you heard</b>. This is what goes into the proposal.',
          v: 'rows', d: { cols: ['Item', 'Priority', 'Heard as'], ct: ['gray', 'purple', 'amber'], w: '1fr 1fr 1fr', rows: [
            ['スマホ対応', 'Must', '必ず'], ['英語ページ', 'Nice to have', 'できれば'], ['公開', 'Deadline: 3月末', '年度内'], ['予算', 'Up to 300万円', '上限']] } }
      ]
    }));
  })();

  /* ======================= 3. A support call ======================= */
  (function () {
    var ONO = ['大野', 'Customer', 'amber', 0, 0], MIA = ['ミア', 'Support', 'green', 0, 1];
    var ORDERED = 4, BROKEN = 2, SENT = 2;
    if (BROKEN > ORDERED || SENT !== BROKEN) fail('support-call', 'plate counts drifted');
    var U1 = ['すみません、昨日届いたお皿が割れていたんですけど。', 'すみません、きのうとどいたおさらがわれていたんですけど。', 'sumimasen, kinō todoita osara ga warete ita n desu kedo.', 'Excuse me, the plates that came yesterday were broken…'];
    var T1 = ['大変申し訳ございません。ご注文番号を教えていただけますか。', 'たいへんもうしわけございません。ごちゅうもんばんごうをおしえていただけますか。', 'taihen mōshiwake gozaimasen. gochūmon bangō o oshiete itadakemasu ka.', 'We are very sorry. Could you tell me your order number?'];
    var U2 = ['A-20417です。', 'エーの、にーゼロよんいちななです。', 'ē no, nī-zero-yon-ichi-nana desu.', 'It’s A-20417.'];
    var T2 = ['A-20417、白いお皿四枚のご注文ですね。', 'エーの、にーゼロよんいちなな、しろいおさらよんまいのごちゅうもんですね。', 'ē no, nī-zero-yon-ichi-nana, shiroi osara yonmai no gochūmon desu ne.', 'A-20417: an order of four white plates, right?'];
    var U3 = ['はい。四枚のうち、二枚が割れていました。', 'はい。よんまいのうち、にまいがわれていました。', 'hai. yonmai no uchi, nimai ga warete imashita.', 'Yes. Two of the four were broken.'];
    var T3 = ['ご不便をおかけしました。返金と交換、どちらがよろしいでしょうか。', 'ごふべんをおかけしました。へんきんとこうかん、どちらがよろしいでしょうか。', 'gofuben o okake shimashita. henkin to kōkan, dochira ga yoroshii deshō ka.', 'Sorry for the trouble. Would you like a refund or an exchange?'];
    var U4 = ['交換でお願いします。あさって…いや、しあさっての午前中なら家にいます。', 'こうかんでおねがいします。あさって…いや、しあさってのごぜんちゅうならいえにいます。', 'kōkan de onegai shimasu. asatte… iya, shiasatte no gozenchū nara ie ni imasu.', 'An exchange, please. I’m home the day after tomorrow… no, three days from now, in the morning.'];
    var T4 = ['かしこまりました。新しいお皿二枚を、しあさっての午前中にお届けします。', 'かしこまりました。あたらしいおさらにまいを、しあさってのごぜんちゅうにおとどけします。', 'kashikomarimashita. atarashii osara nimai o, shiasatte no gozenchū ni otodoke shimasu.', 'Certainly. We will deliver two new plates three days from now, in the morning.'];
    var TICKET = [['Order', 'A-20417'], ['Item', '白いお皿 × ' + ORDERED], ['Problem', BROKEN + '枚 割れ', 'red'], ['Wish', '交換 (exchange)', 'blue'], ['Delivery', 'しあさって · 午前中', 'amber']];
    var DAYS = [['今日', 'きょう', 'Today', 0], ['明日', 'あした', '+1 day', 1], ['あさって', 'あさって', '+2 days', 2], ['しあさって', 'しあさって', '+3 days', 3]];
    DAYS.forEach(function (d, k) { if (d[3] !== k) fail('support-call', 'day offsets drifted'); });
    var HEAD = ['お客様からの電話', 'おきゃくさまからのでんわ', 'okyakusama kara no denwa', 'a customer call'];
    var tk = function (n, f) { return { v: 'memo', d: { title: 'Support ticket · まるみストア', fields: TICKET, filled: n, fresh: f === undefined ? 1 : f } }; };
    S.push(lesson({
      level: 'pro', key: 'p3', id: 'support-call', title: 'A Support Call: From Complaint to Solution', pillar: 'Support', file: 'support-call.md',
      tag: 'A customer of an online shop calls about broken plates. Catch the <b>problem</b>, the <b>order number</b>, the <b>wish</b> and the <b>time</b>.',
      moral: 'Answer the feeling first, then fill the ticket: problem, order, wish, time. Read it back.',
      cast: [ONO, MIA],
      code: [
        '# Four slots + the feeling',
        'Problem · Order number · Wish · Time',
        '',
        '# Script · まるみストア サポート',
        '大野: ' + U1[0], 'ミア: ' + T1[0], '大野: ' + U2[0], 'ミア: ' + T2[0],
        '大野: ' + U3[0], 'ミア: ' + T3[0], '大野: ' + U4[0], 'ミア: ' + T4[0],
        '',
        '# Soft complaints',
        '〜んですけど (trailing) = “please do something”',
        '',
        '# Apology phrases',
        '大変申し訳ございません · ご不便をおかけしました · かしこまりました',
        '',
        '# Days ahead',
        DAYS.map(function (d) { return d[0] + ' ' + d[2]; }).join(' · ')
      ],
      steps: [
        { at: ['# Four slots + the feeling', 'Problem · Order number · Wish · Time'], head: HEAD, t: 'amber',
          say: 'A support call has <b>four slots</b> to fill, plus one thing to hear first: how the customer <b>feels</b>.',
          v: 'cards', d: { cols: 4, items: [
            { h: 'Problem', s: ['割れていた', 'われていた', 'warete ita', 'Was broken'], t: 'red' },
            { h: 'Order', s: ['注文番号', 'ちゅうもんばんごう', 'chūmon bangō', 'Order number'], t: 'gray' },
            { h: 'Wish', s: ['交換', 'こうかん', 'kōkan', 'Exchange'], t: 'blue' },
            { h: 'Time', s: ['午前中', 'ごぜんちゅう', 'gozenchū', 'In the morning'], t: 'amber' }] } },
        { at: ['大野: ' + U1[0], '# Soft complaints', '〜んですけど (trailing) = “please do something”'], head: ['やわらかい苦情', 'やわらかいくじょう', 'yawarakai kujō', 'a soft complaint'], t: 'amber',
          say: 'The customer never says “I want”. <b>〜んですけど</b> trails off: a complaint said softly, meaning <b>please do something</b>.',
          v: 'talk', d: { lines: [[0, U1, 'sad', ['割れていた', 'んですけど']]], note: 'Answer the feeling first: an apology comes <b>before</b> any question.' } },
        { at: ['ミア: ' + T1[0], '大野: ' + U2[0]], head: HEAD, t: 'green',
          say: 'Apologise, then ask for the <b>order number</b>. Letters and digits are read one by one: エーの、にーゼロよんいちなな.',
          v: 'split', d: { lw: 440, l: { v: 'talk', d: { fresh: 2, lines: [[1, T1, '', ['大変申し訳ございません', 'ご注文番号']], [0, U2, '', ['A-20417']]] } }, r: tk(1) } },
        { at: ['ミア: ' + T2[0], '大野: ' + U3[0]], head: HEAD, t: 'green',
          say: 'Read the order back with what you see on screen. The customer adds the detail: <b>two of the four</b> were broken.',
          v: 'split', d: { lw: 440, l: { v: 'talk', d: { fresh: 2, lines: [[1, T2, '', ['四枚']], [0, U3, '', ['四枚のうち', '二枚']]] } }, r: tk(3, 2) } },
        { at: ['# Apology phrases', '大変申し訳ございません · ご不便をおかけしました · かしこまりました'], head: ['お詫びの言葉', 'おわびのことば', 'owabi no kotoba', 'apology phrases'], t: 'purple',
          say: 'Support staff use a small set of <b>apology phrases</b>. Hearing them, you know the staff member has accepted the problem.',
          v: 'rows', d: { cols: ['Phrase', 'Meaning'], ct: ['purple', 'blue'], w: '1.2fr 1fr', rows: [
            [['大変申し訳ございません', 'taihen mōshiwake gozaimasen'], 'We are very sorry'], [['ご不便をおかけしました', 'gofuben o okake shimashita'], 'Sorry for the trouble caused'],
            [['お手数ですが', 'otesū desu ga'], 'Sorry to trouble you, but …'], [['かしこまりました', 'kashikomarimashita'], 'Certainly (I understand)']] } },
        { at: ['ミア: ' + T3[0], '大野: ' + U4[0]], head: HEAD, t: 'blue',
          say: 'Offer a <b>choice</b>: refund or exchange. The customer picks 交換 and gives a time, then corrects it with <b>いや</b>.',
          v: 'talk', d: { fresh: 2, lines: [[1, T3, '', ['返金', '交換']], [0, U4, '', ['交換', 'あさって', 'いや', 'しあさって', '午前中']]] } },
        { at: ['# Days ahead', DAYS.map(function (d) { return d[0] + ' ' + d[2]; }).join(' · ')], head: ['あさって・しあさって', '', 'asatte · shiasatte', '+2 days · +3 days'], t: 'amber',
          say: '<b>あさって</b> is two days ahead, <b>しあさって</b> three. One extra beat moves the delivery by a whole day.',
          v: 'track', d: { items: [['あさって', '+2 days · first said', 'gray', 1], ['しあさって', '+3 days · final', 'green', 0], ['木曜 午前', 'If today is Monday', 'blue', 0]],
            note: DAYS.map(function (d) { return '<b>' + d[0] + '</b> ' + d[2]; }).join(' · ') } },
        { at: ['ミア: ' + T4[0]], head: HEAD, t: 'green',
          say: 'Close with the <b>solution read back</b>: what is sent, how many, and when. The ticket is now complete.',
          v: 'split', d: { lw: 440, l: { v: 'talk', d: { lines: [[1, T4, 'hap', ['新しいお皿二枚', 'しあさっての午前中']]] } }, r: tk(5, 2) } },
        { at: ['# Four slots + the feeling', 'Problem · Order number · Wish · Time'], head: HEAD, t: 'green',
          say: 'Feeling first, then four slots, then a read-back. The same shape works for any support call, by phone or by chat.',
          v: 'memo', d: { title: 'Support ticket · まるみストア', fields: TICKET, filled: 5, fresh: 0, note: 'Read back: order, item, problem, wish, delivery.' } }
      ]
    }));
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'team-meeting': {
      facts: [['定例', 'Regular (weekly) meeting'], ['議事録', 'Meeting minutes'], ['原因は', 'The cause is …'], ['〜と考えています', 'A proposal, not final yet'],
        ['お願いできますか', 'A task is being given'], ['承知しました', 'The task is accepted (formal)'], ['今日中に · 〜までに', 'By the end of today · by …']],
      pitfalls: ['Writing a proposal (〜と考えています) in the minutes as a decision.', 'Noting a task without a name or a deadline.', 'Missing the cause because you were still writing the status.'],
      uses: ['Weekly team meetings in Japanese companies.', 'Writing 議事録 for a project with Japanese clients.', 'Status calls with offshore and onshore teams.'],
      interview: [{ q: 'What should meeting minutes always contain?', a: 'The status with its cause, the decisions, and each action with an owner and a deadline. Proposals that are not decided yet are marked as open.' }]
    },
    'client-call': {
      facts: [['必ず · 必須', 'Must'], ['できれば · 可能であれば', 'Nice to have'], ['助かります', 'It would help: a soft wish'], ['年度内', 'Within the fiscal year (often by 31 March)'],
        ['上限', 'Upper limit'], ['万', '10,000: 300万円 = 3,000,000 yen']],
      pitfalls: ['Treating a できれば item as a must and blowing the budget.', 'Hearing 三百万 as 300,000 instead of 3,000,000.', 'Assuming every company’s fiscal year ends in March.'],
      uses: ['Requirement calls with Japanese clients.', 'Writing proposals and estimates from a call.', 'Confirming scope before a contract.'],
      interview: [{ q: 'A client says 「できれば多言語対応もあると助かります」. How do you treat it?', a: 'As a nice-to-have: wanted, but not a condition. I would price it as an option and confirm its priority in the read-back.' }]
    },
    'support-call': {
      facts: [['〜んですけど', 'A soft complaint: please do something'], ['大変申し訳ございません', 'We are very sorry'], ['ご不便をおかけしました', 'Sorry for the trouble caused'],
        ['返金 · 交換', 'Refund · exchange'], ['午前中', 'In the morning (before noon)'], ['あさって · しあさって', '+2 days · +3 days']],
      pitfalls: ['Asking for the order number before apologising.', 'Mixing up あさって and しあさって.', 'Reading back the first time said, not the corrected one.'],
      uses: ['Customer support for online shops in Japan.', 'Delivery and returns desks.', 'Chat support, which follows the same shape.'],
      interview: [{ q: 'A customer says 「届いた商品が壊れていたんですけど」 and stops. What do you do?', a: 'Apologise first, because the trailing けど carries the complaint. Then ask for the order number, find out what they want, and read the solution back.' }]
    }
  });
})();
