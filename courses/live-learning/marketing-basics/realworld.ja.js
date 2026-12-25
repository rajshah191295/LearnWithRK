/* Marketing Basics & Digital Marketing track: Real world lessons (level 'pro').
 * 10. Launching a brand in Japan  11. Rescuing an underperforming campaign  12. Working with creators in Japan.
 * Stage is 800 x 450 px; the right panel is a NOTES panel and step `line` numbers are 0-indexed note lines.
 * Steps build on each other and each sets its own end state, so a deep link matches playback.
 * Every number comes from the data at the top of each lesson and is checked by a throw.
 * Ids start with mkb4- (realworld.css); shared mkb- classes live in core.css.
 * Laws are described for general education only (as of 2026); check the official source.
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var card = function (id, x, y, w, hd, body, t, extra) {
    return I(id, x, y, (hd ? '<div class="hd">' + hd + '</div>' : '') + body, { w: w, cls: 'card ' + (t || 'gray') + ' hidden ' + (extra || '') });
  };
  var ln = function (html, id, cls) { return '<div class="mkb-ln' + (cls ? ' ' + cls : '') + '"' + (id ? ' id="' + id + '"' : '') + '>' + html + '</div>'; };
  var yen = function (n) { return '¥' + n.toLocaleString('en-US'); };
  var num = function (n) { return n.toLocaleString('en-US'); };
  var mYen = function (v) { return '¥' + (v / 1e6).toFixed(1) + 'M'; };
  var S = [];

  /* ======================= 10. Launching a Brand in Japan ======================= */
  var WEEKS = 12, LAUNCH = 9;
  var PLAN = [
    { name: '調査', s: 1, e: 2, t: 'gray' },
    { name: 'ローカライズ', s: 2, e: 5, t: 'purple' },
    { name: 'チャネル準備', s: 4, e: 7, t: 'blue' },
    { name: '東京ポップアップ', s: 8, e: 8, t: 'amber' },
    { name: '発売', s: LAUNCH, e: LAUNCH, t: 'red', ms: true },
    { name: '測定 + 改善', s: 9, e: 12, t: 'green' }
  ];
  var TOTAL = 6000000;
  var BUD = [
    { name: 'ローカライズ + コンテンツ', p: 20 },
    { name: 'SNS・検索広告', p: 35 },
    { name: 'クリエイター', p: 20 },
    { name: 'ポップアップ試供', p: 15 },
    { name: 'モール広告', p: 10 }
  ];
  var sumP = BUD.reduce(function (x, b) { return x + b.p; }, 0);
  var sumY = BUD.reduce(function (x, b) { return x + TOTAL * b.p / 100; }, 0);
  if (sumP !== 100 || sumY !== TOTAL || TOTAL * BUD[1].p / 100 !== 2100000) throw new Error('japan-launch: data drifted');
  PLAN.forEach(function (r) { if (r.s < 1 || r.e > WEEKS || r.e < r.s) throw new Error('japan-launch: plan drifted'); });
  if (LAUNCH !== 9 || PLAN[3].s !== 8 || WEEKS !== 12) throw new Error('japan-launch: caption weeks drifted');
  var gl = function (r) { return r.ms ? ((r.s - 0.5) / WEEKS * 100).toFixed(2) + '%' : ((r.s - 1) / WEEKS * 100).toFixed(2) + '%'; };
  var gw = function (r) { return ((r.e - r.s + 1) / WEEKS * 100).toFixed(2) + '%'; };
  var INS = ['成分を読む', 'レビューを信じる', 'お試しサイズが欲しい'];
  var CHS = ['LINE 公式アカウント', 'Instagram + クリエイター（広告と明示）', '楽天の店舗 + 自社サイト', '東京ポップアップでサンプリング'];
  S.push({
    level: 'pro', id: 'japan-launch', title: '日本でブランドを立ち上げる', pillar: '日本市場', file: 'japan-launch.md',
    tag: 'クライアント事例：<b>調査し、ローカライズ</b>してから、日本の買い手がすでに使っているチャネルで発売します。',
    code: [
      '# 日本でブランドを立ち上げる',
      'クライアント：Lumen Botanics（スキンケア）、初の海外市場',
      '',
      '# まず調査',
      '- ターゲット顧客 15 人と話し、競合のレビューを読む',
      '- 買い手は商品の詳細とレビューをよく読む',
      '',
      '# 翻訳だけでなくローカライズ',
      '- 日本語のパッケージと完全な製品情報',
      '- 化粧品の表現は法律で限られる：公式の情報源を確認',
      '',
      '# チャネル計画',
      '- オウンドのメッセージには LINE 公式アカウント',
      '- Instagram + クリエイター、広告とはっきり明示',
      '- モールの店舗（例：楽天）+ 自社サイト',
      '- 東京のポップアップでサンプリング',
      '',
      '# 予算とスケジュール',
      '- 12 週間で ¥6.0M、9 週目に発売',
      '',
      '# 最初の 90 日の KPI',
      '- LINE の友だち数、CPA、リピート購入率',
      '',
      '# まとめ',
      '- 調査し、ローカライズし、買い手がいる場所で発売する'
    ].join('\n'),
    html:
      card('mkb4-jl-cl', 20, 40, 240, 'クライアント：Lumen Botanics',
        ln('シンガポール発スキンケア') +
        INS.map(function (x, k) { return ln('調査： ' + x, 'mkb4-jl-i' + k, 'hidden mkb4-ins'); }).join(''),
        'gray', 'mkb4-cl') +
      card('mkb4-jl-loc', 280, 40, 240, 'ローカライズ',
        ln('<span class="mkb-x">英語のパッケージ + 小さなシール</span>', 'mkb4-jl-l0') + ln('<b>日本語パッケージ</b>、全成分、使い方', 'mkb4-jl-l1') +
        ln('<span class="mkb-x">「しわを消す」</span>は不可', 'mkb4-jl-l2', 'hidden mkb-bad') + ln('「肌にうるおいを与える」✓', 'mkb4-jl-l3', 'hidden mkb-good'),
        'purple', 'mkb4-loc') +
      card('mkb4-jl-kpi', 280, 40, 240, '90 日目の KPI',
        ln('LINE の友だち：<b>5,000</b>') + ln('CPA：<b>≤ ¥5,000</b>') + ln('リピート購入：<b>≥ 25%</b>') +
        '<div class="mkb-sm">2 週ごとに見直す</div>', 'green', 'mkb4-kpi') +
      card('mkb4-jl-ch', 540, 40, 240, 'チャネル計画',
        CHS.map(function (x, k) { return ln(x, 'mkb4-jl-c' + k, 'hidden'); }).join(''),
        'blue', 'mkb4-ch') +
      card('mkb4-jl-g', 20, 200, 500, '12 週間の計画',
        PLAN.map(function (r, k) {
          return '<div class="mkb4-gr"><span>' + r.name + '</span><div class="mkb4-gw"><i class="mkb4-gb ' + r.t + (r.ms ? ' mkb4-ms' : '') + ' hidden" id="mkb4-jl-b' + k +
            '" style="left:' + gl(r) + ';width:' + gw(r) + '"></i></div></div>';
        }).join('') +
        '<div class="mkb4-gax"><span></span><div><span>1 週</span><span>6 週</span><span>12 週</span></div></div>', 'gray', 'mkb4-gantt') +
      card('mkb4-jl-bud', 540, 210, 240, '予算： ' + mYen(TOTAL),
        BUD.map(function (b) {
          return '<div class="mkb-tr"><span>' + b.name + '</span><span>' + mYen(TOTAL * b.p / 100) + '</span><span>' + b.p + '%</span></div>';
        }).join(''), 'amber', 'mkb4-bud') +
      moral('mkb4-jl-moral', '調査し、ローカライズし、買い手がいる場所で発売する'),
    steps: [
      { line: [0, 1], say: 'あなたのクライアント、スキンケアブランドの <b>Lumen Botanics</b> は、日本を初の海外市場にしたいと考えています。あなたが発売計画を率います。', run: function (a) {
        a.show('mkb4-jl-cl');
      }, wait: 3400 },
      { line: [3, 4, 5], say: '<b>まず調査</b>：15 人のインタビューと競合のレビューから、買い手は成分を全部読み、レビューを信じ、小さなお試しサイズを求めているとわかります。', run: function (a) {
        [0, 1, 2].forEach(function (k) { a.later(300 * k, function () { a.show('mkb4-jl-i' + k); }); });
      }, wait: 4000 },
      { line: [7, 8], say: '<b>翻訳だけでなくローカライズ</b>：英語の箱にシールを貼るのではなく、全成分と使い方を載せた日本語のパッケージにします。', run: function (a) {
        a.show('mkb4-jl-loc'); a.flash('mkb4-jl-l1');
      }, wait: 3800 },
      { line: [9], say: '日本のルールでは<b>化粧品が言える効能</b>が限られています。「肌にうるおいを与える」は問題ありませんが、「しわを消す」はだめです。公式の情報源と現地の専門家に確認しましょう。', run: function (a) {
        a.show('mkb4-jl-l2 mkb4-jl-l3'); a.flash('mkb4-jl-l2');
      }, wait: 4200 },
      { line: [11, 12, 13, 14, 15], say: '買い手がすでにいるチャネル：<b>LINE 公式アカウント</b>、広告と明示したクリエイター投稿のある Instagram、楽天の店舗、サンプル配布の東京ポップアップ。', run: function (a) {
        a.show('mkb4-jl-ch');
        [0, 1, 2, 3].forEach(function (k) { a.later(280 * k, function () { a.show('mkb4-jl-c' + k); }); });
      }, wait: 4200 },
      { line: [17, 18], say: '<b>12 週間の計画</b>：まず調査とローカライズ、次にチャネルの準備、8 週目にポップアップ、<b>9 週目</b>に発売します。', run: function (a) {
        a.show('mkb4-jl-g');
        PLAN.forEach(function (r, k) { a.later(220 * k, function () { a.show('mkb4-jl-b' + k); }); });
      }, wait: 4000 },
      { line: [18], say: '予算 ' + mYen(TOTAL) + ' の内訳：いちばん大きな <b>' + BUD[1].p + '%</b> でペイドのリーチを買い、クリエイターとサンプリングで信頼を築きます。', run: function (a) {
        a.show('mkb4-jl-bud');
      }, wait: 3600 },
      { line: [20, 21], say: '発売前に <b>KPI</b> に合意します：LINE の友だち数、注文単価、リピート購入。2 週ごとに見直します。', run: function (a) {
        a.hide('mkb4-jl-loc'); a.show('mkb4-jl-kpi');
      }, wait: 3800 },
      { line: [23, 24], say: '調査し、ローカライズし、<b>買い手がいる場所</b>で発売しましょう。', run: function (a) {
        a.show('mkb4-jl-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 11. Rescuing a Campaign ======================= */
  var TARGET = 6000;
  var WK13 = [
    { name: '検索広告', spend: 300000, orders: 40 },
    { name: 'SNS 広告', spend: 600000, orders: 5 },
    { name: 'メール（タグなし）', spend: 0, orders: 30 }
  ];
  var WK46 = [
    { name: '検索広告', spend: 300000, orders: 40 },
    { name: 'SNS 広告', spend: 300000, orders: 25 },
    { name: 'メール', spend: 0, orders: 30 }
  ];
  var tot = function (rows) {
    var s = 0, o = 0; rows.forEach(function (r) { s += r.spend; o += r.orders; });
    return { spend: s, orders: o, cpa: Math.round(s / o) };
  };
  var T0 = tot(WK13), T1 = tot(WK46);
  var REPORTED = WK13[0].orders + WK13[1].orders;
  var CPA_REP = T0.spend / REPORTED;
  if (REPORTED !== 45 || CPA_REP !== 20000 || T0.orders !== 75 || T0.cpa !== 12000 || T1.orders !== 95 || T1.cpa !== 6316 ||
      WK13[1].spend / WK13[1].orders !== 120000 || WK46[1].spend / WK46[1].orders !== 12000) throw new Error('campaign-rescue: data drifted');
  var cpaTxt = function (r) { return r.spend ? yen(Math.round(r.spend / r.orders)) : '—'; };
  var row = function (k, r) {
    return '<div class="mkb-tr" id="mkb4-cr-r' + k + '"><span id="mkb4-cr-r' + k + 'n">' + r.name + '</span><span id="mkb4-cr-r' + k + 's">' + yen(r.spend) +
      '</span><span id="mkb4-cr-r' + k + 'o">' + r.orders + '</span><span id="mkb4-cr-r' + k + 'c">' + cpaTxt(r) + '</span></div>';
  };
  var setRows = function (a, rows, t) {
    rows.forEach(function (r, k) {
      a.text('mkb4-cr-r' + k + 'n', r.name); a.text('mkb4-cr-r' + k + 's', yen(r.spend)); a.text('mkb4-cr-r' + k + 'o', String(r.orders)); a.text('mkb4-cr-r' + k + 'c', cpaTxt(r));
    });
    a.text('mkb4-cr-ts', yen(t.spend)); a.text('mkb4-cr-to', String(t.orders)); a.text('mkb4-cr-tc', yen(t.cpa));
  };
  S.push({
    level: 'pro', id: 'campaign-rescue', title: '不調のキャンペーンを立て直す', pillar: 'トラブル対応', file: 'campaign-rescue.md',
    tag: '3 週目で数字がひどく見えます。<b>トラッキングを確かめ</b>、チャネル別に分け、原因を直し、報告しましょう。',
    code: [
      '# キャンペーンを立て直す',
      '6 週中 3 週目：CPA ¥20,000、目標 ¥6,000',
      '',
      '# 1. まずデータを確かめる',
      '- トラッキングは正しい？ タグのないリンクを探す',
      '',
      '# 2. チャネル別に分ける',
      '- 1 つの平均が勝ち組と負け組を隠す',
      '',
      '# 3. 原因を見つける',
      '- 広告 → LP は一致している？ オーディエンスは合っている？',
      '',
      '# 4. 見直し日を決めて、少しだけ変える',
      '- ページを直し、オーディエンスを絞り、無駄を削る',
      '',
      '# 5. 報告して学ぶ',
      '- 何が起きたか、なぜか、何を変えたか、次は何か',
      '',
      '# まとめ',
      '- トラッキングを確かめ、数字を分け、原因を直す'
    ].join('\n'),
    html:
      card('mkb4-cr-db', 20, 40, 360, '春のセール · 6 週中 3 週目',
        '<div class="field"><i>これまでの広告費</i><b>' + yen(T0.spend) + '</b></div>' +
        '<div class="field"><i>注文（報告値）</i><b id="mkb4-cr-dbo">' + REPORTED + '</b></div>' +
        '<div class="field"><i>CPA · 目標 ' + yen(TARGET) + '</i><b id="mkb4-cr-dbc">' + yen(CPA_REP) + '</b></div>', 'red', 'mkb4-db') +
      card('mkb4-cr-src', 400, 40, 380, '参照元別の注文（分析ツール）',
        '<div class="mkb-tr"><span>search / cpc</span><span>' + WK13[0].orders + '</span></div>' +
        '<div class="mkb-tr"><span>social / paid</span><span>' + WK13[1].orders + '</span></div>' +
        '<div class="mkb-tr" id="mkb4-cr-dir"><span>(direct) / (none)</span><span>' + WK13[2].orders + '</span></div>' +
        '<div class="mkb-sm hidden" id="mkb4-cr-find">メールに UTM なし → 実はメール経由。</div>', 'gray', 'mkb4-src') +
      card('mkb4-cr-tab', 20, 182, 500, '<span id="mkb4-cr-th">1〜3 週目（チャネル別）</span>',
        '<div class="mkb-tr mkb-th"><span>チャネル</span><span>広告費</span><span>注文</span><span>CPA</span></div>' +
        WK13.map(function (r, k) { return row(k, r); }).join('') +
        '<div class="mkb-tr mkb4-tot"><span>合計</span><span id="mkb4-cr-ts">' + yen(T0.spend) + '</span><span id="mkb4-cr-to">' + T0.orders + '</span><span id="mkb4-cr-tc">' + yen(T0.cpa) + '</span></div>',
        'gray', 'mkb4-tab') +
      card('mkb4-cr-why', 540, 182, 240, 'SNS が不調な理由',
        ln('広告は「春のセール」なのに<b>ホームページ</b>が開く') + ln('オーディエンス：「アウトドアに興味」の全員'), 'red') +
      card('mkb4-cr-plan', 540, 182, 240, '計画',
        ln('広告のリンク先をセールページに') + ln('過去のサイト訪問者に絞る') +
        ln('SNS ' + mYen(WK13[1].spend) + ' → ' + mYen(WK46[1].spend) + '（4〜6 週目）') + ln('金曜に見直し'), 'blue') +
      card('mkb4-cr-rep', 540, 182, 240, 'クライアントへの報告',
        ln('<b>何が：</b>CPA ' + yen(CPA_REP) + ' （3 週目）') + ln('<b>なぜ：</b>タグの欠落 + SNS の弱い設定') +
        ln('<b>変更：</b>ページ、オーディエンス、予算') + ln('<b>次：</b>送信前の UTM チェックリスト'), 'green') +
      moral('mkb4-cr-moral', 'トラッキングを確かめ、数字を分け、原因を直す'),
    steps: [
      { line: [0, 1], say: 'Mori Outdoor の 6 週間セールの 3 週目。ダッシュボードの <b>CPA は ' + yen(CPA_REP) + '</b> で、目標は ' + yen(TARGET) + '。クライアントは心配しています。', run: function (a) {
        a.show('mkb4-cr-db'); a.add('mkb4-cr-db', 'shake');
      }, wait: 3800 },
      { line: [3, 4], say: '何かを変える前に<b>データを確かめます</b>。 ' + WK13[2].orders + ' 件の注文が「direct」になっています。セールのメールが UTM タグなしで送られていたのです。', run: function (a) {
        a.show('mkb4-cr-src'); a.add('mkb4-cr-dir', 'mkb-bad'); a.later(600, function () { a.show('mkb4-cr-find'); });
      }, wait: 4000 },
      { line: [4], say: 'メール経由の注文を数えると、キャンペーンの注文は <b>' + T0.orders + '</b> 件。 ' + REPORTED + '件ではありません。本当の CPA は ' + yen(T0.cpa) + '。よくはなりましたが、まだ目標の 2 倍です。', run: function (a) {
        a.text('mkb4-cr-dbo', String(T0.orders)); a.text('mkb4-cr-dbc', yen(T0.cpa)); tone(a, 'mkb4-cr-db', 'amber'); a.flash('mkb4-cr-dbo mkb4-cr-dbc');
      }, wait: 4000 },
      { line: [6, 7], say: '<b>チャネル別に分けます</b>：検索は ' + cpaTxt(WK13[0]) + 'で問題ありませんが、SNS は注文 1 件あたり ' + cpaTxt(WK13[1]) + ' もかかっています。1 つの平均が勝ち組と負け組を隠していたのです。', run: function (a) {
        a.show('mkb4-cr-tab'); a.add('mkb4-cr-r0', 'mkb-good'); a.add('mkb4-cr-r1', 'mkb-bad');
      }, wait: 4000 },
      { line: [9, 10], say: '<b>原因を見つけます</b>：SNS 広告はセールをうたっているのにホームページが開き、オーディエンスも広すぎます。', run: function (a) {
        a.show('mkb4-cr-why'); a.flash('mkb4-cr-why');
      }, wait: 3800 },
      { line: [12, 13], say: '見直し日を決めて<b>少しだけ変えます</b>：リンク先をセールページにし、過去の訪問者に絞り、SNS の予算を半分にします。', run: function (a) {
        a.hide('mkb4-cr-why'); a.show('mkb4-cr-plan');
      }, wait: 3800 },
      { line: [12, 13], say: '4〜6 週目：SNS は ' + WK46[1].orders + ' 件の注文を ' + mYen(WK46[1].spend) + ' (' + cpaTxt(WK46[1]) + ' ずつ）で獲得。全体の CPA は <b>' + yen(T1.cpa) + '</b> まで下がり、目標に近づきました。', run: function (a) {
        a.text('mkb4-cr-th', '4〜6 週目（チャネル別）'); setRows(a, WK46, T1);
        a.rm('mkb4-cr-r1', 'mkb-bad'); a.add('mkb4-cr-r1', 'mkb-good'); tone(a, 'mkb4-cr-tab', 'green'); a.flash('mkb4-cr-tab');
      }, wait: 4200 },
      { line: [15, 16], say: '<b>報告して学ぶ</b>：何が起きたか、なぜか、何を変えたか、次に何をするか。たとえば送信のたびに使う UTM チェックリストです。', run: function (a) {
        a.hide('mkb4-cr-plan'); a.show('mkb4-cr-rep');
      }, wait: 3800 },
      { line: [18, 19], say: '<b>トラッキング</b>を確かめ、数字を分け、<b>原因</b>を直しましょう。', run: function (a) {
        a.show('mkb4-cr-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 12. Working With Creators in Japan ======================= */
  var MAC = { n: 1, fol: 500000, fee: 1000000, er: 1, codes: 50 };
  var MIC = { n: 5, fol: 20000, fee: 80000, er: 4, codes: 100 };
  var eng = function (c) { return c.n * c.fol * c.er / 100; };
  var cost = function (c) { return c.n * c.fee; };
  var E1 = eng(MAC), E2 = eng(MIC), C1 = cost(MAC), C2 = cost(MIC);
  var CPE1 = C1 / E1, CPE2 = C2 / E2, CPO1 = C1 / MAC.codes, CPO2 = C2 / MIC.codes;
  if (E1 !== 5000 || E2 !== 4000 || C2 !== 400000 || CPE1 !== 200 || CPE2 !== 100 || CPO1 !== 20000 || CPO2 !== 4000) throw new Error('creators-japan: data drifted');
  var CMP = [
    ['フォロワー', num(MAC.fol), MIC.n + ' × ' + num(MIC.fol), ''],
    ['報酬', yen(C1), MIC.n + ' × ' + yen(MIC.fee), ''],
    ['エンゲージメント', num(E1) + ' (' + MAC.er + '%)', num(E2) + ' (' + MIC.er + '%)', 'e'],
    ['エンゲージメント単価', yen(CPE1), yen(CPE2), 'e'],
    ['コード経由の注文', String(MAC.codes), String(MIC.codes), 'o'],
    ['注文単価', yen(CPO1), yen(CPO2), 'o']
  ];
  var CK = ['目的 + 主なメッセージ', '日程 + 利用権', '表現チェック（化粧品のルール）', '広告表示：冒頭に「広告」か「PR」'];
  S.push({
    level: 'pro', id: 'creators-japan', title: '日本でクリエイターと組む', pillar: '日本市場', file: 'creators.md',
    tag: '<b>適合</b>でクリエイターを選び、有償投稿はすべてはっきり表示し、クリエイターごとに成果を測りましょう。',
    code: [
      '# 日本でクリエイターと組む',
      '信頼する人の声を通して届ける',
      '',
      '# 適合でクリエイターを選ぶ',
      '- フォロワー数よりオーディエンスの一致',
      '- エンゲージメント単価と注文単価で比べる',
      '',
      '# ブリーフと契約',
      '- 目的、主なメッセージ、日程、利用権',
      '- 表現を化粧品のルールに照らして確認',
      '',
      '# すべての広告を表示する',
      '- 2023 年 10 月から、隠れた広告（ステマ）は日本の不当表示のルールに反する',
      '- 「広告」や「PR」をはっきり表示。責任はブランドにある',
      '',
      '# 測って決める',
      '- クリエイターごとに割引コードを 1 つ',
      '',
      '# まとめ',
      '- 適合で選び、はっきり表示し、クリエイターごとに測る'
    ].join('\n'),
    html:
      card('mkb4-cj-br', 20, 40, 240, 'ブリーフ：Lumen の美容液',
        ln('目的：冬の初回注文') + ln('オーディエンス：乾燥肌の人') + ln('クリエイター予算： ' + mYen(C1)), 'gray') +
      card('mkb4-cj-cmp', 280, 40, 500, '同じ予算の考え方、2 つの選択肢',
        '<div class="mkb-tr mkb-th"><span></span><span id="mkb4-cj-h1">大 1 人</span><span id="mkb4-cj-h2">小 5 人</span></div>' +
        CMP.map(function (r, k) {
          return '<div class="mkb-tr' + (r[3] ? ' hidden mkb4-cj-' + r[3] : '') + '" id="mkb4-cj-r' + k + '"><span>' + r[0] + '</span><span>' + r[1] + '</span><span id="mkb4-cj-r' + k + 'b">' + r[2] + '</span></div>';
        }).join(''), 'gray', 'mkb4-cmp') +
      card('mkb4-cj-ck', 20, 170, 240, '契約チェックリスト',
        CK.map(function (c, k) { return ln('✓ ' + c, 'mkb4-cj-k' + k, 'hidden'); }).join(''), 'green', 'mkb4-ck') +
      card('mkb4-cj-post', 280, 258, 240, '',
        '<div class="mkb4-ph"><i class="mkb4-av"></i>@mika_skin <span class="mkb4-lab hidden" id="mkb4-cj-lab">広告 · PR</span></div>' +
        '<div class="mkb4-ptx">冬のルーティン：この美容液で一日中しっとり。</div>' +
        '<div class="mkb4-verdict mkb-bad" id="mkb4-cj-v">✗ 表示なし：隠れた広告</div>', 'red', 'mkb4-post') +
      card('mkb4-cj-dec', 540, 258, 240, '判断',
        ln('次回：小さなクリエイターを増やす') + ln('大きなクリエイター：ブランドのリーチ用のみ'), 'green') +
      moral('mkb4-cj-moral', '適合で選び、はっきり表示し、クリエイターごとに測る'),
    steps: [
      { line: [0, 1], say: 'Lumen は新しい美容液の冬のお試し注文を増やしたいと考えています。人は広告より、フォローしている<b>クリエイター</b>を信頼します。', run: function (a) {
        a.show('mkb4-cj-br');
      }, wait: 3400 },
      { line: [3, 4], say: '同じアイデアに 2 つの選択肢：<b>大きなクリエイター 1 人</b>（フォロワー ' + num(MAC.fol) + ' 人）か、フォロワーが乾燥肌の買い手とよく重なる<b>小さなクリエイター 5 人</b>か。', run: function (a) {
        a.show('mkb4-cj-cmp');
      }, wait: 4000 },
      { line: [5], say: '小さなクリエイターのほうが反応が多いことがよくあります。ここではエンゲージメント単価が <b>' + yen(CPE2) + '</b>、対して ' + yen(CPE1) + ' （大きなクリエイター）。', run: function (a) {
        a.show('mkb4-cj-r2 mkb4-cj-r3'); a.add('mkb4-cj-r3b', 'mkb-good'); a.flash('mkb4-cj-r3');
      }, wait: 3800 },
      { line: [7, 8, 9], say: 'はっきりした<b>ブリーフと契約</b>：目的、メッセージ、日程、利用権、そして化粧品のルールに照らした表現チェック。', run: function (a) {
        a.show('mkb4-cj-ck');
        [0, 1, 2].forEach(function (k) { a.later(260 * k, function () { a.show('mkb4-cj-k' + k); }); });
      }, wait: 4000 },
      { line: [11, 12], say: '個人の感想に見える有償投稿は<b>ステルスマーケティング</b>です。日本では 2023 年 10 月から不当な表示として扱われます。', run: function (a) {
        a.show('mkb4-cj-post');
      }, wait: 4000 },
      { line: [13], say: '有償投稿にはすべて<b>広告や PR</b> をはっきり表示します。責任はクリエイターだけでなくブランドにあります。一般的な教育情報です。消費者庁の案内を確認してください。', run: function (a) {
        a.show('mkb4-cj-k3 mkb4-cj-lab'); tone(a, 'mkb4-cj-post', 'green');
        a.rm('mkb4-cj-v', 'mkb-bad'); a.add('mkb4-cj-v', 'mkb-good'); a.text('mkb4-cj-v', '✓ 冒頭にはっきり表示');
      }, wait: 4400 },
      { line: [15, 16], say: 'クリエイターごとに<b>専用の割引コード</b>を渡します。大きなクリエイター： ' + MAC.codes + ' 件、 ' + yen(CPO1) + ' ずつ。小さなクリエイター： ' + MIC.codes + ' 件、<b>' + yen(CPO2) + '</b> ずつ。', run: function (a) {
        a.show('mkb4-cj-r4 mkb4-cj-r5'); a.add('mkb4-cj-r5b', 'mkb-good'); a.flash('mkb4-cj-r5');
      }, wait: 4200 },
      { line: [15, 16], say: '判断は数字に従います：次回は適合のよい小さなクリエイターを増やし、大きなクリエイターはブランドのリーチ用だけにします。', run: function (a) {
        a.show('mkb4-cj-dec');
      }, wait: 3600 },
      { line: [18, 19], say: '<b>適合</b>で選び、<b>はっきり</b>表示し、<b>クリエイターごとに</b>測りましょう。', run: function (a) {
        a.show('mkb4-cj-moral');
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'japan-launch': {
      facts: [
        ['LINE 公式アカウント', 'LINE のビジネス用アカウント。LINE は日本でほとんどの人が使うメッセージアプリで、クーポン、お知らせ、チャットに使われる'],
        ['モール', '多くの人がブランドのサイトに加え、楽天市場、Amazon.co.jp、Yahoo!ショッピングで買う'],
        ['ローカライズ', '言葉を訳すだけでなく、パッケージ、製品情報、トーン、サイズ、サービスを合わせること'],
        ['化粧品の表現', '日本の医薬品医療機器等法（薬機法）は化粧品が言える効能を限っている。公式の情報源を確認'],
        ['サンプリング', 'お試しサイズやポップアップで、慎重な買い手が決める前に試せる']
      ],
      pitfalls: [
        '英語サイトを機械翻訳して、それをローカライズと呼ぶ。',
        '本国では認められていても、日本の化粧品では認められない表現を使う。',
        '買い手をつなぎ止めるオウンドチャネルなしに、全チャネルで一斉に発売する。',
        '発売後に KPI を決め、何が成功なのか誰も合意していない。'
      ],
      uses: [
        'クライアント向けの市場参入計画：調査、ローカライズ、チャネル、予算、スケジュール、KPI。',
        '日本語の商品ページのチェックリスト：詳細、成分、サイズ、使い方、レビュー。',
        'モールの店舗か自社サイトかを選ぶ（多くのブランドは両方を使う）。'
      ],
      interview: [
        { q: '海外ブランドが、翻訳した広告で来月日本で発売したいと言っています。何と答えますか？', a: '急がないことです。まず買い手を調べ、パッケージと製品情報をローカライズし、表現を現地の専門家に確認し、人がすでに使うチャネル（LINE、Instagram、モール）を選び、合意した KPI で発売します。' },
        { q: '計画に LINE 公式アカウントを入れるのはなぜ？', a: '日本のほとんどの人が毎日使うアプリ上のオウンドチャネルなので、初回注文の後も、メッセージのリーチごとにお金を払わず買い手とつながり続けられるからです。' }
      ]
    },
    'campaign-rescue': {
      facts: [
        ['(direct) / (none)', '参照元がわからない訪問に分析ツールが付けるラベル。タグのないメールのリンクがよくここに入る'],
        ['全体の CPA', '全チャネルの広告費合計 ÷ 注文合計。とても悪いチャネルを 1 つ隠すことがある'],
        ['メッセージの一致', 'ランディングページは、広告が約束したことをそのまま続けるべき'],
        ['リターゲティング', 'すでにサイトを訪れた人に広告を出すこと。ふつう広いオーディエンスより成果が出やすい'],
        ['ふり返り（ポストモーテム）', '誰も責めない短い記録：何が起きたか、なぜか、何を変えたか、次はどうするか']
      ],
      pitfalls: [
        'トラッキングが動いているか確かめる前に、慌てて予算やクリエイティブを変える。',
        '一度に全部変えて、何が効いたのか誰もわからなくなる。',
        'キャンペーンを 1 つの全体の数字で判断する。',
        '原因と計画を説明せず、悪い知らせをクライアントに隠す。'
      ],
      uses: [
        '毎週末のキャンペーン途中の健康診断。',
        'メールや SNS 投稿を出す前の UTM チェックリスト。',
        '1 ページの報告テンプレート：何が、なぜ、変えたこと、次。'
      ],
      interview: [
        { q: 'キャンペーンが目標 CPA を大きく超えています。最初の 3 ステップは？', a: 'トラッキングを確かめ（タグ、コンバージョン、「direct」の急増）、結果をチャネル・広告・オーディエンス別に分けて費用の出どころを探し、予算を変える前に原因（LP、オーディエンス、オファー）を見ます。' },
        { q: 'キャンペーンがうまくいっていないことを、クライアントにどう伝えますか？', a: '早く、率直に。数字、見つけた原因、見直し日つきで行う変更、見込みを伝えます。クライアントは驚きより問題のほうを許してくれます。' }
      ]
    },
    'creators-japan': {
      facts: [
        ['インフルエンサー / クリエイターマーケティング', 'クリエイターにお金や商品を提供し、フォロワーに商品を紹介してもらうこと'],
        ['エンゲージメント率', 'いいね、コメント、保存、シェア ÷ フォロワー数（またはリーチ）。小さなアカウントほど高いことが多い'],
        ['ステマ規制', '2023 年 10 月 1 日から、日本では広告であることを隠した広告を不当表示のルールのもとで不当な表示として扱う'],
        ['責任を負うのは誰か', '規制されるのは広告主（ブランド）。「広告」や「PR」のようなはっきりした表示が求められる'],
        ['計測用コード', 'クリエイターごとにコードやリンクを 1 つ。どのクリエイターが注文を生んだかがわかる']
      ],
      pitfalls: [
        'フォロワーが誰かを確かめず、フォロワー数だけで選ぶ。',
        'はっきりした広告表示のないまま、または最後に隠した表示で、クリエイターに有償レビューを投稿させる。',
        'クリエイターが化粧品について医薬品のような表現をする。',
        '全員で 1 つのコードを共有し、誰が効いたのかわからない。'
      ],
      uses: [
        '表示、表現、利用権のルールを入れたクリエイター向けブリーフと契約のテンプレート。',
        'クリエイターごとの結果表：費用、エンゲージメント、注文、注文単価。',
        '一般的な教育情報です。キャンペーンの前に消費者庁の最新の案内を確認してください。'
      ],
      interview: [
        { q: '大きなクリエイター 1 人か、小さなクリエイター数人か？', a: '目的しだいです。広い認知なら大きなクリエイター。ニッチでの注文なら、オーディエンスが合う小さなクリエイター数人のほうが、エンゲージメント単価も注文単価も安いことが多いです。両方を試し、クリエイターごとに測ります。' },
        { q: '日本で有償のクリエイター投稿が示すべきことは？', a: '広告であることを、見る人がわかるようにはっきり示すこと。たとえば冒頭近くに「広告」や「PR」。これはブランドの責任です。詳しくは公式の案内を確認してください。' }
      ]
    }
  });
})();
