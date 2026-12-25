/* Sales & Pre-sales for Engineers track: Advanced lessons (level 'adv').
 * Handling objections, commercial models and risk, answering an RFP.
 * Uses the shared helpers from core.js (window.SPX). Step `line` numbers are 0-indexed lines of `code`.
 * Every step repaints its full end state through draw(a, k). Every class and id starts with spx-.
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, SP = window.SPX;
  var S = [];

  /* ======================= 9. Handling Objections ======================= */
  var ENG = 2, MONTHS = 3, ENG_COST = 900000, BUILD = ENG * MONTHS * ENG_COST, BUY = 2640000;
  var MANUAL_H = 240, H_COST = 3000, NOTHING = MANUAL_H * H_COST, PAYBACK = Math.round(BUY / NOTHING * 10) / 10;
  if (BUILD !== 5400000 || NOTHING !== 720000 || PAYBACK !== 3.7) throw new Error('objections: data drifted');
  var OB_STEPS = ['聞く', '受け止める', '確かめる', '答える', '確認する'];
  var OB_SE = [
    '',
    'でも、うちの製品は市場で一番です！',
    'わかりました…20% 値引きできます。',
    'もっともなご心配です。率直に言っていただきありがとうございます。',
    'お聞きしてもいいですか。何と比べて高いのでしょう？',
    '御社の数字で比べるとこうなります。',
    'これでご心配への答えになっていますか？',
    'これでご心配への答えになっていますか？',
    'これでご心配への答えになっていますか？',
    'これでご心配への答えになっていますか？'
  ];
  var OB_BUY = [
    '高すぎます。',
    '高すぎます。',
    'ふむ。では 30% 引きは？',
    '高すぎます。',
    '自社で作る場合と比べてです。エンジニア 2 人で 3 か月。',
    '自社で作る場合と比べてです。エンジニア 2 人で 3 か月。',
    'なるほど、助かります。数字を送ってください。',
    'なるほど、助かります。数字を送ってください。',
    'なるほど、助かります。数字を送ってください。',
    'なるほど、助かります。数字を送ってください。'
  ];
  S.push(SP.lesson({
    level: 'adv', id: 'objections', title: '反論への対応', pillar: '反論', file: 'objections.md',
    tag: '反論は<b>質問</b>として扱います。聞く、受け止める、確かめる、答える、確認する。',
    code: [
      '# 反論への対応',
      '反論は形を変えた質問',
      '',
      '# 言い争わない',
      '- 反論すると、買い手は自分の主張を守ろうとする',
      '- すぐ値引きすると、押せば下がると学ばれる',
      '',
      '# 5 つのステップ',
      '- 1. 最後まで聞く',
      '- 2. 受け止める：「もっともなご心配です」',
      '- 3. 確かめる：「何と比べて高いですか？」',
      '- 4. 本当の懸念に答える',
      '- 5. 確認する：「これで答えになっていますか？」',
      '',
      '# よくある種類',
      '- 価格、時期、リスク、「自分たちで作れる」、現状維持',
      '',
      '# 何もしないコストを使う',
      '- 今の問題にも値段がある',
      '- 変えるコストと、変えないコストを比べる'
    ],
    html:
      SP.av('spx-ob-buy', 26, 30, 'TO', '小野さん', 'キトラ社 CFO', 'amber') +
      SP.av('spx-ob-se', 26, 190, 'SE', 'あなた', 'プリセールス', 'blue') +
      SP.bub('spx-ob-bb', 146, 34, 300, 'amber') +
      SP.bub('spx-ob-sb', 146, 194, 300, 'blue') +
      I('spx-ob-disc', 146, 262, '−20% → 次はもっと強く押してくる', { w: 300, cls: 'spx-tip red hidden' }) +
      I('spx-ob-st', 470, 24, '<div class="hd">5 つのステップ</div>' + OB_STEPS.map(function (s, i) {
        return '<div class="spx-step" id="spx-ob-k' + i + '"><b>' + (i + 1) + '</b>' + s + '</div>';
      }).join(''), { w: 300, cls: 'card purple spx-c hidden' }) +
      I('spx-ob-cmp', 470, 248, '<div class="hd">作るか買うか</div>' +
        '<div class="spx-trow"><span>自作：2 × 3 か月 × ¥900,000</span><div class="spx-bar"><i class="red" style="width:100%"></i></div><b>¥5.4M</b></div>' +
        '<div class="spx-trow"><span>購入：今回の提案</span><div class="spx-bar"><i class="green" style="width:' + (BUY / BUILD * 100).toFixed(1) + '%"></i></div><b>¥2.64M</b></div>', { w: 300, cls: 'card gray spx-c spx-wide hidden' }) +
      I('spx-ob-nth', 470, 248, '<div class="hd">何もしないコスト</div>' +
        '<div class="field"><i>240 h × ¥3,000</i><b>¥720,000 / 月</b></div>' +
        '<div class="field"><i>回収：2.64M ÷ 0.72M</i><b>≈ 3.7 か月</b></div>', { w: 300, cls: 'card green spx-c hidden' }) +
      I('spx-ob-ty', 26, 322, '<span class="chip">価格</span><span class="chip">時期</span><span class="chip">リスク</span><span class="chip">「自分たちで作れる」</span><span class="chip">現状維持</span>', { w: 420, cls: 'row spx-chips hidden' }) +
      SP.moral('spx-ob-moral', '本当の懸念を見つけ、それに答える'),
    steps: [
      { line: [0, 1], say: 'キトラ社の CFO、小野さんは提案書を読んで言います。「<b>高すぎます。</b>」SE なら誰もが聞く言葉です。' },
      { line: [3, 4], say: '弱い返し方は<b>言い返す</b>ことです。小野さんは自分の主張を守る立場になり、意地になります。' },
      { line: [5], say: 'もう一つの弱い返し方は、すぐの<b>値引き</b>です。最初の価格は本気ではなかったと伝わり、さらに押されます。' },
      { line: [7, 8, 9], say: 'やり直します。最後まで<b>聞き</b>、それから<b>受け止めます</b>。懸念はもっともで、相手は聞いてもらえたと感じます。' },
      { line: [10], say: '<b>確かめる</b>：何と比べて高いのか？ 本当の比較相手は社内での自作でした。' },
      { line: [11], say: 'それに<b>答えます</b>。自作は 2 人 × 3 か月 × ¥900,000 = ¥5.4M、購入は ¥2.64M です。', wait: 4000 },
      { line: [12], say: '<b>確認する</b>：これで答えになっていますか？ 小野さんは数字を書面で求めます。良いサインです。' },
      { line: [14, 15], say: '反論の多くは、いくつかの<b>種類</b>のどれかです。価格、時期、リスク、「自分たちで作れる」、そして現状維持。' },
      { line: [17, 18, 19], say: '何もしないことにも値段があります。240 h × ¥3,000 = 月 ¥720,000。プロジェクトは約 3.7 か月で<b>元が取れます</b>。', wait: 4200 },
      { say: '<b>本当の懸念</b>を見つけ、それに答えましょう。' }
    ],
    draw: function (a, k) {
      SP.stage(a, {
        'spx-ob-buy': [0], 'spx-ob-se': [0], 'spx-ob-bb': [0], 'spx-ob-sb': [1], 'spx-ob-disc': [2, 3],
        'spx-ob-st': [3], 'spx-ob-cmp': [5, 8], 'spx-ob-nth': [8], 'spx-ob-ty': [7], 'spx-ob-moral': [9]
      }, k);
      a.text('spx-ob-bb', OB_BUY[k]); a.text('spx-ob-sb', OB_SE[k]);
      SP.mood(a, 'spx-ob-buy', k === 1 || k === 2 ? 'sad' : k >= 6 ? 'hap' : null);
      SP.tone(a, 'spx-ob-sb', k === 1 || k === 2 ? 'red' : 'blue');
      var lit = k >= 6 ? 5 : k >= 5 ? 4 : k >= 4 ? 3 : k >= 3 ? 2 : 0;
      OB_STEPS.forEach(function (s, i) {
        if (i < lit) a.rm('spx-ob-k' + i, 'spx-dim'); else a.add('spx-ob-k' + i, 'spx-dim');
        SP.tone(a, 'spx-ob-k' + i, i === lit - 1 && k <= 6 ? 'green' : null);
      });
    }
  }));

  /* ======================= 10. Commercial Models ======================= */
  var EST_D = 33, ACT_D = 40, RATE = 80000, MARGIN = 0.15;
  var TM = ACT_D * RATE, FIXED = Math.round(EST_D * RATE * (1 + MARGIN)), COST = ACT_D * RATE, LOSS = COST - FIXED;
  var LIC = 2000000, MAINT = 400000, SETUP = 500000, MONTH = 90000;
  var YEARS = [1, 2, 3];
  var LIC_Y = YEARS.map(function (y) { return LIC + MAINT * y; });
  var SUB_Y = YEARS.map(function (y) { return SETUP + MONTH * 12 * y; });
  if (TM !== 3200000 || FIXED !== 3036000 || LOSS !== 164000 || LIC_Y.join() !== '2400000,2800000,3200000' ||
      SUB_Y.join() !== '1580000,2660000,3740000' || !(SUB_Y[1] < LIC_Y[1] && SUB_Y[2] > LIC_Y[2])) throw new Error('commercial-models: data drifted');
  var MAXY = SUB_Y[2], YEAR_L = ['1年目', '2年目', '3年目'];
  var colPair = function (i) {
    var h1 = Math.round(LIC_Y[i] / MAXY * 96), h2 = Math.round(SUB_Y[i] / MAXY * 96);
    return '<div class="spx-yr" id="spx-pr-y' + i + '"><div class="spx-cols"><i class="blue" style="height:' + h1 + 'px"><em>' + (LIC_Y[i] / 1e6).toFixed(2) + '</em></i>' +
      '<i class="purple" style="height:' + h2 + 'px"><em>' + (SUB_Y[i] / 1e6).toFixed(2) + '</em></i></div><span>' + YEAR_L[i] + '</span></div>';
  };
  S.push(SP.lesson({
    level: 'adv', id: 'commercial-models', title: '契約形態とリスク', pillar: '価格', file: 'commercial-models.md',
    tag: '準委任（T&M）、固定価格、サブスクリプション。どれを選ぶかで<b>誰がリスクを負うか</b>が決まります。',
    code: [
      '# 契約形態',
      '作業が増えたら、誰がリスクを負う？',
      '',
      '# 準委任・時間精算（T&M）',
      '- 実際に働いた時間に払う',
      '- スコープのリスクは顧客が負う',
      '',
      '# 固定価格',
      '- 決めたスコープに一つの価格',
      '- リスクはベンダーが負う：リスク分を上乗せ',
      '- 明確なスコープと変更手続きが必要',
      '',
      '# サブスクリプション（SaaS）',
      '- ユーザー数や利用量に応じた月額・年額',
      '- 初期費用は低い。3 年で比べる',
      '',
      '# 顧客と一緒に選ぶ',
      '- スコープが明確 → 固定価格もあり',
      '- スコープが不明確 → T&M か有償の要件整理フェーズ'
    ],
    html:
      I('spx-pr-sc', 30, 24, '<div class="hd">プロジェクト</div><div class="spx-body">見積 <b>33 日</b> × ¥80,000<br><span id="spx-pr-act">実績：まだ不明</span></div>', { w: 300, cls: 'card gray spx-c hidden' }) +
      I('spx-pr-saw', 360, 24, '<div class="spx-beam" id="spx-pr-beam"><span>顧客</span><span>ベンダー</span></div><i class="spx-pivot"></i>' +
        '<div class="spx-lr"><span id="spx-pr-wl"></span><span id="spx-pr-wr"></span></div>', { w: 410, h: 120, cls: 'spx-saw hidden' }) +
      I('spx-pr-tm', 30, 122, '<div class="hd">準委任（T&amp;M）</div><div class="spx-body">40 日 × ¥80,000 = <b>¥3,200,000</b>。超過分は顧客が払います。</div>', { w: 300, cls: 'card amber spx-c hidden' }) +
      I('spx-pr-fx', 30, 122, '<div class="hd">固定価格</div><div class="spx-body">33 × ¥80,000 × 1.15 = <b>¥3,036,000</b>。40 日かかるとベンダーのコストは ¥3,200,000。<b>¥164,000</b> の赤字です。</div>', { w: 300, cls: 'card red spx-c hidden' }) +
      I('spx-pr-cr', 30, 244, '新しいレポート画面の依頼？ <b>変更依頼</b>として +4 日、別料金です。', { w: 300, cls: 'spx-tip blue hidden' }) +
      I('spx-pr-ch', 360, 160, '<div class="hd">累計コスト（¥M）</div><div class="spx-yrs">' + YEARS.map(function (y, i) { return colPair(i); }).join('') + '</div>' +
        '<div class="spx-lr"><span class="spx-key blue">ライセンス + 保守</span><span class="spx-key purple">サブスクリプション</span></div>', { w: 410, cls: 'card gray spx-c hidden' }) +
      I('spx-pr-dc', 30, 326, '<span class="chip green">スコープ明確 → 固定価格</span><span class="chip amber">スコープ不明確 → T&amp;M か有償の要件整理</span>', { w: 320, cls: 'row spx-chips hidden' }) +
      SP.moral('spx-pr-moral', 'リスクに値段をつけ、誰が負うかを合意する'),
    steps: [
      { line: [0, 1], say: '見積は 33 日、日額 ¥80,000。契約で本当に問うべきは、長引いたときに<b>誰がリスクを負うか</b>です。' },
      { line: [3, 4], say: '実際は 40 日かかりました。<b>準委任（T&M）</b>なら、顧客は働いた時間分を払います。¥3,200,000 です。' },
      { line: [5], say: 'つまり T&M では、リスクは<b>顧客側</b>にあります。作業が増えれば請求も増えます。' },
      { line: [7, 8, 9], say: '15% のリスク分を乗せた<b>固定価格</b>なら ¥3,036,000。40 日のコストは ¥3,200,000 なので、ベンダーは ¥164,000 の赤字です。', wait: 4200 },
      { line: [10], say: '固定価格が成り立つのは、明確なスコープと<b>変更手続き</b>があるときだけです。新しい要望は変更依頼として見積もります。' },
      { line: [12, 13], say: '<b>サブスクリプション</b>は始めが安い。初期 ¥0.5M + 月 ¥90,000 で 1 年目は ¥1.58M、ライセンスは ¥2.4M です。', wait: 4200 },
      { line: [14], say: 'でも<b>3 年</b>で比べると、3 年目にはサブスクが ¥3.74M、ライセンスが ¥3.2M。始めが安くても、ずっと安いとは限りません。', wait: 4200 },
      { line: [16, 17, 18], say: '顧客と一緒に選びます。スコープが明確なら固定、不明確なら T&M か、まず<b>有償の要件整理</b>フェーズを。', wait: 3800 },
      { say: '<b>リスク</b>に値段をつけ、誰が負うかを合意しましょう。' }
    ],
    draw: function (a, k) {
      SP.stage(a, {
        'spx-pr-sc': [0], 'spx-pr-saw': [0], 'spx-pr-tm': [1, 3], 'spx-pr-fx': [3], 'spx-pr-cr': [4], 'spx-pr-ch': [5], 'spx-pr-dc': [7], 'spx-pr-moral': [8]
      }, k);
      a.text('spx-pr-act', k >= 1 ? '実績：<b>40 日</b>' : '実績：まだ不明');
      var tilt = k >= 3 ? 9 : k >= 2 ? -9 : 0;
      a.css('spx-pr-beam', '--tilt', tilt + 'deg');
      a.text('spx-pr-wl', k === 2 ? 'リスク ▼' : ''); a.text('spx-pr-wr', k >= 3 ? 'リスク ▼' : '');
      YEARS.forEach(function (y, i) {
        var on = k >= 6 || (k >= 5 && i === 0);
        if (on) a.rm('spx-pr-y' + i, 'spx-dim'); else a.add('spx-pr-y' + i, 'spx-dim');
      });
    }
  }));

  /* ======================= 11. Answering an RFP ======================= */
  var CRITS = [['要件との適合', 3, 4], ['買い手との関係', 2, 2], ['適正価格で勝てるか', 3, 3], ['労力に見合う価値', 2, 4]];
  var SCORE = SP.sum(CRITS.map(function (c) { return c[1] * c[2]; })), MAXS = SP.sum(CRITS.map(function (c) { return c[1] * 5; }));
  var PCT = Math.round(SCORE / MAXS * 100), BID_BAR = 60;
  var REQ = 40, COMPLY = 31, PARTIAL = 7, NOTC = 2;
  if (SCORE !== 33 || MAXS !== 50 || PCT !== 66 || !(PCT >= BID_BAR) || COMPLY + PARTIAL + NOTC !== REQ) throw new Error('rfp: data drifted');
  var cell = function (i) {
    var t = i < COMPLY ? 'green' : i < COMPLY + PARTIAL ? 'amber' : 'red';
    return '<i id="spx-rf-q' + i + '" data-t="' + t + '"></i>';
  };
  S.push(SP.lesson({
    level: 'adv', id: 'rfp', title: 'RFP への回答', pillar: '入札', file: 'rfp.md',
    tag: 'まず<b>入札するかどうか</b>を決め、それから適合表ですべての要件に正直に答えます。',
    code: [
      '# RFP への回答',
      '提案依頼書（RFP）は、書面による正式な競争',
      '',
      '# まず：入札する？しない？',
      '- 要件に合っているか？',
      '- 買い手を知っているか、それとも競合か？',
      '- 実行できる価格で勝てるか？',
      '- 労力に見合うか？',
      '',
      '# 適合表（コンプライアンス・マトリクス）',
      '- 要件ごとに 1 行',
      '- 適合、一部適合、不適合',
      '- 一部適合：どう、いつ満たすかを書く',
      '',
      '# ウィンテーマ',
      '- 回答全体で繰り返す 2〜3 のメッセージ',
      '- それぞれを買い手の目標に結びつける',
      '',
      '# 正直に',
      '- 偽りの「適合」は、のちに破られる約束になる'
    ],
    html:
      I('spx-rf-doc', 30, 24, '<div class="hd">RFP · ハナビ保険</div><div class="spx-body">保険金請求書類の読み取り<br>要件 <b>40</b> 件<br>回答期限は 3 週間後</div>', { w: 220, cls: 'card gray spx-c hidden' }) +
      I('spx-rf-sc', 270, 24, '<div class="hd">入札する / しない</div>' +
        '<div class="spx-br spx-bh"><span>問い</span><em>重み</em><em>点数</em><b>得点</b></div>' +
        CRITS.map(function (c, i) {
          return '<div class="spx-br" id="spx-rf-c' + i + '"><span>' + c[0] + '</span><em>' + c[1] + '</em><em class="spx-sv">' + c[2] + '</em><b class="spx-sv">' + (c[1] * c[2]) + '</b></div>';
        }).join('') +
        '<div class="spx-br spx-bt" id="spx-rf-tot"><span>合計（各 0–5 点）</span><em></em><em></em><b>33 / 50</b></div>', { w: 500, cls: 'card gray spx-c spx-rf-sc hidden' }) +
      I('spx-rf-v', 30, 150, '入札 · 66% ≥ 60%', { w: 220, cls: 'spx-verdict green hidden' }) +
      I('spx-rf-grid', 30, 218, '<div class="hd">適合表 · 40 行</div><div class="spx-grid" id="spx-rf-g">' +
        Array.apply(null, Array(REQ)).map(function (x, i) { return cell(i); }).join('') + '</div>' +
        '<div class="spx-lr" id="spx-rf-leg"><span class="spx-key green">適合 31</span><span class="spx-key amber">一部 7</span><span class="spx-key red">不適合 2</span></div>', { w: 360, cls: 'card gray spx-c hidden' }) +
      I('spx-rf-pt', 410, 232, '<div class="hd">R-18 · 一部適合</div>管理画面は現在英語のみ。日本語は 6 月のリリースで予定。日付つきで、そう書きます。', { w: 360, cls: 'card amber spx-c hidden' }) +
      I('spx-rf-wt', 410, 232, '<div class="hd">ウィンテーマ</div><div class="row spx-chips"><span class="chip purple">3 か月で稼働</span><span class="chip purple">日本語の請求書類を読める</span><span class="chip purple">データは国内に保管</span></div>', { w: 360, cls: 'card purple spx-c hidden' }) +
      I('spx-rf-br', 410, 232, '<div class="hd">R-39 を見栄えのために「適合」に？</div>契約上の約束になり、デリバリーが守れなくなります。', { w: 360, cls: 'card red spx-c hidden' }) +
      SP.moral('spx-rf-moral', '勝てる案件に入札し、正直に答える'),
    steps: [
      { line: [0, 1], say: 'ハナビ保険から<b>提案依頼書（RFP）</b>が届きます。書面の要件が 40 件、回答期限は 3 週間後です。' },
      { line: [3, 4, 5, 6, 7], say: '回答には何日もかかります。だからまず、重みつきのいくつかの問いで<b>入札するかどうか</b>を決めます。', wait: 3600 },
      { line: [3], say: '各項目を 0〜5 点で採点し、重みを掛けます。<b>50 点中 33 点</b>、66%。基準の 60% を超えるので入札します。', wait: 4000 },
      { line: [9, 10], say: '<b>適合表</b>を作ります。要件ごとに 1 行、それぞれに答えを書きます。' },
      { line: [11], say: '適合 31、一部適合 7、不適合 2。評価者は<b>すべての行</b>を確認します。' },
      { line: [12], say: '<b>一部適合</b>なら、どう、いつ満たすかを書きます。日本語の管理画面は 6 月のリリースで予定です。' },
      { line: [14, 15, 16], say: 'ハナビ保険の目標に結びつく<b>ウィンテーマ</b>を 2〜3 個選び、回答全体で繰り返します。' },
      { line: [18, 19], say: '正直に。「不適合」を「適合」と書けば今は点が取れますが、のちに<b>破られる約束</b>になります。', wait: 3800 },
      { say: '<b>勝てる</b>案件に入札し、正直に答えましょう。' }
    ],
    draw: function (a, k) {
      SP.stage(a, {
        'spx-rf-doc': [0], 'spx-rf-sc': [1], 'spx-rf-v': [2], 'spx-rf-grid': [3], 'spx-rf-pt': [5, 6], 'spx-rf-wt': [6, 7], 'spx-rf-br': [7], 'spx-rf-moral': [8]
      }, k);
      if (k >= 2) a.add('spx-rf-sc', 'spx-rf-on'); else a.rm('spx-rf-sc', 'spx-rf-on');
      SP.tone(a, 'spx-rf-sc', k >= 2 ? 'green' : 'gray');
      for (var i = 0; i < REQ; i++) {
        var t = i < COMPLY ? 'green' : i < COMPLY + PARTIAL ? 'amber' : 'red';
        SP.tone(a, 'spx-rf-q' + i, k >= 4 ? t : null);
        a.rm('spx-rf-q' + i, 'spx-pick');
      }
      if (k >= 4) a.rm('spx-rf-leg', 'spx-hide'); else a.add('spx-rf-leg', 'spx-hide');
      if (k === 5) a.add('spx-rf-q' + (COMPLY + 1), 'spx-pick');
      if (k === 7) a.add('spx-rf-q' + (REQ - 2), 'spx-pick');
    }
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'objections': {
      facts: [
        ['反論', '決定を止めている懸念。多くは、もっと情報や安心がほしいという依頼'],
        ['受け止める', '懸念を聞いたこと、尊重していることを示す。正しいと認めるわけではない'],
        ['確かめる', '言葉の裏にある本当の懸念を見つける質問をする'],
        ['何もしないコスト', '何も変えなければ、今の問題が払わせ続けるコスト'],
        ['回収期間', 'コスト ÷ 月あたりの価値：購入が元を取るまでの月数']
      ],
      pitfalls: [
        '買い手が話し終える前にさえぎり、違う懸念に答えてしまう。',
        '価格が本当の問題か分からないうちに値引きを出す。',
        '議論に勝って、商談に負ける。'
      ],
      uses: [
        '提案段階での価格の反論。多くは財務部門から。',
        '社内の強いエンジニアチームからの「自分たちで作れる」。',
        'IT からのリスクやセキュリティの反論。約束ではなく証拠で答える。'
      ],
      interview: [
        { q: '買い手に「製品が高すぎる」と言われました。どうしますか？', a: '聞いて、受け止めて、何と比べているかを尋ねます。そのうえで、自作コストや何もしないコストなど相手の数字でその比較に答え、懸念に答えられたかを確認します。' },
        { q: '値引きが正しい答えになるのはいつ？', a: '価格が本当に最後の障害で、代わりに何かを得られるとき。たとえば長期契約、早い決定、事例紹介への協力など。最初の返事としては決して使いません。' }
      ]
    },
    'commercial-models': {
      facts: [
        ['準委任・時間精算（T&M）', '実際にかかった時間に、合意した単価で顧客が払う'],
        ['固定価格', '決めたスコープに一つの価格。超過のリスクはベンダーが負う'],
        ['リスク分（リスクマージン）', '超過の可能性に備えて固定価格に上乗せする金額'],
        ['サブスクリプション', '定期的な料金。ユーザー数、月額、利用量によることが多い'],
        ['総保有コスト（TCO）', '数年分のすべてのコスト：ライセンス、導入、運用、サポート、社員の時間']
      ],
      pitfalls: [
        'あいまいなスコープで、変更手続きもなく固定価格を約束する。',
        'サブスクとライセンスを 1 年目のコストだけで比べる。',
        'リスク分を隠し、それが何のリスクに備えるものか説明しない。'
      ],
      uses: [
        '明確なプロジェクトには固定価格、要件整理や変わる要件には T&M。',
        'SaaS の多くは、一回限りの導入費がつくサブスクリプション。',
        '組み合わせ：最初のフェーズは固定価格、その後は T&M か月額サポート。'
      ],
      interview: [
        { q: 'T&M より固定価格を勧めるのはどんなとき？', a: 'スコープが明確で安定し、技術も分かっていて、双方が変更依頼の手続きを受け入れるときです。スコープが不明確なら、T&M か有償の要件整理フェーズから始めます。' },
        { q: 'サブスクリプションと買い切りライセンスはどう比べますか？', a: '同じ期間、多くは 3〜5 年の総コストで比べます。導入、保守、アップグレード、それぞれに必要な社員の時間も含めます。' }
      ]
    },
    'rfp': {
      facts: [
        ['RFP', '提案依頼書：解決策と価格を求める、正式な書面の依頼'],
        ['RFI', '情報提供依頼書：市場を知るための、より早く軽い段階'],
        ['入札する / しない', '適合度、関係、価格、労力をもとに、回答するかどうかを意図して決めること'],
        ['適合表（コンプライアンス・マトリクス）', 'すべての要件と回答（適合・一部適合・不適合）を並べた表'],
        ['ウィンテーマ', '買い手の目標に結びついた短いメッセージ。回答全体で繰り返す']
      ],
      pitfalls: [
        '競合製品を前提に書かれたものも含め、すべての RFP に回答する。',
        '問われたことに答えず、一般的な宣伝文を貼り付ける。',
        '正直な答えが「一部適合」なのに「適合」と書く。'
      ],
      uses: [
        '公共部門や大企業は、正式な入札で購入しなければならないことが多い。',
        'チームはレビュー済みの回答集を持ち、再利用し更新する。',
        '失注後、多くの買い手は振り返りの場をくれる。頼んで学ぶ。'
      ],
      interview: [
        { q: 'RFP に回答するかどうかはどう決めますか？', a: '要件との適合、買い手との関係、実行できる価格で勝てるか、労力に見合う価値があるかを採点します。基準を下回れば丁寧に辞退します。' },
        { q: '一部しか満たせない要件には何と書きますか？', a: '「一部適合」と書き、今できること、ギャップをどう埋めるか、いつ解消するかを説明します。日付は確定している場合だけ書きます。' }
      ]
    }
  });
})();
