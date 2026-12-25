/* Japanese Through Tech track: Depth lessons (level 'adv'): spec language and boundaries, bug tickets,
 * code review comments. Uses the stage engine window.TJR from core.js.
 * Every spec, ticket and comment is original, written for this track; people and products are fictional.
 * CSS: advanced.css (every class and id starts with tjr-). */
(function () {
  'use strict';
  var T = window.TJR, lesson = T.lesson, fail = T.fail;
  var S = [];

  /* ======================= 7. Spec language and boundaries ======================= */
  /* the four boundary words as tests: value -> passes? */
  var B = {
    ijo: function (v, n) { return v >= n; },    /* 以上: n or more */
    ika: function (v, n) { return v <= n; },    /* 以下: n or less */
    miman: function (v, n) { return v < n; },   /* 未満: under n */
    cho: function (v, n) { return v > n; }      /* 超: over n */
  };
  var PW_MIN = 8, PW_MAX = 64;
  var pwOk = function (len) { return B.ijo(len, PW_MIN) && B.ika(len, PW_MAX); };
  var PW_TEST = [7, 8, 64, 65];
  var PW_RES = PW_TEST.map(pwOk);
  if (PW_RES.join() !== 'false,true,true,false') fail('tjr-spec-rules', 'password boundaries drifted');
  /* 1以上100未満: which values pass */
  var RG_TEST = [0, 1, 99, 100];
  var RG_RES = RG_TEST.map(function (v) { return B.ijo(v, 1) && B.miman(v, 100); });
  if (RG_RES.join() !== 'false,true,true,false') fail('tjr-spec-rules', 'range drifted');
  var SP_LINES = [
    [['パスワードは'], ['8文字以上', 'ge'], ['64文字以下', 'le'], ['とすること', 'must'], ['。']],
    [['英字と数字を両方'], ['含むこと', 'must'], ['。']],
    [['ユーザーIDと同じ文字列に'], ['しないこと', 'not'], ['。']],
    [['ただし', 'but'], ['、管理者が発行する初期パスワードを'], ['除く', 'ex'], ['。']]
  ];
  var SP_KEYS = {
    must: ['〜すること suru koto', 'green', 'must: a requirement'],
    not: ['〜しないこと shinai koto', 'red', 'must not: a ban'],
    ge: ['以上 ijō', 'purple', '8 or more (8 is allowed)'],
    le: ['以下 ika', 'purple', '64 or less (64 is allowed)'],
    but: ['ただし tadashi', 'amber', 'however: an exception follows'],
    ex: ['除く nozoku', 'amber', 'excluding: these are outside the rule']
  };
  var spDoc = function (on) { return { kind: '仕様書 · Sorano Cloud', title: '3.2 パスワード要件', lines: SP_LINES, keys: SP_KEYS, on: on }; };
  S.push(lesson({
    level: 'adv', key: 'a1', id: 'tjr-spec-rules', title: 'Spec Language and Boundaries', pillar: 'Specs', file: 'spec-language.md',
    tag: 'Japanese specs (仕様書) use fixed endings for <b>must</b> and <b>must not</b>, and four words for <b>boundaries</b>. Misread one and the tests are wrong.',
    moral: 'Endings give the strength; 以上 and 以下 include the number, 未満 and 超 leave it out',
    code: [
      '# Spec sentences · 仕様書の文',
      'Specs use fixed endings with fixed strength',
      '',
      '# Requirement endings',
      '〜すること = must',
      '〜しないこと = must not',
      '〜とする = shall be (a decision)',
      '〜が望ましい = should (desirable)',
      '',
      '# Exceptions and conditions',
      '〜場合 ばあい = if, when',
      'ただし = however (an exception follows)',
      '〜を除く のぞく = excluding',
      '〜に限る かぎる = only',
      '',
      '# Boundaries',
      '以上 いじょう = n or more (≥)',
      '以下 いか = n or less (≤)',
      '未満 みまん = under n (<)',
      '超 ちょう = over n (>)',
      '',
      '# Test it',
      'Test the edge value itself'
    ],
    steps: [
      { at: ['# Spec sentences · 仕様書の文', 'Specs use fixed endings with fixed strength'], head: ['仕様書', 'しようしょ', '', 'a specification'],
        say: 'A password rule from a fictional spec. It reads like a legal text: short sentences, each ending in a <b>fixed form</b> that sets its strength.',
        v: 'doc', d: spDoc([]) },
      { at: ['# Requirement endings', '〜すること = must', '〜しないこと = must not', '〜とする = shall be (a decision)', '〜が望ましい = should (desirable)'], head: ['文末の強さ', 'ぶんまつのつよさ', '', 'strength of the ending'],
        say: 'Spec endings are stricter than doc endings. <b>〜すること</b> is a hard “must”, <b>〜しないこと</b> a hard “must not”; <b>〜が望ましい</b> is only “should”.',
        v: 'ladder', d: { on: 2, items: [
          [['〜が望ましい', 'がのぞましい', '', 'it is desirable: should'], 'SHOULD', 'blue'],
          [['〜とする', '', '', 'shall be: a decision'], 'SHALL', 'purple'],
          [['〜すること', '', '', 'must do'], 'MUST', 'green'],
          [['〜しないこと', '', '', 'must not do'], 'MUST NOT', 'red']] } },
      { at: ['〜すること = must', '〜しないこと = must not'], head: ['要件を見つける', 'ようけんをみつける', '', 'finding the requirements'],
        say: 'Mark the endings: two <b>musts</b> (8〜64 characters, letters and digits) and one <b>must not</b> (not the same as the user ID).',
        v: 'doc', d: spDoc(['must', 'not']) },
      { at: ['# Boundaries', '以上 いじょう = n or more (≥)', '超 ちょう = over n (>)'], head: ['以上と超', 'いじょうとちょう', '', 'or more vs over'],
        say: 'Boundaries decide test cases. <b>8以上</b> includes 8 (●). <b>8超</b>, or 8を超える, starts just above 8 (○).',
        v: 'line', d: { min: 4, max: 12, ticks: [4, 6, 8, 10, 12],
          ranges: [[8, 12, true, null, 'green', '8以上 · 8 or more'], [8, 12, false, null, 'amber', '8超 · over 8']],
          marks: [[8, 'purple', '8: 以上 ✓ · 超 ✗']], note: '● includes the edge · ○ leaves it out' } },
      { at: ['以下 いか = n or less (≤)', '未満 みまん = under n (<)'], head: ['以下と未満', 'いかとみまん', '', 'or less vs under'],
        say: 'The same on the other side: <b>64以下</b> includes 64, <b>64未満</b> stops at 63. Age rules work the same way: 18歳未満 means 17 or younger.',
        v: 'line', d: { min: 60, max: 68, ticks: [60, 62, 64, 66, 68],
          ranges: [[60, 64, null, true, 'green', '64以下 · 64 or less'], [60, 64, null, false, 'amber', '64未満 · under 64']],
          marks: [[64, 'purple', '64: 以下 ✓ · 未満 ✗']], note: '以上 · 以下 include the number; 未満 · 超 do not' } },
      { at: ['# Test it', 'Test the edge value itself'], head: ['境界値テスト', 'きょうかいちてすと', '', 'boundary testing'],
        say: 'So 8以上64以下 needs four tests: <b>7</b> and <b>65</b> fail, <b>8</b> and <b>64</b> pass. Test the edge itself and one step outside.',
        v: 'rows', d: { cols: ['length', '8以上?', '64以下?', 'result'], ct: ['blue', 'purple', 'purple', 'green'], w: '1fr 1fr 1fr 1.2fr', on: [1, 2],
          rows: PW_TEST.map(function (v, k) { return [[v + '文字', v + ' characters'], B.ijo(v, PW_MIN) ? '✓' : '✗', B.ika(v, PW_MAX) ? '✓' : '✗', [PW_RES[k] ? '✓ pass' : '✗ fail', v === 7 || v === 65 ? 'one step outside' : 'the edge itself']]; }),
          note: 'The two edges, 8 and 64, must <b>pass</b>; 7 and 65 must <b>fail</b>.' } },
      { at: ['# Exceptions and conditions', '〜場合 ばあい = if, when', 'ただし = however (an exception follows)', '〜を除く のぞく = excluding', '〜に限る かぎる = only'], head: ['例外と条件', 'れいがいとじょうけん', '', 'exceptions and conditions'],
        say: 'Four words narrow a rule: <b>場合</b> (if), <b>ただし</b> (however), <b>除く</b> (excluding), <b>限る</b> (only). A sentence starting with ただし changes the one before it.',
        v: 'rows', d: { cols: ['word', 'meaning', 'example'], ct: ['amber', 'green', 'blue'], w: '0.9fr 1fr 1.6fr', rows: [
          [['〜場合', 'ばあい'], ['if · when', ''], ['エラーの場合', 'if there is an error']],
          [['ただし', ''], ['however', ''], ['ただし、土日を除く', 'except weekends']],
          [['〜を除く', 'をのぞく'], ['excluding', ''], ['管理者を除く', 'admins excluded']],
          [['〜に限る', 'にかぎる'], ['only', ''], ['社内利用に限る', 'internal use only']]] } },
      { at: ['ただし = however (an exception follows)', '〜を除く のぞく = excluding'], head: ['ただし書き', 'ただしがき', '', 'the proviso'],
        say: 'The last line is a <b>proviso</b> (ただし書き): initial passwords issued by an admin are outside the rule. Your validator needs that exception too.',
        v: 'split', d: { src: '3.2 · line 4', segs: [['ただし、', '', 'however', 'amber', 'exception'], ['管理者が発行する', 'かんりしゃがはっこうする', 'issued by an admin', 'blue', 'which'],
          ['初期パスワードを', 'しょきぱすわーどを', 'initial passwords', 'blue', 'what'], ['除く', 'のぞく', 'are excluded', 'amber', 'rule']], en: 'However, initial passwords issued by an administrator are excluded.' } },
      { at: ['以上 いじょう = n or more (≥)', '未満 みまん = under n (<)', 'Test the edge value itself'], head: ['やってみよう', '', '', 'your turn'], wait: 5600,
        say: 'Try it: the spec says <b>1以上100未満</b>. Which of these values pass?',
        v: 'check', d: { h: '数量は1以上100未満とすること。', items: RG_TEST.map(function (v, k) {
          return [String(v), RG_RES[k] ? 'green' : 'red', RG_RES[k] ? '✓ pass' : '✗ fail', v === 0 ? 'below 1' : v === 1 ? '以上 includes 1' : v === 99 ? 'the largest value' : '未満 leaves out 100'];
        }) } }
    ]
  }));

  /* ======================= 8. Bug tickets ======================= */
  var TK_RUNS = 10, TK_HITS = 3;
  var TK_RATE = Math.round(TK_HITS / TK_RUNS * 100);
  if (TK_RATE !== 30) fail('tjr-bug-tickets', 'rate drifted');
  var TK_LINES = [
    [['件名', 'f1'], ['：CSV出力で日付が1日ずれる']],
    [['再現手順', 'f2'], ['：①注文一覧を開く ②期間を3/1〜3/31にしてCSV出力']],
    [['期待結果', 'f3'], ['：3/31の注文も含まれる']],
    [['実際の結果', 'f4'], ['：3/30までしか出力されない']],
    [['発生環境', 'f5'], ['：本番環境 · Chrome']],
    [['再現率', 'f6'], ['：' + TK_RUNS + '回中' + TK_RUNS + '回']]
  ];
  var TK_KEYS = {
    f1: ['件名 kenmei', 'blue', 'title: what is wrong, in one line'],
    f2: ['再現手順 saigen tejun', 'purple', 'steps to reproduce'],
    f3: ['期待結果 kitai kekka', 'green', 'expected result'],
    f4: ['実際の結果 jissai no kekka', 'red', 'actual result'],
    f5: ['発生環境 hassei kankyō', 'gray', 'environment'],
    f6: ['再現率 saigenritsu', 'amber', 'how often it reproduces']
  };
  var tkDoc = function (on) { return { kind: 'チケット #482 · 不具合', title: '【不具合】CSV出力で日付が1日ずれる', lines: TK_LINES, keys: TK_KEYS, on: on }; };
  var TK_FLOW = [['未対応', 'みたいおう', 'open', 'gray'], ['対応中', 'たいおうちゅう', 'in progress', 'blue'], ['修正済み', 'しゅうせいずみ', 'fixed', 'purple'],
    ['確認済み', 'かくにんずみ', 'verified', 'green'], ['完了', 'かんりょう', 'closed', 'green']];
  S.push(lesson({
    level: 'adv', key: 'a2', id: 'tjr-bug-tickets', title: 'Reading Bug Tickets', pillar: 'Tickets', file: 'bug-tickets.md',
    tag: 'Japanese bug tickets (不具合チケット) use the same <b>fixed fields</b> as English ones. Learn the labels and the status words, and you can triage in Japanese.',
    moral: 'Read the labels, compare expected with actual, and follow the status words',
    code: [
      '# Bug tickets · 不具合チケット',
      'Same fields as English tickets, in fixed words',
      '',
      '# Ticket fields',
      '件名 けんめい title',
      '再現手順 さいげんてじゅん steps to reproduce',
      '期待結果 きたいけっか expected result',
      '実際の結果 じっさいのけっか actual result',
      '発生環境 はっせいかんきょう environment',
      '再現率 さいげんりつ how often it happens',
      '',
      '# Priority and severity',
      '優先度 ゆうせんど priority: 高 · 中 · 低',
      '重要度 じゅうようど severity',
      '致命的 · 重大 · 軽微 = critical · major · minor',
      '',
      '# Status flow',
      '未対応 → 対応中 → 修正済み → 確認済み → 完了',
      '保留 ほりゅう = on hold',
      '再発 さいはつ = happened again',
      '',
      '# Useful verbs',
      '発生する = occur · 再現する = reproduce',
      'ずれる = be off, shift'
    ],
    steps: [
      { at: ['# Bug tickets · 不具合チケット', 'Same fields as English tickets, in fixed words'], head: ['不具合チケット', 'ふぐあいちけっと', '', 'a bug ticket'],
        say: 'A bug ticket from a fictional order system. 【不具合】 at the start marks it as a <b>bug</b>. The left-hand labels are always the same.',
        v: 'doc', d: tkDoc([]) },
      { at: ['# Ticket fields', '件名 けんめい title', '再現手順 さいげんてじゅん steps to reproduce', '期待結果 きたいけっか expected result', '実際の結果 じっさいのけっか actual result', '発生環境 はっせいかんきょう environment', '再現率 さいげんりつ how often it happens'],
        head: ['項目を読む', 'こうもくをよむ', '', 'reading the fields'],
        say: 'Each label maps onto a field you know: title, <b>steps to reproduce</b>, <b>expected</b>, <b>actual</b>, environment, reproduction rate.',
        v: 'doc', d: tkDoc(['f2', 'f3', 'f4', 'f6']) },
      { at: ['ずれる = be off, shift'], head: ['件名を読む', 'けんめいをよむ', '', 'reading the title'],
        say: 'The title in pieces: in CSV export, the date <b>is off</b> by one day. ずれる means “shift, be out of line”: a classic date or time-zone bug.',
        v: 'split', d: { src: '件名', segs: [['CSV出力で', 'しーえすぶいしゅつりょくで', 'in CSV export', 'blue', 'where'], ['日付が', 'ひづけが', 'the date', 'purple', 'what'], ['1日', 'いちにち', 'by one day', 'amber', 'how much'], ['ずれる', '', 'is off', 'red', 'problem']],
          en: 'Dates are off by one day in CSV export.' } },
      { at: ['期待結果 きたいけっか expected result', '実際の結果 じっさいのけっか actual result'], head: ['期待と実際', 'きたいとじっさい', '', 'expected and actual'],
        say: 'The heart of a ticket is the gap between <b>期待結果</b> and <b>実際の結果</b>. Here the last day of the range is missing: 3/31 should be in, but stops at 3/30.',
        v: 'cards', d: { cols: 2, items: [
          { h: '期待結果 · expected', t: 'green', s: ['3/31の注文も含まれる', '', '', 'orders from 3/31 are included too'] },
          { h: '実際の結果 · actual', t: 'red', s: ['3/30までしか出力されない', '', '', 'only orders up to 3/30 are exported'] }],
          note: 'まで…しか〜ない = <b>only up to</b>: the end date is being treated as exclusive.' } },
      { at: ['再現率 さいげんりつ how often it happens', '発生する = occur · 再現する = reproduce'], head: ['再現率', 'さいげんりつ', '', 'reproduction rate'],
        say: 'Reproduction rate is written as <b>N回中M回</b>, “M times out of N”. 10回中3回 is 30%: an intermittent bug, so steps alone may not show it.',
        v: 'split', d: { src: '再現率', segs: [['10回中', 'じゅっかいちゅう', 'out of 10 tries', 'blue'], ['3回', 'さんかい', '3 times', 'amber'], ['再現', 'さいげん', 'reproduced', 'purple']],
          en: 'Reproduced 3 times out of 10 (' + TK_RATE + '%).', note: 'This ticket says 10回中10回: it happens every time, so it is easy to confirm.' } },
      { at: ['# Priority and severity', '優先度 ゆうせんど priority: 高 · 中 · 低', '重要度 じゅうようど severity', '致命的 · 重大 · 軽微 = critical · major · minor'], head: ['優先度と重要度', 'ゆうせんどとじゅうようど', '', 'priority and severity'],
        say: '<b>重要度</b> is how bad the bug is; <b>優先度</b> is how soon to fix it. A 軽微 (minor) typo on the home page can still get 優先度 高.',
        v: 'rows', d: { cols: ['重要度 · severity', 'meaning', 'example'], ct: ['red', 'green', 'blue'], w: '1fr 1fr 1.6fr', rows: [
          [['致命的', 'ちめいてき'], ['critical', ''], ['決済ができない', 'payments fail']],
          [['重大', 'じゅうだい'], ['major', ''], ['CSVの日付がずれる', 'wrong dates in CSV']],
          [['軽微', 'けいび'], ['minor', ''], ['ボタンの文字が切れる', 'button label cut off']]] } },
      { at: ['# Status flow', '未対応 → 対応中 → 修正済み → 確認済み → 完了'], head: ['ステータスの流れ', 'すてーたすのながれ', '', 'the status flow'],
        say: 'Tickets move through five status words. <b>済み</b> means “done”: 修正済み is “fix done”, 確認済み is “check done”.',
        v: 'chain', d: { items: TK_FLOW, on: 2, sub: '<b>修正済み</b> → the tester confirms → <b>確認済み</b>' } },
      { at: ['保留 ほりゅう = on hold', '再発 さいはつ = happened again'], head: ['保留と再発', 'ほりゅうとさいはつ', '', 'on hold and reopened'],
        say: 'Two side roads: <b>保留</b> puts a ticket on hold, and <b>再発</b> means the bug came back after the fix, so the ticket goes back to 対応中.',
        v: 'chain', d: { items: TK_FLOW, on: 1, sub: '再発 (happened again): 確認済み → back to <b>対応中</b> · 保留: on hold, no work for now' } },
      { at: ['件名 けんめい title', '期待結果 きたいけっか expected result', '実際の結果 じっさいのけっか actual result'], head: ['やってみよう', '', '', 'your turn'], wait: 5600,
        say: 'Try it: fill the field labels of a new ticket about a login bug.',
        v: 'gap', d: { items: [
          ['', '件名', '：スマホでログインボタンが押せない', '＿＿：すまほでろぐいんぼたんがおせない', 'Title: the login button cannot be tapped on phones'],
          ['', '期待結果', '：ログイン画面が開く', '＿＿：ろぐいんがめんがひらく', 'Expected: the login screen opens'],
          ['', '実際の結果', '：何も起きない', '＿＿：なにもおきない', 'Actual: nothing happens']] } }
    ]
  }));

  /* ======================= 9. Code review comments ======================= */
  var RV_TANAKA = ['田中', 'reviewer', 'purple'], RV_ME = ['Lee', 'author (you)', 'blue'];
  var rv = function (p, jp, en, tag) { return [p[0], p[1], p[2], jp, en, tag || '']; };
  var RV_C1 = rv(RV_TANAKA, '細かいですが、変数名は userCount の方が分かりやすいかもしれません。', 'Minor point: userCount might be a clearer variable name.', 'nits');
  var RV_C2 = rv(RV_TANAKA, 'ここで null チェックが漏れているため、修正をお願いします。', 'The null check is missing here, so please fix it.', '必須');
  var RV_C3 = rv(RV_TANAKA, '念のため、タイムアウトの値は設定ファイルに出した方がよいと思います。', 'Just to be safe, I think the timeout value should go in the config file.', '提案');
  S.push(lesson({
    level: 'adv', key: 'a3', id: 'tjr-review-comments', title: 'Code Review Comments', pillar: 'Collaboration', file: 'review-comments.md',
    tag: 'Japanese review comments are <b>polite on the surface</b>, so strength hides in the ending and in tags like [必須] and [nits]. Learn to read it, and to reply.',
    moral: 'Look for the tag and the ending: お願いします must be fixed, かもしれません is a suggestion',
    code: [
      '# Review comments · レビューコメント',
      'Polite surface, clear strength underneath',
      '',
      '# Strength of a comment',
      '[必須] 修正をお願いします = must fix',
      '〜した方がよいと思います = I think you should',
      '〜はいかがでしょうか = how about (suggestion)',
      '[nits] 細かいですが = minor, optional',
      '[質問] 〜でしょうか = a question',
      '',
      '# Softeners · do not over-read',
      '念のため = just to be safe',
      '〜かもしれません = may be',
      '',
      '# Replies',
      '修正しました = fixed',
      '対応しました · 対応済み = done',
      'ご指摘ありがとうございます = thanks for pointing it out',
      '今回は見送ります = skip it this time',
      '別チケットで対応します = handle it in another ticket',
      '',
      '# Approval',
      'LGTM · 承認しました = approved'
    ],
    steps: [
      { at: ['# Review comments · レビューコメント', 'Polite surface, clear strength underneath'], head: ['レビューコメント', 'れびゅーこめんと', '', 'review comments'],
        say: 'You opened a pull request; your reviewer, Tanaka, replies. Every comment sounds polite. The question is <b>how strong</b> each one is.',
        v: 'thread', d: { items: [RV_C1], fresh: 1 } },
      { at: ['# Strength of a comment', '[必須] 修正をお願いします = must fix', '〜した方がよいと思います = I think you should', '〜はいかがでしょうか = how about (suggestion)', '[nits] 細かいですが = minor, optional'],
        head: ['コメントの強さ', 'こめんとのつよさ', '', 'strength of a comment'],
        say: 'From weakest to strongest: <b>細かいですが</b> (minor), <b>いかがでしょうか</b> (how about), <b>した方がよいと思います</b> (you should), <b>修正をお願いします</b> (please fix: required).',
        v: 'ladder', d: { on: -1, items: [
          [['細かいですが、〜', 'こまかいですが', '', 'minor point: optional'], 'NIT', 'gray'],
          [['〜はいかがでしょうか', '', '', 'how about ~?'], 'IDEA', 'blue'],
          [['〜した方がよいと思います', 'したほうがよいとおもいます', '', 'I think you should ~'], 'SHOULD', 'amber'],
          [['修正をお願いします', 'しゅうせいをおねがいします', '', 'please fix this'], 'MUST', 'red']] } },
      { at: ['[必須] 修正をお願いします = must fix'], head: ['必須のコメント', 'ひっすのこめんと', '', 'a must-fix comment'],
        say: 'The second comment carries the tag <b>[必須]</b> and ends in <b>修正をお願いします</b>. Polite, but not optional: the PR will not be approved without it.',
        v: 'thread', d: { items: [RV_C1, RV_C2], fresh: 1 } },
      { at: ['[必須] 修正をお願いします = must fix'], head: ['理由と依頼', 'りゆうといらい', '', 'reason and request'],
        say: 'Split it: the problem, then <b>ため</b> (because), then the request. Japanese puts the reason <b>first</b> and the request last.',
        v: 'split', d: { segs: [['nullチェックが', 'ぬるちぇっくが', 'the null check', 'blue', 'what'], ['漏れている', 'もれている', 'is missing', 'red', 'problem'], ['ため、', '', 'because', 'gray', 'reason'],
          ['修正を', 'しゅうせいを', 'a fix', 'amber'], ['お願いします', 'おねがいします', 'please', 'red', 'request']], en: 'The null check is missing, so please fix it.' } },
      { at: ['〜した方がよいと思います = I think you should', '# Softeners · do not over-read', '念のため = just to be safe'], head: ['提案のコメント', 'ていあんのこめんと', '', 'a suggestion'],
        say: 'The third: <b>念のため</b> (just to be safe) … <b>した方がよいと思います</b> (I think you should). A real suggestion, open to discussion.',
        v: 'thread', d: { items: [RV_C1, RV_C2, RV_C3], fresh: 1 } },
      { at: ['〜かもしれません = may be', '念のため = just to be safe', '[nits] 細かいですが = minor, optional'], head: ['やわらげる言葉', 'やわらげることば', '', 'softeners'],
        say: 'Softeners make a comment gentler, not weaker. Do not ignore a 必須 comment just because it also says 念のため.',
        v: 'cards', d: { items: [
          { h: 'just to be safe', t: 'blue', s: ['念のため', 'ねんのため', '', 'a cautious extra step'] },
          { h: 'may be', t: 'purple', s: ['〜かもしれません', '', '', 'possibly, perhaps'] },
          { h: 'minor point', t: 'gray', s: ['細かいですが', 'こまかいですが', '', 'a small detail (nit)'] }] } },
      { at: ['# Replies', '修正しました = fixed', 'ご指摘ありがとうございます = thanks for pointing it out', '今回は見送ります = skip it this time', '別チケットで対応します = handle it in another ticket'], head: ['返信する', 'へんしんする', '', 'replying'],
        say: 'Your replies: fix the 必須 one and say <b>修正しました</b> with thanks. For the suggestion you may say <b>今回は見送ります</b>, with a ticket for later.',
        v: 'thread', d: { items: [
          rv(RV_ME, '修正しました。ご指摘ありがとうございます。', 'Fixed. Thank you for pointing it out.', '必須 →'),
          rv(RV_ME, '今回は見送ります。別チケットで対応します。', 'I will skip it this time and handle it in another ticket.', '提案 →'),
          rv(RV_ME, '対応しました。userCount に変更しました。', 'Done. I renamed it to userCount.', 'nits →')], fresh: 3 } },
      { at: ['# Strength of a comment', '[質問] 〜でしょうか = a question'], head: ['強さを判定', 'つよさをはんてい', '', 'judging the strength'],
        say: 'Sort four new comments by strength. Tags help, but the <b>ending</b> decides.',
        v: 'check', d: { items: [
          ['ログの出力レベルはこれで問題ないでしょうか。', 'blue', 'question', 'answer it; no change needed yet'],
          ['テストケースを追加してください。', 'red', 'must', 'a clear request: do it'],
          ['関数を分けてはいかがでしょうか。', 'purple', 'suggestion', 'consider it, then reply'],
          ['細かいですが、空行が2つあります。', 'gray', 'nit', 'quick fix, optional']] } },
      { at: ['# Approval', 'LGTM · 承認しました = approved'], head: ['承認', 'しょうにん', '', 'approval'],
        say: 'Once the 必須 fix is in, Tanaka approves: <b>承認しました</b>. Many Japanese teams also write the English LGTM.',
        v: 'thread', d: { items: [
          rv(RV_ME, '修正しました。ご確認をお願いします。', 'Fixed. Could you take another look?', ''),
          rv(RV_TANAKA, '確認しました。LGTMです！承認しました。', 'Checked. LGTM! Approved.', '承認')], fresh: 1 } }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'tjr-spec-rules': {
      facts: [['〜すること · 〜しないこと', 'must · must not'], ['〜とする', 'shall be (a decision)'], ['以上 · 以下', 'n or more · n or less: the number is included'],
        ['未満 · 超', 'under n · over n: the number is left out'], ['ただし · 除く · 限る', 'however · excluding · only']],
      pitfalls: ['Writing “less than 64” for 64以下: it is “64 or less”, so 64 must pass.', 'Missing the ただし line that cancels part of the rule above it.',
        'Treating 〜が望ましい as a requirement: it is only “desirable”, so do not fail a release on it.'],
      uses: ['Turning a Japanese 仕様書 into test cases.', 'Checking a vendor’s delivered system against the spec.', 'Asking precise questions when a spec is unclear: 「64文字ちょうどは可ですか？」'],
      interview: [{ q: 'The spec says 「数量は1以上100未満とすること」. Which values do you test?', a: '0 (fail), 1 (pass, 以上 includes 1), 99 (pass) and 100 (fail, 未満 leaves out 100): the edges and one step outside each.' }]
    },
    'tjr-bug-tickets': {
      facts: [['再現手順', 'steps to reproduce'], ['期待結果 · 実際の結果', 'expected result · actual result'], ['再現率 N回中M回', 'reproduced M times out of N'],
        ['重要度 · 優先度', 'severity · priority'], ['未対応 → 対応中 → 修正済み → 確認済み → 完了', 'open → in progress → fixed → verified → closed']],
      pitfalls: ['Mixing up 修正済み (fixed by the developer) and 確認済み (checked by the tester).', 'Reading 優先度 低 as “not a bug”: it is a bug that can wait.',
        'Skipping 発生環境: many bugs only occur in 本番 (production) or on one browser.'],
      uses: ['Triaging tickets from a Japanese client or QA team.', 'Writing tickets in the format a Japanese team expects.', 'Reporting progress with the right status word in a stand-up.'],
      interview: [{ q: 'A ticket says 再現率: 10回中2回. How do you approach it?', a: 'It is intermittent (20%). Collect logs and the exact environment, run the steps many times, and look for timing or data conditions rather than expecting one run to show it.' }]
    },
    'tjr-review-comments': {
      facts: [['[必須] · 修正をお願いします', 'must fix'], ['〜した方がよいと思います', 'I think you should'], ['〜はいかがでしょうか', 'how about (a suggestion)'],
        ['修正しました · 対応しました', 'fixed · done'], ['承認しました · LGTM', 'approved']],
      pitfalls: ['Treating every polite comment as optional: お願いします at the end is a request.', 'Replying only 「はい」: say what you did (修正しました) or why you will not (今回は見送ります).',
        'Over-reading softeners: 念のため and かもしれません soften tone, not the need.'],
      uses: ['Code review on a Japanese team, in GitHub or GitLab.', 'Answering review comments from a Japanese client on delivered code.', 'Writing your own review comments with the right strength.'],
      interview: [{ q: 'How would you decline a review suggestion politely in Japanese?', a: 'Thank them, give the reason and a plan: 「ご提案ありがとうございます。今回は見送り、別チケットで対応します。」' }]
    }
  });
})();
