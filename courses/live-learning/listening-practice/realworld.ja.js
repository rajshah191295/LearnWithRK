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
    var NAKA = ['中村', 'マネージャー', 'purple', 1, 0], SATO = ['佐藤', '開発者', 'blue', 0, 1], HAYA = ['林', 'プロジェクトリーダー', 'green', 0, 1];
    var N1 = ['では、定例を始めます。まず、リリースの状況からお願いします。', 'では、ていれいをはじめます。まず、リリースのじょうきょうからおねがいします。', 'dewa, teirei o hajimemasu. mazu, rirīsu no jōkyō kara onegai shimasu.', 'Let’s start the weekly meeting. First, the release status, please.'];
    var S1 = ['はい。テストが予定より一週間遅れています。', 'はい。テストがよていよりいっしゅうかんおくれています。', 'hai. tesuto ga yotei yori isshūkan okurete imasu.', 'Testing is one week behind schedule.'];
    var S2 = ['原因は、決済画面の不具合です。修正はほぼ終わっています。', 'げんいんは、けっさいがめんのふぐあいです。しゅうせいはほぼおわっています。', 'gen’in wa, kessai gamen no fuguai desu. shūsei wa hobo owatte imasu.', 'The cause is a bug on the payment screen. The fix is almost done.'];
    var N2 = ['リリース日はどうなりますか。', 'リリースびはどうなりますか。', 'rirīsu-bi wa dō narimasu ka.', 'What happens to the release date?'];
    var S3 = ['一月十五日から二十二日に変更したいと考えています。', 'いちがつじゅうごにちからにじゅうににちにへんこうしたいとかんがえています。', 'ichigatsu jūgo-nichi kara nijūni-nichi ni henkō shitai to kangaete imasu.', 'We would like to move it from 15 January to the 22nd.'];
    var N3 = ['わかりました。お客様への連絡は、林さん、お願いできますか。', 'わかりました。おきゃくさまへのれんらくは、はやしさん、おねがいできますか。', 'wakarimashita. okyakusama e no renraku wa, Hayashi-san, onegai dekimasu ka.', 'Understood. Hayashi-san, could you contact the client?'];
    var H1 = ['承知しました。今日中にメールでご連絡します。', 'しょうちしました。きょうじゅうにメールでごれんらくします。', 'shōchi shimashita. kyō-jū ni mēru de gorenraku shimasu.', 'Certainly. I will email them before the end of today.'];
    var N4 = ['では、佐藤さんは修正の確認を水曜までにお願いします。', 'では、さとうさんはしゅうせいのかくにんをすいようまでにおねがいします。', 'dewa, Satō-san wa shūsei no kakunin o suiyō made ni onegai shimasu.', 'Then, Satō-san, please confirm the fix by Wednesday.'];
    var OLD = '2027-01-15', NEW = '2027-01-22', SLIP = 1;
    var BARS = [['テスト · 予定', '2027-01-04', '2027-01-10', 'gray', 1], ['テスト · 現在', '2027-01-04', '2027-01-17', 'amber', 1 + SLIP], ['リリース準備', '2027-01-18', '2027-01-21', 'blue']];
    if (DAY(NEW) - DAY(OLD) !== SLIP * 7) fail('team-meeting', 'release slip does not match the test delay');
    if (DAY(BARS[1][2]) - DAY(BARS[0][2]) !== SLIP * 7) fail('team-meeting', 'test bars do not show the delay');
    var MIN = [['状況', 'テスト 1週間遅れ (決済画面の不具合)', 'amber'], ['決定', 'リリース 1/15 → 1/22', 'blue'], ['対応1', '林: お客様にメール · 今日中'], ['対応2', '佐藤: 修正の確認 · 水曜まで']];
    var HEAD = ['定例会議', 'ていれいかいぎ', 'teirei kaigi', 'the weekly team meeting'];
    S.push(lesson({
      level: 'pro', key: 'p1', id: 'team-meeting', title: 'チーム会議についていく', pillar: '会議', file: 'team-meeting.md',
      tag: 'さくらシステムズの定例会議：<b>状況と原因</b>、<b>決定</b>、そして<b>誰が何をいつまでに</b>を聞き取ります。',
      moral: '会議では、状況と原因、決定、そして誰が何をいつまでにするかをつかもう。',
      cast: [NAKA, SATO, HAYA],
      code: [
        '# 登場人物',
        '中村 = マネージャー、会議の進行役 · 佐藤 = 開発者 · 林 = プロジェクトリーダー（お客様の窓口）',
        '',
        '# スクリプト · 定例会議',
        '中村: ' + N1[0], '佐藤: ' + S1[0], '佐藤: ' + S2[0], '中村: ' + N2[0],
        '佐藤: ' + S3[0], '中村: ' + N3[0], '林: ' + H1[0], '中村: ' + N4[0],
        '',
        '# スケジュール',
        'リリース ' + OLD + ' → ' + NEW + ' （テスト +' + SLIP + ' 週間）',
        '',
        '# 議事録',
        '状況 · 決定 · 対応（誰が / 何を / いつまでに）',
        '',
        '# 会議の表現',
        '〜と考えています = 提案 · お願いできますか = 仕事を頼む',
        '承知しました = 引き受けた · 今日中に = 今日が終わるまでに · 〜までに = 〜までに'
      ],
      steps: [
        { at: ['# 登場人物', '中村 = マネージャー、会議の進行役 · 佐藤 = 開発者 · 林 = プロジェクトリーダー（お客様の窓口）'], head: HEAD, t: 'purple',
          say: '会議の前に、<b>誰が何を報告するか</b>を知っておきましょう。状況、決定、仕事をどこで聞けばいいかがわかります。',
          v: 'cards', d: { items: [
            { h: 'マネージャー', big: '中村', t: 'purple', n: '会議を進め、決定する。' },
            { h: '開発者', big: '佐藤', t: 'blue', n: 'テストの状況を報告する。' },
            { h: 'プロジェクトリーダー', big: '林', t: 'green', n: 'お客様とやりとりする。' }] } },
        { at: ['中村: ' + N1[0], '佐藤: ' + S1[0]], head: HEAD, t: 'blue',
          say: 'マネージャーが議題を切り出し、開発者はまず<b>状況</b>を伝えます：テストは<b>1週間遅れ</b>です。',
          v: 'talk', d: { fresh: 2, lines: [[0, N1, '', ['リリースの状況']], [1, S1, 'sad', ['一週間遅れています']]] } },
        { at: ['佐藤: ' + S2[0]], head: ['状況報告', 'じょうきょうほうこく', 'jōkyō hōkoku', 'a status report'], t: 'blue',
          say: 'よい報告は<b>状況 → 原因 → 対策</b>の順です。原因は で原因を示し、ほぼ終わっています で修正がほぼ終わったと伝えます。',
          v: 'talk', d: { lines: [[1, S2, '', ['原因', '不具合', 'ほぼ終わっています']]], note: '<b>原因は</b>と<b>修正</b>を聞きましょう。' } },
        { at: ['中村: ' + N2[0], '佐藤: ' + S3[0]], head: ['リリース日', 'リリースび', 'rirīsu-bi', 'the release date'], t: 'amber',
          say: '日付が15日から22日に動きます。<b>〜と考えています</b>は、まだ決定ではなく<b>提案</b>だという印です。',
          v: 'split', d: { lw: 460,
            l: { v: 'talk', d: { fresh: 2, lines: [[0, N2, '', ['リリース日']], [1, S3, '', ['十五日', '二十二日', '考えています']]] } },
            r: { v: 'track', d: { items: [['1/15', '元の日付', 'gray', 1], ['1/22', '新しい日付', 'green', 0]] } } } },
        { at: ['# スケジュール', 'リリース ' + OLD + ' → ' + NEW + ' （テスト +' + SLIP + ' 週間）'], head: ['スケジュール', '', 'sukejūru', 'the schedule'], t: 'amber',
          say: '数字が合うか確かめましょう：テストが1週間から2週間に延びるので、リリースは<b>ちょうど1週間</b>ずれます。',
          v: 'bars', d: { start: '2027-01-04', end: '2027-01-31', bars: BARS, ticks: [[OLD, '1月15日 · 元のリリース'], [NEW, '1月22日 · 新しいリリース']] } },
        { at: ['中村: ' + N3[0], '林: ' + H1[0]], head: ['タスクの割り当て', 'タスクのわりあて', 'tasuku no wariate', 'assigning a task'], t: 'green',
          say: '<b>お願いできますか</b>で仕事を頼み、<b>承知しました</b>で引き受けます。今日中に が締め切りで、今日が終わるまでにという意味です。',
          v: 'talk', d: { fresh: 2, lines: [[0, N3, '', ['お願いできますか']], [2, H1, 'hap', ['承知しました', '今日中に']]] } },
        { at: ['中村: ' + N4[0]], head: ['タスクの割り当て', 'タスクのわりあて', 'tasuku no wariate', 'assigning a task'], t: 'green',
          say: '2つ目の仕事は<b>〜までに</b>つき：佐藤さんが水曜までに修正を確認します。どの仕事にも名前と締め切りが必要です。',
          v: 'talk', d: { lines: [[0, N4, '', ['佐藤さん', '水曜までに']]] } },
        { at: ['# 議事録', '状況 · 決定 · 対応（誰が / 何を / いつまでに）'], head: ['議事録', 'ぎじろく', 'gijiroku', 'meeting minutes'], t: 'purple',
          say: '4行の<b>議事録</b>：原因つきの状況、決定、担当者と締め切りつきの対応2つ。',
          v: 'memo', d: { title: '議事録 · 定例会議', fields: MIN, filled: 4, fresh: 4 } },
        { at: ['# 会議の表現', '〜と考えています = 提案 · お願いできますか = 仕事を頼む', '承知しました = 引き受けた · 今日中に = 今日が終わるまでに · 〜までに = 〜までに'],
          head: ['会議の表現', 'かいぎのひょうげん', 'kaigi no hyōgen', 'meeting phrases'], t: 'purple',
          say: 'この5つの表現が日本の会議の<b>構成</b>を示します。聞こえたら、議事録のどの枠を埋めればいいかがわかります。',
          v: 'rows', d: { cols: ['表現', 'わかること'], ct: ['purple', 'blue'], w: '1fr 1.2fr', rows: [
            [['〜と考えています', 'to kangaete imasu'], '提案、まだ決定ではない'], [['お願いできますか', 'onegai dekimasu ka'], '仕事を頼んでいる'],
            [['承知しました', 'shōchi shimashita'], '仕事を引き受けた'], [['今日中に', 'kyō-jū ni'], '今日が終わるまでに'], [['〜までに', 'made ni'], '締め切り：〜までに']] } }
      ]
    }));
  })();

  /* ======================= 2. A client call: requirements ======================= */
  (function () {
    var MORI = ['森', 'お客様', 'purple', 1, 0], EMMA = ['エマ', '営業', 'blue', 0, 1];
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
    var REQ = [['必須', 'スマホ対応 (必ず)', 'red'], ['あればうれしい', '英語ページ (できれば)', 'amber'], ['締め切り', '3月末 (年度内)', 'blue'], ['予算', '上限 300万円', 'purple']];
    var HEAD = ['要件を聞く', 'ようけんをきく', 'yōken o kiku', 'hearing requirements'];
    var req = function (n, f) { return { v: 'memo', d: { title: '要件 · ひかり食品', fields: REQ, filled: n, fresh: f === undefined ? 1 : f } }; };
    S.push(lesson({
      level: 'pro', key: 'p2', id: 'client-call', title: 'お客様との電話：要件を聞き取る', pillar: 'お客様', file: 'client-call.md',
      tag: 'お客様がウェブサイトのリニューアルについて話します。聞こえたことを<b>優先度の言葉</b>で分けましょう：必須、あればうれしい、締め切り、予算。',
      moral: '優先度の言葉で分ける：必ず = 必須、できれば = あればうれしい、までに = 締め切り。そして復唱。',
      cast: [MORI, EMMA],
      code: [
        '# 優先度の言葉',
        '必ず / 必須 = 必須 · できれば / 可能であれば = あればうれしい',
        '〜までに = 締め切り · 上限 = いちばん上の限度',
        '',
        '# スクリプト · ひかり食品 森さんとの電話',
        '森: ' + C1[0], '森: ' + C2[0], '森: ' + C3[0], '森: ' + C4[0],
        'エマ: ' + E1[0], 'エマ: ' + E2[0], '森: ' + C5[0],
        '',
        '# 年度',
        '日本の多くの会社と国：4月 → 3月',
        '年度内 = この年度のうちに · 年度末 = 年度の終わり（3月）',
        '',
        '# 万 = 10,000',
        AMOUNTS.map(function (a) { return a[0] + ' = ' + fmt(a[1] * MAN) + ' 円'; }).join(' · ')
      ],
      steps: [
        { at: ['# 優先度の言葉', '必ず / 必須 = 必須 · できれば / 可能であれば = あればうれしい', '〜までに = 締め切り · 上限 = いちばん上の限度'], head: HEAD, t: 'purple',
          say: 'お客様が「優先度1」と言うことはまずありません。<b>優先度の言葉</b>を使います。その言葉で、要件がどの列に入るかがわかります。',
          v: 'cards', d: { cols: 4, items: [
            { h: '必須', s: ['必ず', 'かならず', 'kanarazu', 'かならず'], t: 'red' },
            { h: 'あればうれしい', s: ['できれば', '', 'dekireba', 'できれば'], t: 'amber' },
            { h: '締め切り', s: ['〜までに', '', 'made ni', '〜までに'], t: 'blue' },
            { h: '限度', s: ['上限', 'じょうげん', 'jōgen', 'いちばん上の限度'], t: 'purple' }] } },
        { at: ['森: ' + C1[0]], head: HEAD, t: 'red',
          say: '<b>必ず</b>で、スマホ対応は<b>必須</b>になります。リストのいちばん上に置きましょう。',
          v: 'split', d: { lw: 430, l: { v: 'talk', d: { lines: [[0, C1, '', ['スマホ対応', '必ず']]] } }, r: req(1) } },
        { at: ['森: ' + C2[0]], head: HEAD, t: 'amber',
          say: '<b>できれば</b>と<b>助かります</b>で、英語ページは<b>あればうれしい</b>もの：希望はあるが、条件ではありません。',
          v: 'split', d: { lw: 430, l: { v: 'talk', d: { lines: [[0, C2, '', ['できれば', '助かります']]] } }, r: req(2) } },
        { at: ['森: ' + C3[0]], head: HEAD, t: 'blue',
          say: '<b>年度内</b>は日本のビジネスの時間で表した締め切りです。お客様はすぐに説明しています：<b>三月末まで</b>。',
          v: 'split', d: { lw: 430, l: { v: 'talk', d: { lines: [[0, C3, '', ['年度内', '三月末までに']]] } }, r: req(3) } },
        { at: ['# 年度', '日本の多くの会社と国：4月 → 3月', '年度内 = この年度のうちに · 年度末 = 年度の終わり（3月）'], head: ['年度', 'ねんど', 'nendo', 'the fiscal year'], t: 'blue',
          say: '日本では国や多くの会社が<b>4月から3月までを年度</b>としているので、年度内 はたいてい「3月31日まで」という意味です。',
          v: 'cards', d: { items: [
            { h: '年度', big: '4月 → 3月', t: 'blue', n: '国と多くの会社。' },
            { h: '年度内', big: '3月31日まで', t: 'amber', n: 'この年度のうちに。' },
            { h: '年度末', big: '3月', t: 'gray', n: '予算が締まり、締め切りが重なる。' }],
            note: 'すべての会社が4月〜3月とは限りません。迷ったら日付を聞きましょう。' } },
        { at: ['森: ' + C4[0], '# 万 = 10,000', AMOUNTS.map(function (a) { return a[0] + ' = ' + fmt(a[1] * MAN) + ' 円'; }).join(' · ')], head: HEAD, t: 'purple',
          say: '<b>上限三百万円</b>：上限は 300 万円。頭の中では万で、紙には数字で書きます。',
          v: 'split', d: { lw: 430, l: { v: 'talk', d: { lines: [[0, C4, '', ['上限三百万円']]], note: '300万円 = 300 × 10,000 = <b>' + fmt(AMOUNTS[0][1] * MAN) + '</b> yen' } }, r: req(4) } },
        { at: ['# 万 = 10,000', AMOUNTS.map(function (a) { return a[0] + ' = ' + fmt(a[1] * MAN) + ' 円'; }).join(' · ')], head: ['万で数える', 'まんでかぞえる', 'man de kazoeru', 'counting in 万'], t: 'purple',
          say: '予算は<b>万</b>で言われます。万の数を数えて、ゼロを4つ足します：千二百万 は 1,200 万、つまり 12,000,000円。',
          v: 'rows', d: { cols: ['聞こえた形', '万で', '数字'], ct: ['purple', 'gray', 'blue'], w: '1fr 1fr 1.2fr', rows: AMOUNTS.map(function (a) { return [a[0], fmt(a[1]) + ' 万', fmt(a[1] * MAN) + ' 円']; }) } },
        { at: ['エマ: ' + E1[0], 'エマ: ' + E2[0], '森: ' + C5[0]], head: ['確認', 'かくにん', 'kakunin', 'confirming'], t: 'green',
          say: '4つの点を<b>お客様自身の優先度の言葉</b>で復唱します。その通りです で、リストが正しいと確認できます。',
          v: 'talk', d: { fresh: 3, lines: [[1, E1, '', ['必須', '可能であれば']], [1, E2, '', ['三月末まで', '三百万円まで']], [0, C5, 'hap', ['その通りです']]] } },
        { at: ['# 優先度の言葉', '必ず / 必須 = 必須 · できれば / 可能であれば = あればうれしい', '〜までに = 締め切り · 上限 = いちばん上の限度'], head: HEAD, t: 'green',
          say: '要件表：どの行も<b>聞こえた言葉</b>にさかのぼれます。これが提案書に入ります。',
          v: 'rows', d: { cols: ['項目', '優先度', '聞こえた言葉'], ct: ['gray', 'purple', 'amber'], w: '1fr 1fr 1fr', rows: [
            ['スマホ対応', '必須', '必ず'], ['英語ページ', 'あればうれしい', 'できれば'], ['公開', '締め切り：3月末', '年度内'], ['予算', '上限 300万円', '上限']] } }
      ]
    }));
  })();

  /* ======================= 3. A support call ======================= */
  (function () {
    var ONO = ['大野', 'お客', 'amber', 0, 0], MIA = ['ミア', 'サポート', 'green', 0, 1];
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
    var TICKET = [['注文', 'A-20417'], ['項目', '白いお皿 × ' + ORDERED], ['問題', BROKEN + '枚 割れ', 'red'], ['希望', '交換', 'blue'], ['配達', 'しあさって · 午前中', 'amber']];
    var DAYS = [['今日', 'きょう', '今日', 0], ['明日', 'あした', '+1日', 1], ['あさって', 'あさって', '+2日', 2], ['しあさって', 'しあさって', '+3日', 3]];
    DAYS.forEach(function (d, k) { if (d[3] !== k) fail('support-call', 'day offsets drifted'); });
    var HEAD = ['お客様からの電話', 'おきゃくさまからのでんわ', 'okyakusama kara no denwa', 'a customer call'];
    var tk = function (n, f) { return { v: 'memo', d: { title: 'サポートチケット · まるみストア', fields: TICKET, filled: n, fresh: f === undefined ? 1 : f } }; };
    S.push(lesson({
      level: 'pro', key: 'p3', id: 'support-call', title: 'サポート電話：苦情から解決まで', pillar: 'サポート', file: 'support-call.md',
      tag: 'ネットショップのお客様が、割れたお皿について電話してきます。<b>問題</b>、<b>注文番号</b>、<b>希望</b>、<b>時間</b>を聞き取りましょう。',
      moral: 'まず気持ちに応え、それからチケットを埋める：問題、注文、希望、時間。そして復唱。',
      cast: [ONO, MIA],
      code: [
        '# 4つの枠 + 気持ち',
        '問題 · 注文番号 · 希望 · 時間',
        '',
        '# スクリプト · まるみストア サポート',
        '大野: ' + U1[0], 'ミア: ' + T1[0], '大野: ' + U2[0], 'ミア: ' + T2[0],
        '大野: ' + U3[0], 'ミア: ' + T3[0], '大野: ' + U4[0], 'ミア: ' + T4[0],
        '',
        '# やわらかい苦情',
        '〜んですけど（言いさし）=「何とかしてほしい」',
        '',
        '# おわびの言葉',
        '大変申し訳ございません · ご不便をおかけしました · かしこまりました',
        '',
        '# 何日後',
        DAYS.map(function (d) { return d[0] + ' ' + d[2]; }).join(' · ')
      ],
      steps: [
        { at: ['# 4つの枠 + 気持ち', '問題 · 注文番号 · 希望 · 時間'], head: HEAD, t: 'amber',
          say: 'サポート電話には埋めるべき<b>4つの枠</b>があり、その前にまず聞くべきことが1つ：お客様が<b>どう感じているか</b>です。',
          v: 'cards', d: { cols: 4, items: [
            { h: '問題', s: ['割れていた', 'われていた', 'warete ita', '割れていた'], t: 'red' },
            { h: '注文', s: ['注文番号', 'ちゅうもんばんごう', 'chūmon bangō', '注文番号'], t: 'gray' },
            { h: '希望', s: ['交換', 'こうかん', 'kōkan', '交換'], t: 'blue' },
            { h: '時間', s: ['午前中', 'ごぜんちゅう', 'gozenchū', '午前中'], t: 'amber' }] } },
        { at: ['大野: ' + U1[0], '# やわらかい苦情', '〜んですけど（言いさし）=「何とかしてほしい」'], head: ['やわらかい苦情', 'やわらかいくじょう', 'yawarakai kujō', 'a soft complaint'], t: 'amber',
          say: 'お客様は「〜してほしい」とは言いません。<b>〜んですけど</b>で言いさすのは、やわらかく言った苦情で、<b>何とかしてほしい</b>という意味です。',
          v: 'talk', d: { lines: [[0, U1, 'sad', ['割れていた', 'んですけど']]], note: 'まず気持ちに応えましょう：どの質問よりも<b>先に</b>おわびです。' } },
        { at: ['ミア: ' + T1[0], '大野: ' + U2[0]], head: HEAD, t: 'green',
          say: 'おわびしてから<b>注文番号</b>を聞きます。英字と数字は1つずつ読まれます：エーの、にーゼロよんいちなな。',
          v: 'split', d: { lw: 440, l: { v: 'talk', d: { fresh: 2, lines: [[1, T1, '', ['大変申し訳ございません', 'ご注文番号']], [0, U2, '', ['A-20417']]] } }, r: tk(1) } },
        { at: ['ミア: ' + T2[0], '大野: ' + U3[0]], head: HEAD, t: 'green',
          say: '画面に見える内容で注文を復唱します。お客様が詳しく補います：<b>4枚のうち2枚</b>が割れていました。',
          v: 'split', d: { lw: 440, l: { v: 'talk', d: { fresh: 2, lines: [[1, T2, '', ['四枚']], [0, U3, '', ['四枚のうち', '二枚']]] } }, r: tk(3, 2) } },
        { at: ['# おわびの言葉', '大変申し訳ございません · ご不便をおかけしました · かしこまりました'], head: ['お詫びの言葉', 'おわびのことば', 'owabi no kotoba', 'apology phrases'], t: 'purple',
          say: 'サポートのスタッフは少数の<b>おわびの言葉</b>を使います。それが聞こえたら、スタッフが問題を受け止めたとわかります。',
          v: 'rows', d: { cols: ['表現', '意味'], ct: ['purple', 'blue'], w: '1.2fr 1fr', rows: [
            [['大変申し訳ございません', 'taihen mōshiwake gozaimasen'], '大変申し訳ございません'], [['ご不便をおかけしました', 'gofuben o okake shimashita'], 'ご迷惑をおかけしました'],
            [['お手数ですが', 'otesū desu ga'], 'お手数をおかけしますが…'], [['かしこまりました', 'kashikomarimashita'], 'かしこまりました（承知しました）']] } },
        { at: ['ミア: ' + T3[0], '大野: ' + U4[0]], head: HEAD, t: 'blue',
          say: '<b>選択肢</b>を示します：返金か交換か。お客様は 交換 を選んで時間を言い、<b>いや</b>で言い直します。',
          v: 'talk', d: { fresh: 2, lines: [[1, T3, '', ['返金', '交換']], [0, U4, '', ['交換', 'あさって', 'いや', 'しあさって', '午前中']]] } },
        { at: ['# 何日後', DAYS.map(function (d) { return d[0] + ' ' + d[2]; }).join(' · ')], head: ['あさって・しあさって', '', 'asatte · shiasatte', '2日後 · 3日後'], t: 'amber',
          say: '<b>あさって</b>は2日後、<b>しあさって</b>は3日後。1拍多いだけで、配達がまる1日ずれます。',
          v: 'track', d: { items: [['あさって', '2日後 · 最初', 'gray', 1], ['しあさって', '3日後 · 最後', 'green', 0], ['木曜 午前', '今日が月曜日なら', 'blue', 0]],
            note: DAYS.map(function (d) { return '<b>' + d[0] + '</b> ' + d[2]; }).join(' · ') } },
        { at: ['ミア: ' + T4[0]], head: HEAD, t: 'green',
          say: '最後に<b>解決策を復唱</b>します：何を、何個、いつ送るか。これでチケットは完成です。',
          v: 'split', d: { lw: 440, l: { v: 'talk', d: { lines: [[1, T4, 'hap', ['新しいお皿二枚', 'しあさっての午前中']]] } }, r: tk(5, 2) } },
        { at: ['# 4つの枠 + 気持ち', '問題 · 注文番号 · 希望 · 時間'], head: HEAD, t: 'green',
          say: 'まず気持ち、次に4つの枠、そして復唱。電話でもチャットでも、どのサポートにも同じ形が使えます。',
          v: 'memo', d: { title: 'サポートチケット · まるみストア', fields: TICKET, filled: 5, fresh: 0, note: '復唱：注文、品物、問題、希望、配達。' } }
      ]
    }));
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'team-meeting': {
      facts: [['定例', '定期的な（毎週の）会議'], ['議事録', '会議の記録'], ['原因は', '原因は…'], ['〜と考えています', '提案、まだ決定ではない'],
        ['お願いできますか', '仕事を頼んでいる'], ['承知しました', '仕事を引き受けた（改まった言い方）'], ['今日中に · 〜までに', '今日が終わるまでに · 〜までに']],
      pitfalls: ['提案（〜と考えています）を、議事録に決定として書いてしまう。', '担当者や締め切りのない仕事をメモする。', '状況を書いている間に原因を聞きのがす。'],
      uses: ['日本の会社の毎週のチーム会議。', '日本のお客様とのプロジェクトで議事録を書く。', '海外チームと国内チームの状況報告の会議。'],
      interview: [{ q: '議事録にいつも入れるべきものは？', a: '原因つきの状況、決定、そして担当者と締め切りつきの各対応です。まだ決まっていない提案は「未決」と書きます。' }]
    },
    'client-call': {
      facts: [['必ず · 必須', '必須'], ['できれば · 可能であれば', 'あればうれしい'], ['助かります', '助かります：やわらかい希望'], ['年度内', '年度のうちに（たいてい3月31日まで）'],
        ['上限', 'いちばん上の限度'], ['万', '10,000：300万円 = 3,000,000円']],
      pitfalls: ['できれば の項目を必須として扱い、予算をオーバーする。', '三百万 を 3,000,000 ではなく 300,000 と聞く。', 'どの会社も年度が3月に終わると思いこむ。'],
      uses: ['日本のお客様との要件の電話。', '電話の内容から提案書や見積もりを書く。', '契約前に範囲を確認する。'],
      interview: [{ q: 'お客様が「できれば多言語対応もあると助かります」と言いました。どう扱いますか？', a: 'あればうれしいもの：希望はあるが条件ではない、として扱います。オプションとして見積もり、復唱で優先度を確かめます。' }]
    },
    'support-call': {
      facts: [['〜んですけど', 'やわらかい苦情：何とかしてほしい'], ['大変申し訳ございません', '大変申し訳ございません'], ['ご不便をおかけしました', 'ご迷惑をおかけしました'],
        ['返金 · 交換', '返金 · 交換'], ['午前中', '午前中（正午まで）'], ['あさって · しあさって', '2日後 · 3日後']],
      pitfalls: ['おわびの前に注文番号を聞く。', 'あさって と しあさって を混同する。', '言い直したあとではなく、最初に言われた時間を復唱する。'],
      uses: ['日本のネットショップのカスタマーサポート。', '配達と返品の窓口。', '同じ形をとるチャットサポート。'],
      interview: [{ q: 'お客様が「届いた商品が壊れていたんですけど」と言って黙りました。どうしますか？', a: '言いさしの けど が苦情を運んでいるので、まずおわびします。それから注文番号を聞き、何を望んでいるかを確かめ、解決策を復唱します。' }]
    }
  });
})();
