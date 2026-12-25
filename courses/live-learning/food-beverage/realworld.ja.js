/* Food & Beverage track: Real world lessons (level 'pro'): a self-order rollout for a client chain, running
 * food service in Japan (tax, price display, invoices, market forces), and a food-poisoning incident response.
 * Reuses the stage kit window.TFOODBEV from core.js. Stage is 800 x 450 px. Notes panel: steps find their lines
 * by key with at(). Every step paints its full end state with st.paint(). Every number on stage comes from the
 * fixed data below, with checks that throw if it drifts. Every class and id starts with tfoodbevera-
 * (CSS: realworld.css). People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.TFOODBEV;
  var yen = K.yen, pct = K.pct, sum = K.sum, range = K.range, hd = K.hd, li = K.li;
  var S = [];

  /* ======================= 1. Client case: self-order rollout ======================= */
  (function () {
    var st = K.stage('tfoodbevera-r1-');
    var I = st.I;
    var nt = K.notes('self-order-rollout', [
      ['h1', '# 事例: 48店舗の定食チェーンにセルフオーダー端末'],
      ['client', 'クライアント: ミドリ食堂（架空）· ランチの人手が足りない'],
      ['asis', '現状: 紙の注文伝票、注文ミス4%、ランチの提供が遅い'],
      ['goal', '目標: お客様を減らさずに、人時とミスを減らす'],
      ['', ''],
      ['h2', '# 計画'],
      ['pilot', '1. 3店舗で8週間のパイロット、3店舗の対照店と比べる'],
      ['kpi', '2. KPI: 人時、注文ミス、客単価、提供時間'],
      ['risk', '3. リスク: 高齢のお客様、Wi-Fi、メニュー写真、スタッフ研修'],
      ['wave', '4. 残り45店舗を4つのウェーブで展開'],
      ['', ''],
      ['h3', '# パイロットの結果'],
      ['res', '対照店差し引き: 人時 −5%、ミス −2.9ポイント、客単価 +¥50'],
      ['take', '→ 対照店と比べてパイロットし、ウェーブで広げる']
    ]);
    var at = nt.at;
    /* KPI rows: [KPI, before, pilot, control, unit] — all pilot and control stores started at the same "before" */
    var KP = [['1日の人時', 120, 112.8, 118.8, 'h'], ['注文ミス', 4.0, 1.0, 3.9, '%'],
      ['客単価', 900, 960, 910, '¥'], ['ランチの提供時間', 14, 11, 14, 'min']];
    var NET = KP.map(function (r) { return r[4] === 'h' ? (r[2] - r[3]) / r[1] : Math.round((r[2] - r[3]) * 10) / 10; });
    var SAVE_H = 120 * 0.05, WAGE = 1300, DAYS = 30, FEE = 30000, UPFRONT = 2040000;
    var SAVE_M = SAVE_H * WAGE * DAYS, NET_M = SAVE_M - FEE, PAYBACK = UPFRONT / NET_M;
    var WAVES = [12, 11, 11, 11];
    if (Math.round(NET[0] * 1000) !== -50 || NET[1] !== -2.9 || NET[2] !== 50 || NET[3] !== -3 || SAVE_M !== 234000 ||
      NET_M !== 204000 || PAYBACK !== 10 || sum(WAVES) + 3 !== 48) throw new Error('self-order-rollout: data');
    var fmt = function (r, v) { return r[4] === '¥' ? yen(v) : r[4] === '%' ? v.toFixed(1) + '%' : (r[4] === 'h' ? v.toFixed(1) + ' h' : v + ' 分'); };
    var netTxt = function (k) {
      var r = KP[k], n = NET[k];
      if (r[4] === 'h') return pct(n);
      if (r[4] === '%') return n.toFixed(1) + ' pt';
      if (r[4] === '¥') return '+' + yen(n);
      return n + ' 分';
    };
    var table = function (full) {
      var rows = KP.map(function (r, k) {
        return [r[0], fmt(r, r[1]), full ? fmt(r, r[2]) : '–', full ? fmt(r, r[3]) : '–', full ? '<b>' + netTxt(k) + '</b>' : '–'];
      });
      return hd('パイロットのKPI · 1店舗あたり') + K.table(['KPI', '導入前', 'パイロット', '対照', '差し引き'], rows, -1);
    };
    /* timeline: [key, label, weeks, tone] */
    var TL = [['s0', '現状調査', 2, 'gray'], ['s1', 'パイロット · 3店舗', 8, 'blue'], ['s2', '振り返り', 2, 'purple']]
      .concat(WAVES.map(function (n, k) { return ['s' + (3 + k), 'ウェーブ ' + (k + 1) + ' · ' + n, 4, 'green']; }));
    /* segment widths in px (not to scale: short phases need room for their label) */
    var TLW = [104, 200, 88, 92, 92, 92, 92], TX = 20;
    var tlx = [], x = TX;
    TLW.forEach(function (w) { tlx.push(x); x += w; });
    if (TLW.length !== TL.length || x > 780 || sum(TL.map(function (t) { return t[2]; })) !== 28) throw new Error('self-order-rollout: timeline');
    var TLK = TL.map(function (t) { return t[0]; }).join(' ');
    var note = function (a, html) { st.text(a, 'note', li(html)); };
    var tb = function (a, full) { st.text(a, 'kpi', table(full)); };
    var hiTL = function (a, keys) { st.mark(a, TLK, keys, 'tfoodbevera-on'); };
    S.push({
      level: 'pro', id: 'self-order-rollout', title: 'クライアント事例: セルフオーダーの展開', pillar: 'プロジェクト', file: 'self-order-rollout.md',
      tag: '48店舗のチェーンがセルフオーダー端末を望んでいます。プロジェクトは残り45店舗に触れる前に、<b>3店舗</b>で効果を証明します。',
      code: nt.code,
      html:
        I('cl', 20, 46, hd('ミドリ食堂 · クライアント') + li('定食店48店舗、主にランチ') + li('ランチのアルバイトが採用しにくい'), { w: 330, cls: 'card blue tfoodbevera-card' }) +
        I('a0', 370, 46, K.tile('注文ミス', '4.0%', '品違い・漏れ'), { w: 130, cls: 'tfoodbevera-tile red' }) +
        I('a1', 510, 46, K.tile('ランチの提供時間', '14分', '平均'), { w: 130, cls: 'tfoodbevera-tile amber' }) +
        I('a2', 650, 46, K.tile('人時', '120 h', '1店舗・1日あたり'), { w: 130, cls: 'tfoodbevera-tile purple' }) +
        I('gl', 370, 156, '<b>目標</b>: お客様を減らさずに、人時とミスを減らす', { w: 410, cls: 'tfoodbevera-tag green' }) +
        TL.map(function (t, k) { return I(t[0], tlx[k], 50, '<small>' + t[2] + ' 週</small>' + t[1], { w: TLW[k] - 4, h: 50, cls: 'tfoodbevera-seg tfoodbevera-tl ' + t[3] }); }).join('') +
        I('gp', 20, 108, '<span class="chip">パイロット: 3、17、30号店</span> <span class="chip">対照: 5、21、33号店</span>', { w: 520, cls: 'tfoodbevera-chips' }) +
        I('kpi', 20, 146, '', { w: 520, cls: 'card gray tfoodbevera-card' }) +
        I('rk', 556, 146, hd('リスク → 対策') + li('高齢のお客様 → スタッフが手伝う') + li('Wi-Fi切断 → オフライン待ち行列') +
          li('写真 → 事前に撮影') + li('研修 → 店舗のリーダー役'), { w: 224, cls: 'card amber tfoodbevera-card' }) +
        I('pb', 556, 146, K.tile('1店舗あたりの回収期間', PAYBACK + ' か月', yen(SAVE_M) + ' 削減 − ' + yen(FEE) + ' 手数料（月額）'), { w: 224, cls: 'tfoodbevera-tile green' }) +
        I('pb2', 556, 236, K.tile('1店舗あたりの初期費用', yen(UPFRONT), 'タブレット、KDS、設定'), { w: 224, cls: 'tfoodbevera-tile gray' }) +
        I('note', 20, 336, '', { w: 760, cls: 'card gray tfoodbevera-card' }) +
        I('moral', 0, 398, '<span>対照店と比べてパイロットし、ウェーブで広げる</span>', { w: 800, cls: 'moral tfoodbevera-moral' }),
      steps: [
        { line: at('h1', 'client'), say: 'クライアントは<b>ミドリ食堂</b>、定食店48店舗です。ランチは忙しく、アルバイトが十分に採用できません。', run: function (a) {
          note(a, '架空のクライアントだが、日本ではよくある依頼: 人手不足がほとんどの飲食店ITプロジェクトを動かしている。');
          st.paint(a, 'cl note');
        }, wait: 3800 },
        { line: at('asis'), say: 'まず現状調査: スタッフは紙の伝票に注文を書いています。<b>注文の4%</b>にミスがあり、ランチの提供には14分かかります。', run: function (a) {
          note(a, '店舗で2週間: ランチのピークを観察し、注文の時間を計り、苦情の記録を読み、調理担当やアルバイトと話す。');
          st.paint(a, 'cl a0 a1 a2 note');
        }, wait: 4000 },
        { line: at('goal'), say: '端末を選ぶ前に、数字で<b>目標</b>に合意します: 人時とミスを減らし、お客様は減らさない。', run: function (a) {
          note(a, 'ベースラインと目標がなければ、後でプロジェクトが成功したか誰にも言えない。');
          st.paint(a, 'cl a0 a1 a2 gl note');
        }, wait: 3800 },
        { line: at('h2', 'pilot'), say: '計画: 3店舗で8週間の<b>パイロット</b>と、何も変えない似た3店舗の<b>対照店</b>。', run: function (a) {
          hiTL(a, 's1');
          note(a, '対照店は、何もしなくても起きたことを示す: 暑い夏、価格改定、新しい競合店。');
          st.paint(a, TLK + ' gp note');
        }, wait: 4000 },
        { line: at('kpi'), say: '4つの<b>KPI</b>を6店舗すべてで同じ方法で、同じベースラインから測ります。', run: function (a) {
          hiTL(a, 's1'); tb(a, false);
          note(a, '人時はタイムカードから、ミスは返金と作り直しから、客単価と提供時間はPOSとKDSから。');
          st.paint(a, TLK + ' gp kpi note');
        }, wait: 4000 },
        { line: at('risk'), say: '<b>リスク</b>を早めに挙げ、それぞれに備えます: 高齢のお客様、Wi-Fiの切断、メニュー写真の不足、研修を受けていないスタッフ。', run: function (a) {
          hiTL(a, 's1'); tb(a, false);
          note(a, '希望するお客様には紙のメニューとスタッフの手助けを残し、常連客を守った。');
          st.paint(a, TLK + ' gp kpi rk note');
        }, wait: 4000 },
        { line: at('h3', 'res'), say: '8週間後: 人時は対照店差し引きで<b>' + pct(NET[0]) + '</b>、ミスは ' + Math.abs(NET[1]) + ' ポイント減、客単価は<b>+' + yen(NET[2]) + '</b>: 写真がサイドメニューを売ります。', run: function (a) {
          hiTL(a, 's2'); tb(a, true);
          note(a, '必ず<b>差し引き</b>の列を読む: 対照店も自然に少し改善している。');
          st.paint(a, TLK + ' gp kpi rk note');
        }, wait: 4400 },
        { line: at('wave'), say: '事業計画は成り立ちます: 1店舗あたり約<b>' + PAYBACK + ' か月</b>で回収。残り45店舗は4つのウェーブで続きます。', run: function (a) {
          hiTL(a, 's3 s4 s5 s6'); tb(a, true);
          note(a, 'ウェーブなら次のグループの前に問題を直せる: 最初のウェーブには最も難しい店舗を入れる。');
          st.paint(a, TLK + ' gp kpi pb pb2 note');
        }, wait: 4200 },
        { line: at('take'), say: 'ベースライン、<b>対照店</b>と比べるパイロット、明確な事業計画、そしてウェーブで拡大: 多くの飲食店IT導入の型です。', run: function (a) {
          hiTL(a, ''); tb(a, true);
          note(a, '同じ型はKDS、キャッシュレス決済、AI予測、新しいPOSにも使える。');
          st.paint(a, TLK + ' gp kpi pb pb2 note moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'self-order-rollout': {
        facts: [['パイロット（試験導入）', '効果を証明し問題を見つけるための、少数店舗での期間を区切った小さな試行。'],
          ['対照店', '何も変えない似た店舗。プロジェクトの効果を他のすべてから切り分けるのに使う。'],
          ['ベースライン', '変更前のKPIの値。変更後と同じ方法で測る。'],
          ['回収期間', '初期費用 ÷ 月々の純削減額。'],
          ['展開ウェーブ', '同時に稼働する店舗のグループ。ウェーブの間に修正を入れる。']],
        pitfalls: ['パイロット店を自店の前年とだけ比べ、季節や価格の変化をプロジェクトの効果に見せてしまう。',
          '一番うまく運営されている店舗をパイロットに選び、再現できないほど良い結果になる。',
          '全店舗を一つの週末に展開し、問題を直す時間がない。'],
        uses: ['飲食店のITプロジェクト: セルフオーダー、KDS、キャッシュレス、新しいPOS。', 'クライアントのステアリング会議向けに事業計画を書く。',
          '繁忙期を避けて店舗の稼働日を計画する。'],
        interview: [{ q: '同じ期間に、パイロット店は人時を6%、対照店は1%減らしました。どの効果を報告しますか？',
          a: '対照店差し引きで約5%。対照店の1%は季節や需要などで何もしなくても起きたので、プロジェクトの成果にすべきではない。' }]
      }
    });
  })();

  /* ======================= 2. Running food service in Japan ======================= */
  (function () {
    var st = K.stage('tfoodbevera-r2-');
    var I = st.I;
    var nt = K.notes('japan-fb-market', [
      ['h1', '# 日本で飲食店を運営する'],
      ['tax', '消費税: 持ち帰り8%（軽減税率）、店内飲食10%'],
      ['alc', '酒類は持ち帰りでも常に10%'],
      ['total', 'お客様に示す価格は税込が必要（2021年4月から）'],
      ['inv', 'インボイス制度（2023年10月）: 事業者のお客様には適格請求書が必要'],
      ['', ''],
      ['h2', '# 市場の力'],
      ['lab', '- 人手不足、上がる最低賃金 → セルフオーダー、営業時間の短縮'],
      ['cash', '- キャッシュレスは伸び続ける: カード、QRコード、交通系ICカード'],
      ['inb', '- 訪日客: 多言語のメニュー、食事制限の質問'],
      ['conv', '- コンビニとスーパーがランチで競合'],
      ['', ''],
      ['take', '→ 税、価格、人員のルールは、味と同じくらいメニューを形づくる']
    ]);
    var at = nt.at;
    var PRE = 1000, TAKE = PRE * 108 / 100, EAT = PRE * 110 / 100;
    var SAME = TAKE, EAT_EX = Math.round(SAME / 1.1), DROP = PRE - EAT_EX, EAT_N = 6000, DROP_M = DROP * EAT_N;
    var HOURS = 2000, W0 = 1150, W1 = 1210, LAB_UP = HOURS * (W1 - W0);
    var SALES = 8000000, CASHLESS = 0.6, FEE = 0.03, FEE_M = SALES * CASHLESS * FEE;
    if (TAKE !== 1080 || EAT !== 1100 || EAT_EX !== 982 || DROP !== 18 || DROP_M !== 108000 || LAB_UP !== 120000 || Math.round(FEE_M) !== 144000) throw new Error('japan-fb-market: data');
    var C = [['c0', '人件費', 'purple', ['時給 +' + yen(W1 - W0) + '/h × ' + K.n(HOURS) + ' h: <b>+' + yen(LAB_UP) + '</b>']],
      ['c1', 'キャッシュレス', 'blue', [pct(CASHLESS) + ' キャッシュレス × ' + pct(FEE) + ' 手数料: <b>' + yen(FEE_M) + '</b>']],
      ['c2', '訪日客', 'green', ['多言語メニュー、食事制限の質問']],
      ['c3', 'ランチの競合', 'amber', ['コンビニとスーパーの弁当']]];
    var CK = C.map(function (c) { return c[0]; });
    var note = function (a, html) { st.text(a, 'note', li(html)); };
    var T1 = 'tx', T2 = T1 + ' bc';
    S.push({
      level: 'pro', id: 'japan-fb-market', title: '日本で飲食店を運営する', pillar: '日本', file: 'japan-fb-market.md',
      tag: '日本では同じ弁当に<b>2つの税率</b>があり、価格は税込で示す必要があり、労働市場がすべてのメニューを形づくります。',
      code: nt.code,
      html:
        I('tx', 20, 46, hd('唐揚げ弁当 · ' + yen(PRE) + '（税抜）') + K.table(['', '持ち帰り', '店内'], [['税率', '8%', '10%'], ['税', yen(TAKE - PRE), yen(EAT - PRE)], ['<b>お客様の支払い</b>', '<b>' + yen(TAKE) + '</b>', '<b>' + yen(EAT) + '</b>']], -1), { w: 370, cls: 'card green tfoodbevera-card' }) +
        I('bc', 20, 190, '<b>ビール</b>: 持ち帰りでも常に10%', { w: 370, cls: 'tfoodbevera-tag amber' }) +
        I('ob', 410, 46, hd('案: 両方同じ価格') + K.field('持ち帰りと店内', yen(SAME) + ' 税込') + K.field('店内の税抜', yen(EAT_EX) + ' (−' + yen(DROP) + ')') +
          K.field(K.n(EAT_N) + ' 食（店内、月）', '<b>−' + yen(DROP_M) + '</b>'), { w: 370, cls: 'card purple tfoodbevera-card' }) +
        I('mb', 410, 46, hd('メニュー表示') + li('<b>唐揚げ定食 ' + yen(EAT) + '</b>（税込）· 表示OK') + li('<s>唐揚げ定食 ' + yen(PRE) + ' + 税</s> · これだけでは不可'), { w: 370, cls: 'card green tfoodbevera-card' }) +
        I('iv', 410, 46, hd('レシート · 適格請求書') + li('登録番号 <b>T</b> + 13桁') + li('8%と10%の金額と税額を分けて表示') + li('事業者のお客様が仕入税額控除に使う'), { w: 370, cls: 'card gray tfoodbevera-card' }) +
        C.map(function (c, k) { return I(c[0], 20 + k * 192, 234, hd(c[1]) + c[3].map(function (l) { return li(l); }).join(''), { w: 182, cls: 'card ' + c[2] + ' tfoodbevera-card' }); }).join('') +
        I('note', 20, 336, '', { w: 760, cls: 'card gray tfoodbevera-card' }) +
        I('moral', 0, 398, '<span>税、価格、人員のルールは、味と同じくらいメニューを形づくる</span>', { w: 800, cls: 'moral tfoodbevera-moral' }),
      steps: [
        { line: at('h1', 'tax'), say: '唐揚げ弁当1つ、 ' + yen(PRE) + ' （税抜）。<b>持ち帰り</b>なら軽減税率8%で ' + yen(TAKE) + '。<b>店内で食べる</b>と10%で ' + yen(EAT) + '.', run: function (a) {
          note(a, '2019年10月から、持ち帰りやデリバリーの飲食料品は軽減税率8%、店内飲食は10%。');
          st.paint(a, T1 + ' note');
        }, wait: 4200 },
        { line: at('alc'), say: '<b>酒類</b>は軽減税率の対象外です。持ち帰りのビールも10%。POSは品目ごとの税率を知っている必要があります。', run: function (a) {
          note(a, 'スタッフは注文時に「店内ですか、お持ち帰りですか？」と聞き、POSが品目ごとに税率を適用する。');
          st.paint(a, T2 + ' note');
        }, wait: 3800 },
        { line: at('tax'), say: '多くのチェーンは<b>両方同じ価格</b>を選びます: ' + yen(SAME) + '。お客様には分かりやすいですが、店内飲食1食の売上は ' + yen(EAT_EX) + ' （税抜）。月に ' + yen(DROP_M) + ' 少なくなります。', run: function (a) {
          note(a, '税だけでなく価格の判断: 分かりやすいメニューか、1食あたりの利幅か。');
          st.paint(a, T2 + ' ob note');
        }, wait: 4400 },
        { line: at('total'), say: 'お客様に示す価格は<b>税込</b>でなければなりません（総額表示、2021年4月から）。「' + yen(PRE) + ' + 税」だけでは不十分です。', run: function (a) {
          note(a, '税込の総額が明確なら、税抜価格を併記してもよい。');
          st.paint(a, T2 + ' mb note');
        }, wait: 4000 },
        { line: at('inv'), say: '2023年10月から<b>インボイス制度</b>: 事業者のお客様が仕入税額控除を受けるには、店の登録番号が載ったレシートが必要です。', run: function (a) {
          note(a, '飲食店は適格簡易請求書を発行でき、POSが印刷する。ビジネスランチや宴会はそれに頼っている。');
          st.paint(a, T2 + ' iv note');
        }, wait: 4200 },
        { line: at('h2', 'lab'), say: '最大の圧力は<b>人件費</b>です。採用は難しく、最低賃金は上がり続けています。時給が ' + yen(W1 - W0) + ' 上がると、この店の負担は ' + yen(LAB_UP) + ' （月額）。', run: function (a) {
          note(a, 'だからセルフオーダー端末、配膳ロボット、シンプルなメニュー、短い営業時間。');
          st.paint(a, T2 + ' iv c0 note');
        }, wait: 4200 },
        { line: at('cash'), say: '<b>キャッシュレス</b>決済は伸び続けています: カード、QRコード決済アプリ、交通系ICカード。それぞれ手数料があり、ここでは ' + yen(FEE_M) + ' （月額）。', run: function (a) {
          note(a, 'キャッシュレスは会計も速くし、閉店時の現金の扱いも減らす。');
          st.paint(a, T2 + ' iv c0 c1 note');
        }, wait: 4000 },
        { line: at('inb'), say: '<b>訪日客</b>は都市で大きな需要をもたらします: 多言語のメニュー、写真、アレルゲンや食事制限への明確な答え。', run: function (a) {
          note(a, 'ここでもセルフオーダー端末が役立つ: お客様がメニューの言語を切り替えられる。');
          st.paint(a, T2 + ' iv c0 c1 c2 note');
        }, wait: 4000 },
        { line: at('conv'), say: 'ランチでは、<b>コンビニ</b>やスーパーの弁当とも競合します: 速く、安く、どこにでもある。', run: function (a) {
          note(a, '飲食店のランチは弁当にはないものを出す必要がある: 温かい料理、席があって速いこと、またはお得感。');
          st.paint(a, T2 + ' iv ' + CK.join(' ') + ' note');
        }, wait: 4000 },
        { line: at('take'), say: '日本では<b>税、価格表示、人員</b>が、味と同じくらいメニューとシステムを形づくります。', run: function (a) {
          note(a, '良いコンサルタントは、新しい業態やPOSの設定を考えるとき、まずこうしたルールを確認する。');
          st.paint(a, T2 + ' iv ' + CK.join(' ') + ' note moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'japan-fb-market': {
        facts: [['軽減税率', '持ち帰りやデリバリーの飲食料品（酒類を除く）は8%、店内飲食は10%。'],
          ['総額表示', '消費者に示す価格は消費税込みでなければならない（2021年4月から）。'],
          ['インボイス制度', '2023年10月から、買い手が仕入税額控除を受けるには登録番号付きの適格請求書が必要。'],
          ['テイクアウト / イートイン', 'テイクアウト / イートイン: 税率を決めるので、スタッフは注文時に確認する。'],
          ['人手不足', '飲食店は採用に苦労し、それがセルフオーダー、ロボット、シンプルなメニューを後押ししている。']],
        pitfalls: ['メニュー全体に一つの税率を設定し、酒類は常に10%であることを忘れる。',
          'メニューやタブレットに税抜価格だけを表示する。',
          '3年前の人件費で新しい業態を計画する。'],
        uses: ['持ち帰り、店内、デリバリーのPOS税率設定。', '価格戦略: 持ち帰りと店内を1つの価格にするか2つにするか。',
          '店舗予算のための人件費の見通し。'],
        interview: [{ q: 'あるチェーンは持ち帰りも店内も税込¥1,080です。それぞれ税抜でいくらの売上になりますか？',
          a: '持ち帰り: ¥1,080 ÷ 1.08 = ¥1,000。店内: ¥1,080 ÷ 1.10 ≈ ¥982。店内飲食は税抜で約¥18少ない。' }]
      }
    });
  })();

  /* ======================= 3. Incident: suspected food poisoning ======================= */
  (function () {
    var st = K.stage('tfoodbevera-r3-');
    var I = st.I;
    var nt = K.notes('food-incident-response', [
      ['h1', '# 事故: 夕食後にお客様が腹痛を訴える'],
      ['t0', '09:10 · 2人のお客様から電話: 金曜の夕食後に嘔吐'],
      ['t1', '09:30 · エリアマネージャーが聞き取り: 推測せず、責めない'],
      ['t2', '10:00 · 保健所に報告'],
      ['t3', '10:30 · 残った食材と記録を保管し、スタッフの健康を確認'],
      ['t4', '13:00 · 追跡: どの料理、どのスタッフ、どのロット'],
      ['', ''],
      ['h2', '# その後'],
      ['root', '共通の料理: サラダ · サラダ担当が前日に体調不良'],
      ['t5', '保健所が店に営業停止を命じることがある'],
      ['t6', 'お客様へのメッセージ: 事実、謝罪、対応、連絡先'],
      ['fix', '対策: 毎シフト前の健康チェック、手洗いの監査'],
      ['', ''],
      ['take', '→ スピード、誠実さ、記録が被害を抑える']
    ]);
    var at = nt.at;
    var TLN = [['09:10', '2人のお客様から電話: 金曜の夕食後に嘔吐'], ['09:30', 'エリアマネージャーが聞き取り: 推測せず、責めない'],
      ['10:00', '保健所に報告'], ['10:30', '残った食材と記録を保管し、スタッフの健康を確認'], ['13:00', '料理、スタッフ、ロットを追跡']];
    var DISH = ['唐揚げ', 'サラダ', '刺身', '焼き鳥', '枝豆'];
    var G = [['4番卓', [0, 1, 2]], ['7番卓', [1, 3]], ['9番卓', [0, 1, 4]], ['12番卓', [1, 2]]];
    var CNT = DISH.map(function (d, k) { return G.filter(function (g) { return g[1].indexOf(k) >= 0; }).length; });
    var COMMON = CNT.indexOf(G.length);
    var SUS_D = 3, DAY = 320000, LOST = SUS_D * DAY;
    if (COMMON !== 1 || CNT.join(',') !== '2,4,2,1,1' || LOST !== 960000) throw new Error('food-incident-response: data');
    var tl = function (n) {
      return hd('土曜 · 事故記録') + TLN.slice(0, n).map(function (t, k) { return li('<b>' + t[0] + '</b> ' + t[1], k === n - 1 ? 'tfoodbevera-good' : ''); }).join('');
    };
    var trace = function (hi) {
      var head = ['卓'].concat(DISH.map(function (d, k) { return hi && k === COMMON ? '<span class="tfoodbevera-ng">' + d + '</span>' : d; }));
      var rows = G.map(function (g) { return [g[0]].concat(DISH.map(function (d, k) { return g[1].indexOf(k) >= 0 ? '●' : ''; })); });
      rows.push(['<b>件数</b>'].concat(CNT.map(function (c, k) { return hi && k === COMMON ? '<b class="tfoodbevera-ng">' + c + '/' + G.length + '</b>' : String(c); })));
      return hd('追跡 · 体調を崩したお客様が食べたもの') + K.table(head, rows, hi ? G.length : -1);
    };
    var note = function (a, html) { st.text(a, 'note', li(html)); };
    var T = function (a, n) { st.text(a, 'tl', tl(n)); };
    var R = function (a, hi) { st.text(a, 'tr', trace(hi)); };
    S.push({
      level: 'pro', id: 'food-incident-response', title: '事故: 食中毒の疑い', pillar: 'インシデント', file: 'food-incident-response.md',
      tag: 'お客様が体調を崩したら、被害を決めるのは最初の数時間です: <b>報告し、証拠を残し、追跡する</b>。そして真実を伝える。',
      code: nt.code,
      html:
        I('tl', 20, 46, '', { w: 380, cls: 'card gray tfoodbevera-card' }) +
        I('tr', 416, 46, '', { w: 364, cls: 'card gray tfoodbevera-card' }) +
        I('rc', 416, 226, hd('考えられる原因') + li('サラダ担当が木曜に体調不良、報告せず') + li('ノロウイルスの疑い。保健所が検査'), { w: 364, cls: 'card red tfoodbevera-card' }) +
        I('su', 416, 226, K.tile('営業停止 · ' + SUS_D + '日間', '−' + yen(LOST), '売上の損失。返金と信頼の損失は別'), { w: 364, cls: 'tfoodbevera-tile red' }) +
        I('ms', 416, 226, hd('お客様へのメッセージ') + li('事実、謝罪、行っている対応') + li('影響を受けたお客様向けの電話番号'), { w: 364, cls: 'card blue tfoodbevera-card' }) +
        I('fx', 416, 226, hd('対策、全店舗') + li('毎シフト前の健康チェック') + li('責めない有給の病気休暇、手洗いの監査'), { w: 364, cls: 'card green tfoodbevera-card' }) +
        I('note', 20, 336, '', { w: 760, cls: 'card gray tfoodbevera-card' }) +
        I('moral', 0, 398, '<span>スピード、誠実さ、記録が被害を抑える</span>', { w: 800, cls: 'moral tfoodbevera-moral' }),
      steps: [
        { line: at('h1', 't0'), say: '土曜09:10、つばめのある店舗に2人のお客様から電話がありました。どちらも金曜の夕食後に<b>嘔吐</b>したそうです。あなたは営業部長です。', run: function (a) {
          T(a, 1);
          note(a, '最初の電話は、さらに多くの報告の前の唯一の警告かもしれない。最初の1分から事故として扱う。');
          st.paint(a, 'tl note');
        }, wait: 3800 },
        { line: at('t1'), say: 'エリアマネージャーが<b>詳しく</b>聞き取ります: いつ、何を食べたか、何人か、症状はいつ始まったか。推測も非難もしません。', run: function (a) {
          T(a, 2);
          note(a, 'お客様に「うちの料理のはずがない」と決して言わない。まだ分からないのだから。');
          st.paint(a, 'tl note');
        }, wait: 4000 },
        { line: at('t2'), say: '<b>保健所</b>に報告します。保健所は調査し、多くは当日に訪れ、スタッフや食品を検査することもあります。', run: function (a) {
          T(a, 3);
          note(a, '食中毒と診断した医師も届け出るので、保健所はすでに知っているかもしれない。先に報告すると信頼につながる。');
          st.paint(a, 'tl note');
        }, wait: 4200 },
        { line: at('t3'), say: '<b>証拠</b>を残します: 残った食材、温度記録、スタッフの健康チェック表。疑わしいものの提供は止めます。', run: function (a) {
          T(a, 4);
          note(a, '「念のため」食品を捨てると、事故を解明したり疑いを晴らしたりできる証拠がなくなる。');
          st.paint(a, 'tl note');
        }, wait: 4000 },
        { line: at('t4'), say: '13:00までに4卓が体調不良に。<b>追跡</b>: 体調を崩した各卓が食べたものを並べて書きます。', run: function (a) {
          T(a, 5); R(a, false);
          note(a, 'POSの注文データで、各卓がどの料理をいつ食べたかが正確に分かる。');
          st.paint(a, 'tl tr note');
        }, wait: 4000 },
        { line: at('h2', 'root'), say: '<b>すべての</b>体調不良の卓に出てくる料理は一つだけ: サラダ（' + CNT[COMMON] + '/' + G.length + '）。サラダ担当の調理師が木曜に体調を崩し、それでも働いていました。', run: function (a) {
          T(a, 5); R(a, true);
          note(a, 'サラダは手で触れた後に加熱しないので、手についたウイルスがそのままお客様に届く。');
          st.paint(a, 'tl tr rc note');
        }, wait: 4400 },
        { line: at('t5'), say: '保健所は<b>営業停止</b>を命じることがあります。ここでは ' + SUS_D + ' 日間、売上の損失は約 ' + yen(LOST) + ' 。信頼への損失はその上です。', run: function (a) {
          T(a, 5); R(a, true);
          note(a, '営業停止は自治体が公表することが多く、いずれにせよニュースはお客様に届く。');
          st.paint(a, 'tl tr su note');
        }, wait: 4200 },
        { line: at('t6'), say: '早くお客様に伝えます: <b>事実</b>、謝罪、行っている対応、連絡先。黙っていると、うわさが話を作ってしまいます。', run: function (a) {
          T(a, 5); R(a, true);
          note(a, '分かっていることだけを言い、分かり次第更新する。メッセージは法務と保健所の調査結果に照らして確認する。');
          st.paint(a, 'tl tr ms note');
        }, wait: 4200 },
        { line: at('fix'), say: '<b>全店舗</b>で原因を直します: 毎シフト前の健康チェック、責めない有給の病気休暇、手洗いの監査。', run: function (a) {
          T(a, 5); R(a, true);
          note(a, '本当の根本原因は調理師ではなかった: 休むことが無理だと感じさせる仕組みだった。');
          st.paint(a, 'tl tr fx note');
        }, wait: 4200 },
        { line: at('take'), say: '事故は取り消せませんが、<b>スピード、誠実さ、記録</b>が被害の大きさを決めます。', run: function (a) {
          T(a, 5); R(a, true);
          note(a, '年に一度訓練する: 誰が誰に連絡するか、記録はどこにあるか、誰がお客様に話すか。');
          st.paint(a, 'tl tr fx note moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'food-incident-response': {
        facts: [['食中毒', '食品による健康被害。日本では保健所に届け出られ、保健所が調査する。'],
          ['保健所', '集団発生を調査し、店舗に立入検査を行い、営業停止を命じることもある。'],
          ['営業停止', '原因を突き止めて直す間、一定期間営業を止めるよう命じること。'],
          ['ノロウイルス', '集団発生のよくある原因。感染した調理従事者の手から広がることが多い。'],
          ['追跡表', '体調を崩したお客様 × 食べた料理: すべての事例に共通する料理が原因を指す。']],
        pitfalls: ['最初に電話してきた人に問題を否定する。', '保健所が来る前に食品や記録を捨てる。',
          '体調が悪くても出勤させた仕組みを直さず、調理師1人を責める。'],
        uses: ['全店舗の事故対応手順書。', 'POSの注文データで料理と時刻を追跡する。',
          '店長向けの年1回の事故対応訓練。'],
        interview: [{ q: '体調を崩した3卓が食べたもの: A = 唐揚げ、サラダ。B = サラダ、スープ。C = ご飯、サラダ、唐揚げ。最初に疑う料理は？',
          a: 'サラダ: 3卓すべてが食べた唯一の料理。しかも生で食べるので、手からの汚染は加熱で死なない。' }]
      }
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);
})();
