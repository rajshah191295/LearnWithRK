/* English Writing for Engineers track: Intermediate lessons (level 'mid'): pull request descriptions,
 * bug reports, numbers / dates / time zones. Uses the scene engine window.EWR from core.js.
 * Example texts on stage are English on purpose and stay English in the Japanese page.
 * All people, companies and figures are fictional examples. CSS: intermediate.css (prefix ewr-). */
(function () {
  'use strict';
  var E = window.EWR;
  var S = [];

  /* ======================= 4. Pull request descriptions ======================= */
  /* reviewer questions and the PR section that answers each one */
  var PRQ = [
    ['何が変わる?', 0],
    ['なぜ必要?', 1],
    ['どうテストした?', 2],
    ['何が壊れうる? どう戻す?', 3],
    ['どこから読めばいい?', 4]
  ];
  var PRS = [
    ['Summary', 'Stop the payment webhook from retrying forever: max 5 tries, then park the event.'],
    ['Why', 'TCK-3150: one bad event was retried 18,000 times last week and slowed the queue.'],
    ['Testing', '6 new unit tests; replayed 200 staging events: 0 duplicates, 0 lost.'],
    ['Risk · rollback', 'Parked events need a manual replay. Rollback: revert this PR, no data change.'],
    ['Review guide', 'Start with webhook/retry.py (40 lines). The rest is tests.']
  ];
  var PR_T0 = 'Update', PR_T1 = 'Add retry limit to payment webhook (TCK-3150)';
  E.check(PRQ.length === 5 && PRS.length === 5 && PRQ.every(function (q) { return q[1] < PRS.length; }), 'pr-description');
  var prOpen = function (k) { return PRQ.filter(function (q) { return q[1] >= k; }).length; };   /* open questions after k sections */
  E.check(prOpen(0) === 5 && prOpen(5) === 0, 'pr-description');
  var prStep = function (k) {   /* state after k sections are written */
    var cls = {}, text = { 'ewr-m1-n': String(prOpen(k)) }, on = [];
    PRS.forEach(function (s, j) { if (j < k) on.push('ewr-m1-s' + j); cls['ewr-m1-s' + j] = j === k - 1 ? 'ewr-hl' : ''; });
    PRQ.forEach(function (q, j) { cls['ewr-m1-q' + j] = q[1] < k ? 'ewr-ok ewr-done' : ''; });
    return { on: on.join(' '), cls: cls, text: text, css: { 'ewr-m1-mq-f': { width: E.pct(prOpen(k), 5) } } };
  };
  var mix = function (base, st) { Object.keys(st).forEach(function (k) { base[k] = st[k]; }); return base; };
  S.push(E.scene({
    level: 'mid', id: 'ewr-pr-description', title: 'プルリクエストの説明', pillar: 'プルリクエスト', file: 'pr-description.md',
    tag: 'PR の説明は、レビュアーの質問に<b>聞かれる前に</b>答えます: 何を、なぜ、どうテストしたか、何が壊れうるか、どこから読むか。',
    notes: [
      '# レビュアーがあなたの PR を開く',
      '持ち時間は 10 分、前提知識なし',
      '答えが 1 つ欠けるごと = コメント 1 つと待ち時間',
      '',
      '# タイトル: 動詞 + 何を + チケット',
      'Add retry limit to payment webhook (TCK-3150)',
      '',
      '# 質問に答えるセクション',
      'Summary: 何が変わるかを 1〜2 行で',
      'Why: 問題を数字とリンクで',
      'Testing: 何を実行し、結果はどうだったか',
      'Risk · rollback: 何が壊れうるか、どう戻すか',
      'Review guide: どこから読めばいいか',
      '',
      '# 習慣にする',
      'セクションを PR テンプレートとして保存',
      '(GitHub: .github/pull_request_template.md)',
      'PR の目的を 1 つにすれば説明は短く済む'
    ],
    ids: 'ewr-m1-pr ewr-m1-rv ewr-m1-s0 ewr-m1-s1 ewr-m1-s2 ewr-m1-s3 ewr-m1-s4 ewr-m1-tpl ewr-m1-moral',
    html:
      E.win('ewr-m1-pr', 20, 16, 470, 370, 'Pull request #482',
        '<div class="ewr-prt" id="ewr-m1-tt">' + PR_T0 + '</div>' +
        PRS.map(function (s, j) { return '<div class="ewr-ln ewr-sec hidden" id="ewr-m1-s' + j + '"><b>' + s[0] + '</b><span>' + s[1] + '</span></div>'; }).join(''), 'blue') +
      E.card('ewr-m1-rv', 510, 16, 270, 'レビュアーの質問',
        PRQ.map(function (q, j) { return '<div class="ewr-ln ewr-q" id="ewr-m1-q' + j + '">' + q[0] + '</div>'; }).join('') +
        E.meter('ewr-m1-mq', '未回答の質問', '<span id="ewr-m1-n">5</span>', 'amber'), 'amber') +
      E.tag('ewr-m1-tpl', 510, 300, '<b>PR テンプレート</b>として保存: すべての PR がこの 5 つの見出しから始まる', 'purple', 270) +
      E.moral('ewr-m1-moral', 'レビューの質問には聞かれる前に答える'),
    steps: [
      { line: [0, 1, 2], say: 'タイトルが <b>“Update”</b> で説明が空の PR。レビュアーはコードを読む前から<b>5 つの質問</b>を抱えています。',
        only: 'ewr-m1-pr ewr-m1-rv', css: { 'ewr-m1-mq-f': { width: '100%' } }, text: { 'ewr-m1-n': '5' } },
      { line: [4, 5], say: 'まずタイトル: <b>動詞 + 何を + チケット</b>。一覧や通知で人が目にするのはここです。',
        text: { 'ewr-m1-tt': PR_T1 }, cls: { 'ewr-m1-tt': 'ewr-ok' }, flash: 'ewr-m1-tt' },
      mix({ line: [8], say: '<b>Summary</b>: 変更が何をするかを平易な言葉で。質問が 1 つ片づきます。' }, prStep(1)),
      mix({ line: [9], say: '<b>Why</b>: 問題を数字(18,000 回のリトライ)とチケットのリンクで。' }, prStep(2)),
      mix({ line: [10], say: '<b>Testing</b>: 何を実行し結果はどうだったか。「テスト済み」だけでは足りません。' }, prStep(3)),
      mix({ line: [11], say: '<b>Risk と rollback</b>: 何が起こりうるか、どう戻すか。レビュアーがいちばん気にする点です。' }, prStep(4)),
      mix({ line: [12], say: '<b>レビューガイド</b>は最も時間を節約します: どこから読むか。未回答の質問: <b>0</b>。' }, prStep(5)),
      { line: [14, 15, 16], say: 'この見出しを <b>PR テンプレート</b>として保存し、すべての PR がここから始まるようにします。', on: 'ewr-m1-tpl', cls: { 'ewr-m1-s4': '' }, flash: 'ewr-m1-tpl' },
      { line: [17], say: 'PR の目的を 1 つにすれば各セクションは短く済みます。<b>質問には聞かれる前に答えましょう。</b>', on: 'ewr-m1-moral' }
    ]
  }));

  /* ======================= 5. Bug reports anyone can reproduce ======================= */
  var BG_BAD = 'Login broken!!! please fix ASAP';
  var BG_ASK = ['Which page and which account?', 'What did you see? Any error?', 'Which build, which browser?'];
  var BG_DAYS_PER_TRIP = 1;   /* with a team in another time zone, one question often costs a day */
  var BG_LOST = BG_ASK.length * BG_DAYS_PER_TRIP;
  E.check(BG_LOST === 3, 'bug-report');
  var BG_F = [
    ['Title', 'Login: HTTP 500 when the email contains “+”'],
    ['Environment', 'staging · build 2027.01.12-3 · Chrome on macOS'],
    ['Steps', '1. Open /login  2. Enter ana+qa@example.test  3. Click Sign in'],
    ['Expected', 'The dashboard opens'],
    ['Actual', '“Something went wrong” page, HTTP 500'],
    ['Evidence', 'request id req-7f3a91 · screenshot attached · 5 of 5 tries'],
    ['Severity', 'S2: users with “+” emails cannot log in (about 0.8%)']
  ];
  var BG_ALL = BG_F.map(function (f, j) { return 'ewr-m2-f' + j; });
  S.push(E.scene({
    level: 'mid', id: 'ewr-bug-report', title: '誰でも再現できるバグ報告', pillar: 'チケット', file: 'bug-report.md',
    tag: '良いバグ報告なら、初めて見た人でも<b>1 回で再現</b>できます: 正確な手順、期待結果と実際の結果、環境、根拠。',
    notes: [
      '# 曖昧なチケットの代償',
      '“Login broken!!! please fix ASAP”',
      '欠けた事実 1 つ = 質問 1 つと待ち時間',
      'タイムゾーンをまたぐと、1 つの質問で 1 日かかることも',
      '',
      '# タイトルの型',
      '領域: 何が失敗するか when(条件)',
      '',
      '# 項目',
      'Environment: どこで、どのビルドで、どのクライアントで',
      'Steps: 番号付き、1 ステップ 1 操作、正確な値で',
      'Expected vs Actual: それぞれ 1 行',
      'Evidence: リクエスト ID、ログ、スクリーンショット、発生頻度',
      '',
      '# 重大度は優先度ではない',
      '重大度(Severity)= 影響がどれだけ深刻か',
      '優先度(Priority)= チームがどれだけ早く直すか',
      '',
      '# トーン',
      '感情ではなく事実: “!!!” なし、責めない'
    ],
    ids: 'ewr-m2-bad ewr-m2-th ewr-m2-a0 ewr-m2-a1 ewr-m2-a2 ewr-m2-lost ewr-m2-tk ' + BG_ALL.join(' ') + ' ewr-m2-sv ewr-m2-ok ewr-m2-moral',
    html:
      E.win('ewr-m2-bad', 20, 16, 330, 84, 'TCK-3188', '<div class="ewr-ln ewr-bad">' + BG_BAD + '</div>', 'red') +
      E.card('ewr-m2-th', 20, 112, 330, 'コメント', BG_ASK.map(function (q, j) {
        return '<div class="ewr-ln ewr-cm hidden" id="ewr-m2-a' + j + '"><b>Dev</b> ' + q + '<small>+' + BG_DAYS_PER_TRIP + ' 日</small></div>';
      }).join(''), 'gray') +
      E.tag('ewr-m2-lost', 20, 262, BG_ASK.length + ' 件の質問 · 作業開始まで約 <b>' + BG_LOST + ' 日</b>', 'red', 330) +
      E.win('ewr-m2-tk', 370, 16, 410, 330, 'TCK-3188 · rewritten',
        BG_F.map(function (f, j) { return '<div class="ewr-fld hidden" id="ewr-m2-f' + j + '"><i>' + f[0] + '</i><span>' + f[1] + '</span></div>'; }).join(''), 'green') +
      E.card('ewr-m2-sv', 20, 300, 330, '', '<div class="ewr-small"><b>重大度</b> = どれだけ深刻か · <b>優先度</b> = どれだけ早く</div>', 'purple') +
      E.tag('ewr-m2-ok', 520, 352, '1 回で再現できた', 'green', 260) +
      E.moral('ewr-m2-moral', '初めて見た人でも再現できるように書く'),
    steps: [
      { line: [0, 1], say: 'チケットが届きます: <b>“Login broken!!! please fix ASAP”</b>。急ぎのようですが、動ける情報がありません。', only: 'ewr-m2-bad' },
      { line: [2, 3], say: '開発者は質問するしかありません。質問ごとに<b>往復</b>が発生し、タイムゾーンをまたぐとたいてい 1 日かかります。', on: 'ewr-m2-th ewr-m2-a0 ewr-m2-a1 ewr-m2-a2', flash: 'ewr-m2-th' },
      { line: [3], say: BG_ASK.length + ' 件の質問で、修正に着手するまでに約 <b>' + BG_LOST + ' 日</b>が失われます。', on: 'ewr-m2-lost', flash: 'ewr-m2-lost' },
      { line: [5, 6], say: '書き直します。タイトルは型に従います: <b>領域: 何が失敗するか when</b>(条件)。', on: 'ewr-m2-tk ewr-m2-f0', cls: { 'ewr-m2-f0': 'ewr-on' } },
      { line: [9], say: '<b>Environment(環境)</b>: どこで起きるか、どのビルドで、どのクライアントで。', on: 'ewr-m2-f1', cls: { 'ewr-m2-f0': '', 'ewr-m2-f1': 'ewr-on' } },
      { line: [10], say: '<b>Steps(手順)</b>: 番号付きで 1 ステップ 1 操作、正確な値で(メールアドレスの “+” が重要です)。', on: 'ewr-m2-f2', cls: { 'ewr-m2-f1': '', 'ewr-m2-f2': 'ewr-on' } },
      { line: [11, 12], say: '<b>期待結果と実際の結果</b>、そして<b>根拠</b>: リクエスト ID、スクリーンショット、発生頻度(5 回中 5 回)。',
        on: 'ewr-m2-f3 ewr-m2-f4 ewr-m2-f5', cls: { 'ewr-m2-f2': '', 'ewr-m2-f4': 'ewr-on', 'ewr-m2-f5': 'ewr-on' } },
      { line: [14, 15, 16], say: '<b>重大度</b>は影響の深刻さ、<b>優先度</b>はチームが直す早さです。両者は一致しないこともあります。',
        on: 'ewr-m2-f6 ewr-m2-sv', off: 'ewr-m2-lost', cls: { 'ewr-m2-f4': '', 'ewr-m2-f5': '', 'ewr-m2-f6': 'ewr-on' } },
      { line: [18, 19], say: '“!!!” なし、責めない、質問にはすべて先回りして回答済み: <b>1 回で再現できました</b>。',
        on: 'ewr-m2-ok ewr-m2-moral', cls: { 'ewr-m2-f6': '', 'ewr-m2-th': 'ewr-gone' }, flash: 'ewr-m2-ok' }
    ]
  }));

  /* ======================= 6. Numbers, dates and time zones ======================= */
  var NP_P95 = [840, 210];               /* ms, before / after */
  var NP_RATIO = NP_P95[0] / NP_P95[1];
  var NP_USERS = 1240, NP_ACTIVE = 40000;
  var NP_PCT = (100 * NP_USERS / NP_ACTIVE).toFixed(1);
  var NP_T = ['09:12', '09:50'];         /* JST, start / end */
  var mins = function (t) { var p = t.split(':'); return +p[0] * 60 + +p[1]; };
  var NP_MIN = mins(NP_T[1]) - mins(NP_T[0]);
  var NP_DATE = [2027, 3, 4];            /* the deploy date: 2027-03-04 */
  var DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var NP_DOW = DOW[new Date(Date.UTC(NP_DATE[0], NP_DATE[1] - 1, NP_DATE[2])).getUTCDay()];
  var NP_JST = 10, NP_UTC = (NP_JST - 9 + 24) % 24;   /* JST = UTC+9, no daylight saving */
  var two = function (n) { return (n < 10 ? '0' : '') + n; };
  E.check(NP_RATIO === 4 && NP_PCT === '3.1' && NP_MIN === 38 && NP_DOW === 'Thu' && NP_UTC === 1, 'precise-numbers');
  var NP_ISO = NP_DATE[0] + '-' + two(NP_DATE[1]) + '-' + two(NP_DATE[2]);
  var NP_V = [
    ['much faster', 'p95 ' + NP_P95[0] + ' ms → ' + NP_P95[1] + ' ms (' + NP_RATIO + '× faster)'],
    ['many users', '1,240 users (' + NP_PCT + '% of 40,000 active)'],
    ['for a while', 'for ' + NP_MIN + ' minutes (' + NP_T[0] + '–' + NP_T[1] + ' JST)'],
    ['soon, on 03/04', 'on ' + NP_ISO + ' (' + NP_DOW + ') at ' + two(NP_JST) + ':00 JST (' + two(NP_UTC) + ':00 UTC)']
  ];
  /* the message with phrase k in state: 0 plain, 1 marked vague, 2 replaced */
  var npMsg = function (st) {
    var parts = ['The search API is now P0. Earlier, P1 saw errors P2. We will deploy the fix P3.'];
    return parts[0].replace(/P(\d)/g, function (m, d) {
      d = +d;
      if (st[d] === 2) return '<b class="ewr-new">' + NP_V[d][1] + '</b>';
      if (st[d] === 1) return '<span class="ewr-wordy">' + NP_V[d][0] + '</span>';
      return NP_V[d][0];
    });
  };
  S.push(E.scene({
    level: 'mid', id: 'ewr-precise-numbers', title: '数字、日付、タイムゾーン', pillar: '正確さ', file: 'numbers-dates.md',
    tag: '曖昧な言葉を<b>測った数字</b>に替え、日付は <b>YYYY-MM-DD</b> で書き、必ず<b>タイムゾーン</b>を添えます。',
    notes: [
      '# 曖昧な言葉は人によって意味が違う',
      '“fast”, “many”, “a while”, “soon”',
      '読み手はそれぞれ自分の数字を当てはめる',
      '',
      '# 測定値を使う',
      'p95 レイテンシ: 95% のリクエストはこれより速い',
      '件数 + 割合: 1,240 users (3.1%)',
      'タイムスタンプから所要時間: 09:12–09:50',
      '',
      '# 日付: 03/04 は曖昧',
      '米国と日本は月/日で読む: 3 月 4 日',
      '英国やヨーロッパの多くは日/月で読む: 4 月 3 日',
      'ISO 8601: 2027-03-04、曜日も添える',
      '',
      '# 時刻: 必ずタイムゾーンを添える',
      'JST = UTC+9(夏時間なし)',
      '10:00 JST = 01:00 UTC',
      '',
      '# まとめ',
      '形容詞より数字、ISO の日付、時刻には必ずタイムゾーン'
    ],
    ids: 'ewr-m3-w ewr-m3-d0 ewr-m3-d1 ewr-m3-iso ewr-m3-tz ewr-m3-moral',
    html:
      E.win('ewr-m3-w', 20, 16, 760, 150, 'status-update.txt', '<div class="ewr-ln ewr-big" id="ewr-m3-s">' + npMsg([0, 0, 0, 0]) + '</div>', 'blue') +
      E.tag('ewr-m3-d0', 120, 190, '03/04 → <b>3 月 4 日</b>(米国、日本)', 'amber', 250) +
      E.tag('ewr-m3-d1', 430, 190, '03/04 → <b>4 月 3 日</b>(英国、ヨーロッパの多く)', 'red', 270) +
      E.card('ewr-m3-iso', 20, 250, 370, 'ISO 8601 の日付',
        '<div class="ewr-num green">' + NP_ISO + '</div><div class="ewr-small">年-月-日 · 曜日も添える: <b>' + NP_DOW + '</b></div>', 'green') +
      E.card('ewr-m3-tz', 410, 250, 370, 'タイムゾーンを添える',
        '<div class="ewr-tz"><span class="ewr-pc purple">' + two(NP_JST) + ':00 JST</span><em>= UTC+9 →</em><span class="ewr-pc blue">' + two(NP_UTC) + ':00 UTC</span></div>' +
        '<div class="ewr-small">日本には夏時間がない</div>', 'purple') +
      E.moral('ewr-m3-moral', '形容詞より数字 · ISO の日付 · 時刻には必ずタイムゾーン'),
    steps: [
      { line: [0, 1], say: '問題なさそうな状況報告です。でも<b>どれだけ速く、何人が、どれくらいの間、いつ?</b>', only: 'ewr-m3-w' },
      { line: [1, 2], say: '曖昧な言葉に印を付けます。読み手はそれぞれ<b>自分の数字</b>を当てはめてしまいます。', text: { 'ewr-m3-s': npMsg([1, 1, 1, 1]) } },
      { line: [4, 5], say: '“Much faster” を測定値にします: <b>p95 ' + NP_P95[0] + ' ms → ' + NP_P95[1] + ' ms</b>、つまり ' + NP_RATIO + '× の高速化です。', text: { 'ewr-m3-s': npMsg([2, 1, 1, 1]) } },
      { line: [6], say: '“Many users” を件数と割合にします: <b>40,000 人中 1,240 人 = ' + NP_PCT + '%</b>.', text: { 'ewr-m3-s': npMsg([2, 2, 1, 1]) } },
      { line: [7], say: '“For a while” はタイムスタンプから出します: ' + NP_T[0] + '–' + NP_T[1] + ' = <b>' + NP_MIN + ' 分</b>です。', text: { 'ewr-m3-s': npMsg([2, 2, 2, 1]) } },
      { line: [9, 10, 11], say: '“03/04” は 2 通りに読めます: 米国や日本の読み手には<b>3 月 4 日</b>、英国の読み手には<b>4 月 3 日</b>。', on: 'ewr-m3-d0 ewr-m3-d1', flash: 'ewr-m3-d0 ewr-m3-d1' },
      { line: [12], say: '<b>' + NP_ISO + '</b> と書き(ISO 8601、年が先)、念のため曜日 <b>' + NP_DOW + '</b> も添えます。', on: 'ewr-m3-iso', cls: { 'ewr-m3-d0': 'ewr-dim', 'ewr-m3-d1': 'ewr-dim' } },
      { line: [14, 15, 16], say: 'タイムゾーンのない時刻は推測でしかありません。JST は UTC+9 なので <b>10:00 JST = 01:00 UTC</b> です。', on: 'ewr-m3-tz', text: { 'ewr-m3-s': npMsg([2, 2, 2, 2]) }, flash: 'ewr-m3-s' },
      { line: [18, 19], say: '曖昧な言葉がすべて事実になりました。<b>形容詞より数字、ISO の日付、時刻には必ずタイムゾーン。</b>', on: 'ewr-m3-moral' }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ewr-pr-description': {
      facts: [
        ['PR / MR', 'プルリクエスト(GitHub、Bitbucket)またはマージリクエスト(GitLab): レビューを受けるための変更の提案'],
        ['PR テンプレート', 'プラットフォームが新しい PR の説明欄に自動で入れる Markdown ファイル'],
        ['ドラフト PR', '「まだ準備中」の印を付けた PR。レビューを頼まずに途中の作業を共有するのに使う'],
        ['Review guide', 'レビュアーにどこから読み、何を飛ばしてよいかを伝える 1 行']
      ],
      pitfalls: [
        '“Update” や “Fix bug” のようなタイトル: 一覧でもリリースノートでも役に立たない。',
        '詳細のない “Tested locally”: レビュアーは結局何をテストしたか聞くことになる。',
        'リファクタリング、機能、修正を混ぜた PR: どんな説明も短くならない。'
      ],
      uses: [
        'タイムゾーンをまたぐレビュー(質問 1 つで半日以上かかる)。',
        'リリースノートと監査: なぜその変更が本番に出たかを PR の文章が説明する。',
        'オンボーディング: 新メンバーは古い PR を読んでシステムの成り立ちを学ぶ。'
      ],
      interview: [
        { q: 'PR の説明には何を書きますか?', a: '何が変わるか、なぜか(チケット付き)、どうテストして結果はどうだったか、リスクと戻し方、レビュアーがどこから読むべきかです。' },
        { q: 'レビュアーが毎回同じ質問をしてきます。何を変えますか?', a: 'その質問を PR テンプレートの見出しにし、すべての説明が最初から答えるようにします。' }
      ]
    },
    'ewr-bug-report': {
      facts: [
        ['再現手順', 'バグを出すための、正確な値を含む番号付きの操作'],
        ['期待結果 / 実際の結果', '起きるべきことと実際に起きたこと(それぞれ 1 行)'],
        ['Severity', '影響の深刻さ(例: S1 全面停止 … S4 見た目のみ)。段階はチームによって異なる'],
        ['優先度', 'チームがどれだけ早く直すか。チームやプロダクトオーナーが決める']
      ],
      pitfalls: [
        '手順もエラー文もない “It doesn’t work”。',
        'バグを起こす正確な入力を省く(メールアドレスの “+”)。',
        '1 つのチケットに複数のバグ: 修正・テスト・クローズの時期がばらばらになる。'
      ],
      uses: [
        '別の国や会社の開発者への QA からの報告。',
        'カスタマーサポートからエンジニアへのエスカレーション。',
        'オープンソースの Issue トラッカー(再現できない報告はメンテナーに後回しにされる)。'
      ],
      interview: [
        { q: '良いバグ報告の条件は?', a: '明確なタイトル、環境、正確な値の番号付き手順、期待結果と実際の結果、リクエスト ID やログなどの根拠、発生頻度です。' },
        { q: '重大度と優先度の違いは?', a: '重大度は影響の大きさ、優先度はいつ直すかです。トップページの誤字は重大度は低くても優先度は高いことがあります。' }
      ]
    },
    'ewr-precise-numbers': {
      facts: [
        ['p95 latency', '95% のリクエストがこの値より速く終わる'],
        ['ISO 8601', '国際的な日付形式: YYYY-MM-DD、例 2027-03-04'],
        ['UTC', '協定世界時: ログやサーバーで共通の基準'],
        ['JST', '日本標準時 = UTC+9、夏時間なし']
      ],
      pitfalls: [
        '前後の数字なしの “The page is faster”。',
        'グローバルチームに 03/04 と書く: 半分の人が違う月だと読む。',
        'タイムゾーンのない会議時刻、または米国東部が EDT の夏に “EST” と書く。'
      ],
      uses: [
        '障害の状況報告やステータスページ。',
        '複数の国の顧客へのリリースやメンテナンスのお知らせ。',
        'PR や設計ドキュメントでの性能結果。'
      ],
      interview: [
        { q: '平均レイテンシではなく p95 を報告するのはなぜ?', a: '平均は遅い外れ値を隠します。p95 は最も遅い 5% のユーザーの体感を示し、苦情の元になる体験に近いからです。' },
        { q: 'グローバルチーム向けに日付と時刻をどう書きますか?', a: '曜日付きの ISO 日付、24 時間表記の時刻、タイムゾーン。UTC を並べて書くことも多いです: 2027-03-04 (Thu) 10:00 JST / 01:00 UTC。' }
      ]
    }
  });
})();
