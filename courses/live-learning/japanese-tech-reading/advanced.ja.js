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
    must: ['〜すること suru koto', 'green', 'must：必須の要件'],
    not: ['〜しないこと shinai koto', 'red', 'must not：禁止'],
    ge: ['以上 ijō', 'purple', '8 以上（8 は可）'],
    le: ['以下 ika', 'purple', '64 以下（64 は可）'],
    but: ['ただし tadashi', 'amber', 'however：例外が続く'],
    ex: ['除く nozoku', 'amber', 'excluding：これはルールの対象外']
  };
  var spDoc = function (on) { return { kind: '仕様書 · Sorano Cloud', title: '3.2 パスワード要件', lines: SP_LINES, keys: SP_KEYS, on: on }; };
  S.push(lesson({
    level: 'adv', key: 'a1', id: 'tjr-spec-rules', title: '仕様書の言葉と境界値', pillar: '仕様', file: 'spec-language.md',
    tag: '日本語の仕様書は<b>必須</b>と<b>禁止</b>に決まった文末を使い、<b>境界</b>には四つの言葉を使います。一つ読み違えるとテストが間違います。',
    moral: '文末が強さを決める。以上 と 以下 はその数を含み、未満 と 超 は含まない',
    code: [
      '# 仕様書の文',
      '仕様書は強さの決まった文末を使う',
      '',
      '# 要件の文末',
      '〜すること = must',
      '〜しないこと = must not',
      '〜とする = shall be (a decision)',
      '〜が望ましい = should (desirable)',
      '',
      '# 例外と条件',
      '〜場合 ばあい = if, when',
      'ただし = however (an exception follows)',
      '〜を除く のぞく = excluding',
      '〜に限る かぎる = only',
      '',
      '# 境界',
      '以上 いじょう = n or more (≥)',
      '以下 いか = n or less (≤)',
      '未満 みまん = under n (<)',
      '超 ちょう = over n (>)',
      '',
      '# テストする',
      '境界の値そのものをテストする'
    ],
    steps: [
      { at: ['# 仕様書の文', '仕様書は強さの決まった文末を使う'], head: ['仕様書', 'しようしょ', '', 'a specification'],
        say: '架空の仕様書のパスワード要件です。法律の文のように、短い文がそれぞれ強さを決める<b>決まった形</b>で終わります。',
        v: 'doc', d: spDoc([]) },
      { at: ['# 要件の文末', '〜すること = must', '〜しないこと = must not', '〜とする = shall be (a decision)', '〜が望ましい = should (desirable)'], head: ['文末の強さ', 'ぶんまつのつよさ', '', 'strength of the ending'],
        say: '仕様書の文末はドキュメントより厳格です。<b>〜すること</b> は絶対の「must」、<b>〜しないこと</b> は絶対の「must not」、<b>〜が望ましい</b> は「should」にすぎません。',
        v: 'ladder', d: { on: 2, items: [
          [['〜が望ましい', 'がのぞましい', '', 'it is desirable: should'], 'SHOULD', 'blue'],
          [['〜とする', '', '', 'shall be: a decision'], 'SHALL', 'purple'],
          [['〜すること', '', '', 'must do'], 'MUST', 'green'],
          [['〜しないこと', '', '', 'must not do'], 'MUST NOT', 'red']] } },
      { at: ['〜すること = must', '〜しないこと = must not'], head: ['要件を見つける', 'ようけんをみつける', '', 'finding the requirements'],
        say: '文末に印を付けましょう：<b>必須</b>が二つ（8〜64文字、英字と数字）、<b>禁止</b>が一つ（ユーザーIDと同じにしない）。',
        v: 'doc', d: spDoc(['must', 'not']) },
      { at: ['# 境界', '以上 いじょう = n or more (≥)', '超 ちょう = over n (>)'], head: ['以上と超', 'いじょうとちょう', '', 'or more vs over'],
        say: '境界がテストケースを決めます。<b>8以上</b> は 8 を含みます (●)。<b>8超</b>（8を超える）は 8 のすぐ上から始まります (○)。',
        v: 'line', d: { min: 4, max: 12, ticks: [4, 6, 8, 10, 12],
          ranges: [[8, 12, true, null, 'green', '8以上 · 8 or more'], [8, 12, false, null, 'amber', '8超 · over 8']],
          marks: [[8, 'purple', '8: 以上 ✓ · 超 ✗']], note: '● 境界を含む · ○ 境界を含まない' } },
      { at: ['以下 いか = n or less (≤)', '未満 みまん = under n (<)'], head: ['以下と未満', 'いかとみまん', '', 'or less vs under'],
        say: '反対側も同じです：<b>64以下</b> は 64 を含み、<b>64未満</b> は 63 までです。年齢のルールも同様で、18歳未満 は 17歳以下です。',
        v: 'line', d: { min: 60, max: 68, ticks: [60, 62, 64, 66, 68],
          ranges: [[60, 64, null, true, 'green', '64以下 · 64 or less'], [60, 64, null, false, 'amber', '64未満 · under 64']],
          marks: [[64, 'purple', '64: 以下 ✓ · 未満 ✗']], note: '以上 · 以下 はその数を含み、未満 · 超 は含まない' } },
      { at: ['# テストする', '境界の値そのものをテストする'], head: ['境界値テスト', 'きょうかいちてすと', '', 'boundary testing'],
        say: 'つまり 8以上64以下 には四つのテストが必要です：<b>7</b> と <b>65</b> は不合格、<b>8</b> と <b>64</b> は合格。境界そのものと、一つ外側をテストします。',
        v: 'rows', d: { cols: ['長さ', '8以上?', '64以下?', '結果'], ct: ['blue', 'purple', 'purple', 'green'], w: '1fr 1fr 1fr 1.2fr', on: [1, 2],
          rows: PW_TEST.map(function (v, k) { return [[v + '文字', v + ' characters'], B.ijo(v, PW_MIN) ? '✓' : '✗', B.ika(v, PW_MAX) ? '✓' : '✗', [PW_RES[k] ? '✓ 合格' : '✗ 不合格', v === 7 || v === 65 ? '一つ外側' : '境界そのもの']]; }),
          note: '境界の 8 と 64 は<b>合格</b>、7 と 65 は<b>不合格</b>でなければなりません。' } },
      { at: ['# 例外と条件', '〜場合 ばあい = if, when', 'ただし = however (an exception follows)', '〜を除く のぞく = excluding', '〜に限る かぎる = only'], head: ['例外と条件', 'れいがいとじょうけん', '', 'exceptions and conditions'],
        say: '四つの言葉がルールを絞り込みます：<b>場合</b> (if)、<b>ただし</b> (however)、<b>除く</b> (excluding)、<b>限る</b> (only)。ただし で始まる文は、直前の文を修正します。',
        v: 'rows', d: { cols: ['言葉', '意味', '例'], ct: ['amber', 'green', 'blue'], w: '0.9fr 1fr 1.6fr', rows: [
          [['〜場合', 'ばあい'], ['if · when', ''], ['エラーの場合', 'if there is an error']],
          [['ただし', ''], ['however', ''], ['ただし、土日を除く', 'except weekends']],
          [['〜を除く', 'をのぞく'], ['excluding', ''], ['管理者を除く', 'admins excluded']],
          [['〜に限る', 'にかぎる'], ['only', ''], ['社内利用に限る', 'internal use only']]] } },
      { at: ['ただし = however (an exception follows)', '〜を除く のぞく = excluding'], head: ['ただし書き', 'ただしがき', '', 'the proviso'],
        say: '最後の行は<b>ただし書き</b>です：管理者が発行する初期パスワードはルールの対象外。入力チェックにもこの例外が必要です。',
        v: 'split', d: { src: '3.2 · 4行目', segs: [['ただし、', '', 'however', 'amber', 'exception'], ['管理者が発行する', 'かんりしゃがはっこうする', 'issued by an admin', 'blue', 'which'],
          ['初期パスワードを', 'しょきぱすわーどを', 'initial passwords', 'blue', 'what'], ['除く', 'のぞく', 'are excluded', 'amber', 'rule']], en: 'However, initial passwords issued by an administrator are excluded.' } },
      { at: ['以上 いじょう = n or more (≥)', '未満 みまん = under n (<)', '境界の値そのものをテストする'], head: ['やってみよう', '', '', 'your turn'], wait: 5600,
        say: 'やってみよう：仕様は <b>1以上100未満</b> です。どの値が合格しますか？',
        v: 'check', d: { h: '数量は1以上100未満とすること。', items: RG_TEST.map(function (v, k) {
          return [String(v), RG_RES[k] ? 'green' : 'red', RG_RES[k] ? '✓ 合格' : '✗ 不合格', v === 0 ? '1 より小さい' : v === 1 ? '以上 は 1 を含む' : v === 99 ? '最大の値' : '未満 は 100 を含まない'];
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
    f1: ['件名 kenmei', 'blue', 'title：何が悪いかを1行で'],
    f2: ['再現手順 saigen tejun', 'purple', 'steps to reproduce'],
    f3: ['期待結果 kitai kekka', 'green', 'expected result'],
    f4: ['実際の結果 jissai no kekka', 'red', 'actual result'],
    f5: ['発生環境 hassei kankyō', 'gray', 'environment'],
    f6: ['再現率 saigenritsu', 'amber', '再現する頻度']
  };
  var tkDoc = function (on) { return { kind: 'チケット #482 · 不具合', title: '【不具合】CSV出力で日付が1日ずれる', lines: TK_LINES, keys: TK_KEYS, on: on }; };
  var TK_FLOW = [['未対応', 'みたいおう', 'open', 'gray'], ['対応中', 'たいおうちゅう', 'in progress', 'blue'], ['修正済み', 'しゅうせいずみ', 'fixed', 'purple'],
    ['確認済み', 'かくにんずみ', 'verified', 'green'], ['完了', 'かんりょう', 'closed', 'green']];
  S.push(lesson({
    level: 'adv', key: 'a2', id: 'tjr-bug-tickets', title: 'バグチケットを読む', pillar: 'チケット', file: 'bug-tickets.md',
    tag: '日本語の不具合チケットも、英語と同じ<b>決まった項目</b>を使います。ラベルと状態の言葉を覚えれば、日本語で切り分けができます。',
    moral: 'ラベルを読み、期待結果と実際の結果を比べ、状態の言葉を追いましょう',
    code: [
      '# 不具合チケット',
      '英語のチケットと同じ項目を、決まった言葉で書く',
      '',
      '# チケットの項目',
      '件名 けんめい title',
      '再現手順 さいげんてじゅん steps to reproduce',
      '期待結果 きたいけっか expected result',
      '実際の結果 じっさいのけっか actual result',
      '発生環境 はっせいかんきょう environment',
      '再現率 さいげんりつ how often it happens',
      '',
      '# 優先度と重要度',
      '優先度 ゆうせんど priority: 高 · 中 · 低',
      '重要度 じゅうようど severity',
      '致命的 · 重大 · 軽微 = critical · major · minor',
      '',
      '# ステータスの流れ',
      '未対応 → 対応中 → 修正済み → 確認済み → 完了',
      '保留 ほりゅう = on hold',
      '再発 さいはつ = happened again',
      '',
      '# 便利な動詞',
      '発生する = occur · 再現する = reproduce',
      'ずれる = be off, shift'
    ],
    steps: [
      { at: ['# 不具合チケット', '英語のチケットと同じ項目を、決まった言葉で書く'], head: ['不具合チケット', 'ふぐあいちけっと', '', 'a bug ticket'],
        say: '架空の受注システムのバグチケットです。先頭の 【不具合】 が<b>バグ</b>の印です。左側のラベルはいつも同じです。',
        v: 'doc', d: tkDoc([]) },
      { at: ['# チケットの項目', '件名 けんめい title', '再現手順 さいげんてじゅん steps to reproduce', '期待結果 きたいけっか expected result', '実際の結果 じっさいのけっか actual result', '発生環境 はっせいかんきょう environment', '再現率 さいげんりつ how often it happens'],
        head: ['項目を読む', 'こうもくをよむ', '', 'reading the fields'],
        say: '各ラベルは知っている項目に対応します：件名、<b>再現手順</b>、<b>期待結果</b>、<b>実際の結果</b>、発生環境、再現率。',
        v: 'doc', d: tkDoc(['f2', 'f3', 'f4', 'f6']) },
      { at: ['ずれる = be off, shift'], head: ['件名を読む', 'けんめいをよむ', '', 'reading the title'],
        say: '件名を分解すると：CSV出力で、日付が1日<b>ずれる</b>。ずれる は「位置がずれる」という意味で、日付やタイムゾーンの典型的なバグです。',
        v: 'split', d: { src: '件名', segs: [['CSV出力で', 'しーえすぶいしゅつりょくで', 'in CSV export', 'blue', 'where'], ['日付が', 'ひづけが', 'the date', 'purple', 'what'], ['1日', 'いちにち', 'by one day', 'amber', 'how much'], ['ずれる', '', 'is off', 'red', 'problem']],
          en: 'Dates are off by one day in CSV export.' } },
      { at: ['期待結果 きたいけっか expected result', '実際の結果 じっさいのけっか actual result'], head: ['期待と実際', 'きたいとじっさい', '', 'expected and actual'],
        say: 'チケットの核心は <b>期待結果</b> と <b>実際の結果</b> の差です。ここでは期間の最終日が抜けています。3/31 が入るはずが、3/30 で止まっています。',
        v: 'cards', d: { cols: 2, items: [
          { h: '期待結果 · expected', t: 'green', s: ['3/31の注文も含まれる', '', '', 'orders from 3/31 are included too'] },
          { h: '実際の結果 · actual', t: 'red', s: ['3/30までしか出力されない', '', '', 'only orders up to 3/30 are exported'] }],
          note: 'まで…しか〜ない = <b>〜までしか</b>：終了日が含まれない扱いになっています。' } },
      { at: ['再現率 さいげんりつ how often it happens', '発生する = occur · 再現する = reproduce'], head: ['再現率', 'さいげんりつ', '', 'reproduction rate'],
        say: '再現率は <b>N回中M回</b> と書きます。10回中3回 は 30%：たまにしか起きないバグなので、手順どおりでも再現しないことがあります。',
        v: 'split', d: { src: '再現率', segs: [['10回中', 'じゅっかいちゅう', 'out of 10 tries', 'blue'], ['3回', 'さんかい', '3 times', 'amber'], ['再現', 'さいげん', 'reproduced', 'purple']],
          en: '10回中3回再現 (' + TK_RATE + '%).', note: 'このチケットは 10回中10回：毎回起きるので、確認は簡単です。' } },
      { at: ['# 優先度と重要度', '優先度 ゆうせんど priority: 高 · 中 · 低', '重要度 じゅうようど severity', '致命的 · 重大 · 軽微 = critical · major · minor'], head: ['優先度と重要度', 'ゆうせんどとじゅうようど', '', 'priority and severity'],
        say: '<b>重要度</b> はバグの深刻さ、<b>優先度</b> は直す早さです。トップページの 軽微 な誤字でも 優先度 高 になることがあります。',
        v: 'rows', d: { cols: ['重要度 · severity', '意味', '例'], ct: ['red', 'green', 'blue'], w: '1fr 1fr 1.6fr', rows: [
          [['致命的', 'ちめいてき'], ['critical', ''], ['決済ができない', 'payments fail']],
          [['重大', 'じゅうだい'], ['major', ''], ['CSVの日付がずれる', 'wrong dates in CSV']],
          [['軽微', 'けいび'], ['minor', ''], ['ボタンの文字が切れる', 'button label cut off']]] } },
      { at: ['# ステータスの流れ', '未対応 → 対応中 → 修正済み → 確認済み → 完了'], head: ['ステータスの流れ', 'すてーたすのながれ', '', 'the status flow'],
        say: 'チケットは五つの状態の言葉を進みます。<b>済み</b> は「終わった」：修正済み は「修正が終わった」、確認済み は「確認が終わった」です。',
        v: 'chain', d: { items: TK_FLOW, on: 2, sub: '<b>修正済み</b> → テスト担当が確認 → <b>確認済み</b>' } },
      { at: ['保留 ほりゅう = on hold', '再発 さいはつ = happened again'], head: ['保留と再発', 'ほりゅうとさいはつ', '', 'on hold and reopened'],
        say: '二つの脇道：<b>保留</b> はチケットを一時停止し、<b>再発</b> は修正後にバグが戻ったことで、チケットは 対応中 に戻ります。',
        v: 'chain', d: { items: TK_FLOW, on: 1, sub: '再発：確認済み → <b>対応中</b> に戻る · 保留：一時停止、今は作業しない' } },
      { at: ['件名 けんめい title', '期待結果 きたいけっか expected result', '実際の結果 じっさいのけっか actual result'], head: ['やってみよう', '', '', 'your turn'], wait: 5600,
        say: 'やってみよう：ログインのバグについての新しいチケットに、項目のラベルを入れましょう。',
        v: 'gap', d: { items: [
          ['', '件名', '：スマホでログインボタンが押せない', '＿＿：すまほでろぐいんぼたんがおせない', 'Title: the login button cannot be tapped on phones'],
          ['', '期待結果', '：ログイン画面が開く', '＿＿：ろぐいんがめんがひらく', 'Expected: the login screen opens'],
          ['', '実際の結果', '：何も起きない', '＿＿：なにもおきない', 'Actual: nothing happens']] } }
    ]
  }));

  /* ======================= 9. Code review comments ======================= */
  var RV_TANAKA = ['田中', 'reviewer', 'purple'], RV_ME = ['Lee', '作成者（あなた）', 'blue'];
  var rv = function (p, jp, en, tag) { return [p[0], p[1], p[2], jp, en, tag || '']; };
  var RV_C1 = rv(RV_TANAKA, '細かいですが、変数名は userCount の方が分かりやすいかもしれません。', 'Minor point: userCount might be a clearer variable name.', 'nits');
  var RV_C2 = rv(RV_TANAKA, 'ここで null チェックが漏れているため、修正をお願いします。', 'The null check is missing here, so please fix it.', '必須');
  var RV_C3 = rv(RV_TANAKA, '念のため、タイムアウトの値は設定ファイルに出した方がよいと思います。', 'Just to be safe, I think the timeout value should go in the config file.', '提案');
  S.push(lesson({
    level: 'adv', key: 'a3', id: 'tjr-review-comments', title: 'コードレビューのコメント', pillar: '協働', file: 'review-comments.md',
    tag: '日本語のレビューコメントは<b>表面上は丁寧</b>なので、強さは文末と [必須] や [nits] のようなタグに隠れています。読み方と返し方を身につけましょう。',
    moral: 'タグと文末を見ましょう：お願いします は直すべきもの、かもしれません は提案です',
    code: [
      '# レビューコメント',
      '表面は丁寧、強さは奥にはっきりある',
      '',
      '# コメントの強さ',
      '[必須] 修正をお願いします = must fix',
      '〜した方がよいと思います = I think you should',
      '〜はいかがでしょうか = how about (suggestion)',
      '[nits] 細かいですが = minor, optional',
      '[質問] 〜でしょうか = a question',
      '',
      '# やわらげる言葉 · 読みすぎない',
      '念のため = just to be safe',
      '〜かもしれません = may be',
      '',
      '# 返信',
      '修正しました = fixed',
      '対応しました · 対応済み = done',
      'ご指摘ありがとうございます = thanks for pointing it out',
      '今回は見送ります = skip it this time',
      '別チケットで対応します = handle it in another ticket',
      '',
      '# 承認',
      'LGTM · 承認しました = approved'
    ],
    steps: [
      { at: ['# レビューコメント', '表面は丁寧、強さは奥にはっきりある'], head: ['レビューコメント', 'れびゅーこめんと', '', 'review comments'],
        say: 'あなたがプルリクエストを出し、レビュアーの田中さんが返信しました。どのコメントも丁寧に聞こえます。問題はそれぞれが<b>どれくらい強いか</b>です。',
        v: 'thread', d: { items: [RV_C1], fresh: 1 } },
      { at: ['# コメントの強さ', '[必須] 修正をお願いします = must fix', '〜した方がよいと思います = I think you should', '〜はいかがでしょうか = how about (suggestion)', '[nits] 細かいですが = minor, optional'],
        head: ['コメントの強さ', 'こめんとのつよさ', '', 'strength of a comment'],
        say: '弱い順に：<b>細かいですが</b>（軽微）、<b>いかがでしょうか</b>（提案）、<b>した方がよいと思います</b>（推奨）、<b>修正をお願いします</b>（修正依頼：必須）。',
        v: 'ladder', d: { on: -1, items: [
          [['細かいですが、〜', 'こまかいですが', '', 'minor point: optional'], 'NIT', 'gray'],
          [['〜はいかがでしょうか', '', '', 'how about ~?'], 'IDEA', 'blue'],
          [['〜した方がよいと思います', 'したほうがよいとおもいます', '', 'I think you should ~'], 'SHOULD', 'amber'],
          [['修正をお願いします', 'しゅうせいをおねがいします', '', 'please fix this'], 'MUST', 'red']] } },
      { at: ['[必須] 修正をお願いします = must fix'], head: ['必須のコメント', 'ひっすのこめんと', '', 'a must-fix comment'],
        say: '2つ目のコメントには <b>[必須]</b> タグが付き、<b>修正をお願いします</b> で終わります。丁寧ですが任意ではありません。直さないと PR は承認されません。',
        v: 'thread', d: { items: [RV_C1, RV_C2], fresh: 1 } },
      { at: ['[必須] 修正をお願いします = must fix'], head: ['理由と依頼', 'りゆうといらい', '', 'reason and request'],
        say: '分解すると：問題、<b>ため</b>（理由）、そして依頼。日本語は理由を<b>先に</b>、依頼を最後に置きます。',
        v: 'split', d: { segs: [['nullチェックが', 'ぬるちぇっくが', 'the null check', 'blue', 'what'], ['漏れている', 'もれている', 'is missing', 'red', 'problem'], ['ため、', '', 'because', 'gray', 'reason'],
          ['修正を', 'しゅうせいを', 'a fix', 'amber'], ['お願いします', 'おねがいします', 'please', 'red', 'request']], en: 'The null check is missing, so please fix it.' } },
      { at: ['〜した方がよいと思います = I think you should', '# やわらげる言葉 · 読みすぎない', '念のため = just to be safe'], head: ['提案のコメント', 'ていあんのこめんと', '', 'a suggestion'],
        say: '3つ目：<b>念のため</b> … <b>した方がよいと思います</b>。議論の余地がある、本当の提案です。',
        v: 'thread', d: { items: [RV_C1, RV_C2, RV_C3], fresh: 1 } },
      { at: ['〜かもしれません = may be', '念のため = just to be safe', '[nits] 細かいですが = minor, optional'], head: ['やわらげる言葉', 'やわらげることば', '', 'softeners'],
        say: 'やわらげる言葉はコメントを優しくするだけで、弱くはしません。念のため と書いてあっても 必須 のコメントを無視してはいけません。',
        v: 'cards', d: { items: [
          { h: 'just to be safe', t: 'blue', s: ['念のため', 'ねんのため', '', 'a cautious extra step'] },
          { h: 'may be', t: 'purple', s: ['〜かもしれません', '', '', 'possibly, perhaps'] },
          { h: 'minor point', t: 'gray', s: ['細かいですが', 'こまかいですが', '', 'a small detail (nit)'] }] } },
      { at: ['# 返信', '修正しました = fixed', 'ご指摘ありがとうございます = thanks for pointing it out', '今回は見送ります = skip it this time', '別チケットで対応します = handle it in another ticket'], head: ['返信する', 'へんしんする', '', 'replying'],
        say: 'あなたの返信：必須 のものは直して、お礼とともに <b>修正しました</b> と書きます。提案には <b>今回は見送ります</b> と返し、後で対応するチケットを作ってもかまいません。',
        v: 'thread', d: { items: [
          rv(RV_ME, '修正しました。ご指摘ありがとうございます。', 'Fixed. Thank you for pointing it out.', '必須 →'),
          rv(RV_ME, '今回は見送ります。別チケットで対応します。', 'I will skip it this time and handle it in another ticket.', '提案 →'),
          rv(RV_ME, '対応しました。userCount に変更しました。', 'Done. I renamed it to userCount.', 'nits →')], fresh: 3 } },
      { at: ['# コメントの強さ', '[質問] 〜でしょうか = a question'], head: ['強さを判定', 'つよさをはんてい', '', 'judging the strength'],
        say: '新しい四つのコメントを強さで分けましょう。タグも参考になりますが、決め手は<b>文末</b>です。',
        v: 'check', d: { items: [
          ['ログの出力レベルはこれで問題ないでしょうか。', 'blue', 'question', '回答する。まだ変更は不要'],
          ['テストケースを追加してください。', 'red', 'must', 'はっきりした依頼：対応する'],
          ['関数を分けてはいかがでしょうか。', 'purple', 'suggestion', '検討してから返信する'],
          ['細かいですが、空行が2つあります。', 'gray', 'nit', 'すぐ直せる、任意']] } },
      { at: ['# 承認', 'LGTM · 承認しました = approved'], head: ['承認', 'しょうにん', '', 'approval'],
        say: '必須 の修正が入ると、田中さんが承認します：<b>承認しました</b>。英語の LGTM を使う日本のチームも多いです。',
        v: 'thread', d: { items: [
          rv(RV_ME, '修正しました。ご確認をお願いします。', 'Fixed. Could you take another look?', ''),
          rv(RV_TANAKA, '確認しました。LGTMです！承認しました。', 'Checked. LGTM! Approved.', '承認')], fresh: 1 } }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'tjr-spec-rules': {
      facts: [['〜すること · 〜しないこと', '〜すること · 〜しないこと = must · must not'], ['〜とする', '〜とする（決定事項）'], ['以上 · 以下', 'n 以上 · n 以下：その数を含む'],
        ['未満 · 超', 'n 未満 · n 超：その数を含まない'], ['ただし · 除く · 限る', 'ただし · 除く · 限る = however · excluding · only']],
      pitfalls: ['64以下 を「64 より小さい」と書くこと。「64 以下」なので 64 は合格でなければなりません。', '上のルールの一部を打ち消す ただし の行を見落とすこと。',
        '〜が望ましい を必須要件として扱うこと。「望ましい」だけなので、それを理由にリリースを止めないこと。'],
      uses: ['日本語の 仕様書 をテストケースに落とし込む。', 'ベンダーが納品したシステムを仕様と照合する。', '仕様が不明確なときに正確に質問する：「64文字ちょうどは可ですか？」'],
      interview: [{ q: '仕様に「数量は1以上100未満とすること」とあります。どの値をテストしますか？', a: '0（不合格）、1（合格、以上 は 1 を含む）、99（合格）、100（不合格、未満 は 100 を含まない）。境界と、それぞれの一つ外側です。' }]
    },
    'tjr-bug-tickets': {
      facts: [['再現手順', 'steps to reproduce'], ['期待結果 · 実際の結果', '期待結果 · 実際の結果'], ['再現率 N回中M回', 'N回中M回再現した'],
        ['重要度 · 優先度', '重要度 · 優先度'], ['未対応 → 対応中 → 修正済み → 確認済み → 完了', '未対応 → 対応中 → 修正済み → 確認済み → 完了']],
      pitfalls: ['修正済み（開発者が修正）と 確認済み（テスト担当が確認）を混同すること。', '優先度 低 を「バグではない」と読むこと。後回しにできるバグです。',
        '発生環境 を飛ばすこと。本番 や特定のブラウザでしか起きないバグも多くあります。'],
      uses: ['日本の顧客や QA チームからのチケットを切り分ける。', '日本のチームが期待する形式でチケットを書く。', '朝会で正しい状態の言葉を使って進捗を報告する。'],
      interview: [{ q: 'チケットに 再現率：10回中2回 とあります。どう取り組みますか？', a: 'たまにしか起きません（20%）。ログと正確な環境を集め、手順を何度も実行し、1回で再現すると期待せずにタイミングやデータの条件を探します。' }]
    },
    'tjr-review-comments': {
      facts: [['[必須] · 修正をお願いします', 'must fix'], ['〜した方がよいと思います', '〜した方がよいと思います (I think you should)'], ['〜はいかがでしょうか', '〜はいかがでしょうか（提案）'],
        ['修正しました · 対応しました', '修正しました · 対応しました = fixed · done'], ['承認しました · LGTM', '承認']],
      pitfalls: ['丁寧なコメントをすべて任意だと思うこと。文末の お願いします は依頼です。', '「はい」だけで返すこと。何をしたか（修正しました）、またはしない理由（今回は見送ります）を書きましょう。',
        'やわらげる言葉を読みすぎること。念のため や かもしれません は口調をやわらげるだけで、必要性は変わりません。'],
      uses: ['日本のチームでの GitHub や GitLab のコードレビュー。', '納品したコードへの日本の顧客からのレビューコメントに答える。', '適切な強さで自分のレビューコメントを書く。'],
      interview: [{ q: 'レビューの提案を日本語で丁寧に断るには、どう書きますか？', a: 'お礼を言い、理由と今後の予定を伝えます：「ご提案ありがとうございます。今回は見送り、別チケットで対応します。」' }]
    }
  });
})();
