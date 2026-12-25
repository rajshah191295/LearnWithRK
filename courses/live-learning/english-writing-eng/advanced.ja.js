/* English Writing for Engineers track: Advanced lessons (level 'adv'): design docs and ADRs, the four kinds
 * of documentation and the README, tone (hedging, blame, requests). Uses the scene engine window.EWR (core.js).
 * Example texts on stage are English on purpose and stay English in the Japanese page.
 * All people, companies and figures are fictional examples. CSS: advanced.css (prefix ewr-). */
(function () {
  'use strict';
  var E = window.EWR;
  var S = [];

  /* ======================= 7. Design docs and ADRs ======================= */
  var AD_W = [4, 3, 3];                                   /* weights: ops effort, cost, team skill (sum 10) */
  var AD_C = ['運用の手間', 'コスト', 'チームのスキル'];
  var AD_O = [                                            /* option, scores 1-5 per criterion (5 = best) */
    ['A · Self-hosted broker', [2, 4, 3]],
    ['B · Managed cloud queue', [5, 3, 4]],
    ['C · Poll a DB table', [2, 5, 4]]
  ];
  var adScore = function (o) { return o[1].reduce(function (s, v, k) { return s + v * AD_W[k]; }, 0); };
  var AD_T = AD_O.map(adScore);
  var AD_MAX = 5 * AD_W.reduce(function (s, v) { return s + v; }, 0);
  var AD_WIN = AD_T.indexOf(Math.max.apply(null, AD_T));
  E.check(AD_T.join() === '29,41,35' && AD_MAX === 50 && AD_WIN === 1, 'design-doc');
  var AD_SEC = [
    ['Context', 'Webhook events peak at 900/s. Our in-process queue drops events on deploys (3 incidents in Q4).'],
    ['Decision', 'We will use a managed cloud queue (option B) for all webhook events.'],
    ['Consequences', '+ No broker to run; + survives deploys; − about ¥40,000/month more; − harder to test locally.']
  ];
  S.push(E.scene({
    level: 'adv', id: 'ewr-design-doc', title: '設計ドキュメントと ADR', pillar: '意思決定', file: 'adr-014.md',
    tag: '<b>Architecture Decision Record(ADR)</b>は、背景・選択肢・決定・その結果を残し、「なぜ」を後まで伝えます。',
    notes: [
      '# 1 年後:「なぜこれを選んだの?」',
      'チャットのスレッドは消え、担当者も異動済み',
      '',
      '# ADR: 短い意思決定の記録',
      'Title: ADR-014 Use a managed queue for webhooks',
      'Status: Proposed → Accepted → Superseded',
      'Context: 問題と制約を数字で',
      'Options: それぞれの長所と短所を正直に',
      'Decision: 「We will …」と平易に言い切る',
      'Consequences: 良い面も悪い面も',
      '',
      '# トレードオフを見せる',
      '重み付きの評価軸と、選択肢ごとのスコア',
      '表は決定の裏付けであって、決定の代わりではない',
      '',
      '# 歴史を書き換えない',
      '決定が変わったら = それを置き換える新しい ADR を書く'
    ],
    ids: 'ewr-a1-q ewr-a1-doc ewr-a1-st ewr-a1-x0 ewr-a1-x1 ewr-a1-x2 ewr-a1-tb ewr-a1-sup ewr-a1-moral',
    html:
      E.tag('ewr-a1-q', 470, 30, '「なぜこのキューを選んだの?」· 1 年後', 'amber', 300) +
      E.win('ewr-a1-doc', 20, 16, 430, 370, 'docs/adr/014-managed-queue.md',
        '<div class="ewr-adt">ADR-014 · Use a managed queue for webhook events</div>' +
        '<div class="ewr-ln ewr-stl hidden" id="ewr-a1-st">Status: <span class="ewr-pill amber" id="ewr-a1-sv">Proposed</span></div>' +
        AD_SEC.map(function (s, k) { return '<div class="ewr-ln ewr-sec hidden" id="ewr-a1-x' + k + '"><b>' + s[0] + '</b><span>' + s[1] + '</span></div>'; }).join(''), 'blue') +
      E.card('ewr-a1-tb', 466, 80, 314, '選択肢 · 重み付きスコア',
        '<div class="ewr-grid"><span></span>' + AD_C.map(function (c, k) { return '<i>' + c + ' ×' + AD_W[k] + '</i>'; }).join('') + '<i>合計</i>' +
        AD_O.map(function (o, j) {
          return '<b id="ewr-a1-o' + j + '">' + o[0] + '</b>' + o[1].map(function (v) { return '<span>' + v + '</span>'; }).join('') +
            '<span class="ewr-tot" id="ewr-a1-t' + j + '">—</span>';
        }).join('') + '</div>', 'purple') +
      E.tag('ewr-a1-sup', 466, 300, '後日: <b>ADR-021 に置き換え(Superseded)</b> · ADR-014 は書いたまま残す', 'gray', 314) +
      E.moral('ewr-a1-moral', 'なぜ・選択肢・選んだ代償を記録する'),
    steps: [
      { line: [0, 1], say: '1 年後、なぜこのキューを選んだのかと<b>理由</b>を聞かれます。チャットのスレッドはもうありません。', only: 'ewr-a1-q', flash: 'ewr-a1-q' },
      { line: [3, 4, 5], say: '<b>ADR</b> は 1 つの決定の短い記録です。タイトルと<b>ステータス</b>から始めます。', on: 'ewr-a1-doc ewr-a1-st' },
      { line: [6], say: '<b>Context(背景)</b>: 問題と制約を数字で書きます。毎秒 900 イベント、障害 3 件。', on: 'ewr-a1-x0', off: 'ewr-a1-q', cls: { 'ewr-a1-x0': 'ewr-hl' } },
      { line: [7, 12], say: '<b>Options(選択肢)</b>: 実際の 3 案を、チームで合意した<b>重み</b>付きの評価軸で採点します。', on: 'ewr-a1-tb', cls: { 'ewr-a1-x0': '' } },
      { line: [12, 13], say: 'スコア × 重みの合計: A <b>' + AD_T[0] + '</b>, B <b>' + AD_T[1] + '</b>, C <b>' + AD_T[2] + '</b>(満点 ' + AD_MAX + ')。B がトップです。',
        text: { 'ewr-a1-t0': String(AD_T[0]), 'ewr-a1-t1': String(AD_T[1]), 'ewr-a1-t2': String(AD_T[2]) }, cls: { 'ewr-a1-o1': 'ewr-win1', 'ewr-a1-t1': 'ewr-win1' }, flash: 'ewr-a1-t1' },
      { line: [8], say: '<b>Decision(決定)</b>は言い切りで書きます。「We will use…」。「we might consider」ではありません。', on: 'ewr-a1-x1', cls: { 'ewr-a1-x1': 'ewr-ok' } },
      { line: [9], say: '<b>Consequences(結果)</b>: 良い面と悪い面。コスト(月 ¥40,000)を書いておくと信頼されます。', on: 'ewr-a1-x2', cls: { 'ewr-a1-x1': '', 'ewr-a1-x2': 'ewr-hl' } },
      { line: [5], say: 'レビュー後、ステータスは <b>Accepted</b> になります。これで決定の置き場所ができました。', text: { 'ewr-a1-sv': 'Accepted' }, tone: { 'ewr-a1-sv': 'green' }, cls: { 'ewr-a1-x2': '' }, flash: 'ewr-a1-sv' },
      { line: [15, 16], say: '決定が変わっても<b>書き換えません</b>。ADR-021 を書き、この ADR を Superseded にします。', on: 'ewr-a1-sup ewr-a1-moral', text: { 'ewr-a1-sv': 'Superseded' }, tone: { 'ewr-a1-sv': 'gray' } }
    ]
  }));

  /* ======================= 8. The four kinds of docs and the README ======================= */
  var DK = [   /* kind, what the reader wants, tone */
    ['チュートリアル', 'やって学ぶ', 'green'],
    ['ハウツーガイド', '作業を終える', 'blue'],
    ['リファレンス', '事実を調べる', 'purple'],
    ['解説(Explanation)', '理由を理解する', 'amber']
  ];
  var DS = [   /* snippet, kind index */
    ['Your first deploy in 15 minutes', 0],
    ['How to rotate the API key', 1],
    ['Config options: PORT, LOG_LEVEL, DB_URL', 2],
    ['Why we use event sourcing', 3]
  ];
  E.check(DS.every(function (s, k) { return s[1] === k; }), 'docs-types');
  var DK_POS = [[300, 60], [550, 60], [300, 196], [550, 196]];   /* quadrant boxes (x, y) */
  var RM = [
    ['# kite-sync', 'h'],
    ['Sync PaperKite orders to the warehouse API, every 5 minutes.', 'p'],
    ['## Quick start', 'h'],
    ['1. git clone … && cd kite-sync', 'c'],
    ['2. cp .env.example .env', 'c'],
    ['3. make run  →  “Listening on :8080”', 'c'],
    ['## Docs: How-to · Reference · Why', 'h']
  ];
  S.push(E.scene({
    level: 'adv', id: 'ewr-docs-types', title: 'README と 4 種類のドキュメント', pillar: 'ドキュメント', file: 'docs-map.md',
    tag: 'ドキュメントの各ページには<b>役割が 1 つ</b>: 教える、作業を案内する、事実を並べる、理由を説明する。README は<b>玄関</b>です。',
    notes: [
      '# 何でも載っている 1 ページ',
      '経緯 + インストール + 全フラグ + 設計思想',
      '誰も目的の情報にたどり着けない',
      '',
      '# ドキュメントの 4 種類(Diátaxis の考え方)',
      'チュートリアル: やって学ぶ、安全な最初の成功',
      'ハウツーガイド: 1 つの実作業の手順',
      'リファレンス: 調べるための事実、網羅的で淡々と',
      '解説: 背景と「なぜ」',
      '',
      '# README: 玄関',
      '名前 + 1 行: 何をするものか、誰向けか',
      'クイックスタート: コピペできる手順 + 期待される出力',
      'ほかの種類のドキュメントへのリンク',
      '',
      '# 手順の書き方',
      '1 ステップ 1 操作、順番どおり、番号付き',
      '成功したときの見え方を示す'
    ],
    ids: 'ewr-a2-mess ewr-a2-q0 ewr-a2-q1 ewr-a2-q2 ewr-a2-q3 ewr-a2-s0 ewr-a2-s1 ewr-a2-s2 ewr-a2-s3 ewr-a2-rm ewr-a2-r6 ewr-a2-moral',
    html:
      E.win('ewr-a2-mess', 20, 16, 250, 250, 'wiki/kite-sync (everything)',
        '<div class="ewr-ln ewr-dim2">History of the project (2019…)</div><div class="ewr-ln ewr-dim2">Why event sourcing?</div>' +
        '<div class="ewr-ln ewr-dim2">All 40 config flags</div><div class="ewr-ln ewr-dim2">Install (step 4 of 11 …)</div><div class="ewr-ln ewr-dim2">Rotating keys, maybe?</div>', 'red') +
      DK.map(function (d, k) {
        return E.card('ewr-a2-q' + k, DK_POS[k][0], DK_POS[k][1], 230, d[0], '<div class="ewr-small">' + d[1] + '</div>', d[2], 120);
      }).join('') +
      DS.map(function (s, k) { return E.tag('ewr-a2-s' + k, 30, 300, s[0], DK[s[1]][2], 210); }).join('') +
      E.win('ewr-a2-rm', 300, 16, 480, 300, 'README.md',
        RM.map(function (r, k) {
          return '<div class="ewr-ln ewr-rm-' + r[1] + (k === 6 ? ' hidden' : '') + '" id="ewr-a2-r' + k + '">' + r[0] + '</div>';
        }).join(''), 'green') +
      E.moral('ewr-a2-moral', '1 ページ 1 役割 · README は玄関'),
    steps: [
      { line: [0, 1, 2], say: '1 つの wiki ページに経緯、設計思想、40 個のフラグ、11 ステップのインストールが詰め込まれています。<b>誰も目的の情報にたどり着けません。</b>', only: 'ewr-a2-mess' },
      { line: [4], say: '読み手は<b>4 つの異なるニーズ</b>を持って来ます。ニーズごとに別の種類のページを用意します。', on: 'ewr-a2-q0 ewr-a2-q1 ewr-a2-q2 ewr-a2-q3', flash: 'ewr-a2-q0 ewr-a2-q1 ewr-a2-q2 ewr-a2-q3' },
      { line: [5], say: '“Your first deploy in 15 minutes” は<b>チュートリアル</b>: 案内付きの、安全な最初の成功体験です。', on: 'ewr-a2-s0', pos: { 'ewr-a2-s0': [DK_POS[0][0] + 10, DK_POS[0][1] + 70] } },
      { line: [6], say: '“How to rotate the API key” は<b>ハウツーガイド</b>: 基本を知っている人のための、1 つの実作業の手順です。', on: 'ewr-a2-s1', pos: { 'ewr-a2-s1': [DK_POS[1][0] + 10, DK_POS[1][1] + 70] } },
      { line: [7], say: '全設定項目の一覧は<b>リファレンス</b>: 網羅的で正確、ざっと探しやすいものです。', on: 'ewr-a2-s2', pos: { 'ewr-a2-s2': [DK_POS[2][0] + 10, DK_POS[2][1] + 70] } },
      { line: [8], say: '“Why we use event sourcing” は<b>解説</b>: 背景と理由で、手順はありません。', on: 'ewr-a2-s3', pos: { 'ewr-a2-s3': [DK_POS[3][0] + 10, DK_POS[3][1] + 70] }, cls: { 'ewr-a2-mess': 'ewr-gone' } },
      { line: [10, 11], say: '<b>README</b> は玄関です。名前と、何をするものかを 1 行で。',
        only: 'ewr-a2-rm', cls: { 'ewr-a2-r0': 'ewr-hl', 'ewr-a2-r1': 'ewr-hl', 'ewr-a2-r2': 'ewr-dim', 'ewr-a2-r3': 'ewr-dim', 'ewr-a2-r4': 'ewr-dim', 'ewr-a2-r5': 'ewr-dim' } },
      { line: [12, 15, 16, 17], say: '<b>クイックスタート</b>: 番号付きで 1 ステップ 1 操作、最後に成功時の見え方「Listening on :8080」を示します。',
        cls: { 'ewr-a2-r0': '', 'ewr-a2-r1': '', 'ewr-a2-r2': '', 'ewr-a2-r3': 'ewr-ok', 'ewr-a2-r4': 'ewr-ok', 'ewr-a2-r5': 'ewr-ok' } },
      { line: [13], say: 'あとはハウツーガイド、リファレンス、解説へリンクします。<b>1 ページ 1 役割。</b>',
        on: 'ewr-a2-r6 ewr-a2-moral', cls: { 'ewr-a2-r3': '', 'ewr-a2-r4': '', 'ewr-a2-r5': '', 'ewr-a2-r6': 'ewr-hl' } }
    ]
  }));

  /* ======================= 9. Tone: clear, polite, not vague ======================= */
  var TN_H = ['I think', 'maybe', 'possibly', 'consider', 'perhaps'];
  var TN_TPL = 'H0 H1 we could H2 H3 H4 rolling back the release?';
  var tnSent = function (cut) {   /* hedges with index < cut are struck */
    return TN_TPL.replace(/H(\d)/g, function (m, d) { return '<span class="' + (+d < cut ? 'ewr-x' : 'ewr-wordy') + '">' + TN_H[+d] + '</span>'; });
  };
  var TN_ERR = [30, 180];           /* errors per minute: before / after the release */
  var TN_X = TN_ERR[1] / TN_ERR[0];
  E.check(TN_H.length === 5 && TN_X === 6, 'tone');
  var TN_REC = 'I recommend rolling back the release now: errors are up ' + TN_X + '× since 14:20 JST.';
  var TN_LAD = [   /* modal, meaning, how sure */
    ['will', '確実、約束', 100],
    ['should', '見込み、たぶん', 75],
    ['may', 'possible', 50],
    ['might', '可能性あり、低め', 30]
  ];
  var TN_FIX = [
    ['You broke the build again.', 'The build fails since commit 4e1c0b2: test_cart times out. Could you take a look?'],
    ['Review this ASAP.', 'Could you review this by 15:00 JST? It blocks today’s release.']
  ];
  S.push(E.scene({
    level: 'adv', id: 'ewr-tone', title: 'トーン: 明確に、丁寧に、曖昧にしない', pillar: 'トーン', file: 'tone.md',
    tag: '<b>事実には率直に</b>、<b>人には丁寧に</b>。重ねたヘッジを削り、確度に合った言葉を選び、人ではなくコードを描写します。',
    notes: [
      '# ヘッジを重ねると自信がなく聞こえる',
      'I think maybe we could possibly consider…',
      '読み手は何を勧めているのか分からない',
      '',
      '# 理由を添えて 1 回だけ言う',
      'I recommend X because Y(数字で)',
      '',
      '# 確度の言葉には意味がある',
      'will = 確実 · should = 見込み',
      'may / might = 可能性',
      '“will” と約束するのは確実なときだけ',
      '',
      '# 人ではなくコードを描写する',
      '“You broke…” → “The build fails since…”',
      '',
      '# 依頼: 丁寧 + 具体的',
      'Could you … by(時刻 + タイムゾーン)? + 理由',
      'ASAP には時刻も理由もない',
      '',
      '# まとめ',
      '事実には率直に、人には丁寧に'
    ],
    ids: 'ewr-a3-w ewr-a3-cnt ewr-a3-rec ewr-a3-lad ewr-a3-f0 ewr-a3-f1 ewr-a3-g0 ewr-a3-g1 ewr-a3-moral',
    html:
      E.win('ewr-a3-w', 20, 16, 560, 92, '#release · chat', '<div class="ewr-ln ewr-big" id="ewr-a3-s">' + tnSent(0) + '</div>', 'blue') +
      E.card('ewr-a3-cnt', 600, 16, 180, 'ヘッジの数', '<div class="ewr-num amber" id="ewr-a3-n">' + TN_H.length + '</div>', 'amber') +
      E.tag('ewr-a3-rec', 20, 122, TN_REC, 'green', 760) +
      E.card('ewr-a3-lad', 20, 170, 330, 'どのくらい確実?',
        TN_LAD.map(function (l, k) {
          return '<div class="ewr-lad" id="ewr-a3-l' + k + '"><b>' + l[0] + '</b><div class="ewr-track"><div class="ewr-fill" style="width:' + l[2] + '%"></div></div><small>' + l[1] + '</small></div>';
        }).join(''), 'purple') +
      TN_FIX.map(function (f, k) {
        return E.card('ewr-a3-f' + k, 370, 170 + k * 108, 410, '',
          '<div class="ewr-ln ewr-bad" id="ewr-a3-b' + k + '">✗ ' + f[0] + '</div><div class="ewr-ln ewr-ok hidden" id="ewr-a3-g' + k + '">✓ ' + f[1] + '</div>', k ? 'blue' : 'red');
      }).join('') +
      E.moral('ewr-a3-moral', '事実には率直に、人には丁寧に'),
    steps: [
      { line: [0, 1, 2], say: 'エンジニアはロールバックしたいのに、1 文に<b>5 つのヘッジ</b>を入れています。提案なのか質問なのか分かりません。', only: 'ewr-a3-w ewr-a3-cnt' },
      { line: [1], say: 'ヘッジを 1 つずつ削ります。ヘッジは丁寧さを増すのではなく、書き手を自信なさげに見せるだけです。', text: { 'ewr-a3-s': tnSent(3), 'ewr-a3-n': String(TN_H.length - 3) } },
      { line: [4, 5], say: '理由と数字を添えて 1 回だけ言います: <b>エラーが ' + TN_X + '×</b> (' + TN_ERR[0] + ' → ' + TN_ERR[1] + ' 件/分)。',
        on: 'ewr-a3-rec', text: { 'ewr-a3-s': tnSent(TN_H.length), 'ewr-a3-n': String(0) }, cls: { 'ewr-a3-w': 'ewr-gone' }, flash: 'ewr-a3-rec' },
      { line: [7, 8, 9], say: '確度の言葉には意味があります。<b>will</b> は約束、<b>should</b> は見込み、<b>may / might</b> は可能性です。', on: 'ewr-a3-lad' },
      { line: [10], say: '「the fix <b>will</b> ship Thursday」と書くのは確実なときだけ。そうでなければ「<b>should</b>」が誠実です。', cls: { 'ewr-a3-l0': 'ewr-on', 'ewr-a3-l1': 'ewr-on' } },
      { line: [12], say: '<b>“You broke the build again.”</b> 責められると、人は直すより身を守ります。', on: 'ewr-a3-f0', cls: { 'ewr-a3-l0': '', 'ewr-a3-l1': '' }, flash: 'ewr-a3-f0' },
      { line: [12, 13], say: 'コードを描写します: <b>何が、どのコミットから失敗しているか</b>、そして丁寧な依頼。', on: 'ewr-a3-g0', cls: { 'ewr-a3-b0': 'ewr-dim' } },
      { line: [15, 16, 17], say: '“ASAP” には時刻も理由もありません。<b>丁寧に、期限とタイムゾーンを添えて</b>、理由も書いて頼みます。', on: 'ewr-a3-f1 ewr-a3-g1', cls: { 'ewr-a3-b1': 'ewr-dim' } },
      { line: [19, 20], say: '明確さと思いやりは 1 つの文で両立できます: <b>事実には率直に、人には丁寧に。</b>', on: 'ewr-a3-moral' }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ewr-design-doc': {
      facts: [
        ['ADR', 'Architecture Decision Record: 重要な決定ごとに 1 つの短いファイル。リポジトリに置く'],
        ['ステータス', 'Proposed、Accepted、Deprecated、Superseded(新しい ADR に置き換え)'],
        ['設計ドキュメント', '作る前にレビューする長めの提案書: 目的、非目的、設計、代替案、リスク'],
        ['非目的(Non-goals)', 'その設計があえて解決しようとしないこと']
      ],
      pitfalls: [
        '選んだ案だけを書き、ほかに何も検討していないように見せてしまう。',
        'コストやリスクを隠す: レビュアーはどうせ見つけ、ドキュメントを信用しなくなる。',
        '決定が変わったときに古い ADR を書き換え、経緯を消してしまう。'
      ],
      uses: [
        'データベース、キュー、フレームワーク、クラウドサービスの選定。',
        '過去の決定を監査人、新メンバー、顧客に説明するとき。',
        'レビュー会議: 会議の前にドキュメントへコメントし、決定はドキュメントに残す。'
      ],
      interview: [
        { q: 'ADR には何を書きますか?', a: 'タイトル、ステータス、制約と数字を含む背景、検討した選択肢、言い切りで書いた決定、そして良い面と悪い面の両方の結果です。' },
        { q: '昨年記録した決定が今は誤りになりました。その ADR はどうしますか?', a: '書いたまま残し、新しい決定で新しい ADR を書き、古いほうを新しい ADR に置き換えられた(Superseded)と記します。' }
      ]
    },
    'ewr-docs-types': {
      facts: [
        ['Diátaxis', 'チュートリアル、ハウツーガイド、リファレンス、解説を分けて考えるドキュメントの枠組み'],
        ['チュートリアル', '学習が目的: 安全で確実な結果に導く、案内付きのレッスン'],
        ['ハウツーガイド', '作業が目的: 基本を知っている人が実際の目標を達成するための手順'],
        ['リファレンス / 解説', '調べるための事実 / 理解を深める背景']
      ],
      pitfalls: [
        '数行ごとに止まって理論を説明するチュートリアル。',
        'クイックスタートのない README、または期待される出力を示さないクイックスタート。',
        '2 つの操作を 1 ステップに隠した手順(“install and configure the agent”)。'
      ],
      uses: [
        '社内サービスやライブラリの README。',
        '新メンバー向けのオンボーディングガイド。',
        '顧客向けの製品ドキュメントや API リファレンス。'
      ],
      interview: [
        { q: '良い README の条件は?', a: '1 行の説明、コピペで動き成功時の見え方を示すクイックスタート、そして詳しいドキュメントへのリンクです。' },
        { q: 'チュートリアルとハウツーガイドの違いは?', a: 'チュートリアルは、選んだ安全な例で初心者に教えます。ハウツーガイドは、基本を知っている人が実際の作業を終えるのを助けます。' }
      ]
    },
    'ewr-tone': {
      facts: [
        ['ヘッジ(Hedge)', '確度を弱める言葉: maybe、perhaps、I think、possibly'],
        ['助動詞(Modal verb)', 'will、should、may、might、could: それぞれ確度や義務の度合いを表す'],
        ['ブレームレスな言葉', '人の落ち度ではなく、出来事と仕組みを描写する'],
        ['クッション言葉(Softener)', '依頼を丁寧に包む言い方: “Could you…?”、“Would it be possible to…?”']
      ],
      pitfalls: [
        'ヘッジを重ねすぎて、何をしてほしいのか伝わらない。',
        '自信があるように見せるため、日付が確定していないのに “will” と約束する。',
        '時刻もタイムゾーンも理由もない “ASAP” や “urgent!!”。'
      ],
      uses: [
        'グローバルチームでのコードレビューのコメントやチャット。',
        '上司や顧客へのエスカレーション。',
        '障害対応チャンネル(責め合いは復旧を遅らせる)。'
      ],
      interview: [
        { q: '先輩エンジニアに文章で反対意見を伝えるには?', a: '懸念をコードやリスクについての事実として述べ、根拠を示し、案を出し、本当の質問をします。事実をぼかさず、人を責めません。' },
        { q: '“will” ではなく “should” と書くのはどんなとき?', a: '見込みはあるが保証できないとき。たとえば、まだ実行中のテスト次第のリリース日です。' }
      ]
    }
  });
})();
