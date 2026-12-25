/* AI Literacy for Non-engineers track — Real world (level 'pro'): deciding to adopt an AI tool at work,
 * explaining AI to customers, a misinformation case.
 * Stage is 800 x 450 px. Notes are [key, text] pairs; steps find their lines by key with `at` (throws if missing).
 * Every step paints its full end state, so jumping lands on the same picture as playback.
 * Classes and ids start with tailiteracy-r- (kit: tailiteracy-k- in core.css; CSS: realworld.css).
 * People, companies, prices and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 396, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var notes = function (name, pairs) {
    var keys = pairs.map(function (p) { return p[0]; });
    return {
      code: pairs.map(function (p) { return p[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error(name + ': note key not found: ' + arguments[k]);
          out.push(i);
        }
        return out.length === 1 ? out[0] : out;
      }
    };
  };
  var painter = function (all) {
    var ALL = all.split(' ');
    return function (a, shown) {
      var on = shown ? shown.split(' ') : [];
      var offs = ALL.filter(function (id) { return on.indexOf(id) < 0; });
      if (offs.length) a.hide(offs.join(' '));
      if (on.length) a.show(on.join(' '));
    };
  };
  var bar = function (id, label) {
    return '<div class="tailiteracy-k-brow"><span>' + label + '</span><div class="tailiteracy-k-track"><i class="tailiteracy-k-fill" id="' + id +
      '"></i></div><b id="' + id + '-v"></b></div>';
  };
  var setBar = function (a, id, pct, t, txt) { a.css(id, 'width', pct + '%'); a.text(id + '-v', txt || pct + '%'); tone(a, id, t || 'blue'); };
  var off = function (a, ids, hide) { if (hide) a.add(ids, 'tailiteracy-k-off'); else a.rm(ids, 'tailiteracy-k-off'); };
  var num = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var S = [];

  /* ======================= 1. Deciding to adopt an AI tool ======================= */
  var n1 = notes('adopt-ai-tool', [
    ['h1', '# AIツール導入の判断'],
    ['p1', '事例：PaperKiteのサポートとDraftPal'],
    ['b1', ''],
    ['h2', '# 1. 課題から始める'],
    ['q1', '- 返信が遅い。目標：品質はそのままで速く'],
    ['b2', ''],
    ['h3', '# 2. 実務で試験導入'],
    ['l1', '- 担当者6人、4週間、ツールありとなし'],
    ['b3', ''],
    ['h4', '# 3. 測る'],
    ['m1', '- 1通あたりの時間、ミス、顧客評価'],
    ['m2', '- 失敗する場面を記録'],
    ['b4', ''],
    ['h5', '# 4. リスクを確認'],
    ['r1', '- データ：契約、保存、学習への利用'],
    ['r2', '- 削減時間に対するコスト'],
    ['b5', ''],
    ['h6', '# 5. 制限付きで判断'],
    ['d1', '- 全メールを人がレビュー'],
    ['d2', '- 苦情・法務案件には使わない'],
    ['d3', '- 3か月後に再評価'],
    ['b6', ''],
    ['h7', '# まとめ'],
    ['t1', '- 課題が先、試験導入、証拠、人の確認']
  ]);
  /* pilot numbers (fictional): minutes per email, mistakes that reached customers per 600 emails, rating out of 5 */
  var MIN_OLD = 9.0, MIN_NEW = 6.0, PILOT_EMAILS = 600, ERR_OLD = 4, ERR_NEW = 3, RATE_OLD = 4.3, RATE_NEW = 4.2;
  var COMPLAINTS = 40, COMPLAINT_REWRITES = 9;
  /* roll-out maths: 30 agents, AI used on 20 routine emails a day each, 20 work days a month, example price per agent */
  var AGENTS = 30, AI_EMAILS_DAY = 20, DAYS = 20, PRICE = 3000;
  var SAVED_H = AGENTS * AI_EMAILS_DAY * DAYS * (MIN_OLD - MIN_NEW) / 60, COST = AGENTS * PRICE;
  var FASTER = Math.round((MIN_OLD - MIN_NEW) / MIN_OLD * 100);
  if (FASTER !== 33 || SAVED_H !== 600 || COST !== 90000 || ERR_NEW > ERR_OLD || Math.round(COMPLAINT_REWRITES / COMPLAINTS * 100) !== 23) throw new Error('adopt-ai-tool: data');
  var STAGES = ['課題', '試験導入（パイロット）', '測定', 'リスク', '判断'];
  var p1 = painter('tailiteracy-r-a-st0 tailiteracy-r-a-st1 tailiteracy-r-a-st2 tailiteracy-r-a-st3 tailiteracy-r-a-st4 tailiteracy-r-a-pb tailiteracy-r-a-pl ' +
    'tailiteracy-r-a-rs tailiteracy-r-a-fl tailiteracy-r-a-rk tailiteracy-r-a-dc tailiteracy-r-a-moral');
  var PIPE = 'tailiteracy-r-a-st0 tailiteracy-r-a-st1 tailiteracy-r-a-st2 tailiteracy-r-a-st3 tailiteracy-r-a-st4';
  var stage = function (a, n) {
    STAGES.forEach(function (s, k) {
      var id = 'tailiteracy-r-a-st' + k;
      a.rm(id, 'tailiteracy-r-done'); if (k < n) a.add(id, 'tailiteracy-r-done');
      tone(a, id, k === n ? 'blue' : k < n ? 'green' : 'gray');
    });
  };
  var res = function (a, n) {
    setBar(a, 'tailiteracy-r-a-b0', 100, 'gray', MIN_OLD.toFixed(1) + ' 分');
    setBar(a, 'tailiteracy-r-a-b1', n >= 1 ? Math.round(MIN_NEW / MIN_OLD * 100) : 0, 'green', n >= 1 ? MIN_NEW.toFixed(1) + ' 分' : '');
    off(a, 'tailiteracy-r-a-q', n < 2);
  };
  S.push({
    level: 'pro', id: 'adopt-ai-tool', title: 'AIツール導入の判断', pillar: '判断', file: 'adopt.md',
    tag: '<b>課題</b>から始め、実務で試験導入し、測定し、リスクを確認して、<b>制限付き</b>で判断します。',
    code: n1.code,
    html:
      STAGES.map(function (s, k) {
        return I('tailiteracy-r-a-st' + k, 20 + k * 154, 14, '<small>' + (k + 1) + '</small>' + s, { w: 144, cls: 'card gray tailiteracy-r-stage hidden' });
      }).join('') +
      I('tailiteracy-r-a-pb', 20, 76, '<div class="hd">課題</div>' +
        '<div class="tailiteracy-k-line">返信に2日かかり、未対応が毎週増えている。</div>' +
        '<div class="tailiteracy-k-line tailiteracy-k-ok">目標：品質を落とさず速く返信する。</div>', { w: 370, cls: 'card gray tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-r-a-pl', 20, 196, '<div class="hd">試験導入</div>' +
        '<div class="tailiteracy-k-line">担当者6人 · 4週間 · ' + PILOT_EMAILS + ' 通はツールあり、 ' + PILOT_EMAILS + ' 通はなし</div>', { w: 370, cls: 'card blue tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-r-a-rs', 410, 76, '<div class="hd">結果：1通あたりの分数</div>' + bar('tailiteracy-r-a-b0', 'なし') + bar('tailiteracy-r-a-b1', 'DraftPalあり') +
        '<div id="tailiteracy-r-a-q"><div class="tailiteracy-k-line tailiteracy-k-ok">顧客に届いたミス： ' + ERR_OLD + ' 対 ' + ERR_NEW + ' / ' + PILOT_EMAILS + '</div>' +
        '<div class="tailiteracy-k-line tailiteracy-k-ok">顧客評価： ' + RATE_OLD + ' 対 ' + RATE_NEW + ' / 5</div></div>',
        { w: 370, cls: 'card green tailiteracy-k-wrap hidden', style: '--tailiteracy-lw:100px;' }) +
      I('tailiteracy-r-a-fl', 410, 250, '<div class="hd">失敗した場面</div>' +
        '<div class="tailiteracy-k-line tailiteracy-k-bad">苦情： ' + COMPLAINT_REWRITES + ' / ' + COMPLAINTS + ' 件の下書きが冷たく、書き直しが必要</div>',
        { w: 370, cls: 'card red tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-r-a-rk', 20, 196, '<div class="hd">リスク確認</div>' +
        '<div class="tailiteracy-k-line tailiteracy-k-ok">契約：自社データで学習しない ✓</div><div class="tailiteracy-k-line tailiteracy-k-ok">ITセキュリティと法務のレビュー ✓</div>' +
        '<div class="tailiteracy-k-line">コスト例 ¥' + num(COST) + ' /月、削減は約 ' + SAVED_H + ' 時間</div>', { w: 370, cls: 'card amber tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-r-a-dc', 410, 250, '<div class="hd">判断：制限付きで導入</div>' +
        '<div class="tailiteracy-k-line tailiteracy-k-ok">全メールを人がレビュー</div>' +
        '<div class="tailiteracy-k-line tailiteracy-k-ok">苦情・法務案件には使わない</div>' +
        '<div class="tailiteracy-k-line tailiteracy-k-ok">3か月後に数字を見直す</div>', { w: 370, cls: 'card green tailiteracy-k-wrap hidden' }) +
      moral('tailiteracy-r-a-moral', '課題が先、実務で試験導入、証拠で判断、人を関与させ続ける'),
    steps: [
      { line: n1.at('h1', 'p1'), say: 'PaperKiteのサポート責任者Leoに、メール返信を下書きするAI<b>DraftPal</b>の提案が来ました。チームは導入すべきでしょうか？', run: function (a) {
        p1(a, PIPE); stage(a, -1);
      }, wait: 3400 },
      { line: n1.at('h2', 'q1'), say: 'ツールではなく<b>課題</b>から始めます：返信に2日かかり、未対応が増えています。目標は品質を落とさず速くすることです。', run: function (a) {
        p1(a, PIPE + ' tailiteracy-r-a-pb'); stage(a, 0);
      }, wait: 4000 },
      { line: n1.at('h3', 'l1'), say: '実務で<b>試験導入（パイロット）</b>を行います：担当者6人で4週間、公平に比べるため、DraftPalありで600通、なしで600通。', run: function (a) {
        p1(a, PIPE + ' tailiteracy-r-a-pb tailiteracy-r-a-pl'); stage(a, 1);
      }, wait: 4000 },
      { line: n1.at('h4', 'm1'), say: '1通あたりの時間は<b>9.0分から6.0分</b>に減少：担当者がゼロから書かず下書きを直すので、33%速くなりました。', run: function (a) {
        p1(a, PIPE + ' tailiteracy-r-a-pb tailiteracy-r-a-pl tailiteracy-r-a-rs'); stage(a, 2); res(a, 1);
      }, wait: 4000 },
      { line: n1.at('m1'), say: '品質は維持：顧客に届いたミスは600通あたり<b>4件対3件</b>で、顧客評価もほぼ同じです。', run: function (a) {
        p1(a, PIPE + ' tailiteracy-r-a-pb tailiteracy-r-a-pl tailiteracy-r-a-rs'); stage(a, 2); res(a, 2);
      }, wait: 3800 },
      { line: n1.at('m2'), say: 'ただし<b>失敗する</b>場面に注目：苦情への下書き40件中9件は冷たい印象で、書き直しが必要でした。これがルールを左右します。', run: function (a) {
        p1(a, PIPE + ' tailiteracy-r-a-pb tailiteracy-r-a-pl tailiteracy-r-a-rs tailiteracy-r-a-fl'); stage(a, 2); res(a, 2);
      }, wait: 4000 },
      { line: n1.at('h5', 'r1', 'r2'), say: 'ITと法務による<b>リスク確認</b>：契約ではPaperKiteのデータで学習しないと定めています。コスト例は月¥90,000、削減時間は約600時間です。', run: function (a) {
        p1(a, PIPE + ' tailiteracy-r-a-pb tailiteracy-r-a-rs tailiteracy-r-a-fl tailiteracy-r-a-rk'); stage(a, 3); res(a, 2);
      }, wait: 4400 },
      { line: n1.at('h6', 'd1', 'd2', 'd3'), say: '判断：<b>制限付きで導入</b>。全メールを人がレビューし、苦情・法務案件にはAIを使わず、3か月後に見直します。', run: function (a) {
        p1(a, PIPE + ' tailiteracy-r-a-pb tailiteracy-r-a-rs tailiteracy-r-a-rk tailiteracy-r-a-dc'); stage(a, 4); res(a, 2);
      }, wait: 4400 },
      { line: n1.at('h7', 't1'), say: 'どんなAIツールにも使える型：<b>課題が先</b>、実務で試験導入、証拠で判断、人を関与させ続ける。', run: function (a) {
        p1(a, PIPE + ' tailiteracy-r-a-pb tailiteracy-r-a-rs tailiteracy-r-a-rk tailiteracy-r-a-dc tailiteracy-r-a-moral'); stage(a, 5); res(a, 2);
      }, wait: 3800 }
    ]
  });

  /* ======================= 2. Explaining AI to customers ======================= */
  var n2 = notes('explain-ai-customers', [
    ['h1', '# AIを顧客に説明する'],
    ['p1', '事例：Hoshi Insuranceと不安な顧客'],
    ['b1', ''],
    ['h2', '# うまくいかない原因'],
    ['w1', '- 誇大な宣伝と専門用語：「AI搭載エンジン」'],
    ['w2', '- 人が判断する場面に触れていない'],
    ['b2', ''],
    ['h3', '# 良い説明に含めること'],
    ['c1', '- AIがすること、しないこと'],
    ['c2', '- どこで人が判断するか'],
    ['c3', '- 人への連絡方法'],
    ['c4', '- 使うデータ'],
    ['b3', ''],
    ['h4', '# 約束してはいけないこと'],
    ['n1', '- 「決して間違えない」「瞬時」「完全に偏りがない」'],
    ['b4', ''],
    ['h5', '# まとめ'],
    ['t1', '- 分かりやすく、正直に、人への道を添えて']
  ]);
  var COVER = ['AIがすること', 'AIがしないこと', 'どこで人が判断するか', '人に連絡する方法', '使うデータ'];
  var GOOD = [
    'コンピュータープログラムが書類がそろっているか確認し、請求を種類ごとに分けます。支払うかどうかは決めません。',
    '請求をお断り・減額する判断は、すべて当社の担当者が行います。いつでも「担当者」と返信すれば話せます。',
    '今回の請求でお送りいただいた書類だけを読みます。請求がどう扱われたかはお問い合わせいただけます。'
  ];
  var NEVER = ['決して間違えない', '瞬時に判断', '完全に偏りがない'];
  if (COVER.length !== 5 || GOOD.length !== 3 || NEVER.length !== 3) throw new Error('explain-ai-customers: data');
  var p2 = painter('tailiteracy-r-e-yuki tailiteracy-r-e-bub tailiteracy-r-e-bad tailiteracy-r-e-cov tailiteracy-r-e-good tailiteracy-r-e-nev tailiteracy-r-e-moral');
  var yuki = function (a, m) { /* 0 asking, 1 worried, 2 reassured */
    a.text('tailiteracy-r-e-bub', ['「ロボットが私の請求を判断しているの？」', '「じゃあ機械が決めるの？誰かと話せますか？」', '「ありがとう、よく分かりました。安心しました。」'][m]);
    tone(a, 'tailiteracy-r-e-bub', ['blue', 'red', 'green'][m]); tone(a, 'tailiteracy-r-e-yuki', ['blue', 'red', 'green'][m]);
    a.text('tailiteracy-r-e-md', ['質問中', '不安', '安心'][m]);
  };
  var good = function (a, n) { GOOD.forEach(function (g, k) { off(a, 'tailiteracy-r-e-g' + k, k >= n); }); };
  var cov = function (a, n) { COVER.forEach(function (c, k) { a.rm('tailiteracy-r-e-c' + k, 'tailiteracy-k-ok'); if (k < n) a.add('tailiteracy-r-e-c' + k, 'tailiteracy-k-ok'); }); };
  S.push({
    level: 'pro', id: 'explain-ai-customers', title: 'AIを顧客に説明する', pillar: '信頼', file: 'explain-ai.md',
    tag: 'AIが何をするか、どこで<b>人が判断する</b>か、どう連絡できるかを、<b>分かりやすい言葉</b>で顧客に伝えましょう。',
    code: n2.code,
    html:
      I('tailiteracy-r-e-yuki', 20, 22, '<i>Y</i><b>Yuki</b><small>顧客</small><div class="tailiteracy-r-mood"><span class="tailiteracy-k-tag" id="tailiteracy-r-e-md"></span></div>',
        { w: 80, cls: 'tailiteracy-k-av blue hidden' }) +
      I('tailiteracy-r-e-bub', 112, 22, '', { w: 268, cls: 'tailiteracy-k-bub blue hidden' }) +
      I('tailiteracy-r-e-bad', 20, 126, '<div class="hd">最初の返信案</div>' +
        '<div class="tailiteracy-k-line tailiteracy-k-bad">「当社の最先端AI搭載エンジンは、ディープラーニングで請求結果を瞬時に最適化します。」</div>',
        { w: 360, cls: 'card red tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-r-e-cov', 20, 246, '<div class="hd">良い説明に含めること</div>' +
        COVER.map(function (c, k) { return '<span class="tailiteracy-k-line" style="display:inline-block;margin-right:4px" id="tailiteracy-r-e-c' + k + '">' + c + '</span>'; }).join(''),
        { w: 360, cls: 'card gray tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-r-e-good', 400, 14, '<div class="hd">書き直した返信</div>' +
        GOOD.map(function (g, k) { return '<div class="tailiteracy-k-line tailiteracy-k-ok" id="tailiteracy-r-e-g' + k + '">' + g + '</div>'; }).join(''),
        { w: 380, cls: 'card green tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-r-e-nev', 400, 290, '<div class="hd">約束してはいけないこと</div><div class="tailiteracy-k-chips">' +
        NEVER.map(function (n) { return '<span class="chip red tailiteracy-r-x">' + n + '</span>'; }).join('') + '</div>',
        { w: 380, cls: 'card red tailiteracy-k-wrap hidden' }) +
      moral('tailiteracy-r-e-moral', '分かりやすく、正直に、人への道を添えて：それが信頼を築く方法です'),
    steps: [
      { line: n2.at('h1', 'p1'), say: 'Hoshi InsuranceはAIで請求書類を確認しています。顧客のYukiから問い合わせが来ました：<b>「ロボットが私の請求を判断しているの？」</b>', run: function (a) {
        p2(a, 'tailiteracy-r-e-yuki tailiteracy-r-e-bub'); yuki(a, 0);
      }, wait: 3600 },
      { line: n2.at('h2', 'w1'), say: '最初の返信案はマーケティング資料からの流用でした：<b>「最先端のAI搭載エンジン…ディープラーニング…瞬時に」</b>', run: function (a) {
        p2(a, 'tailiteracy-r-e-yuki tailiteracy-r-e-bub tailiteracy-r-e-bad'); yuki(a, 0);
      }, wait: 3800 },
      { line: n2.at('w2'), say: 'Yukiは<b>さらに不安</b>になりました：機械が判断しているように聞こえ、人については何も書かれていません。', run: function (a) {
        p2(a, 'tailiteracy-r-e-yuki tailiteracy-r-e-bub tailiteracy-r-e-bad'); yuki(a, 1);
      }, wait: 3600 },
      { line: n2.at('h3', 'c1', 'c2', 'c3', 'c4'), say: '良い説明は5つのことを含みます：AIが<b>すること</b>と<b>しないこと</b>、どこで<b>人が判断する</b>か、どう<b>連絡</b>できるか、どんな<b>データ</b>を使うか。', run: function (a) {
        p2(a, 'tailiteracy-r-e-yuki tailiteracy-r-e-bub tailiteracy-r-e-bad tailiteracy-r-e-cov'); yuki(a, 1); cov(a, 0);
      }, wait: 4400 },
      { line: n2.at('c1'), say: '書き直し その1：プログラムは<b>書類を確認</b>し、請求を分類します。支払うかどうかは決めません。', run: function (a) {
        p2(a, 'tailiteracy-r-e-yuki tailiteracy-r-e-bub tailiteracy-r-e-bad tailiteracy-r-e-cov tailiteracy-r-e-good'); yuki(a, 1); cov(a, 2); good(a, 1);
      }, wait: 3800 },
      { line: n2.at('c2', 'c3'), say: 'その2：請求をお断り・減額する判断はすべて<b>担当者</b>が行い、Yukiはいつでも連絡できます。', run: function (a) {
        p2(a, 'tailiteracy-r-e-yuki tailiteracy-r-e-bub tailiteracy-r-e-bad tailiteracy-r-e-cov tailiteracy-r-e-good'); yuki(a, 1); cov(a, 4); good(a, 2);
      }, wait: 3800 },
      { line: n2.at('c4'), say: 'その3：どの<b>データ</b>を読むか、扱いについてどう問い合わせるか。Yukiの返信：「ありがとう、よく分かりました。」', run: function (a) {
        p2(a, 'tailiteracy-r-e-yuki tailiteracy-r-e-bub tailiteracy-r-e-cov tailiteracy-r-e-good'); yuki(a, 2); cov(a, 5); good(a, 3);
      }, wait: 4000 },
      { line: n2.at('h4', 'n1'), say: 'そして約束しすぎないこと：<b>決して間違えない</b>、常に瞬時、完全に偏りがないAIはありません。そうした約束は後で信頼を壊します。', run: function (a) {
        p2(a, 'tailiteracy-r-e-yuki tailiteracy-r-e-bub tailiteracy-r-e-cov tailiteracy-r-e-good tailiteracy-r-e-nev'); yuki(a, 2); cov(a, 5); good(a, 3);
      }, wait: 4000 },
      { line: n2.at('h5', 't1'), say: '分かりやすく、正直に、そして<b>人への道</b>を添えて。多くの地域では、AIとやり取りしていることを伝えるのは法的義務でもあります。', run: function (a) {
        p2(a, 'tailiteracy-r-e-yuki tailiteracy-r-e-bub tailiteracy-r-e-cov tailiteracy-r-e-good tailiteracy-r-e-nev tailiteracy-r-e-moral'); yuki(a, 2); cov(a, 5); good(a, 3);
      }, wait: 3800 }
    ]
  });

  /* ======================= 3. A misinformation case ======================= */
  var n3 = notes('misinformation-case', [
    ['h1', '# 偽情報の事例'],
    ['p1', 'PaperKiteの偽の「倉庫火災」投稿'],
    ['b1', ''],
    ['h2', '# 反応する前に確認'],
    ['v1', '- 発信元：誰が、いつから投稿しているか？'],
    ['v2', '- 画像：不自然な細部。以前のコピーを検索'],
    ['v3', '- 別の連絡手段：既知の番号で現場に電話'],
    ['b2', ''],
    ['h3', '# 公式チャネルで素早く対応'],
    ['r1', '- 短い声明：事実と、取るべき行動'],
    ['r2', '- 偽の返金リンクへの注意喚起'],
    ['r3', '- 投稿を通報。偽物は再投稿しない'],
    ['b3', ''],
    ['h4', '# その後'],
    ['a1', '- 言及を毎日監視'],
    ['a2', '- 初動声明を用意しておく'],
    ['a3', '- 30分以内に承認できる人を決めておく'],
    ['b4', ''],
    ['h5', '# まとめ'],
    ['t1', '- 確認し、公式チャネルで対応し、拡散しない']
  ]);
  /* timeline (fictional): [time, total shares of the fake, total views of PaperKite's statement] */
  var TL = [['09:00', 0, 0], ['09:30', 300, 0], ['10:00', 1800, 0], ['10:30', 6500, 0], ['11:00', 8200, 4000], ['12:00', 9000, 15000]];
  var MAXV = 15000, STATEMENT_AT = 4; /* the statement went out at 10:40, before the 11:00 count */
  var before = TL[3][1] - TL[2][1], after = TL[4][1] - TL[3][1];
  if (before !== 4700 || after !== 1700 || TL[5][2] !== MAXV || TL[5][1] !== 9000) throw new Error('misinformation-case: data');
  var CHECKS = ['発信元：新しいアカウント、他の投稿なし', '画像：崩れた看板文字、自社の建物ではない、以前のコピーなし',
    '倉庫責任者（既知の番号）：「すべて通常どおりです。」'];
  var p3 = painter('tailiteracy-r-m-post tailiteracy-r-m-ch tailiteracy-r-m-vf tailiteracy-r-m-rs tailiteracy-r-m-af tailiteracy-r-m-moral');
  var chart = function (a, n, st) {
    TL.forEach(function (t, k) {
      a.css('tailiteracy-r-m-sh' + k, 'height', (k < n ? Math.round(t[1] / MAXV * 100) : 0) + '%');
      a.css('tailiteracy-r-m-st' + k, 'height', (k < n && st ? Math.round(t[2] / MAXV * 100) : 0) + '%');
    });
    a.text('tailiteracy-r-m-tot', n ? num(TL[n - 1][1]) + ' シェア · 時刻 ' + TL[n - 1][0] : '');
    a.rm('tailiteracy-r-m-c' + STATEMENT_AT, 'tailiteracy-r-mark'); if (st) a.add('tailiteracy-r-m-c' + STATEMENT_AT, 'tailiteracy-r-mark');
  };
  var checks = function (a, n) { CHECKS.forEach(function (c, k) { off(a, 'tailiteracy-r-m-v' + k, k >= n); }); };
  var stamp = function (a, on) { a.css('tailiteracy-r-m-stamp', 'opacity', on ? '1' : '0'); };
  S.push({
    level: 'pro', id: 'misinformation-case', title: '偽情報の事例', pillar: '対応', file: 'misinformation.md',
    tag: 'AIで作られた自社の偽画像が急速に広がっています。<b>確認</b>してから、<b>公式チャネル</b>で素早く答えましょう。',
    code: n3.code,
    html:
      I('tailiteracy-r-m-post', 20, 14, '<div class="hd">@kite_news_now · 09:00</div>' +
        '<div class="tailiteracy-k-sub" style="color:var(--text)">速報：PaperKiteの倉庫が火事！注文はキャンセル。返金はこちら：paperkite-refund.example</div>' +
        '<div class="tailiteracy-r-img"><svg viewBox="0 0 280 112" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
        '<rect width="280" height="112" fill="#3a3f4d"/><rect x="40" y="46" width="170" height="56" fill="#7a808e"/><path d="M34 48 L125 18 L216 48 Z" fill="#5d6270"/>' +
        '<rect x="70" y="58" width="60" height="10" fill="#c9ccd3"/><rect x="0" y="100" width="280" height="12" fill="#22252d"/>' +
        '<path d="M120 46 C110 20 140 22 132 2 C160 20 150 34 168 30 C170 44 184 30 180 52 Z" fill="#f08a24"/>' +
        '<path d="M136 46 C132 30 150 30 146 16 C162 30 158 38 168 40 C168 48 160 50 156 52 Z" fill="#ffd24a"/></svg>' +
        '<div class="tailiteracy-r-stamp" id="tailiteracy-r-m-stamp">偽物</div></div>', { w: 300, cls: 'card red tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-r-m-ch', 340, 14, '<div class="hd">拡散の推移（累計）</div><div class="tailiteracy-r-chart">' +
        TL.map(function (t, k) { return '<div class="tailiteracy-r-col" id="tailiteracy-r-m-c' + k + '"><i class="tailiteracy-r-sh" id="tailiteracy-r-m-sh' + k + '"></i><i class="tailiteracy-r-st" id="tailiteracy-r-m-st' + k + '"></i></div>'; }).join('') +
        '</div><div class="tailiteracy-r-xl">' + TL.map(function (t) { return '<span>' + t[0] + '</span>'; }).join('') + '</div>' +
        '<div class="tailiteracy-r-key"><span><i style="background:var(--red)"></i>偽投稿のシェア数</span><span><i style="background:var(--green)"></i>自社声明の閲覧数</span>' +
        '<b id="tailiteracy-r-m-tot"></b></div>', { w: 440, cls: 'card gray tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-r-m-vf', 20, 206, '<div class="hd">確認</div>' +
        CHECKS.map(function (c, k) { return '<div class="tailiteracy-k-line tailiteracy-k-ok" id="tailiteracy-r-m-v' + k + '">' + c + '</div>'; }).join(''),
        { w: 300, cls: 'card blue tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-r-m-rs', 340, 236, '<div class="hd">10:40 · 公式声明</div>' +
        '<div class="tailiteracy-k-line tailiteracy-k-ok">「火災は発生していません。注文は通常どおりです。リンクでカード情報をお尋ねすることはありません。」</div>' +
        '<div class="tailiteracy-k-line">自社サイトと公式アカウントで発表 · 偽投稿は通報 · 再投稿なし</div>',
        { w: 440, cls: 'card green tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-r-m-af', 20, 206, '<div class="hd">教訓</div>' +
        '<div class="tailiteracy-k-line">言及を毎日監視</div><div class="tailiteracy-k-line">初動声明を用意しておく</div>' +
        '<div class="tailiteracy-k-line">30分以内に承認</div>', { w: 300, cls: 'card purple tailiteracy-k-wrap hidden' }) +
      moral('tailiteracy-r-m-moral', '反応する前に確認し、公式チャネルで答え、偽物を広げない'),
    steps: [
      { line: n3.at('h1', 'p1'), say: '09:00：PaperKiteの倉庫が<b>火事</b>だとする投稿が現れ、全注文がキャンセルされたとして「返金」ページへのリンクを載せています。', run: function (a) {
        p3(a, 'tailiteracy-r-m-post'); stamp(a, false);
      }, wait: 3800 },
      { line: n3.at('p1'), say: '急速に拡散：10:00までに<b>1,800シェア</b>。注文を心配した顧客からサポートに電話が入り始めます。', run: function (a) {
        p3(a, 'tailiteracy-r-m-post tailiteracy-r-m-ch'); stamp(a, false); chart(a, 3, false);
      }, wait: 3800 },
      { line: n3.at('h2', 'v1'), say: '反応する前に確認。<b>発信元</b>：アカウントは昨日作られ、他の投稿はありません。', run: function (a) {
        p3(a, 'tailiteracy-r-m-post tailiteracy-r-m-ch tailiteracy-r-m-vf'); stamp(a, false); chart(a, 3, false); checks(a, 1);
      }, wait: 3800 },
      { line: n3.at('v2'), say: '<b>画像</b>：看板の文字が崩れ、建物はPaperKiteのものではありません。画像検索で以前のコピーは見つからず、今朝<b>AIで作られた</b>可能性が高いと分かります。', run: function (a) {
        p3(a, 'tailiteracy-r-m-post tailiteracy-r-m-ch tailiteracy-r-m-vf'); stamp(a, false); chart(a, 3, false); checks(a, 2);
      }, wait: 4200 },
      { line: n3.at('v3'), say: '<b>別の連絡手段</b>：チームが知っている番号で倉庫責任者に確認すると、すべて通常どおり。投稿は<b>偽物</b>です。', run: function (a) {
        p3(a, 'tailiteracy-r-m-post tailiteracy-r-m-ch tailiteracy-r-m-vf'); stamp(a, true); chart(a, 4, false); checks(a, 3);
      }, wait: 4000 },
      { line: n3.at('h3', 'r1', 'r2', 'r3'), say: '10:40：公式チャネルで短い<b>声明</b>を出し、偽の返金リンクに注意を促し、プラットフォームに通報。偽の画像は再投稿しません。', run: function (a) {
        p3(a, 'tailiteracy-r-m-post tailiteracy-r-m-ch tailiteracy-r-m-vf tailiteracy-r-m-rs'); stamp(a, true); chart(a, 4, true); checks(a, 3);
      }, wait: 4400 },
      { line: n3.at('r1'), say: '拡散は鈍化：声明前の30分で+4,700シェア、声明後は+1,700。12:00までに声明は<b>15,000回閲覧</b>されました。', run: function (a) {
        p3(a, 'tailiteracy-r-m-post tailiteracy-r-m-ch tailiteracy-r-m-vf tailiteracy-r-m-rs'); stamp(a, true); chart(a, 6, true); checks(a, 3);
      }, wait: 4400 },
      { line: n3.at('h4', 'a1', 'a2', 'a3'), say: 'その後チームは合意しました：言及を毎日監視し、<b>初動声明</b>を用意し、30分以内に承認できる人を決めておく。', run: function (a) {
        p3(a, 'tailiteracy-r-m-post tailiteracy-r-m-ch tailiteracy-r-m-rs tailiteracy-r-m-af'); stamp(a, true); chart(a, 6, true); checks(a, 3);
      }, wait: 4200 },
      { line: n3.at('h5', 't1'), say: 'AIによる偽物では、双方にとってスピードが重要です。<b>確認</b>し、<b>公式チャネル</b>で答え、自分で偽物を広げないこと。', run: function (a) {
        p3(a, 'tailiteracy-r-m-post tailiteracy-r-m-ch tailiteracy-r-m-rs tailiteracy-r-m-af tailiteracy-r-m-moral'); stamp(a, true); chart(a, 6, true); checks(a, 3);
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'adopt-ai-tool': {
      facts: [
        ['課題の明確化', '今、何が遅い・高い・ミスが多いのか、「良くなった」をどう測るか'],
        ['試験導入（パイロット）', '実務での小規模で期間を区切った試行。ツールを使わないグループと比べるのが理想'],
        ['成功の指標', '時間、品質（ミス、評価）、コスト。試験導入の前に合意しておく'],
        ['制限付き導入', '一部の用途でツールを承認し、人によるレビューと見直しの日付を設ける'],
        ['総コスト', 'ライセンス料に加え、研修、レビュー時間、IT設定、将来の乗り換えの手間']
      ],
      pitfalls: [
        '競合が導入したからと、明確な課題なしにツールを買う。',
        '熱心な人と簡単なケースだけで試験導入し、全員に展開する。',
        '削減時間は数えても、AIの出力を確認する時間を数えない。'
      ],
      uses: [
        'メールの下書き、議事録、文書検索、定型メッセージの翻訳。',
        '1ページの判断記録：課題、試験導入の結果、リスク、制限、見直し日。',
        '日本では、試験導入の証拠とリスク確認を添付すると、稟議が早く進みます。'
      ],
      interview: [
        { q: '上司が来週AIツールを買いたいと言っています。何を提案しますか？', a: '課題と成功の測り方を合意し、比較グループを置いて実務で短い試験導入を行い、ITと法務でデータと契約条件を確認してから、必要なら制限付きで判断します。' },
        { q: '試験導入で時間は削減されたが、悪い出力もありました。中止しますか？', a: '必ずしも中止しません。失敗する場面を見つけ、そのケースを除外するかレビューを加え、制限と見直し日を付けて承認します。' }
      ]
    },
    'explain-ai-customers': {
      facts: [
        ['透明性', 'AIが関わっていることと、その役割を伝えること。EU AI法のチャットボットのように、法的に義務付けられている地域もある'],
        ['ヒューマン・イン・ザ・ループ', '重要な判断は人が行う、またはレビューする'],
        ['人への道', '人につながる明確な手段：電話、返信キーワード、フォーム'],
        ['分かりやすい言葉', '短い文、日常の言葉、誇大な宣伝や専門用語なし'],
        ['日本の状況', '顧客は安心を重視することが多い：誰が責任を持つかを明確に伝える']
      ],
      pitfalls: [
        'マーケティングの言葉（「AI搭載」「最先端」）をカスタマーサービスの返信にそのまま使う。',
        'チャットボットがボットであることを隠す。',
        '完璧を約束する：「決して間違えない」「瞬時」「完全に偏りがない」。'
      ],
      uses: [
        'チャット、メール、サイトのFAQで使える、AI利用に関する短い定型文。',
        '現場スタッフが3文でAIを説明できるようにする研修。',
        '担当者との話し方や判断への異議の申し立て方を顧客に伝える。'
      ],
      interview: [
        { q: '顧客から、申込をAIが判断したのか聞かれました。どう答えますか？', a: '正直に分かりやすく：AIが何をしたか（例：書類の確認）、判断したのは人であること、担当者と話したり再審査を求めたりする方法を伝えます。' },
        { q: '顧客に「AI搭載」のような言葉を避けるのはなぜですか？', a: '立派に聞こえても顧客に何が起きるかは何も伝わらず、かえって不安にさせることがあります。代わりに何をするかを伝えましょう。' }
      ]
    },
    'misinformation-case': {
      facts: [
        ['誤情報', '悪意なく広まる誤った情報。意図的に広めるものは偽情報（ディスインフォメーション）'],
        ['画像の逆検索', '画像で検索し、ネット上のどこに、いつから載っているかを調べること'],
        ['初動声明', '事前承認された短いメッセージ：「把握しています。分かっていることはこれです。続報はここでお知らせします」'],
        ['公式チャネル', '自社サイト、認証済みアカウント、顧客へのメールなど、信頼できる場'],
        ['フィッシングリンク', 'カード情報やログイン情報を盗もうとする偽のページ。偽ニュースに添えられることが多い']
      ],
      pitfalls: [
        '誤りを正すつもりで偽の画像を再投稿し、さらに広げてしまう。',
        '偽物が広がる間に、完璧な声明を何時間も待つ。',
        '確認前に反応し、事実でないことを認めてしまう。'
      ],
      uses: [
        '社名や製品名のSNS監視。',
        '緊急連絡先リストと30分の承認ルート。',
        '電話担当が声明と同じ事実を伝えるためのサポート用スクリプト。'
      ],
      interview: [
        { q: '自社製品が故障する偽動画が拡散しています。まず何をしますか？', a: '素早く確認し（発信元、元の映像、社内チーム）、公式チャネルで短く事実に基づく声明を出し、投稿を通報し、サポートスタッフに説明し、監視を続けます。' },
        { q: '大きく「偽物」と表示して共有しないのはなぜですか？', a: '共有のたびに画像がさらに広がります。代わりに内容を説明し、事実へのリンクを示しましょう。' }
      ]
    }
  });
})();
