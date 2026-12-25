/* Consumer Goods & FMCG track: Real-world lessons (level 'pro'): the Japan FMCG market (delivery-date
 * rules and the 2024 logistics problem), a client case rolling out trade promotion management, and the
 * buyer meeting with a joint business plan. Uses the kit window.TFMCG from core.js.
 * Notes lines are found by fixed keys (at('key')), so translations never break the lookup.
 * Every step paints its full end state; every number on stage comes from the fixed data below, with
 * checks that throw if it drifts. Every class and id starts with tfmcg- (CSS: core.css + realworld.css).
 * People, companies and figures are fictional examples; market facts are stated in general terms. */
(function () {
  'use strict';
  var K = window.TFMCG;
  var yen = K.yen, pct = K.pct, sum = K.sum, range = K.range, hd = K.hd, li = K.li, row = K.row;
  var S = [];
  var sider = function (st) {
    return function (a, title, lines) { st.text(a, 'side', hd(title) + lines.map(function (l) { return li(l); }).join('')); };
  };

  /* ======================= 1. The Japan FMCG market ======================= */
  (function () {
    var st = K.stage('tfmcg-p1-');
    var I = st.I, side = sider(st);
    var nt = K.notes('japan-market', [
      ['h1', '# 日本のFMCG市場'],
      ['pop', '少なく、高齢化する買い物客：伸びるのは数量ではなく価値'],
      ['chan', 'ドラッグストアが食品を売り、コンビニは密集'],
      ['whs', '大手卸、リベート、返品が一般的'],
      ['', ''],
      ['h2', '# 3分の1ルール'],
      ['third', '賞味期間の最初の3分の1以内に納品'],
      ['waste', '- 期限を過ぎた在庫は出荷できない：返品と廃棄'],
      ['half', '一部のカテゴリーは2分の1ルールへ'],
      ['', ''],
      ['h3', '# 物流の2024年問題'],
      ['cap', 'トラックドライバーの時間外労働は年960時間が上限'],
      ['share', 'トラックを共有し、早めに発注し、配送回数を減らす'],
      ['', ''],
      ['h4', '# まとめ'],
      ['take', '日本では、サプライチェーンは経営戦略のテーマ']
    ]);
    var at = nt.at;
    var LIFE = 180, THIRD = LIFE / 3, HALF = LIFE / 2;
    var TRUCKS = [40, 35, 45];          /* % full, three makers to the same DC */
    var LOAD = sum(TRUCKS), SHARED = Math.ceil(LOAD / 100), FILL = LOAD / SHARED;
    var OT = 960;
    if (THIRD !== 60 || HALF !== 90 || LOAD !== 120 || SHARED !== 2 || FILL !== 60) throw new Error('japan-market: data');
    var X0 = 30, TW = 510, DAY = TW / LIFE;
    var dx = function (d) { return Math.round(X0 + d * DAY); };
    var cards = 'k0 k1 k2';
    var tl = 'z0 z1 z2 tick0 tick1 tick2 tick3 tlcap';
    var trucks = 'tr0 tr1 tr2 trcap';
    var shared = 'sh0 sh1 shcap';
    var truck = function (name, pctFull, tone) {
      return '<b>' + name + '</b><div class="tfmcg-bar"><i class="' + tone + '" style="width:' + pctFull + '%"></i></div><small>' + pctFull + '% 積載</small>';
    };
    S.push({
      level: 'pro', id: 'japan-market', title: '日本のFMCG市場', pillar: '日本', file: 'japan-market.md',
      tag: '日本の消費財市場は成熟しており、<b>商慣習と物流の制約</b>があらゆる計画を左右します。',
      code: nt.code,
      html:
        I('k0', 20, 50, hd('買い物客') + li('人口は2000年代後半から減少。') + li('ほぼ10人に3人が65歳以上。') + li('世帯が小さくなり、包装も小さく。'), { w: 170, cls: 'card blue tfmcg-card' }) +
        I('k1', 200, 50, hd('チャネル') + li('ドラッグストアが低価格で食品の買い物を獲得。') + li('密集したコンビニ、新商品が頻繁。') + li('ECは小さな規模から成長中。'), { w: 170, cls: 'card green tfmcg-card' }) +
        I('k2', 380, 50, hd('商慣習') + li('全国規模の大手卸。') + li('複雑なリベート。') + li('春と秋の棚替え。'), { w: 170, cls: 'card purple tfmcg-card' }) +
        I('tlcap', X0, 60, '1つの商品の賞味期間：製造日から ' + LIFE + ' 日', { w: TW, cls: 'tfmcg-cap' }) +
        I('z0', dx(0), 100, '<b>店に納品</b><small>日数 0–' + THIRD + '</small>', { w: dx(THIRD) - dx(0) - 2, h: 54, cls: 'tfmcg-seg blue' }) +
        I('z1', dx(THIRD), 100, '<b>販売中</b><small>日数 ' + THIRD + '–' + 2 * THIRD + '</small>', { w: dx(2 * THIRD) - dx(THIRD) - 2, h: 54, cls: 'tfmcg-seg green' }) +
        I('z2', dx(2 * THIRD), 100, '<b>売り場から撤去</b><small>まだ安全に食べられる</small>', { w: dx(LIFE) - dx(2 * THIRD), h: 54, cls: 'tfmcg-seg red' }) +
        [0, THIRD, 2 * THIRD, LIFE].map(function (d, k) { return I('tick' + k, dx(d) - 20, 160, '日数 ' + d, { w: 40, cls: 'tfmcg-ql tfmcg-c' }); }).join('') +
        I('half', dx(0), 196, '<b>2分の1ルール：納品期限 = 日数 ' + HALF + '</b>', { w: dx(HALF) - dx(0) - 2, h: 40, cls: 'tfmcg-seg amber' }) +
        I('ret', X0, 254, '', { w: TW, cls: 'card red tfmcg-card' }) +
        I('trcap', 20, 50, '3社、1つのDC、半端に積んだトラック3台', { w: 530, cls: 'tfmcg-cap' }) +
        TRUCKS.map(function (t, k) { return I('tr' + k, 20 + k * 180, 84, truck('メーカー ' + String.fromCharCode(65 + k), t, 'gray'), { w: 160, cls: 'card gray tfmcg-card tfmcg-truck' }); }).join('') +
        I('shcap', 20, 200, '共同配送：同じ荷物が ' + SHARED + ' 台に収まる', { w: 530, cls: 'tfmcg-cap' }) +
        range(SHARED).map(function (k) { return I('sh' + k, 20 + k * 180, 234, truck('共同 ' + (k + 1), FILL, 'green'), { w: 160, cls: 'card green tfmcg-card tfmcg-truck' }); }).join('') +
        I('side', 572, 50, '', { w: 216, cls: 'card gray tfmcg-side' }) +
        I('moral', 0, 392, '<span>日本では、サプライチェーンは経営戦略のテーマ</span>', { w: 800, cls: 'moral tfmcg-moral' }),
      steps: [
        { line: at('h1', 'pop'), say: '日本の買い物客は毎年<b>減り、高齢化</b>しています。総数量はよくて横ばいなので、伸びは価格、プレミアム商品、新しいニーズから生まれます。', run: function (a) {
          side(a, '意味すること', ['成長市場ではなく、シェアの奪い合い。', '1〜2人世帯向けの小さな包装。']);
          st.paint(a, 'k0 side');
        }, wait: 4000 },
        { line: at('chan'), say: '<b>ドラッグストア</b>は今や多くの食品と飲料を低価格で売り、密集した<b>コンビニ</b>は毎週新商品を求めます。', run: function (a) {
          side(a, 'チャネルの変化', ['チャネルごとに専用の包装と条件を求める。', '小売のPBは伸び続けている。']);
          st.paint(a, 'k0 k1 side');
        }, wait: 4000 },
        { line: at('whs'), say: 'ほとんどの商品は<b>大手卸</b>を通ります。リベートは複雑で、棚替えはふつう<b>春と秋</b>です。', run: function (a) {
          side(a, '商慣習', ['数量、陳列、年間などのリベート。', '棚替えを逃すと半年待つことになる。']);
          st.paint(a, cards + ' side');
        }, wait: 4000 },
        { line: at('h2', 'third'), say: '<b>3分の1ルール</b>では、賞味期間 ' + LIFE + ' 日の商品は最初の <b>' + THIRD + ' 日</b>以内に店へ届ける必要があります。', run: function (a) {
          side(a, '3分の1ルール', ['法律ではなく商慣習。', '店は賞味期限よりかなり前に商品を外す。']);
          st.paint(a, tl + ' side');
        }, wait: 4000 },
        { line: at('waste'), say: '製造から ' + THIRD + ' 日を過ぎた在庫は店に出荷できません。まだおいしく食べられるのに、<b>返品、安売り、廃棄</b>されます。', run: function (a) {
          st.text(a, 'ret', hd('倉庫で ' + (THIRD + 1) + ' 日目') + li('店には古すぎる：ディスカウント店、フードバンク、または廃棄。'));
          side(a, '食品ロス', ['コストはメーカーが負担。', '国全体の食品ロス問題。']);
          st.paint(a, tl + ' ret side');
          a.flash(st.id('z0'));
        }, wait: 4200 },
        { line: at('half'), say: '多くのメーカーと小売が、飲料やスナックで<b>2分の1ルール</b>を使い始めています：納品期限は ' + HALF + '日目。長期保存の商品は、賞味期限を<b>年月</b>だけで表示します。', run: function (a) {
          side(a, '変わる商慣習', ['売れる期間が長い = ロスが減る。', '年月表示なら扱う日付ロットが減る。']);
          st.paint(a, tl + ' half side');
        }, wait: 4400 },
        { line: at('h3', 'cap'), say: '2024年4月から、トラックドライバーの時間外労働は<b>年' + OT + ' 時間</b>が上限です。もともとドライバー不足のため、従来のやり方では運べる量が減ります。', run: function (a) {
          side(a, '2024年問題', ['長距離の路線と荷待ちの影響が最も大きい。', '運賃が上がる。']);
          st.paint(a, trucks + ' side');
        }, wait: 4200 },
        { line: at('share'), say: '3社がそれぞれ半端に積んだトラックを送ります： ' + TRUCKS.join('% + ') + '% = ' + LOAD + '%。共同にすれば、同じ荷物が <b>' + SHARED + ' 台</b>に収まり、積載率は ' + FILL + '%。', run: function (a) {
          side(a, '対応策', ['競合ともトラックを共有。', '1日早く発注（リードタイムを長く）。', '配送日を減らし、荷受け時間を予約。']);
          st.paint(a, trucks + ' ' + shared + ' side');
          a.flash(st.ids('sh0 sh1'));
        }, wait: 4400 },
        { line: at('h4', 'take'), say: '日本では<b>期限、納品ルール、トラック</b>が経営会議のテーマです。良い計画は商慣習とドライバーの労働時間に合っています。', run: function (a) {
          side(a, 'まとめ', ['成熟市場：価値で勝つ。', '納品ルールがロスを生む。', '物流の制約がリードタイムを決める。']);
          st.paint(a, cards + ' side moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'japan-market': {
        facts: [['3分の1ルール', '商慣習：賞味期間の最初の3分の1以内に納品し、店は3分の2を過ぎると売り場から外す。'],
          ['年月表示', '長期保存食品の賞味期限を年と月だけで表示し、日付ロットとロスを減らす。'],
          ['2024年問題', '2024年4月から、トラックドライバーの時間外労働は年960時間が上限となり、輸送力が厳しくなった。'],
          ['リベート', '販売後にメーカーが卸や小売に払うお金。数量などの条件に連動する。'],
          ['プライベートブランド（PB）', '小売独自のブランド。メーカーが受託製造することが多い。']],
        pitfalls: ['春と秋の棚替えカレンダーを見ずに発売を計画する。',
          '「念のため」早めに在庫を作り、納品期限に引っかかる。',
          '翌日配送がいつでもできると思い込む。'],
        uses: ['海外ブランドの日本参入：卸とチャネルを選ぶ。', 'メーカー間の共同物流プロジェクト。',
          '小売と進める食品ロス削減の取り組み。'],
        interview: [{ q: '3分の1ルールはなぜロスを生み、どんな対策が取られていますか？',
          a: '賞味期間の最初の3分の1を過ぎた在庫は店に出荷できず、食べられる食品が返品、値引き、廃棄されます。メーカーと小売は一部のカテゴリーを2分の1ルールに移し、長期保存の商品には年月表示を使っています。' }]
      }
    });
  })();

  /* ======================= 2. Client case: trade promotion management ======================= */
  (function () {
    var st = K.stage('tfmcg-p2-');
    var I = st.I, side = sider(st);
    var nt = K.notes('tpm-case', [
      ['h1', '# クライアント事例：販促費を管理する'],
      ['ask', '星野：「販促費はどこへ行き、もうかっているのか？」'],
      ['asis', '現状：表計算、未照合の控除、月末の想定外'],
      ['', ''],
      ['h2', '# 診断してから設計'],
      ['diag', '販促1,200件を評価：40%が損失'],
      ['tobe', 'あるべき姿：TPMをERPとPOSデータに接続'],
      ['plan', '調査 → 構築 → 2社でパイロット → 展開'],
      ['', ''],
      ['h3', '# 1年後の成果'],
      ['res', '計上誤差、未照合控除、無駄な販促費がすべて減少'],
      ['chg', '- 定着：1つの販促 = 1つの記録、営業が入力'],
      ['', ''],
      ['h4', '# まとめ'],
      ['take', 'まずプロセスと人、システムはその後']
    ]);
    var at = nt.at;
    var GROSS = 60, TRADE = 12, NET = GROSS - TRADE;           /* ¥bn a year */
    var BUCKETS = [['−50%未満', 180, 'red'], ['−50%から0', 300, 'amber'], ['0から+50%', 420, 'blue'], ['+50%超', 300, 'green']];
    var NPROMO = sum(BUCKETS.map(function (b) { return b[1]; }));
    var LOSERS = BUCKETS[0][1] + BUCKETS[1][1];
    var ACC0 = 300, ACC1 = 60, OPEN0 = 450, OPEN1 = 90;        /* ¥M */
    var SPEND_LOW = 1.8, SAVE = 0.6;                            /* ¥bn: worst quarter of promotions, and what redesign saved */
    if (NET !== 48 || TRADE / GROSS !== 0.2 || NPROMO !== 1200 || LOSERS / NPROMO !== 0.4 || ACC1 / ACC0 !== 0.2 || OPEN1 / OPEN0 !== 0.2 || Math.round(SAVE / SPEND_LOW * 3) !== 1) throw new Error('tpm-case: data');
    var bars = range(4).map(function (k) { return 'h' + k + ' hl' + k; }).join(' ') + ' hax hcap';
    var arch = 'n0 n1 n2 n3 e0 e1 e2';
    var wires = st.W('e0', 'M 150 255 L 210 255', { cls: 'tfmcg-wire tfmcg-hot' }) + st.W('e1', 'M 340 255 L 400 255', { cls: 'tfmcg-wire tfmcg-hot' }) +
      st.W('e2', 'M 275 280 L 275 316', { cls: 'tfmcg-wire tfmcg-hot' });
    var PH = [['調査', '8週間', 'blue'], ['育成', '16週間', 'purple'], ['パイロット', '12週間・2社', 'amber'], ['展開', '6か月', 'green']];
    var phases = range(4).map(function (k) { return 'q' + k; }).join(' ');
    var res = 'r0 r1 r2';
    S.push({
      level: 'pro', id: 'tpm-case', title: 'クライアント事例：販促費を管理する', pillar: 'クライアント事例', file: 'tpm-case.md',
      tag: '総売上の5分の1を取引先に使うメーカーが、どの特売がもうかったか答えられませんでした。プロジェクトがそれをどう解決したかを見ます。',
      code: nt.code,
      html:
        LL.svg(wires) +
        I('brief', 20, 44, hd('星野ブランズ（架空）') + row('総売上', '¥' + GROSS + 'bn') + row('販促費', '¥' + TRADE + 'bn · ' + pct(TRADE / GROSS)) + row('純売上', '¥' + NET + 'bn', 'tfmcg-sum'), { w: 250, cls: 'card purple tfmcg-card' }) +
        I('a0', 290, 44, hd('表計算40個') + li('主要取引先チームごとにやり方がばらばら。'), { w: 260, cls: 'card red tfmcg-card' }) +
        I('a1', 290, 140, hd('¥' + OPEN0 + 'M の未照合控除') + li('小売が特売の代金を差し引くが、誰も突き合わせられない。'), { w: 260, cls: 'card red tfmcg-card' }) +
        I('a2', 290, 236, hd('±¥' + ACC0 + 'M／月') + li('月末にグロス・トゥ・ネットの想定外。'), { w: 260, cls: 'card red tfmcg-card' }) +
        I('hcap', 20, 40, '1年間の販促 ' + K.n(NPROMO) + ' 件のROI', { w: 530, cls: 'tfmcg-cap' }) +
        I('hax', 30, 300, '', { w: 510, h: 2, cls: 'tfmcg-axis' }) +
        BUCKETS.map(function (b, k) {
          var h = Math.round(b[1] * 0.5);
          return I('h' + k, 50 + k * 125, 300 - h, '<span class="tfmcg-bv">' + b[1] + '</span>', { w: 90, h: h, cls: 'tfmcg-col ' + b[2] }) +
            I('hl' + k, 40 + k * 125, 308, b[0], { w: 110, cls: 'tfmcg-xl' });
        }).join('') +
        I('n0', 20, 230, K.node('POSデータ', '買い物客の販売'), { w: 130, h: 50, cls: 'tfmcg-node green' }) +
        I('n1', 210, 230, K.node('TPM', '計画・計上・精算'), { w: 130, h: 50, cls: 'tfmcg-node amber tfmcg-on' }) +
        I('n2', 400, 230, K.node('ERP', '請求書・控除'), { w: 130, h: 50, cls: 'tfmcg-node purple' }) +
        I('n3', 210, 318, K.node('BI', '販促ROI'), { w: 130, h: 50, cls: 'tfmcg-node blue' }) +
        PH.map(function (p, k) { return I('q' + k, 20 + k * 133, 50, K.node(p[0], p[1]), { w: 124, h: 60, cls: 'tfmcg-node ' + p[2] }); }).join('') +
        I('r0', 20, 140, K.tile('計上誤差', '±¥' + ACC1 + 'M', '以前は ±¥' + ACC0 + 'M／月'), { w: 165, cls: 'tfmcg-tile green' }) +
        I('r1', 200, 140, K.tile('未照合控除', '¥' + OPEN1 + 'M', '以前は ¥' + OPEN0 + 'M'), { w: 165, cls: 'tfmcg-tile green' }) +
        I('r2', 380, 140, K.tile('見直した販促費', '¥' + SAVE + 'bn', '最悪の特売 ¥' + SPEND_LOW + 'bn のうち'), { w: 170, cls: 'tfmcg-tile green' }) +
        I('side', 572, 50, '', { w: 216, cls: 'card gray tfmcg-side' }) +
        I('moral', 0, 392, '<span>まずプロセスと習慣を直し、システムはその後</span>', { w: 800, cls: 'moral tfmcg-moral' }),
      steps: [
        { line: at('h1', 'ask'), say: '星野は取引先に年 <b>¥' + TRADE + 'bn</b>を使っています。総売上の ' + pct(TRADE / GROSS) + ' です。CFOの問い：そのお金はどこへ行き、もうかっているのか？', run: function (a) {
          side(a, '依頼内容', ['クライアント：CFOと営業部長。', 'チーム：コンサルタント2人、データエンジニア1人、クライアント側の責任者。']);
          st.paint(a, 'brief side');
        }, wait: 4000 },
        { line: at('asis'), say: '聞き取りとデータから3つの問題が見えます：<b>表計算40個</b>、<b>¥' + OPEN0 + 'M</b>の未照合の控除、<b>±¥' + ACC0 + 'M</b>の毎月の想定外。', run: function (a) {
          side(a, '現状', ['販促の一覧が1つもない。', '財務がコストを知るのは数か月後。', '誰もROIを測っていない。']);
          st.paint(a, 'brief a0 a1 a2 side');
        }, wait: 4200 },
        { line: at('h2', 'diag'), say: 'チームはすべての販促をベースラインとアップリフトで評価します。<b>' + LOSERS + ' / ' + K.n(NPROMO) + '</b> (' + pct(LOSERS / NPROMO) + ') が損失でした。', run: function (a) {
          side(a, '診断', ['販促のレッスンと同じ方法。', '深い値引きほど損が大きい。', '陳列とチラシ掲載がもうかる。']);
          st.paint(a, bars + ' side');
          a.flash(st.ids('h0 h1'));
        }, wait: 4200 },
        { line: at('tobe'), say: 'あるべき姿：すべての販促は<b>TPM</b>にあり、コストを<b>ERP</b>に計上し、アップリフトに<b>POSデータ</b>を使い、ROIをBIに渡します。', run: function (a) {
          side(a, 'あるべき姿の設計', ['販促1件に記録1つ。', 'コストは請求時ではなく合意時に計上。', '控除を販促と突き合わせる。']);
          st.paint(a, arch + ' side');
        }, wait: 4200 },
        { line: at('plan'), say: '計画：<b>調査、構築、主要取引先2社でのパイロット</b>、そして展開。システムを広げる前にパイロットでプロセスを確かめます。', run: function (a) {
          side(a, 'フェーズ', ['パイロット先：スーパー1社、ドラッグストアチェーン1社。', 'パイロット後にGo / No-Go判断。']);
          st.paint(a, phases + ' side');
        }, wait: 4000 },
        { line: at('h3', 'res'), say: '1年後：計上誤差は <b>±¥' + ACC1 + 'M</b>に、未照合控除は <b>¥' + OPEN1 + 'M</b>に減り、<b>¥' + SAVE + 'bn</b>が損をする特売からもうかる特売へ移りました。', run: function (a) {
          side(a, '成果', ['誤差と未照合控除の減少率 ' + pct(1 - ACC1 / ACC0) + '。', '販促予算は同じでも、よく働くようになった。']);
          st.paint(a, phases + ' ' + res + ' side');
        }, wait: 4400 },
        { line: at('chg'), say: '最も難しかったのは<b>人</b>です。営業にすべての特売を入力してもらい、バイヤーに販促IDでの精算に合意してもらうことです。', run: function (a) {
          side(a, 'チェンジマネジメント', ['営業60人への研修。', '販促の記録がなければ支払いなし。', '営業の賞与に販促ROIを含める。']);
          st.paint(a, phases + ' ' + res + ' side');
        }, wait: 4200 },
        { line: at('chg'), say: '教訓：<b>データとプロセス</b>から始め、パイロットで証明し、営業に使う理由を与えること。', run: function (a) {
          side(a, '教訓', ['まず顧客とSKUのマスターをきれいに。', 'ベースラインの算出方法を営業と合意。', '3か月目に早い成果を見せる。']);
          st.paint(a, arch + ' side');
        }, wait: 4000 },
        { line: at('h4', 'take'), say: 'TPMプロジェクトは、中にシステムがある<b>変革プロジェクト</b>です。プロセスと習慣を正せば、お金はついてきます。', run: function (a) {
          side(a, 'まとめ', ['すべての特売を測る。', 'コストは合意時に計上。', '定着を仕事の一部にする。']);
          st.paint(a, phases + ' ' + res + ' side moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'tpm-case': {
        facts: [['未払計上（アクルーアル）', '販促の見込みコストを、小売が請求する前の合意時点で計上すること。'],
          ['控除', '特売を精算するために、小売や卸が支払いから差し引くお金。'],
          ['販促ID', '1つの特売の計画、コスト、控除、結果をつなぐ1つの参照番号。'],
          ['パイロット', '展開前に少数の取引先で限定的に使い、プロセスと効果を確かめること。'],
          ['Go / No-Go判断', '合意した基準で行う正式な判断の場。']],
        pitfalls: ['プロセスとベースラインの算出方法を決める前にTPMソフトを買う。',
          'マスターデータが乱れたままで、販促を顧客やSKUと突き合わせられない。',
          'パイロットなしで全取引先に一度に展開する。',
          '営業が特売を入力する動機がない。'],
        uses: ['消費財メーカー向けのコンサルティング提案。', '財務改革（グロス・トゥ・ネットの管理）。',
          '収益成長マネジメント（RGM）の取り組み。'],
        interview: [{ q: 'あなたはTPM展開の責任者です。営業が表計算で計画を続けています。どうしますか？',
          a: '理由を探ります：項目が多すぎる、画面が遅い、営業にとって利点がない、など。入力を簡単にし、自分たちの販促ROIを見せ、システムにある販促だけを支払うと財務と合意し、販促の成果を営業目標に加えます。' }]
      }
    });
  })();

  /* ======================= 3. The buyer meeting and the joint business plan ======================= */
  (function () {
    var st = K.stage('tfmcg-p3-');
    var I = st.I, side = sider(st);
    var nt = K.notes('buyer-jbp', [
      ['h1', '# バイヤーとの商談'],
      ['ctx', 'さくらマーケットの春の棚替え：決めるのはバイヤー'],
      ['cat', '自社ブランドではなく、カテゴリーから話す'],
      ['', ''],
      ['h2', '# データで提案する'],
      ['fair', 'フェアシェア：売上の30%なのに棚は22%'],
      ['tail', 'まず売れないSKUを返す：−6フェイス'],
      ['ask', '依頼：カリンチップスとピカに +16フェイス'],
      ['', ''],
      ['h3', '# 取引条件'],
      ['fee', 'バイヤーの要望：導入協賛金 ¥1.5M'],
      ['cond', '提案：代わりに計画超過分へ5%のリベート'],
      ['jbp', '共同事業計画：共通の目標、四半期ごとの見直し'],
      ['', ''],
      ['h4', '# まとめ'],
      ['take', 'カテゴリーを伸ばせば、バイヤーが自社を伸ばしてくれる']
    ]);
    var at = nt.at;
    var CAT = 1200, OURS = 360;                 /* ¥M a year at Sakura Market */
    var FACE = 200, OURF = 44, DROP = 6, ADD = 16, NEWF = OURF - DROP + ADD;
    var FEE = 1.5, PLAN = 360, TARGET = 390, RATE = 0.05, REB = (TARGET - PLAN) * RATE;
    if (OURS / CAT * 10 !== 3 || OURF / FACE !== 0.22 || NEWF !== 54 || NEWF / FACE !== 0.27 || REB !== FEE) throw new Error('buyer-jbp: data');
    var SW = 500, X0 = 30;
    var w = function (n, of) { return Math.round(SW * n / of); };
    var shelf = function (key, ours, y, label) {
      return I(key + 'a', X0, y, '<b>星野 ' + pct(ours / FACE) + '</b>', { w: w(ours, FACE), h: 34, cls: 'tfmcg-seg purple' }) +
        I(key + 'b', X0 + w(ours, FACE), y, '<b>他メーカーとPB</b>', { w: SW - w(ours, FACE), h: 34, cls: 'tfmcg-seg gray' }) +
        I(key + 'l', X0, y - 22, label, { w: SW, cls: 'tfmcg-cap' });
    };
    var sales = 'sa sb sl', sh0 = 'fa fb fl', sh1 = 'ga gb gl';
    var SKUS = [['カリンチップス 60 g', '売れ筋', 'green'], ['ピカ・プロテインバー', '急成長', 'green'], ['カリンわさび', '基準未達', 'red'], ['ムギクラッカー', '基準未達', 'red'], ['フワ・ライスパフ', '基準未達', 'red']];
    var skus = range(5).map(function (k) { return 'u' + k; }).join(' ');
    var deal = 'd0 d1';
    S.push({
      level: 'pro', id: 'buyer-jbp', title: 'バイヤーとの商談と共同事業計画', pillar: '主要取引先', file: 'buyer-jbp.md',
      tag: 'バイヤーは、事実と公正な条件で<b>カテゴリー全体</b>を伸ばしてくれるメーカーに棚を与えます。',
      code: nt.code,
      html:
        I('ctx', 20, 50, hd('春の棚替え') + li('バイヤー：伊藤さん、スナック担当、さくらマーケット（架空）。') + li('メーカーが順番に提案し、新しい棚は3月に始まる。'), { w: 260, cls: 'card blue tfmcg-card' }) +
        I('catc', 300, 50, K.tile('さくらのスナックカテゴリー', '¥' + K.n(CAT) + 'M', '前年比 −1%'), { w: 250, cls: 'tfmcg-tile red' }) +
        I('sa', X0, 90, '<b>星野 ' + pct(OURS / CAT) + '</b>', { w: w(OURS, CAT), h: 34, cls: 'tfmcg-seg purple' }) +
        I('sb', X0 + w(OURS, CAT), 90, '<b>他メーカーとPB</b>', { w: SW - w(OURS, CAT), h: 34, cls: 'tfmcg-seg gray' }) +
        I('sl', X0, 68, 'カテゴリー売上シェア', { w: SW, cls: 'tfmcg-cap' }) +
        shelf('f', OURF, 170, '現在の棚シェア（' + OURF + ' / ' + FACE + ' フェイス）') +
        shelf('g', NEWF, 250, '提案の棚（' + NEWF + ' / ' + FACE + ' フェイス）') +
        SKUS.map(function (s, k) { return I('u' + k, 20, 50 + k * 50, '<b>' + s[0] + '</b> · ' + s[1], { w: 260, cls: 'tfmcg-tag ' + s[2] }); }).join('') +
        I('d0', 300, 50, hd('バイヤーの要望') + row('導入協賛金', '¥' + FEE + 'M を前払い') + li('結果にかかわらず支払う。'), { w: 250, cls: 'card red tfmcg-card' }) +
        I('d1', 300, 170, hd('星野の提案') + row('成長リベート', pct(RATE) + ' ／ 基準 ¥' + PLAN + 'M') + row('売上 ¥' + TARGET + 'M', '¥' + REB + 'M', 'tfmcg-sum') + li('棚が成果を出したときだけ支払う。'), { w: 250, cls: 'card green tfmcg-card' }) +
        I('jbp', 20, 50, '', { w: 530, cls: 'card purple tfmcg-card' }) +
        I('side', 572, 50, '', { w: 216, cls: 'card gray tfmcg-side' }) +
        I('moral', 0, 392, '<span>カテゴリーを伸ばせば、バイヤーが自社を伸ばしてくれる</span>', { w: 800, cls: 'moral tfmcg-moral' }),
      steps: [
        { line: at('h1', 'ctx'), say: '星野の主要取引先担当が、<b>春の棚替え</b>に向けてさくらマーケットのスナックバイヤー<b>伊藤さん</b>と会います。どの商品に棚を与えるかは彼女が決めます。', run: function (a) {
          side(a, '商談', ['30分、1日に多くのメーカー。', '事実、明確な依頼、計画を持っていく。']);
          st.paint(a, 'ctx side');
        }, wait: 4000 },
        { line: at('cat'), say: 'まず<b>彼女の</b>課題から：スナックカテゴリーは年 <b>¥' + K.n(CAT) + 'M</b>で、前年より1%減りました。誰のブランドでもいいので、彼女は伸ばす必要があります。', run: function (a) {
          side(a, 'カテゴリーが先', ['彼女のPOSデータとパネルデータを使う。', '買い物客の動きを示す。']);
          st.paint(a, 'ctx catc side');
        }, wait: 4000 },
        { line: at('h2', 'fair'), say: '星野はカテゴリー売上の <b>' + pct(OURS / CAT) + '</b> を占めるのに、棚は <b>' + pct(OURF / FACE) + '</b> しかありません：フェアシェアより少ない状態です。', run: function (a) {
          side(a, 'フェアシェア', ['売上シェアと棚シェア。', '棚が狭い商品ほど欠品しやすい。']);
          st.paint(a, sales + ' ' + sh0 + ' side');
        }, wait: 4200 },
        { line: at('tail'), say: '信頼が先：星野は<b>自社の売れない3SKUを外す</b>と申し出て、 ' + DROP + ' フェイスを空けます。', run: function (a) {
          side(a, '頼む前に差し出す', ['売れないSKUは棚と在庫の無駄。', 'バイヤーは、あなたが彼女の棚を考えていると感じる。']);
          st.paint(a, skus + ' side');
          a.flash(st.ids('u2 u3 u4'));
        }, wait: 4000 },
        { line: at('ask'), say: '依頼：カリンチップスとピカに <b>+' + ADD + ' フェイス</b>。星野の棚は ' + OURF + ' から <b>' + NEWF + '</b> フェイスに（' + pct(NEWF / FACE) + '）。', run: function (a) {
          side(a, '依頼内容', [row('現在', OURF) + row('削除', '−' + DROP) + row('追加', '+' + ADD) + row('新しい棚', NEWF, 'tfmcg-sum'), 'それでも売上シェア30%より少ない。']);
          st.paint(a, sales + ' ' + sh0 + ' ' + sh1 + ' side');
        }, wait: 4200 },
        { line: at('h3', 'fee'), say: '伊藤さんは基本的に同意しますが、<b>¥' + FEE + 'M の導入協賛金</b>を前払いで求めます。', run: function (a) {
          side(a, '彼女の立場', ['協賛金は確実なお金。', '新商品は彼女の棚にとってリスク。']);
          st.paint(a, 'd0 side');
        }, wait: 3800 },
        { line: at('cond'), say: '星野は <b>' + pct(RATE) + ' の成長リベート</b>を提案します（売上 ¥' + PLAN + 'M 超の分）。売上 ¥' + TARGET + 'M なら支払いは <b>¥' + REB + 'M</b>：協賛金と同じ額ですが、棚が成果を出したときだけ払われます。', run: function (a) {
          side(a, '成果に払う', ['買い物客が買って初めて双方が得をする。', '条件は書面にし、すべての相手に公正に。']);
          st.paint(a, deal + ' side');
          a.flash(st.id('d1'));
        }, wait: 4400 },
        { line: at('jbp'), say: '両社は<b>共同事業計画</b>を結びます。共通の目標、各社の行動、POSデータを使った四半期ごとの見直しです。', run: function (a) {
          st.text(a, 'jbp', hd('共同事業計画：さくら × 星野、スナック') +
            row('目標', 'カテゴリー +2%、星野の売上 ¥' + TARGET + 'M') + row('棚', NEWF + ' フェイス（3月から）') + row('販促', '6回、陳列中心') +
            row('サービス', 'OTIF 98%、店頭在庫率 97%') + row('データ', '週次POSを共有') + row('見直し', '四半期ごと', 'tfmcg-sum'));
          side(a, 'JBP', ['双方の目標。', '双方が確認できる数字。', 'しまい込まず、見直す。']);
          st.paint(a, 'jbp side');
        }, wait: 4400 },
        { line: at('h4', 'take'), say: 'バイヤーは<b>カテゴリーを伸ばす</b>メーカーに報います。彼女のデータを持って行き、頼む前に差し出し、お金を成果に結びつけましょう。', run: function (a) {
          side(a, 'まとめ', ['カテゴリーが先。', '事実でフェアシェア。', '成果に払う。']);
          st.paint(a, sales + ' ' + sh0 + ' ' + sh1 + ' side moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'buyer-jbp': {
        facts: [['バイヤー', '商品、棚、条件を決める小売のカテゴリー責任者。'],
          ['フェイス', '棚で見える商品の正面1つ分。棚の広さはフェイス数で数える。'],
          ['フェアシェア', 'メーカーの棚シェアと、カテゴリー売上シェアを比べること。'],
          ['導入協賛金', '新商品を棚に置くための支払い。'],
          ['共同事業計画（JBP）', 'メーカーと小売が合意した、共通の目標、行動、見直しを含む計画。']],
        pitfalls: ['バイヤーのカテゴリーではなく、自社ブランドのニュースから話し始める。',
          '売れない商品を外すと申し出ずに棚を求める。',
          '成果と結びつかない固定の協賛金に合意する。',
          'JBPを結んで一度も見直さない。'],
        uses: ['小売チェーンとの春と秋の棚替え。', '年間の取引条件の交渉。',
          'カテゴリーキャプテンの仕事：カテゴリー全体について小売に助言する。'],
        interview: [{ q: 'バイヤーがもっと大きな導入協賛金を求めています。どう応えますか？',
          a: '協賛金がどんなリスクを補うためのものかを理解し、カテゴリーデータを根拠に、成長リベートや陳列中心の販促など成果に連動した条件を提案します。条件は書面にし、法令を守り、小売ごとに一貫させます。' }]
      }
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);
})();
