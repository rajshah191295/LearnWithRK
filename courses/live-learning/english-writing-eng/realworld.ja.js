/* English Writing for Engineers track: Real world lessons (level 'pro'): incident updates and postmortems,
 * Japanese work habits turned into clear English, async handoffs between Tokyo and Bengaluru.
 * Uses the scene engine window.EWR (core.js). Example texts on stage are English on purpose and stay English
 * in the Japanese page; Japanese phrases are shown with a romaji reading and a literal English meaning.
 * All Japanese and English sentences are original. People, companies and figures are fictional examples.
 * CSS: realworld.css (prefix ewr-). */
(function () {
  'use strict';
  var E = window.EWR;
  var S = [];
  var mins = function (t) { var p = t.split(':'); return +p[0] * 60 + +p[1]; };
  var hm = function (m) { m = ((m % 1440) + 1440) % 1440; var h = Math.floor(m / 60), n = m % 60; return (h < 10 ? '0' : '') + h + ':' + (n < 10 ? '0' : '') + n; };

  /* ======================= 10. Incident updates and postmortems ======================= */
  var IU = [   /* time JST, status, tone, update text */
    ['10:05', 'Investigating', 'red', 'Checkout fails for some card payments. Other pages work. Next update by 10:20 JST.'],
    ['10:20', 'Identified', 'amber', 'Cause: a config push at 09:58 JST. Rolling it back now. Next update by 10:50 JST.'],
    ['10:50', 'Monitoring', 'blue', 'Rollback done at 10:41 JST. Error rate back to 0.2%. Watching for 30 minutes.'],
    ['11:30', 'Resolved', 'green', 'Fixed. No errors since 10:41 JST. A postmortem follows within 5 business days.']
  ];
  var IU_START = '10:05', IU_END = '11:30';
  var IU_MIN = mins(IU_END) - mins(IU_START);
  var IU_FAIL = 312, IU_ALL = 5200;
  var IU_PCT = (100 * IU_FAIL / IU_ALL).toFixed(1);
  E.check(IU_MIN === 85 && IU_PCT === '6.0' && IU[0][0] === IU_START && IU[3][0] === IU_END, 'incident-update');
  var IU_X = [40, 230, 420, 610];   /* timeline x of each update card */
  var IU_PM = [
    ['Impact', IU_FAIL + ' of ' + IU_ALL.toLocaleString('en-US') + ' checkouts failed (' + IU_PCT + '%) over ' + IU_MIN + ' minutes'],
    ['Root cause', 'The config tool accepted a production push without a second review.'],
    ['Actions', 'Require 2 approvals for prod config · Ana Ruiz · 2027-02-12']
  ];
  S.push(E.scene({
    level: 'pro', id: 'ewr-incident-update', title: '障害の状況報告とポストモーテム', pillar: '障害対応', file: 'incident-1187.md',
    tag: '障害中は<b>影響、分かっていること、次回更新時刻</b>を書いて更新します。終わったら<b>ブレームレスなポストモーテム</b>。',
    notes: [
      '# 障害中: みんなが待っている',
      '“Some issues, looking into it” は誰の役にも立たない',
      '',
      '# 各更新は 3 つのことに答える',
      'Impact: 誰が、何が影響を受けているか',
      '分かっていること / やっていること',
      'Next update by HH:MM + タイムゾーン',
      '',
      '# よく使うステータスの言葉',
      'Investigating → Identified → Monitoring → Resolved',
      '一定のリズムで。例: 30 分ごと',
      '',
      '# 終わったら: ブレームレスなポストモーテム',
      '影響を数字と継続時間で',
      '根本原因は人ではなく仕組みに',
      'アクションアイテム: それぞれに担当者と期日'
    ],
    ids: 'ewr-p1-bad ewr-p1-ax ewr-p1-u0 ewr-p1-u1 ewr-p1-u2 ewr-p1-u3 ewr-p1-dur ewr-p1-pm ewr-p1-k0 ewr-p1-k1 ewr-p1-k2 ewr-p1-bl ewr-p1-moral',
    html:
      E.win('ewr-p1-bad', 230, 60, 340, 80, '#status · 10:05', '<div class="ewr-ln ewr-bad">We have some issues. Looking into it.</div>', 'red') +
      LL.item('ewr-p1-ax', 30, 22, IU.map(function (u, k) { return '<span style="left:' + (IU_X[k] - 30 + 6) + 'px">' + u[0] + ' JST</span>'; }).join(''), { w: 740, cls: 'ewr-axis hidden' }) +
      IU.map(function (u, k) {
        return E.card('ewr-p1-u' + k, IU_X[k], 52, 170, '<span class="ewr-pill ' + u[2] + '">' + u[1] + '</span>', '<div class="ewr-small ewr-ut">' + u[3] + '</div>', u[2], 150);
      }).join('') +
      E.tag('ewr-p1-dur', 230, 216, '開始 ' + IU_START + ' → 解決 ' + IU_END + ' JST = <b>' + IU_MIN + ' 分</b>', 'green', 340) +
      E.win('ewr-p1-pm', 20, 226, 520, 132, 'Postmortem · INC-1187',
        IU_PM.map(function (r, k) { return '<div class="ewr-fld ewr-pmf" id="ewr-p1-k' + k + '"><i>' + r[0] + '</i><span>' + r[1] + '</span></div>'; }).join(''), 'purple') +
      E.card('ewr-p1-bl', 556, 226, 224, 'ブレームレス',
        '<div class="ewr-ln ewr-bad ewr-sm">✗ Ana pushed the wrong config.</div><div class="ewr-ln ewr-ok ewr-sm">✓ The tool allowed a push with no review.</div>', 'gray') +
      E.moral('ewr-p1-moral', '影響 · ステータス · 次回更新時刻。そのあと人ではなく仕組みを直す'),
    steps: [
      { line: [0, 1], say: '10:05 JST、決済でエラー。最初の投稿は<b>“some issues”</b>だけ。サポートも営業も顧客もまだ何も分かりません。', only: 'ewr-p1-bad' },
      { line: [3, 4, 5, 6], say: '役に立つ更新: <b>影響</b>、分かっていること、そして<b>次の更新がいつか</b>をタイムゾーンつきで。', only: 'ewr-p1-ax ewr-p1-u0', flash: 'ewr-p1-u0' },
      { line: [8, 9], say: '10:20: ステータスは <b>Identified</b>。原因と対応、そしてまた次回更新時刻。', on: 'ewr-p1-u1', flash: 'ewr-p1-u1' },
      { line: [9, 10], say: '10:50: <b>Monitoring</b>。修正が入り、数字がそれを示します(エラー率は 0.2% に回復)。', on: 'ewr-p1-u2', flash: 'ewr-p1-u2' },
      { line: [9], say: '11:30: <b>Resolved</b>。最初の更新から解決まで: <b>' + IU_MIN + ' 分</b>。タイムスタンプから計算します。', on: 'ewr-p1-u3 ewr-p1-dur', flash: 'ewr-p1-u3' },
      { line: [12, 13], say: 'その後は<b>ポストモーテム</b>。まず影響を数字で: <b>' + IU_FAIL + ' / ' + IU_ALL.toLocaleString('en-US') + ' 件のチェックアウトが失敗、 ' + IU_PCT + '%</b>.',
        on: 'ewr-p1-pm ewr-p1-k0', off: 'ewr-p1-dur', cls: { 'ewr-p1-k0': 'ewr-on' } },
      { line: [14], say: '根本原因は<b>仕組み</b>について書きます: 誰がミスしたかではなく、何がミスを許したか。',
        on: 'ewr-p1-bl ewr-p1-k1', cls: { 'ewr-p1-k0': '', 'ewr-p1-k1': 'ewr-on' }, flash: 'ewr-p1-bl' },
      { line: [15], say: 'アクションアイテムにはすべて<b>担当者と期日</b>を付けます。“We should be more careful” はアクションではありません。',
        on: 'ewr-p1-k2', cls: { 'ewr-p1-k1': '', 'ewr-p1-k2': 'ewr-on' } },
      { line: [3, 12], say: '障害中: <b>影響、ステータス、次回更新時刻</b>。終わったら: <b>人ではなく仕組みを直す</b>。', on: 'ewr-p1-moral', cls: { 'ewr-p1-k2': '' } }
    ]
  }));

  /* ======================= 11. From Japanese habits to clear English ======================= */
  var JA = [   /* Japanese, romaji, literal English, clear English, why */
    ['対応しました', 'taiō shimashita', 'I handled it.', 'I fixed the login timeout in PR #512.', '何をしたかを書く: 動詞、対象、リンク。'],
    ['ご確認お願いします', 'go-kakunin onegaishimasu', 'Please confirm.', 'Could you review PR #512 by Fri 17:00 JST? Mainly the retry logic.', '行動、期限、見てほしい点を書く。'],
    ['検討します', 'kentō shimasu', 'We will consider it.', 'We will decide by Wed 13 Jan and reply in this thread.', '読み手は文字どおりに受け取る: 決定日を示す。'],
    ['〜の件', '… no ken', 'About the matter of…', 'Subject: Login API timeout: decision needed on retry limit', '件名には話題と依頼の両方を書く。'],
    ['念のため', 'nen no tame', 'Just in case…', 'Please back up the DB first: the migration cannot be undone.', '「念のため」ではなく本当の理由を書く。'],
    ['遅くなってすみません', 'osoku natte sumimasen', 'Sorry for being late.', 'Thanks for waiting. Here is the test report.', '読み手に感謝して先へ。「すみません」は本当の問題のときに。']
  ];
  E.check(JA.length === 6 && new Date(Date.UTC(2027, 0, 13)).getUTCDay() === 3, 'ja-to-en');   /* 13 Jan 2027 is a Wednesday */
  var jaStep = function (k) {
    var cls = {};
    JA.forEach(function (r, j) { cls['ewr-p2-c' + j] = j < k ? 'ewr-done' : j === k ? 'ewr-on' : ''; });
    return {
      text: { 'ewr-p2-jp': JA[k][0], 'ewr-p2-ro': JA[k][1], 'ewr-p2-lit': JA[k][2], 'ewr-p2-clr': JA[k][3], 'ewr-p2-why': JA[k][4] },
      cls: cls
    };
  };
  var mix = function (base, st) { Object.keys(st).forEach(function (k) { base[k] = st[k]; }); return base; };
  S.push(E.scene({
    level: 'pro', id: 'ewr-ja-to-en', title: '日本語の習慣から明確な英語へ', pillar: '日本', file: 'ja-to-en.md',
    tag: '丁寧な日本語の仕事の言い回しは、直訳すると<b>曖昧な英語</b>になりがちです。代わりに<b>行動、担当者、期日</b>を書きます。',
    notes: [
      '# 直訳は曖昧になる',
      '日本語の仕事の言い回しは共有された文脈に頼る',
      '海外の英語の読み手はその文脈を持っていない',
      '',
      '# よくある 6 つの言い回し',
      '対応しました taiō shimashita → 何をしたかを書く',
      'ご確認お願いします go-kakunin onegaishimasu → 何を、いつまでに',
      '検討します kentō shimasu → 決定日を示す',
      '〜の件 … no ken → 件名に話題 + 依頼',
      '念のため nen no tame → 本当の理由',
      '遅くなってすみません → “Thanks for waiting”',
      '',
      '# すべての文に使うテスト',
      '誰が、何を、いつまでに?',
      '',
      '# まとめ',
      '丁寧さは残し、事実を足す'
    ],
    ids: 'ewr-p2-list ewr-p2-card ewr-p2-l ewr-p2-c ewr-p2-w ewr-p2-test ewr-p2-moral',
    html:
      E.card('ewr-p2-list', 20, 16, 230, '言い回し',
        JA.map(function (r, j) { return '<div class="ewr-jc" id="ewr-p2-c' + j + '"><span class="ewr-jp">' + r[0] + '</span><span class="ewr-ro">' + r[1] + '</span></div>'; }).join(''), 'purple') +
      E.card('ewr-p2-card', 270, 16, 510, '',
        '<div class="ewr-jbig" id="ewr-p2-jp">' + JA[0][0] + '</div><div class="ewr-ro ewr-rob" id="ewr-p2-ro">' + JA[0][1] + '</div>' +
        '<div class="ewr-ln ewr-bad hidden" id="ewr-p2-l"><span class="ewr-lbl">literal</span> <span id="ewr-p2-lit">' + JA[0][2] + '</span></div>' +
        '<div class="ewr-ln ewr-ok hidden" id="ewr-p2-c"><span class="ewr-lbl">clear</span> <span id="ewr-p2-clr">' + JA[0][3] + '</span></div>' +
        '<div class="ewr-small hidden" id="ewr-p2-w">→ <span id="ewr-p2-why">' + JA[0][4] + '</span></div>', 'blue') +
      E.tag('ewr-p2-test', 270, 270, 'すべての文に使うテスト: <b>誰が、何を、いつまでに?</b>', 'amber', 510) +
      E.moral('ewr-p2-moral', '丁寧さは残し、事実を足す'),
    steps: [
      mix({ line: [0, 1, 2], say: '日本語の仕事の言い回しは共有された文脈に頼っています。直訳すると<b>曖昧な英語</b>になります。', only: 'ewr-p2-list ewr-p2-card' }, jaStep(0)),
      mix({ line: [5], say: '<b>対応しました</b>は “I handled it” になります。どう対応したの? 動詞、対象、リンクを書きます。', on: 'ewr-p2-l ewr-p2-c ewr-p2-w' }, jaStep(0)),
      mix({ line: [6], say: '<b>ご確認お願いします</b>は単なる “please confirm” ではありません。<b>何を、いつまでに</b>確認し、どこを見てほしいかを書きます。' }, jaStep(1)),
      mix({ line: [7], say: '日本語の<b>検討します</b>は、やんわり先送りする言い方にもなります。英語の読み手は文字どおりに受け取るので、<b>決定日を示します</b>。' }, jaStep(2)),
      mix({ line: [8], say: '<b>〜の件</b>という件名は話題しか伝えません。英語の件名には話題<b>と依頼</b>を入れます。' }, jaStep(3)),
      mix({ line: [9], say: '<b>念のため</b> → “just in case” は任意に聞こえます。<b>本当の理由</b>を書けば、読み手は重要だと分かります。' }, jaStep(4)),
      mix({ line: [10], say: '毎回お詫びから始めるのは習慣にすぎません。<b>“Thanks for waiting”</b> なら温かく、すぐ本題に入れます。' }, jaStep(5)),
      mix({ line: [12, 13], say: 'すべての文に使うテストは 1 つ: <b>誰が、何を、いつまでに?</b>', on: 'ewr-p2-test', flash: 'ewr-p2-test' }, jaStep(5)),
      mix({ line: [15, 16], say: '丁寧さを失うわけではありません。<b>丁寧さは残し、事実を足す。</b>', on: 'ewr-p2-moral' }, jaStep(5))
    ]
  }));

  /* ======================= 12. Async handoffs across time zones ======================= */
  var TZ = [   /* city, zone, UTC offset in minutes, work start, work end (local) */
    ['東京', 'JST', 9 * 60, '09:00', '18:00'],
    ['ベンガルール', 'IST', 5 * 60 + 30, '09:30', '18:30']
  ];
  var utcOf = function (k, t) { return mins(t) - TZ[k][2]; };            /* local time -> minutes UTC (same day) */
  var TZ_U = TZ.map(function (z, k) { return [utcOf(k, z[3]), utcOf(k, z[4])]; });
  var OV = [Math.max(TZ_U[0][0], TZ_U[1][0]), Math.min(TZ_U[0][1], TZ_U[1][1])];
  var OV_H = (OV[1] - OV[0]) / 60;
  E.check(TZ_U[0].join() === '0,540' && TZ_U[1].join() === '240,780' && OV_H === 5, 'async-handoff');
  var OV_JST = hm(OV[0] + TZ[0][2]) + '–' + hm(OV[1] + TZ[0][2]);
  var OV_IST = hm(OV[0] + TZ[1][2]) + '–' + hm(OV[1] + TZ[1][2]);
  E.check(OV_JST === '13:00–18:00' && OV_IST === '09:30–14:30', 'async-handoff');
  /* a question sent from Bengaluru at 18:00 IST waits for Tokyo to open (09:00 JST next day) */
  var Q_SENT = utcOf(1, '18:00'), Q_OPEN = TZ_U[0][0] + 1440;
  var Q_WAIT = (Q_OPEN - Q_SENT) / 60;
  E.check(Q_SENT === 750 && Q_WAIT === 11.5, 'async-handoff');
  var AX_X = 110, AX_W = 660;                                              /* 24 h axis on stage */
  var axX = function (m) { return AX_X + Math.round(AX_W * m / 1440); };
  var HO = [
    ['Done', 'Retry limit merged (PR #512). Deployed to staging 17:40 IST.'],
    ['Next', 'Load test on staging; script in /perf/retry.js.'],
    ['Blocked', 'Prod deploy needs the payments team sign-off (asked Mei, TCK-3150).'],
    ['Decision', 'Limit 5 or 8 retries? I suggest 5. No reply by 10:00 JST → I go with 5.']
  ];
  var HO_ASK = ['具体的に何が終わった?', '何が残っていて、誰がやる?', '何か止まっている?'];
  S.push(E.scene({
    level: 'pro', id: 'ewr-async-handoff', title: 'タイムゾーンをまたぐ非同期の引き継ぎ', pillar: 'グローバルチーム', file: 'handoff.md',
    tag: '共通の時間が少ないと、答えのない質問 1 つで 1 日失います。<b>返事がなくても</b>動ける<b>引き継ぎメモ</b>を書きましょう。',
    notes: [
      '# 東京(JST、UTC+9)とベンガルール(IST、UTC+5:30)',
      'どちらの都市も夏時間を使わない',
      '勤務時間の重なりは 1 日 5 時間',
      '',
      '# 重なりの外の質問は待たされる',
      '18:00 IST に送信 → 東京の始業は 09:00 JST',
      '1 つの答えに 11.5 時間',
      '',
      '# 引き継ぎメモ',
      'Done: 終わったこと、リンク付き',
      'Next: 相手が引き取れること',
      'Blocked: 何に、誰に止められているか、チケット',
      'Decision: 選択肢、自分の案、デフォルトと時刻',
      '',
      '# 重なりの時間を上手に使う',
      '決定はライブで話し、状況報告は文章で',
      '',
      '# まとめ',
      '読み手が聞かずに動けるように書く'
    ],
    ids: 'ewr-p3-ax ewr-p3-z0 ewr-p3-z1 ewr-p3-ov ewr-p3-q ewr-p3-vg ewr-p3-qs ewr-p3-ho ewr-p3-h0 ewr-p3-h1 ewr-p3-h2 ewr-p3-h3 ewr-p3-use ewr-p3-moral',
    html:
      LL.item('ewr-p3-ax', 0, 16, [0, 6, 12, 18, 24].map(function (h) { return '<span style="left:' + (axX(h * 60) - (h === 24 ? 44 : 20)) + 'px">' + (h < 10 ? '0' : '') + h + ':00</span>'; }).join('') +
        '<b style="left:4px">UTC</b>', { w: 800, cls: 'ewr-axis hidden' }) +
      TZ.map(function (z, k) {
        return LL.item('ewr-p3-z' + k, 0, 44 + k * 46,
          '<b class="ewr-city">' + z[0] + '<small>' + z[1] + '</small></b>' +
          '<span class="ewr-span" style="left:' + axX(TZ_U[k][0]) + 'px;width:' + (axX(TZ_U[k][1]) - axX(TZ_U[k][0])) + 'px">' + z[3] + '–' + z[4] + ' ' + z[1] + '</span>',
          { w: 800, h: 36, cls: 'ewr-row ' + (k ? 'amber' : 'blue') + ' hidden' });
      }).join('') +
      LL.item('ewr-p3-ov', axX(OV[0]), 38, '<span>重なり ' + OV_H + ' h</span>', { w: axX(OV[1]) - axX(OV[0]), h: 112, cls: 'ewr-ov hidden' }) +
      E.tag('ewr-p3-q', 420, 156, '18:00 IST に質問 → 回答は 09:00 JST 以降: <b>' + Q_WAIT + ' 時間後</b>', 'red', 360) +
      E.win('ewr-p3-vg', 20, 190, 370, 80, '引き継ぎ · 曖昧', '<div class="ewr-ln ewr-bad">Worked on the payment bug, almost done. Ping me if questions.</div>', 'red') +
      E.card('ewr-p3-qs', 20, 282, 370, '質問が生まれる',
        HO_ASK.map(function (q) { return '<div class="ewr-ln ewr-sm ewr-q2">? ' + q + '</div>'; }).join(''), 'red') +
      E.win('ewr-p3-ho', 410, 190, 370, 200, '引き継ぎ · Priya → Kenji',
        HO.map(function (h, k) { return '<div class="ewr-fld hidden" id="ewr-p3-h' + k + '"><i>' + h[0] + '</i><span>' + h[1] + '</span></div>'; }).join(''), 'green') +
      E.tag('ewr-p3-use', 20, 156, '重なり ' + OV_JST + ' JST = ' + OV_IST + ' IST: 決定はライブで', 'purple', 380) +
      E.moral('ewr-p3-moral', '読み手が聞かずに動けるように書く'),
    steps: [
      { line: [0, 1], say: 'Kenji は<b>東京(UTC+9)</b>、Priya は<b>ベンガルール(UTC+5:30)</b>で働いています。両方を 1 本の UTC 軸に並べます。', only: 'ewr-p3-ax ewr-p3-z0 ewr-p3-z1' },
      { line: [2], say: '2 人の勤務時間の重なりはわずか <b>' + OV_H + ' 時間</b>: ' + OV_JST + ' JST、つまり ' + OV_IST + ' IST です。', on: 'ewr-p3-ov', flash: 'ewr-p3-ov' },
      { line: [4, 5, 6], say: 'Priya は 18:00 IST に質問します。東京は終業後なので、答えは 09:00 JST 以降、<b>' + Q_WAIT + ' 時間後</b>になります。', on: 'ewr-p3-q', flash: 'ewr-p3-q' },
      { line: [8], say: '彼女の終業時のメモ: <b>“almost done, ping me if questions”</b>。親しげに聞こえます。', on: 'ewr-p3-vg', off: 'ewr-p3-q' },
      { line: [8], say: 'でもこれは <b>' + HO_ASK.length + ' 個の質問</b>を生み、タイムゾーンをまたぐとそれぞれ 1 日かかりかねません。', on: 'ewr-p3-qs', flash: 'ewr-p3-qs' },
      { line: [9, 10], say: '引き継ぎメモなら先に答えます: リンク付きの <b>Done</b>、そして <b>Next</b>: Kenji が引き取れること。', on: 'ewr-p3-ho ewr-p3-h0 ewr-p3-h1', cls: { 'ewr-p3-vg': 'ewr-gone', 'ewr-p3-qs': 'ewr-gone' } },
      { line: [11], say: '<b>Blocked</b>: 何に、誰に止められているか、チケットも。Kenji は自分の朝に追いかけられます。', on: 'ewr-p3-h2', cls: { 'ewr-p3-h2': 'ewr-on' } },
      { line: [12], say: '<b>Decision</b>: 選択肢、彼女の案、そして<b>時刻つきのデフォルト</b>。返事がなくても作業は止まりません。', on: 'ewr-p3-h3', cls: { 'ewr-p3-h2': '', 'ewr-p3-h3': 'ewr-on' } },
      { line: [14, 15, 17, 18], say: '共通の時間は決定の話し合いに使います。<b>読み手が聞かずに動けるように書きましょう。</b>', on: 'ewr-p3-use ewr-p3-moral', cls: { 'ewr-p3-h3': '' } }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ewr-incident-update': {
      facts: [
        ['ステータスページ', '障害の更新を載せる公開または社内のページ: Investigating、Identified、Monitoring、Resolved'],
        ['ポストモーテム', '障害後に書く振り返り: 影響、タイムライン、原因、対応'],
        ['ブレームレス', '罰する相手ではなく、失敗を許した条件を探す'],
        ['アクションアイテム', '担当者 1 人と期日がある具体的な変更']
      ],
      pitfalls: [
        '“nothing new” だからと 1 時間黙る: そう伝えて次回更新時刻を示す。',
        '確認前に原因を公の場で推測する。',
        '担当者も期日もない “be more careful” のようなアクションアイテム。'
      ],
      uses: [
        '顧客向けのステータスページやサポートの定型文。',
        '営業、サポート、経営層が見守る社内の障害チャンネル。',
        'エンジニアリングチーム間で共有するポストモーテムレビュー。'
      ],
      interview: [
        { q: '障害の更新には何を書きますか?', a: '誰が・何が影響を受けているか、分かっていることとやっていること、そして何も変わっていなくてもタイムゾーンつきの次回更新時刻です。' },
        { q: 'ポストモーテムをブレームレスに書くのはなぜ?', a: '人は恐れがないときにだけ事実をすべて話します。ミスを許した条件を直せば、次の人が同じミスをするのも防げます。' }
      ]
    },
    'ewr-ja-to-en': {
      facts: [
        ['対応する taiō suru', '対処する / 扱う。英語では実際の行動を書く(fixed、replied、deployed)'],
        ['確認 kakunin', 'チェック / 確認。何を、いつまでに確認するかを書く'],
        ['検討 kentō', '検討。英語では決定日か、はっきりした “no” を示す'],
        ['件名 kenmei', 'メールの件名。英語の件名には話題と依頼を入れる']
      ],
      pitfalls: [
        '丁寧な言い回しをすべて直訳し、丁寧だが中身のない英語になる。',
        '“no” のつもりで “I will consider it” と書く: 読み手は返事を待ち続ける。',
        '毎回お詫びから始め、何か問題があったように聞こえる。'
      ],
      uses: [
        'インド、ベトナム、フィリピンのオフショアパートナーと働く日本のチーム。',
        '海外の顧客やベンダーへのメール。',
        'グローバルな日本企業でのバイリンガルなチケットや PR。'
      ],
      interview: [
        { q: '“ご確認お願いします” を英語の PR コメントでどう書く?', a: '行動、期限、見てほしい点を書きます: “Could you review this by Friday 17:00 JST? I mainly need eyes on the retry logic.”' },
        { q: 'より率直にしつつ丁寧さを保つには?', a: '丁寧な型(Could you…、Thanks for…)は残し、中身を具体的にします: 行動、担当者、期日、理由。' }
      ]
    },
    'ewr-async-handoff': {
      facts: [
        ['JST', '日本標準時、UTC+9、夏時間なし'],
        ['IST', 'インド標準時、UTC+5:30、夏時間なし'],
        ['重なりの時間', '両チームが働いている時間帯。ライブでの決定に最適'],
        ['デフォルトの行動', '“If no reply by 10:00 JST, I will do X”: 1 日待たずに済ませる方法']
      ],
      pitfalls: [
        '終業時の “Ping me if questions”: もう誰もあなたに連絡できない。',
        'チームの半分が参加できない通話でしか状況を共有しない。',
        '決定をチケットや引き継ぎメモではなく、チャットのスレッドに埋もれさせる。'
      ],
      uses: [
        '日本とインド、ベトナム、ヨーロッパの間のオフショア開発。',
        'フォロー・ザ・サンのサポートやオンコールの引き継ぎ。',
        '多くのタイムゾーンに散らばったリモートチーム。'
      ],
      interview: [
        { q: '良い引き継ぎメモには何を書く?', a: 'リンク付きで終わったこと、相手が次に引き取れること、何に・誰に止められているか、そして必要な決定(選択肢、推奨、デフォルト)です。' },
        { q: '短いタイムゾーンの重なりを上手に使うには?', a: 'ライブで話す必要がある議論や決定に使い、状況報告や引き継ぎは文章に回します。' }
      ]
    }
  });
})();
