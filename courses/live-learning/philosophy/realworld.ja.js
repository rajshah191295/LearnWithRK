/* Human Philosophy track — Real-world lessons (level 'pro'): philosophy applied to decisions at work
 * and in life, with fictional people and companies.
 *   ph-ethics-at-work · ph-ai-ethics · ph-argument-mapping · ph-meaning-of-work
 * Stage is 800 x 450 px; the right-hand panel is a NOTES panel (lang: 'notes').
 * Step `line` numbers are 0-indexed lines of each lesson's notes.
 * Every number on stage is computed from the fixed data below, with a check that throws if it drifts
 * from the numbers written in the notes. Every step sets its end state directly (a.later runs
 * immediately while fast-forwarding), so a deep link lands on the same picture as live playback.
 * Element ids and classes are prefixed dph-p-; CSS lives in realworld.css. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (pre, n) { return range(n).map(function (k) { return pre + k; }).join(' '); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var num = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var pct = function (v) { return Math.round(v * 100) + '%'; };
  /* key/value line inside a card */
  var kv = function (key, val, id) { return '<div class="dph-p-kv"><i>' + key + '</i><b' + (id ? ' id="' + id + '"' : '') + '>' + val + '</b></div>'; };

  /* stick figure, same drawing as the core lessons (styled by track.css .ph-fig) */
  var FIG = '<svg viewBox="0 0 40 90" aria-hidden="true">' +
    '<path class="ph-limb" d="M20 23 V56 M20 56 L10 86 M20 56 L30 86"/>' +
    '<path class="ph-limb ph-a1" d="M20 33 L8 51 M20 33 L32 51"/>' +
    '<path class="ph-limb ph-a2" d="M20 33 L8 51 M20 33 L37 22"/>' +
    '<circle class="ph-head" cx="20" cy="12" r="10"/>' +
    '<path class="ph-smile" d="M15.5 11.5 Q20 15.5 24.5 11.5"/><path class="ph-frown" d="M15.5 14.5 Q20 10.5 24.5 14.5"/></svg>';
  var fig = function (id, x, y, w, cls) { return I(id, x, y, FIG, { w: w, h: Math.round(w * 90 / 40), cls: 'ph-fig ' + (cls || 'gray') + ' hidden' }); };

  var S = [];

  /* ======================= 1. Ethics at work: three lenses on a recall ======================= */
  var EW_UNITS = 200000, EW_RATE = 1 / 10000, EW_FIX = 15;          /* € per repaired kettle */
  var EW_EXP = Math.round(EW_UNITS * EW_RATE);                       /* expected overheats */
  var EW_OPT = [
    { t: 'A · 静かな修正：新品のみ', reach: 0 },
    { t: 'B · 顧客の申し出時のみ修理', reach: 0.25 },
    { t: 'C · 公開リコール、無償修理', reach: 0.8 }
  ];
  EW_OPT.forEach(function (o) {
    o.cost = Math.round(EW_UNITS * o.reach) * EW_FIX;
    o.left = Math.round(EW_EXP * (1 - o.reach));
    o.saved = EW_EXP - o.left;
    o.per = o.saved ? o.cost / o.saved : 0;
  });
  var eur = function (v) { return v >= 1e6 ? '€' + (v / 1e6).toFixed(1) + 'M' : v >= 1000 ? '€' + Math.round(v / 1000) + 'k' : '€' + v; };
  if (EW_EXP !== 20 || EW_OPT.map(function (o) { return o.left; }).join() !== '20,15,4' ||
      EW_OPT.map(function (o) { return o.cost; }).join() !== '0,750000,2400000' ||
      EW_OPT[1].per !== 150000 || EW_OPT[2].per !== 150000) throw new Error('ph-ethics-at-work: data');
  /* verdict per lens (0 = fails, 1 = partly, 2 = passes) for options A, B, C; labels per lens */
  var EW_V = [[0, 0, 0], [1, 1, 1], [2, 2, 2]];
  var EW_LENS = [
    ['✗ 害が最大', '~ 害が一部', '✓ 害が最小'],
    ['✗ 危険を隠す', '~ 半分だけ', '✓ すべて伝える'],
    ['✗ 不合格', '~ 弱腰', '✓ 公明正大']
  ];
  var EW_TONE = ['red', 'amber', 'green'];
  var ewRow = function (o, k) {
    var id = 'dph-p-ew-r' + k;
    return I(id, 20, 180 + k * 42,
      '<span class="dph-p-o">' + o.t + '</span><span class="dph-p-n" id="' + id + 'c">–</span><span class="dph-p-n" id="' + id + 'l">–</span>' +
      range(3).map(function (l) { return '<span class="dph-p-v" id="' + id + 'v' + l + '">–</span>'; }).join(''),
      { w: 760, h: 36, cls: 'dph-p-row gray hidden' });
  };
  var ewLens = function (a, l) {
    EW_OPT.forEach(function (o, k) {
      var id = 'dph-p-ew-r' + k + 'v' + l, v = EW_V[k][l];
      a.set(id, EW_LENS[l][v]); tone(a, id, EW_TONE[v]);
    });
  };
  var EW_CARDS = 'dph-p-ew-note dph-p-ew-news dph-p-ew-dec';

  S.push({
    level: 'pro', id: 'ph-ethics-at-work', title: '職場の倫理：製品リコール', pillar: '応用倫理', file: 'recall-decision.md',
    tag: '架空の家電メーカーでの難しい判断を、<b>結果</b>、<b>義務</b>、<b>人格</b>という 3 つのレンズで、実際の数字を使って検証します。',
    code: [
      '# 事例：Corvane Appliances（架空）',
      '電気ケトル K2：200,000 台販売',
      '試験所：10,000 台に 1 台が過熱しうる',
      '→ 約 20 件の過熱が見込まれる',
      '',
      '# ステップ 1：誰が影響を受けるか？',
      '顧客、従業員、オーナー、規制当局',
      '',
      '# ステップ 2：現実的な選択肢を挙げる',
      'A. 静かな修正：新品だけ変更',
      'B. 顧客が求めたときだけ修理（25%）',
      'C. 公開リコール、無償修理（80%）',
      '- 修理費は 1 台あたり €15',
      '',
      '# ステップ 3：各選択肢を 3 つのレンズで検証',
      '結果：費用に対して害は最小か？',
      '義務：誠実か？ 人々の選択を尊重するか？',
      '徳：誠実な人ならどうするか？',
      '- 新聞テスト：公に説明できるか？',
      '',
      '# ステップ 4：決めて、書き残す',
      'レンズが一致 → 実行。食い違う → その',
      'トレードオフを明示し、選び、理由を記録'
    ].join('\n'),
    html: svg() +
      I('dph-p-ew-case', 20, 14, '<div class="hd">Corvane · 電気ケトル K2</div>' +
        kv('販売台数', num(EW_UNITS)) + kv('故障率', '1 / ' + num(Math.round(1 / EW_RATE))) +
        kv('想定される過熱', '<span id="dph-p-ew-exp">–</span>'), { w: 300, cls: 'card blue hidden' }) +
      fig('dph-p-ew-fig', 368, 16, 30, 'blue') +
      I('dph-p-ew-figl', 318, 88, 'Mira · 品質責任者', { w: 130, cls: 'ph-lab blue hidden' }) +
      I('dph-p-ew-who', 460, 14, '<span class="dph-p-rl">影響を受ける人</span>', { w: 320, h: 126, cls: 'region hidden' }) +
      ['顧客 · 安全', '従業員 · 雇用', '株主 · 費用', '規制当局 · 法律'].map(function (t, k) {
        return I('dph-p-ew-s' + k, 474 + (k % 2) * 150, 46 + Math.floor(k / 2) * 44, t, { w: 140, cls: 'ph-ch ' + ['red', 'blue', 'amber', 'purple'][k] + ' hidden' });
      }).join('') +
      I('dph-p-ew-hd', 20, 148, '<span class="dph-p-o">案</span><span class="dph-p-n">費用</span><span class="dph-p-n">残る過熱</span>' +
        '<span class="dph-p-v">結果</span><span class="dph-p-v">義務</span><span class="dph-p-v">人格</span>',
        { w: 760, h: 28, cls: 'dph-p-row dph-p-head hidden' }) +
      EW_OPT.map(ewRow).join('') +
      I('dph-p-ew-note', 20, 314, '<b>防いだ過熱 1 件あたりの費用：</b>B ' + eur(EW_OPT[1].per) + ' · C ' + eur(EW_OPT[2].per) +
        '<small>どれも 1 件あたりの価格は同じ。ただし C が防ぐのは ' + EW_OPT[2].saved + ' / ' + EW_EXP + ' 件です。</small>', { w: 760, cls: 'dph-p-note amber hidden' }) +
      I('dph-p-ew-news', 20, 314, '<q>Corvane は K2 の欠陥を知りながら黙っていた</q><small>案 A に対する新聞テスト：これを公の場で弁明できるか？</small>',
        { w: 760, cls: 'dph-p-note dph-p-news red hidden' }) +
      I('dph-p-ew-dec', 20, 314, '<b>決定：案 C、公開リコール。</b>' +
        '<small>' + eur(EW_OPT[2].cost) + ' で ' + EW_OPT[2].saved + ' / ' + EW_EXP + ' 件の想定過熱を防止 · 3 つのレンズすべてが一致 · 理由を記録済み</small>',
        { w: 760, cls: 'dph-p-note green hidden' }) +
      moral('dph-p-ew-m', '難しい判断は結果・義務・人格で検証し、その理由を書き残す'),
    steps: [
      { line: [0, 1, 2, 3], say: '<b>Corvane</b> の品質責任者 Mira は、K2 電気ケトルの 1 万台に 1 台が過熱しうることを知ります。販売台数は 200,000 台なので、約 <b>' + EW_EXP + ' 件の過熱</b>が見込まれます。', run: function (a) {
        a.show('dph-p-ew-case dph-p-ew-fig dph-p-ew-figl'); a.set('dph-p-ew-exp', String(EW_EXP));
        a.add('dph-p-ew-case', 'glow');
      }, wait: 3000 },
      { line: [5, 6], say: 'まず、<b>影響を受ける人</b>を挙げます。倫理は、その場にいる人だけでなく、利害を持つすべての人を見ることから始まります。', run: function (a) {
        a.rm('dph-p-ew-case', 'glow'); a.show('dph-p-ew-who');
        range(4).forEach(function (k) { a.later(200 + k * 200, function () { a.show('dph-p-ew-s' + k); }); });
      }, wait: 3000 },
      { line: [8, 9, 10, 11], say: '次に、<b>現実の選択肢</b>を挙げます。難しい判断には第三の道が隠れていることが多く、ここでは 3 つあります。', run: function (a) {
        a.show('dph-p-ew-hd');
        range(3).forEach(function (k) { a.later(k * 200, function () { a.show('dph-p-ew-r' + k); }); });
      }, wait: 2800 },
      { line: [10, 11, 12], say: '数字を当てはめます。修理費は 1 台 €15 です。静かな修正は今は費用ゼロですが、 ' + EW_EXP + ' 件の過熱がすべて残ります。リコールは <b>' + eur(EW_OPT[2].cost) + '</b> かかり、残るのは ' + EW_OPT[2].left + '.', run: function (a) {
        EW_OPT.forEach(function (o, k) {
          a.set('dph-p-ew-r' + k + 'c', eur(o.cost));
          a.set('dph-p-ew-r' + k + 'l', String(o.left));
        });
      }, wait: 3200 },
      { line: [14, 15], say: '<b>結果</b>のレンズ：費用に対して害が最も少ないのはどの案か？ B と C は防いだ過熱 1 件あたりの費用は同じですが、C のほうがはるかに多くを防ぎます。', run: function (a) {
        ewLens(a, 0); a.hide(EW_CARDS); a.show('dph-p-ew-note');
      }, wait: 3400 },
      { line: [16], say: '<b>義務</b>のレンズ：顧客には自分の安全に関わるリスクを知る権利があります。A はそれを隠し、B は苦情を言った少数の人にしか伝えません。', run: function (a) {
        ewLens(a, 1); a.hide(EW_CARDS);
      }, wait: 3200 },
      { line: [17, 18], say: '<b>徳</b>のレンズ：誠実で勇気ある会社ならどうするか？ <b>新聞テスト</b>で具体的になります。A はこの見出しに耐えられません。', run: function (a) {
        ewLens(a, 2); a.hide(EW_CARDS); a.show('dph-p-ew-news'); a.flash('dph-p-ew-news', 'shake');
      }, wait: 3400 },
      { line: [20, 21, 22], say: '3 つのレンズはすべて <b>C</b> を指しています。Mira はリコールを提案し、後で検証できるよう理由を書き残します。', run: function (a) {
        a.hide(EW_CARDS); a.show('dph-p-ew-dec');
        a.add('dph-p-ew-r0 dph-p-ew-r1', 'dim'); tone(a, 'dph-p-ew-r2', 'green'); a.add('dph-p-ew-r2', 'glow');
        a.add('dph-p-ew-fig', 'ph-happy');
      }, wait: 3400 },
      { line: [21, 22], say: 'レンズが<b>食い違う</b>とき、答えを決める公式はありません。トレードオフを明示し、選び、理由を記録します。それが判断を弁明可能にします。', run: function (a) {
        a.rm('dph-p-ew-r2', 'glow'); a.show('dph-p-ew-m');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. AI ethics: auditing a hiring screener ======================= */
  var AI_GROUPS = [
    { t: '40 歳未満', apps: 600, pass: 180, after: 180 },
    { t: '40 歳以上', apps: 400, pass: 84, after: 108 }
  ];
  var AI_RULE = 0.8;
  var aiRate = function (g, after) { return (after ? g.after : g.pass) / g.apps; };
  var aiRatio = function (after) { return aiRate(AI_GROUPS[1], after) / aiRate(AI_GROUPS[0], after); };
  var AI_TOTAL = AI_GROUPS[0].apps + AI_GROUPS[1].apps, AI_PASS = AI_GROUPS[0].pass + AI_GROUPS[1].pass;
  var r2 = function (v) { return (Math.round(v * 100) / 100).toFixed(2); };
  if (AI_TOTAL !== 1000 || AI_PASS !== 264 || pct(aiRate(AI_GROUPS[0])) !== '30%' || pct(aiRate(AI_GROUPS[1])) !== '21%' ||
      r2(aiRatio(false)) !== '0.70' || pct(aiRate(AI_GROUPS[1], true)) !== '27%' || r2(aiRatio(true)) !== '0.90' ||
      aiRatio(false) >= AI_RULE || aiRatio(true) < AI_RULE) throw new Error('ph-ai-ethics: data');
  var AI_PR = [
    ['公平性', '機会の平等'], ['透明性', 'AI の使用を知らせる'], ['説明責任', '責任者を明示'],
    ['人による監督', '人が見直せる'], ['プライバシー', '業務に必要なデータのみ']
  ];
  var aiBar = function (g, k) {
    var id = 'dph-p-ai-g' + k;
    return I(id, 20, 86 + k * 40, '<span class="dph-p-bl">' + g.t + '</span><span class="dph-p-bar"><i id="' + id + 'b"></i></span>' +
      '<b class="dph-p-bv" id="' + id + 'v">–</b>', { w: 450, h: 32, cls: 'dph-p-brow ' + (k ? 'amber' : 'blue') + ' hidden' });
  };
  var aiSetBar = function (a, k, after) {
    var g = AI_GROUPS[k], id = 'dph-p-ai-g' + k;
    a.css(id + 'b', 'width', (aiRate(g, after) * 100 / 0.4).toFixed(1) + '%');   /* bar scale: 0–40% */
    a.set(id + 'v', (after ? g.after : g.pass) + ' / ' + g.apps + ' = ' + pct(aiRate(g, after)));
  };
  var aiSetRatio = function (a, after) {
    var v = aiRatio(after), ok = v >= AI_RULE;
    a.css('dph-p-ai-rf', 'width', (v * 100).toFixed(1) + '%');
    a.set('dph-p-ai-rv', r2(v) + (ok ? ' ✓' : ' ✗'));
    tone(a, 'dph-p-ai-ratio', ok ? 'green' : 'red');
  };
  var aiPr = function (a, k, ok) {
    var id = 'dph-p-ai-p' + k + 's';
    a.set(id, ok ? '✓' : '✗'); tone(a, 'dph-p-ai-p' + k, ok ? 'green' : 'red');
  };
  var aiSay = function (a, html, t) { a.show('dph-p-ai-say'); a.set('dph-p-ai-say', html); tone(a, 'dph-p-ai-say', t); };

  S.push({
    level: 'pro', id: 'ph-ai-ethics', title: 'AI 倫理：採用スクリーニングの監査', pillar: 'AI 倫理', file: 'ai-audit.md',
    tag: '架空の採用会社の AI は、年齢の高い応募者を選考に残しにくくなっています。差を測り、原因を見つけ、<b>公平性</b>、<b>透明性</b>、<b>説明責任</b>を確認します。',
    code: [
      '# 事例：Talvo Recruiting（架空）',
      'AI スクリーナーが履歴書 1,000 件を順位付け。264 件が通過',
      '',
      '# 公平性：通過率を比べる',
      '40 歳未満：180 / 600 = 30%',
      '40 歳以上：84 / 400 = 21%',
      '比率 21 ÷ 30 = 0.70（目安：≥ 0.8）',
      '- なぜ？ 過去 10 年の採用実績で学習',
      '- 「卒業年」が年齢の代わりになった',
      '',
      '# 尊重：人は単なるデータ点ではない',
      '透明性：AI の使用とその方法を伝える',
      '説明責任：「モデル」ではなく名前のある責任者',
      '人による監督：人が見直せる',
      'プライバシー：仕事に必要な情報だけ集める',
      '',
      '# 修正し、もう一度測る',
      '卒業年を除外し、再学習',
      '40 歳以上：108 / 400 = 27% → 比率 0.90',
      '四半期ごとに監査を続ける'
    ].join('\n'),
    html: svg(
      wire('dph-p-ai-w0', 'M 152 44 L 182 44') + wire('dph-p-ai-w1', 'M 322 44 L 352 44')
    ) +
      I('dph-p-ai-in', 20, 18, '<b>' + num(AI_TOTAL) + ' 件の履歴書</b><small>応募者</small>', { w: 130, h: 52, cls: 'dph-p-box gray hidden' }) +
      I('dph-p-ai-m', 184, 18, '<b>AI スクリーナー</b><small>Talvo · 履歴書を順位付け</small>', { w: 136, h: 52, cls: 'dph-p-box purple hidden' }) +
      I('dph-p-ai-out', 354, 18, '<b id="dph-p-ai-outb">' + AI_PASS + ' 人通過</b><small>候補者リスト</small>', { w: 116, h: 52, cls: 'dph-p-box green hidden' }) +
      AI_GROUPS.map(aiBar).join('') +
      I('dph-p-ai-ratio', 20, 170, '<span class="dph-p-bl">通過率の比</span>' +
        '<span class="dph-p-gt"><i id="dph-p-ai-rf"></i><em style="left:' + (AI_RULE * 100) + '%"></em></span>' +
        '<b class="dph-p-bv" id="dph-p-ai-rv">–</b>', { w: 450, h: 32, cls: 'dph-p-brow gray hidden' }) +
      I('dph-p-ai-rl', 20, 206, '目安：一方のグループの通過率が他方の 0.8 倍未満ならツールに警告', { w: 450, cls: 'dph-p-cap hidden' }) +
      I('dph-p-ai-why', 20, 228, '<div class="hd">差の原因は？</div>' + kv('学習データ', '過去 10 年の採用実績') +
        kv('最重要の特徴量', '卒業年 → 年齢'), { w: 450, cls: 'card amber hidden' }) +
      I('dph-p-ai-pr', 490, 16, '<div class="hd">倫理チェック</div>' + AI_PR.map(function (p, k) {
        return '<div class="dph-p-pr gray" id="dph-p-ai-p' + k + '"><span><b>' + p[0] + '</b><small>' + p[1] + '</small></span><em id="dph-p-ai-p' + k + 's">?</em></div>';
      }).join(''), { w: 290, cls: 'card purple hidden' }) +
      I('dph-p-ai-say', 20, 334, '', { w: 760, cls: 'dph-p-note gray hidden' }) +
      moral('dph-p-ai-m2', 'システムが誰を取りこぼすかを測り、人が責任を負い続ける'),
    steps: [
      { line: [0, 1], say: '<b>Talvo</b> は AI スクリーナーで 1,000 件の履歴書を順位付けします。選考に残るのは 264 件。速いのは確かですが、公平でしょうか？', run: function (a) {
        a.show('dph-p-ai-in dph-p-ai-m dph-p-ai-out dph-p-ai-pr'); a.draw('dph-p-ai-w0 dph-p-ai-w1');
        a.send('dph-p-ai-in', 'dph-p-ai-m', 'CV'); a.later(500, function () { a.send('dph-p-ai-m', 'dph-p-ai-out', '通過', 'ok'); });
      }, wait: 2800 },
      { line: [3, 4, 5], say: '結果を年齢で分けます。40 歳未満の応募者は <b>30%</b> が通過しますが、40 歳以上では <b>21%</b> にとどまります。', run: function (a) {
        a.show('dph-p-ai-g0 dph-p-ai-g1'); aiSetBar(a, 0, false); aiSetBar(a, 1, false);
      }, wait: 3000 },
      { line: [6], say: '比率は 21 ÷ 30 = <b>0.70</b> で、一般的な目安の <b>0.8</b> を下回ります。公平性のチェックは不合格です。', run: function (a) {
        a.show('dph-p-ai-ratio dph-p-ai-rl'); aiSetRatio(a, false); aiPr(a, 0, false);
        a.flash('dph-p-ai-ratio', 'shake');
      }, wait: 3200 },
      { line: [7, 8], say: 'なぜか？ モデルは<b>過去の採用実績</b>から学習し、「卒業年」が年齢の代わりとして働いていました。古い偏りが、新しい機械に移ったのです。', run: function (a) {
        a.show('dph-p-ai-why'); a.add('dph-p-ai-why', 'glow');
      }, wait: 3200 },
      { line: [10, 11], say: 'カント：人を<b>目的として扱い、決して単に手段としてのみ扱ってはならない</b>。応募者は AI に判定されたことを知らされず、異議を唱えることもできませんでした。', run: function (a) {
        a.rm('dph-p-ai-why', 'glow'); aiPr(a, 1, false);
        aiSay(a, '<q>人をつねに目的として扱い、決して単に手段としてのみ扱ってはならない。</q><small>カント『<i>基礎づけ</i>』（1785 年）より · 応募者は AI に順位付けされたことを知らなかった</small>', 'purple');
      }, wait: 3400 },
      { line: [12], say: '「モデルが決めた」は、サルトルが<b>自己欺瞞</b>と呼んだものです。人間の選択を、選択ではなかったかのように装うことです。誰かがツールに責任を持たなければなりません。', run: function (a) {
        aiPr(a, 2, false);
        aiSay(a, '<q>決めたのはモデルで、私たちではない。</q><small>自己欺瞞（サルトル）：ツールを使うこと、その設定を選んだのは人間</small>', 'red');
      }, wait: 3400 },
      { line: [13, 14], say: '低スコアの応募者は<b>人による確認なし</b>で不採用になり、応募フォームでは業務に不要な生年月日まで求めていました。', run: function (a) {
        aiPr(a, 3, false); aiPr(a, 4, false);
        aiSay(a, '<b>5 項目中 5 項目が不合格。</b><small>ツールは速いが、その動作を誰も見ることも、問うことも、責任を負うこともできない</small>', 'red');
      }, wait: 3200 },
      { line: [16, 17, 18], say: '原因を直します。卒業年を外して再学習すると、400 人中 108 人が通過し（<b>27%</b>）、比率は <b>0.90</b> に上がります。', run: function (a) {
        a.hide('dph-p-ai-why'); aiSetBar(a, 1, true); aiSetRatio(a, true); aiPr(a, 0, true);
        a.set('dph-p-ai-outb', (AI_GROUPS[0].after + AI_GROUPS[1].after) + ' 人通過');
        aiSay(a, '<b>卒業年を除いて再学習。</b><small>比率 ' + r2(aiRatio(false)) + ' → ' + r2(aiRatio(true)) + ' · 同じ 1,000 件の履歴書で再測定</small>', 'green');
      }, wait: 3400 },
      { line: [11, 12, 13, 14, 19], say: '残りも直します。応募者に知らせ、責任者を決め、すべての不採用を人が確認し、不要なデータを削除し、<b>四半期ごとに監査</b>します。', run: function (a) {
        range(4).forEach(function (k) { a.later(k * 220, function () { aiPr(a, k + 1, true); }); });
        aiSay(a, '<b>責任者：人材部門長。</b><small>応募者に通知 · すべての不採用を人が確認 · 生年月日は削除 · 四半期ごとに監査</small>', 'green');
      }, wait: 3400 },
      { say: 'AI 倫理はスローガンではありません。差を<b>測り</b>、<b>原因</b>を見つけ、システムに<b>人</b>が責任を負うようにします。', run: function (a) {
        a.show('dph-p-ai-m2');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Argument mapping a workplace debate ======================= */
  var AM_HOURS = [40, 32], AM_TASKS = [100, 96];
  var AM_PH = [AM_TASKS[0] / AM_HOURS[0], AM_TASKS[1] / AM_HOURS[1]];
  var AM_GAIN = Math.round((AM_PH[1] / AM_PH[0] - 1) * 100);
  var AM_CUT = Math.round((1 - AM_HOURS[1] / AM_HOURS[0]) * 100);
  if (AM_PH[0] !== 2.5 || AM_PH[1] !== 3 || AM_GAIN !== 20 || AM_CUT !== 20) throw new Error('ph-argument-mapping: data');
  var node = function (id, x, y, w, kind, text, cls) {
    return I(id, x, y, '<i>' + kind + '</i><b id="' + id + 'b">' + text + '</b><small id="' + id + 'st"></small>', { w: w, h: 70, cls: 'dph-p-node ' + cls + ' hidden' });
  };
  var amSt = function (a, id, html, t) { a.set(id + 'st', html); tone(a, id, t); };

  S.push({
    level: 'pro', id: 'ph-argument-mapping', title: 'チームの議論を論証マップにする', pillar: '推論', file: 'four-day-week.md',
    tag: '週休 3 日制をめぐって、チームの議論が堂々めぐりしています。<b>主張</b>、<b>理由</b>、隠れた<b>前提</b>、<b>反論</b>を図に描き、人ではなくマップを評価します。',
    code: [
      '# 事例：Kestrel Studio（架空）、社員 10 人',
      '主張：週 4 日勤務に移行する',
      '議論が堂々巡り → マップにする',
      '',
      '# 理由が主張を支える',
      'R1：日数が減り、集中が深まる',
      '- 隠れた前提：時間あたりの成果が',
      '  20% の時間減を補えるほど上がる',
      '- 試行：40 → 32 時間、タスク 100 → 96',
      '- 時間あたり 2.5 → 3.0（+20%）✓',
      'R2：採用しやすくなる（証拠はまだない）',
      '',
      '# 反論が主張を攻撃する',
      'O1：顧客は金曜に電話してくる',
      '- 再反論：金曜は交代制、10 人中 2 人',
      '',
      '# 比べてから、主張を絞る',
      '強い：R1 はデータで裏付け、O1 には回答済み',
      '弱い：R2（主張であり証拠ではない）',
      '新しい主張：3 か月試行し、見直す'
    ].join('\n'),
    html: svg(
      wire('dph-p-am-w0', 'M 115 116 L 330 72', { cls: 'dph-p-sup' }) +
      wire('dph-p-am-w1', 'M 316 116 L 384 72', { cls: 'dph-p-sup' }) +
      wire('dph-p-am-w2', 'M 515 116 L 450 72', { cls: 'dph-p-obj' }) +
      wire('dph-p-am-w3', 'M 115 232 L 115 188', { cls: 'dph-p-sup dashed' }) +
      wire('dph-p-am-w4', 'M 150 312 L 150 303', { cls: 'dph-p-sup' }) +
      wire('dph-p-am-w5', 'M 515 232 L 515 188', { cls: 'dph-p-obj' })
    ) +
      node('dph-p-am-c', 230, 14, 340, '主張', '週 4 日勤務に移行する', 'blue') +
      node('dph-p-am-r1', 20, 116, 190, '理由 1', '日数が減り、集中が深まる', 'green') +
      node('dph-p-am-r2', 226, 116, 180, '理由 2', '採用しやすくなる', 'green') +
      node('dph-p-am-o1', 424, 116, 182, '反論', '顧客は金曜に電話してくる', 'red') +
      node('dph-p-am-a1', 20, 232, 190, '隠れた前提', '時間あたりの成果が十分に上がる', 'amber dph-p-dash') +
      node('dph-p-am-b1', 424, 232, 182, '再反論', '金曜当番：10 人中 2 人', 'purple') +
      I('dph-p-am-ev', 20, 312, '<i>証拠 · 6 週間のパイロット</i>' +
        '<div class="dph-p-evr"><span>労働時間</span><b>' + AM_HOURS[0] + ' → ' + AM_HOURS[1] + '</b></div>' +
        '<div class="dph-p-evr"><span>完了タスク</span><b>' + AM_TASKS[0] + ' → ' + AM_TASKS[1] + '</b></div>' +
        '<div class="dph-p-evr"><span>時間あたりタスク</span><b>' + AM_PH[0].toFixed(1) + ' → ' + AM_PH[1].toFixed(1) + ' (+' + AM_GAIN + '%)</b></div>',
        { w: 300, cls: 'dph-p-ev green hidden' }) +
      I('dph-p-am-v', 622, 116, '<div class="hd">評価する</div>' +
        '<div class="dph-p-wr" id="dph-p-am-v0"><b>R1</b><span>強い：データあり</span></div>' +
        '<div class="dph-p-wr" id="dph-p-am-v1"><b>R2</b><span>弱い：データなし</span></div>' +
        '<div class="dph-p-wr" id="dph-p-am-v2"><b>O1</b><span>回答済み</span></div>' +
        '<div class="dph-p-wq hidden" id="dph-p-am-q">主張を限定する：3 か月の試行、その後見直し</div>',
        { w: 162, cls: 'card gray hidden' }) +
      moral('dph-p-am-m', '理由・前提・反論をマップにし、互いではなくマップと議論する'),
    steps: [
      { line: [0, 1, 2], say: '<b>Kestrel Studio</b> で、Ana が週 4 日勤務を提案します。会議が堂々めぐりになったので、チームは代わりに論証を図にします。', run: function (a) {
        a.show('dph-p-am-c'); a.add('dph-p-am-c', 'glow');
      }, wait: 2800 },
      { line: [4, 5], say: '<b>理由</b>は主張の下に置かれ、主張を支えます。日数が減れば<b>集中が深まる</b>かもしれません。', run: function (a) {
        a.rm('dph-p-am-c', 'glow'); a.show('dph-p-am-r1'); a.draw('dph-p-am-w0');
      }, wait: 2800 },
      { line: [6, 7], say: 'マップにすると<b>隠れた前提</b>が見えてきます。この理由が成り立つのは、時間あたりの成果が十分に上がって、 ' + AM_CUT + '% の労働時間減少を補える場合だけです。', run: function (a) {
        a.show('dph-p-am-a1'); a.draw('dph-p-am-w3'); a.add('dph-p-am-a1', 'glow');
        amSt(a, 'dph-p-am-a1', '証拠が必要', 'amber');
      }, wait: 3200 },
      { line: [8, 9], say: '6 週間のパイロットで検証します： ' + AM_HOURS[0] + ' → ' + AM_HOURS[1] + ' 時間、タスク数 ' + AM_TASKS[0] + ' → ' + AM_TASKS[1] + ' 件。時間あたりのタスク数は <b>' + AM_PH[0].toFixed(1) + ' → ' + AM_PH[1].toFixed(1) + ' (+' + AM_GAIN + '%)</b> に上昇。前提は成り立ちます。', run: function (a) {
        a.rm('dph-p-am-a1', 'glow'); a.show('dph-p-am-ev'); a.draw('dph-p-am-w4');
        amSt(a, 'dph-p-am-a1', '✓ 裏づけあり', 'green');
      }, wait: 3400 },
      { line: [10], say: '2 つ目の理由：<b>採用しやすくなる</b>。もっともらしいですが、まだ誰も証拠を持っていません。', run: function (a) {
        a.show('dph-p-am-r2'); a.draw('dph-p-am-w1');
        amSt(a, 'dph-p-am-r2', 'まだ証拠なし', 'amber');
      }, wait: 3000 },
      { line: [12, 13], say: '<b>反論</b>は主張を攻撃します（赤い矢印）：顧客は<b>金曜</b>に電話してくる。よいマップは反対側も示します。', run: function (a) {
        a.show('dph-p-am-o1'); a.draw('dph-p-am-w2'); a.flash('dph-p-am-c', 'shake');
      }, wait: 3000 },
      { line: [14], say: '<b>再反論</b>は反論を攻撃します：10 人中 2 人が電話に対応する金曜当番制。反論は無視されず、答えられています。', run: function (a) {
        a.show('dph-p-am-b1'); a.draw('dph-p-am-w5');
        amSt(a, 'dph-p-am-o1', '回答済み', 'gray');
      }, wait: 3200 },
      { line: [16, 17, 18], say: '次に各部分を<b>評価</b>します。R1 は強い（データの裏づけあり）、R2 は弱い（主張だけ）、O1 は回答済みです。', run: function (a) {
        a.show('dph-p-am-v'); tone(a, 'dph-p-am-v0', 'green'); tone(a, 'dph-p-am-v1', 'amber'); tone(a, 'dph-p-am-v2', 'gray');
        amSt(a, 'dph-p-am-r1', '✓ 強い', 'green'); a.add('dph-p-am-r2', 'dim');
      }, wait: 3200 },
      { line: [19], say: '証拠が支えるのは<b>より小さな主張</b>です：見直し付きの 3 か月の試行。主張を限定することが、チームが前に進む方法です。', run: function (a) {
        a.show('dph-p-am-q'); tone(a, 'dph-p-am-v', 'green');
        a.set('dph-p-am-cb', '週 4 日勤務を 3 か月試行する'); tone(a, 'dph-p-am-c', 'green'); a.add('dph-p-am-c', 'glow');
      }, wait: 3400 },
      { say: 'マップは人と人の争いを、<b>理由</b>、<b>前提</b>、<b>証拠</b>の点検に変えました。', run: function (a) {
        a.rm('dph-p-am-c', 'glow'); a.show('dph-p-am-m');
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. Meaning in work: a career choice ======================= */
  var MW_WEEKS = 48, MW_NEED = 5.5;   /* ¥ million a year that covers Dana's needs and savings */
  var MW_OFF = [
    { t: 'A · Velora Bank', role: '広告データアナリスト', pay: 9.0, hours: 55 },
    { t: 'B · Hollin Health', role: 'クリニック予約アプリ', pay: 6.6, hours: 42 }
  ];
  MW_OFF.forEach(function (o) { o.hourly = Math.round(o.pay * 1e6 / (o.hours * MW_WEEKS)); });
  var MW_PAYUP = Math.round((MW_OFF[0].pay / MW_OFF[1].pay - 1) * 100);
  var MW_HRUP = Math.round((MW_OFF[0].hourly / MW_OFF[1].hourly - 1) * 100);
  /* criteria: thinker, criterion, weight, score A, score B (scores 1–5) */
  var MW_CR = [
    { who: 'エピクロス', t: '「十分」を超えるお金', w: 3, s: [5, 3] },
    { who: 'セネカ', t: '仕事以外の生活の時間', w: 2, s: [2, 4] },
    { who: 'アリストテレス', t: '自分の最良の能力を伸ばす', w: 2, s: [4, 3] },
    { who: 'マルクス', t: '仕事が誰の役に立つかが見える', w: 2, s: [2, 5] },
    { who: 'アリストテレス', t: 'よい同僚（友愛）', w: 1, s: [3, 4] }
  ];
  var mwTotal = function (v, payW) {
    return MW_CR.reduce(function (sum, c, k) { return sum + (k === 0 && payW ? payW : c.w) * c.s[v]; }, 0);
  };
  var MW_WSUM = MW_CR.reduce(function (s, c) { return s + c.w; }, 0), MW_MAX = MW_WSUM * 5;
  var MW_TOT = [mwTotal(0), mwTotal(1)], MW_SENS = [mwTotal(0, 4), mwTotal(1, 4)];
  if (MW_OFF[0].hourly !== 3409 || MW_OFF[1].hourly !== 3274 || MW_PAYUP !== 36 || MW_HRUP !== 4 || MW_WSUM !== 10 ||
      MW_TOT.join() !== '34,37' || MW_SENS.join() !== '39,40' || MW_OFF[1].pay < MW_NEED) throw new Error('ph-meaning-of-work: data');
  var yen = function (n) { return '¥' + num(n); };
  var pips = function (w) { return range(5).map(function (k) { return '<i class="' + (k < w ? 'on' : '') + '"></i>'; }).join(''); };
  var mwRow = function (c, k) {
    var id = 'dph-p-mw-r' + k;
    return I(id, 20, 174 + k * 30, '<span class="dph-p-who">' + c.who + '</span><span class="dph-p-o">' + c.t + '</span>' +
      '<span class="dph-p-pips">' + pips(c.w) + '</span>' +
      '<span class="dph-p-n" id="' + id + 'a">' + c.s[0] + ' × ' + c.w + ' = ' + c.s[0] * c.w + '</span>' +
      '<span class="dph-p-n" id="' + id + 'b">' + c.s[1] + ' × ' + c.w + ' = ' + c.s[1] * c.w + '</span>',
      { w: 760, h: 26, cls: 'dph-p-row dph-p-thin gray hidden' });
  };
  var offer = function (o, k) {
    var id = 'dph-p-mw-o' + k;
    return I(id, k ? 480 : 20, 16, '<div class="hd">' + o.t + '</div><div class="dph-p-role">' + o.role + '</div>' +
      kv('年収 · 週の労働時間', '¥' + o.pay.toFixed(1) + 'M · ' + o.hours + ' h') + kv('時給', '–', id + 'h'),
      { w: 300, cls: 'card ' + (k ? 'green' : 'blue') + ' hidden' });
  };
  var mwStrip = function (a, html, t) { a.show('dph-p-mw-s'); a.set('dph-p-mw-s', html); tone(a, 'dph-p-mw-s', t); };

  S.push({
    level: 'pro', id: 'ph-meaning-of-work', title: '仕事の意味：職業を選ぶ', pillar: 'よく生きる', file: 'career-choice.md',
    tag: '2 つの内定、5 人の思想家からの 5 つの問い、重み付きスコア。そして、どんなスコアにもできない部分：<b>選ぶ</b>こと、その選択を引き受けること。',
    code: [
      '# 事例：Dana Ito（架空）に 2 つの内定',
      'A. Velora Bank：¥9.0M、週 55 時間',
      'B. Hollin Health：¥6.6M、週 42 時間',
      '',
      '時給（48 週）：¥3,409 対 ¥3,274',
      '- 給与は 36% 多いが、時給は 4% 多いだけ',
      '',
      '# 思想家ならどう問うか',
      'エピクロス：どれだけあれば十分か？（¥5.5M）',
      'セネカ：時間の面で何を失うか？',
      'アリストテレス：最良の力を伸ばせるか？',
      'マルクス：自分の仕事が誰の役に立つか見えるか？',
      '- 疎外：製品からも人からも切り離される',
      '',
      '# 比較：評価 1–5 × 重み（重みの合計 10）',
      'A = 34 / 50   B = 37 / 50',
      '給与の重み 3 → 4：A 39、B 40（なお B）',
      '',
      '# そして選び、その選択を引き受ける',
      'サルトル：代わりに選んでくれる公式はない',
      'ストア派：自分次第のことを 6 か月後に見直す'
    ].join('\n'),
    html: svg() +
      MW_OFF.map(offer).join('') +
      fig('dph-p-mw-fig', 384, 26, 32, 'purple') +
      I('dph-p-mw-figl', 340, 104, 'Dana Ito', { w: 120, cls: 'ph-lab purple hidden' }) +
      I('dph-p-mw-hd', 20, 150, '<span class="dph-p-who">思想家</span><span class="dph-p-o">問い</span><span class="dph-p-pips">重み</span>' +
        '<span class="dph-p-n">オファー A</span><span class="dph-p-n">オファー B</span>', { w: 760, h: 22, cls: 'dph-p-row dph-p-head hidden' }) +
      MW_CR.map(mwRow).join('') +
      I('dph-p-mw-t', 20, 326, '<span class="dph-p-who"></span><span class="dph-p-o">重み付き合計 (満点 ' + MW_MAX + ')</span><span class="dph-p-pips"></span>' +
        '<span class="dph-p-n" id="dph-p-mw-ta">–</span><span class="dph-p-n" id="dph-p-mw-tb">–</span>', { w: 760, h: 28, cls: 'dph-p-row dph-p-tot gray hidden' }) +
      I('dph-p-mw-s', 20, 360, '', { w: 760, cls: 'dph-p-strip gray hidden' }) +
      moral('dph-p-mw-m', '理由で選択を照らし、そのうえで選び、引き受ける'),
    steps: [
      { line: [0, 1, 2], say: '<b>Dana Ito</b> には 2 つのオファーがあります。週 55 時間で <b>¥9.0M</b> を払う銀行と、週 42 時間で <b>¥6.6M</b> を払うヘルスケアのスタートアップです。', run: function (a) {
        a.show('dph-p-mw-o0 dph-p-mw-o1 dph-p-mw-fig dph-p-mw-figl');
      }, wait: 3000 },
      { line: [4, 5], say: '時給にすると差はほぼ消えます： ' + yen(MW_OFF[0].hourly) + ' vs ' + yen(MW_OFF[1].hourly) + '。A は年収で <b>' + MW_PAYUP + '% 多い</b>ものの、時給では <b>' + MW_HRUP + '% 高い</b>だけです。', run: function (a) {
        MW_OFF.forEach(function (o, k) { a.set('dph-p-mw-o' + k + 'h', yen(o.hourly)); });
      }, wait: 3200 },
      { line: [7, 8], say: '<b>エピクロス</b>は、どれだけあれば<b>十分</b>かを問います。Dana に必要なのは年 ¥5.5M で、どちらのオファーもそれを上回るため、それを超えるお金の重みは 5 ではなく 3 にします。', run: function (a) {
        a.show('dph-p-mw-hd dph-p-mw-r0');
        mwStrip(a, '<b>十分な額 = 年 ¥' + MW_NEED.toFixed(1) + 'M。</b>どちらのオファーもこれを上回るので、それ以上のお金の重要度は下がります。', 'amber');
      }, wait: 3400 },
      { line: [9], say: '<b>セネカ</b>：人生は短いのではなく、私たちが浪費しているのです。週 13 時間多く働くことは、時間で支払う現実の代償です。', run: function (a) {
        a.show('dph-p-mw-r1');
        mwStrip(a, '<b>A は週に ' + (MW_OFF[0].hours - MW_OFF[1].hours) + ' 時間多く働く</b>。年間でおよそ ' + num((MW_OFF[0].hours - MW_OFF[1].hours) * MW_WEEKS) + ' 時間です。', 'amber');
      }, wait: 3200 },
      { line: [10], say: '<b>アリストテレス</b>：私たちは最良の能力を使い伸ばすことで、そしてよい友愛を通じて開花します。職場でも同じです。', run: function (a) {
        a.show('dph-p-mw-r2 dph-p-mw-r4'); a.hide('dph-p-mw-s');
      }, wait: 3000 },
      { line: [11, 12], say: '<b>マルクス</b>は<b>疎外</b>を警告しました。自分が作るものや、仕事が誰の役に立つのかから切り離された労働です。B では、Dana はクリニックがアプリを使う様子を見られます。', run: function (a) {
        a.show('dph-p-mw-r3'); a.add('dph-p-mw-r3', 'glow');
      }, wait: 3200 },
      { line: [14, 15], say: '各点数に重みを掛けて合計します：A = <b>' + MW_TOT[0] + '</b>, B = <b>' + MW_TOT[1] + '</b>（満点 ' + MW_MAX + '）。僅差ですが B がリードしています。', run: function (a) {
        a.rm('dph-p-mw-r3', 'glow'); a.show('dph-p-mw-t');
        a.set('dph-p-mw-ta', String(MW_TOT[0])); a.set('dph-p-mw-tb', String(MW_TOT[1]));
        tone(a, 'dph-p-mw-tb', 'green'); tone(a, 'dph-p-mw-o1', 'green'); a.add('dph-p-mw-o1', 'glow');
      }, wait: 3200 },
      { line: [16], say: '結果がどれほど脆いか試します。給与をもっと重視すると（重み 4）、A = ' + MW_SENS[0] + ', B = ' + MW_SENS[1] + '。それでも B ですが、ぎりぎりです。僅差の判断です。', run: function (a) {
        a.rm('dph-p-mw-o1', 'glow');
        mwStrip(a, '<b>給与の重みが 3 ではなく 4 なら？</b>A ' + MW_SENS[0] + ' · B ' + MW_SENS[1] + ' — それでも B、わずか 1 点差。', 'blue');
      }, wait: 3400 },
      { line: [18, 19, 20], say: '<b>サルトル</b>：スコアがあなたの代わりに選ぶことはありません。Dana は B を選び、その選択を引き受けます。ストア派はこう付け加えます：自分でコントロールできることを 6 か月後に見直そう。', run: function (a) {
        a.add('dph-p-mw-fig', 'ph-happy ph-alt');
        mwStrip(a, '<b>Dana は B を選ぶ</b>。そしてその選択を引き受ける。6 か月後に見直し：努力、スキル、時間の使い方。', 'green');
      }, wait: 3400 },
      { say: '哲学があなたの仕事を選んでくれるわけではありません。正しい問いを立てさせ、その答えを<b>引き受ける</b>よう促すのです。', run: function (a) {
        a.show('dph-p-mw-m');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ---------- "Go deeper" for the real-world lessons ---------- */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ph-ethics-at-work': {
      facts: [
        ['3 つのレンズ', '<b>結果</b>（ベンサム、ミル）、<b>義務</b>（カント、ロス）、<b>徳</b>（アリストテレス）：それぞれ同じ選択について異なる問いを立てる'],
        ['ステークホルダー', '判断によって得をする人、損をする人すべて：顧客、従業員、株主、取引先、規制当局、近隣住民'],
        ['期待される害', '確率 × 件数：1/10,000 × 200,000 台 ≈ 20 件の過熱'],
        ['新聞テスト', '判断とその理由が新聞の一面に載っても平気でいられるか？']
      ],
      pitfalls: [
        '最初に思いついた 2 つの案だけを比べること。よい倫理的検討は、選択肢を広げることから始まります。',
        '「合法」を「倫理的」と同一視すること。法律は最低限の線であり、義務のすべてではありません。',
        'すでに決めた選択を正当化するために 1 つのレンズだけを使うこと。3 つすべてを誠実に当てはめ、食い違う点を記録しましょう。',
        '記録を残さないこと。文書化されていない判断は、検証することも、そこから学ぶこともできません。'
      ],
      uses: [
        '製品の安全性、データ漏えいの公表、人員削減、取引先の選定は、いずれも同じ 4 つのステップに当てはまります。',
        '1 ページの判断メモ：ステークホルダー、選択肢、数字、3 つのレンズ、決定と理由。',
        'チーム研修：過去のインシデントをレンズに通し、各自がどうするかを比べる。'
      ],
      interview: [
        { q: 'レンズが食い違ったらどうしますか？', a: 'それを率直に認めます。トレードオフ（たとえば、費用の節約と顧客に真実を伝えること）を明示し、この場面ではどちらがより重要か、なぜかを決めて記録します。理由が明確なら、反対する人がいても判断は弁明可能です。' },
        { q: '防いだ過熱 1 件あたり €150k かかるリコールは「割に合う」のでしょうか？', a: '数字は役立ちますが、それだけでは決まりません。安全上のリスクを人々に警告する義務や会社の人格も重要です。また、隠した欠陥が後でけが人を出せば、たいていは信頼の面ではるかに大きな代償を払うことになります。' }
      ]
    },
    'ph-ai-ethics': {
      facts: [
        ['差別的効果（disparate impact）', '中立に見えるルールが特定のグループに大きな害を与えること。グループ別の選考通過率を比べる'],
        ['5 分の 4 ルール', '一般的な目安：あるグループの通過率が最も高いグループの 80% 未満ならツールに警告を出す'],
        ['代理変数（proxy）', '保護されるべき属性の代わりになる特徴量。例：年齢に対する卒業年、民族に対する郵便番号'],
        ['中核となる原則', '公平性、透明性、説明責任、人による監督、プライバシー。ほとんどの AI 倫理ガイドラインに含まれる']
      ],
      pitfalls: [
        '「年齢を削除したから公平だ」：他の特徴量が同じ情報を運んでいることがあります。',
        'リリース時に一度だけ監査すること。データも応募者も変わるため、定期的に監査しましょう。',
        '「アルゴリズム」のせいにすること。データ、特徴量、ツールを使う場面を選んだのは人です。',
        '平均の精度だけを確認すること。グループ間の大きな差が隠れてしまうことがあります。'
      ],
      uses: [
        '採用、融資、保険、入学選考など、モデルが人を順位付けするあらゆる場面。',
        'システムごとの短いモデルカード：目的、データ、既知の欠点、責任者、監査日。',
        '自動化された判断について、誰でも人による再審査を求められる異議申し立ての窓口。'
      ],
      interview: [
        { q: '比率が 0.90 に達したら、そのツールはもう公平ですか？', a: '1 つのチェックに合格しただけです。公平性には複数の指標（たとえば誤り率の均等）があり、互いに矛盾することもあります。他のグループや指標も確認し続け、人による確認と異議申し立ての仕組みを維持しましょう。' },
        { q: 'AI スクリーナーにとってカントが重要なのはなぜですか？', a: 'カントは、人を目的として扱い、決して単に手段としてのみ扱わないよう求めます。見ることも問うこともできない隠れたルールで不採用にされた人は、尊重されているのではなく処理されているのです。透明性と異議申し立てがその尊重を取り戻します。' }
      ]
    },
    'ph-argument-mapping': {
      facts: [
        ['論証マップ', '主張と、それを支える理由、それに対する反論、さらに再反論を描いた図'],
        ['共同前提（co-premise）', '理由が主張を支えるために必要とする隠れた前提。マップにすると見えるようになる'],
        ['限定詞（qualifier）', '主張を狭めて（「3 か月の試行として」）証拠の強さに合わせること'],
        ['ルーツ', 'スティーヴン・トゥールミンの論証モデル（1958 年）と、論理学の授業で使われてきた箱と矢印の図']
      ],
      pitfalls: [
        '理由を評価せずに数えること。データのある強い理由 1 つは、弱い理由 3 つに勝ることがあります。',
        'マップを整然と見せるために反論を省くこと。答えられていない反論こそ、最も役に立つ箱です。',
        '主張ではなく人をマップにすること（「Ana 側」）。箱には名前を書かないようにしましょう。',
        '隠れた前提を飛ばすこと。ほとんどの意見の対立は、実はそこにあります。'
      ],
      uses: [
        '設計レビューやアーキテクチャの決定：会議の前に選択肢をマップにする。',
        '提案書の作成：各理由には証拠を、想定される各反論には答えを付ける。',
        '白熱した議論を落ち着かせる：「それをマップに載せましょう」で、注意が人から理由へ移る。'
      ],
      interview: [
        { q: 'マッピングは誤謬を見つけることとどう違いますか？', a: '誤謬探しは壊れたつながりを見つけます。マッピングは理由、前提、反論、証拠という構造全体を並べるので、どの部分が強く、弱く、欠けているのか、そして証拠が本当に支えているのはどんなより小さな主張なのかがわかります。' },
        { q: 'なぜイエスかノーかで決めずに、主張を限定するのですか？', a: '証拠が支えているのは、より小さな一歩であることが多いからです。見直し付きの期間限定の試行なら、チーム全員が受け入れられる決定になり、より大きな問いに決着をつけるデータも得られます。' }
      ]
    },
    'ph-meaning-of-work': {
      facts: [
        ['エピクロス', '（紀元前 341～270 年）幸福に必要なものはわずか。「十分」を超えると、多く得てもかえって満たされない'],
        ['セネカ', '『<i>人生の短さについて</i>』：浪費しなければ、人生は十分に長い'],
        ['アリストテレス', 'エウダイモニア（開花・幸福）は、最良の能力をよく使うこと、そして友愛から生まれる'],
        ['マルクス', '1844 年の草稿（『経済学・哲学草稿』）：疎外された労働は、人を生産物、生産過程、他者、そして自分自身から切り離す'],
        ['サルトル', '私たちは「自由の刑に処せられている」。選ぶこと、そしてその選択を引き受けることは避けられない']
      ],
      pitfalls: [
        '年収だけを比べること。時給や、人生の時間あたりで見ると違う姿が見えることがあります。',
        'スコアに決めさせること。スコアは自分の価値観を見るための道具であり、選んでくれる機械ではありません。',
        'お気に入りが勝つまで重みをこっそり変えること。重みは先に書き留めておきましょう。',
        '意味は仕事そのものに固定されていると考えること。仕事のやり方もその意味を形づくります。'
      ],
      uses: [
        'あらゆる大きな選択：引っ越し、学位、昇進、副業。価値観を挙げ、重みを付け、重みを試す。',
        'マネージャーとのキャリア面談：仕事のどの部分があなたにとって意味を持つか？',
        '選択の 6 か月後の振り返り：自分でコントロールできたことに目を向ける。'
      ],
      interview: [
        { q: '合計が 39 対 40 なら、このマトリクスは役に立たないのでしょうか？', a: 'いいえ。選択が僅差であることを示しています。どちらの案も妥当なので、小さなこと（試しの 1 週間、将来の同僚との会話など）に目を向ける価値があります。また、どの重みが結果をひっくり返すかもわかります。' },
        { q: '実存主義は重み付きスコアに何を加えますか？', a: '責任です。スコアは理由を整理しますが、重みを決めるのも、選ぶのもあなたです。「数字が選んだ」と言うのは自己欺瞞でしょう。' }
      ]
    }
  });
})();
