/* Consumer Goods & FMCG track: Advanced lessons (level 'adv'): labels, claims and recalls in Japan; rising
 * costs and price increases; AI demand sensing and its limits. Uses the kit window.TFMCG from core.js.
 * Notes lines are found by fixed keys (at('key')), so translations never break the lookup.
 * Every step paints its full end state; every number on stage comes from the fixed data below, with
 * checks that throw if it drifts. Every class and id starts with tfmcg- (CSS: core.css + advanced.css).
 * Rules are described in general terms for learning, not as legal advice.
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.TFMCG;
  var yen = K.yen, pct = K.pct, sum = K.sum, range = K.range, hd = K.hd, li = K.li, row = K.row;
  var S = [];
  var sider = function (st) {
    return function (a, title, lines) { st.text(a, 'side', hd(title) + lines.map(function (l) { return li(l); }).join('')); };
  };

  /* ======================= 1. Labels, claims and recalls ======================= */
  (function () {
    var st = K.stage('tfmcg-a1-');
    var I = st.I, side = sider(st);
    var nt = K.notes('labels-recalls', [
      ['h1', '# 表示・表示規制・リコール'],
      ['law', '食品表示法：すべての包装に必要な表示'],
      ['allergen', '- アレルゲン：8品目は必ず表示'],
      ['claim', '景品表示法：誤認させる表示は禁止'],
      ['stealth', '- 有償の投稿は広告と明示（2023年10月から）'],
      ['', ''],
      ['h2', '# ロット L-0412 の表示ミス'],
      ['find', '新しい調味料に乳を使用、旧ラベルのフィルムのまま'],
      ['trace', 'ロットを追跡：工場 → DC → 店舗 → 買い物客'],
      ['stop', '在庫を止め、棚から撤去し、買い物客に知らせる'],
      ['report', '- 食品リコールは届出が必要（2021年6月から）'],
      ['', ''],
      ['h3', '# ロット番号が大切な理由'],
      ['scope', '1か月分の生産ではなく、1ロットだけを回収'],
      ['', ''],
      ['h4', '# まとめ'],
      ['take', '表示も製品の一部']
    ]);
    var at = nt.at;
    var ALLERGENS = ['えび', 'かに', 'くるみ', '小麦', 'そば', '卵', '乳', '落花生'];
    /* lot L-0412, cases: where they were when the error was found */
    var LOT = [['工場倉庫', 1500, 'purple'], ['物流センター', 1600, 'blue'], ['店舗の棚', 1300, 'green'], ['販売済み', 1600, 'red']];
    var MADE = sum(LOT.map(function (l) { return l[1]; }));
    var BACK = LOT[0][1] + LOT[1][1] + LOT[2][1];
    var MONTH = 40000;
    if (ALLERGENS.length !== 8 || MADE !== 6000 || BACK !== 4400 || Math.round(BACK / MADE * 1000) !== 733 || MONTH / MADE < 6) throw new Error('labels-recalls: data');
    var PACK = [['名称', 'ポテトスナック・カリンチップス'], ['原材料', 'じゃがいも、植物油、調味料…'], ['アレルゲン', '小麦'], ['賞味期限', '2027.03'], ['内容量', '60 g'], ['栄養成分', 'エネルギー、たんぱく質、脂質、炭水化物、食塩相当量'], ['製造者', '星野ブランズ（架空）']];
    var chips = range(8).map(function (k) { return 'g' + k; }).join(' ');
    var claims = 'c0 c1 c2';
    var flow = range(4).map(function (k) { return 'f' + k + ' v' + k; }).join(' ') + ' fa0 fa1 fa2';
    var wires = st.W('fa0', 'M 140 190 L 158 190', { cls: 'tfmcg-wire tfmcg-hot' }) + st.W('fa1', 'M 278 190 L 296 190', { cls: 'tfmcg-wire tfmcg-hot' }) + st.W('fa2', 'M 416 190 L 434 190', { cls: 'tfmcg-wire tfmcg-hot' });
    var packHtml = function (fix) {
      return hd('包装の裏面') + PACK.map(function (p) {
        var v = p[0] === 'Allergens' ? (fix ? '小麦、<b class="tfmcg-ok">乳</b>' : '小麦 <b class="tfmcg-ng">（乳の表示なし）</b>') : p[1];
        return row(p[0], v);
      }).join('');
    };
    S.push({
      level: 'adv', id: 'labels-recalls', title: '表示・表示規制・リコール', pillar: '規制', file: 'labels-recalls.md',
      tag: '日本では包装に決まった形式で正しく表示する必要があり、<b>表示ミス</b>は製品の欠陥と同じように扱われます。',
      code: nt.code,
      html:
        LL.svg(wires) +
        I('pack', 20, 40, '', { w: 300, cls: 'card gray tfmcg-card tfmcg-pack' }) +
        ALLERGENS.map(function (g, k) { return I('g' + k, 340 + (k % 2) * 108, 44 + Math.floor(k / 2) * 44, g, { w: 100, cls: 'tfmcg-tag ' + (g === 'Milk' ? 'red' : 'amber') }); }).join('') +
        I('c0', 340, 40, hd('「日本でNo.1のスナック」') + li('根拠データが必要：どの調査、何年、どの市場か。'), { w: 210, cls: 'card amber tfmcg-card' }) +
        I('c1', 340, 150, hd('インフルエンサーの投稿') + li('ブランドが報酬を払った？ 広告だと明示が必要。'), { w: 210, cls: 'card amber tfmcg-card' }) +
        I('c2', 340, 260, hd('健康に関する表示') + li('根拠が必要。種類によっては販売前の届出も必要。'), { w: 210, cls: 'card amber tfmcg-card' }) +
        I('alert', 340, 290, '', { w: 210, cls: 'card red tfmcg-card' }) +
        LOT.map(function (l, k) {
          return I('f' + k, 20 + k * 138, 160, K.node(l[0], 'ロット L-0412'), { w: 120, h: 60, cls: 'tfmcg-node ' + l[2] }) +
            I('v' + k, 20 + k * 138, 230, K.tile('ケース', K.n(l[1])), { w: 120, cls: 'tfmcg-tile ' + l[2] });
        }).join('') +
        I('lotcap', 20, 128, 'ロット L-0412：製造 ' + K.n(MADE) + ' ケース', { w: 530, cls: 'tfmcg-cap' }) +
        I('sc0', 40, 300, '', { w: Math.round(480 * MADE / MONTH), h: 30, cls: 'tfmcg-seg red' }) +
        I('sl0', 50 + Math.round(480 * MADE / MONTH), 306, 'ロット番号あり： ' + K.n(MADE) + ' ケース', { w: 380, cls: 'tfmcg-cap' }) +
        I('sc1', 40, 340, '<b>ロット番号なし： ' + K.n(MONTH) + ' ケース</b>', { w: 480, h: 30, cls: 'tfmcg-seg gray' }) +
        I('side', 572, 50, '', { w: 216, cls: 'card gray tfmcg-side' }) +
        I('moral', 0, 392, '<span>表示も製品の一部</span>', { w: 800, cls: 'moral tfmcg-moral' }),
      steps: [
        { line: at('h1', 'law'), say: '日本の<b>食品表示法</b>は、包装食品に必要な表示を定めています。名称、原材料、アレルゲン、期限、内容量、栄養成分、表示の責任者です。', run: function (a) {
          st.text(a, 'pack', packHtml(true));
          side(a, '食品表示法', ['2015年から食品表示は一つの法律に。', '賞味期限または消費期限。']);
          st.paint(a, 'pack side');
        }, wait: 4000 },
        { line: at('allergen'), say: '8つのアレルゲンは使えば必ず表示します。えび、かに、くるみ、小麦、そば、卵、<b>乳</b>、落花生です。ほかの品目は表示が推奨されています。', run: function (a) {
          st.text(a, 'pack', packHtml(true));
          side(a, 'アレルゲン', ['くるみは最も新しく義務化された品目。', '調味料に少量含まれる場合も対象。']);
          st.paint(a, 'pack ' + chips + ' side');
        }, wait: 4200 },
        { line: at('claim', 'stealth'), say: '包装や広告の表示は<b>景品表示法</b>の対象です。実際より良く見せる表示はできません。', run: function (a) {
          st.text(a, 'pack', packHtml(true));
          side(a, '表示', ['「最高」「No.1」「唯一」：根拠を保管。', '2023年10月から、広告と明かさない有償投稿は不当表示に。']);
          st.paint(a, 'pack ' + claims + ' side');
        }, wait: 4200 },
        { line: at('h2', 'find'), say: 'お客様から電話：子どもがカリンチップスで反応を起こしました。ロット L-0412 には<b>乳</b>を含む新しい調味料が使われたのに、ラインでは<b>旧ラベルのフィルム</b>が使われていました。', run: function (a) {
          st.text(a, 'pack', packHtml(false));
          st.text(a, 'alert', hd('お客様からの電話、09:10') + li('食べた後に反応。包装に乳の表示なし。'));
          side(a, '最初の1時間', ['レシピと使ったフィルムを確認。', 'そのロットの出荷をすぐ止める。']);
          st.paint(a, 'pack alert side');
          a.flash(st.id('alert'));
        }, wait: 4200 },
        { line: at('trace'), say: 'トレーサビリティで、このロット全 <b>' + K.n(MADE) + ' ケース</b>が今どこにあるか、工場から買い物客の家までわかります。', run: function (a) {
          side(a, 'ロットを追跡', ['ERP：ロット別の出荷。', '卸とDC：ロット別の在庫。', '小売のPOS：売れた数量。']);
          st.tone(a, 'v0 v1 v2 v3', ''); LOT.forEach(function (l, k) { st.tone(a, 'v' + k, l[2]); });
          st.paint(a, 'lotcap ' + flow + ' side');
        }, wait: 4000 },
        { line: at('stop'), say: '工場とDCの在庫を止め、店舗は棚から撤去します。<b>' + K.n(BACK) + ' ケース</b>（' + pct(BACK / MADE, 1) + '）は買い物客に届きません。', run: function (a) {
          side(a, '流れを止める', [row('出荷停止・撤去', K.n(BACK)) + row('販売済み', K.n(LOT[3][1]), 'tfmcg-sum'), '時間が勝負：店は一日中売っている。']);
          st.tone(a, 'v0 v1 v2', 'green'); st.tone(a, 'v3', 'red');
          st.paint(a, 'lotcap ' + flow + ' side');
          a.flash(st.ids('v0 v1 v2'));
        }, wait: 4200 },
        { line: at('report'), say: 'すでに販売された <b>' + K.n(LOT[3][1]) + ' ケース</b>について、星野はお知らせを出し、返金に応じ、行政に<b>リコールを届け出</b>ます。', run: function (a) {
          side(a, '知らせる', ['お知らせ：製品、ロット、日付、リスク。', '返金と問い合わせ窓口。', 'リコールの届出：2021年6月から義務。']);
          st.tone(a, 'v0 v1 v2', 'green'); st.tone(a, 'v3', 'red');
          st.paint(a, 'lotcap ' + flow + ' side');
          a.flash(st.id('v3'));
        }, wait: 4200 },
        { line: at('h3', 'scope'), say: 'すべてのケースに<b>ロット番号</b>があるので、回収は ' + K.n(MADE) + ' ケースだけで済みます。なければ1か月分すべての <b>' + K.n(MONTH) + ' ケース</b>を回収することになります。', run: function (a) {
          side(a, '範囲', [row('ロット番号あり', K.n(MADE)) + row('なし', K.n(MONTH), 'tfmcg-sum'), 'ケース、パレット、請求書にロット番号。']);
          st.tone(a, 'v0 v1 v2', 'green'); st.tone(a, 'v3', 'red');
          st.paint(a, 'lotcap ' + flow + ' sc0 sc1 sl0 side');
        }, wait: 4200 },
        { line: at('h4', 'take'), say: '表示ミスは<b>製品の欠陥</b>です。レシピを変えるたびに表示を確認し、ミスが小さく済むようロット番号を残します。', run: function (a) {
          st.text(a, 'pack', packHtml(true));
          side(a, 'まとめ', ['レシピ変更 → 表示チェック。', 'すべての表示に根拠を。', 'ロット番号で回収を小さく。']);
          st.paint(a, 'pack ' + claims + ' side moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'labels-recalls': {
        facts: [['食品表示法', '日本の食品表示の法律で、2015年施行。細かいルールは食品表示基準にあります。'],
          ['特定原材料', '表示が義務の8品目：えび、かに、くるみ、小麦、そば、卵、乳、落花生。ほかにも推奨品目があります。'],
          ['不当景品類及び不当表示防止法（景品表示法）', '商品を実際より良く、または安く見せる表示を禁止。2023年10月からステルスマーケティングも対象。'],
          ['賞味期限と消費期限', '賞味期限：おいしく食べられる期限。消費期限：安全に食べられる期限（傷みやすい食品）。'],
          ['ロット番号', '各ケースを生産ロットに結びつける番号。問題を追跡し、狭い範囲で回収できます。']],
        pitfalls: ['レシピや仕入先を変えたのに表示を確認し直さない。',
          '「No.1」などの表示を、根拠データを残さずに印刷する。',
          '広告と明示せずにインフルエンサーに報酬を払う。',
          'ロット番号が工場の門で途切れ、DCや店舗が在庫を探せない。'],
        uses: ['商品開発での表示承認の流れ。', '卸や小売と行う模擬リコール訓練。',
          '発売前の広告文のチェック。'],
        interview: [{ q: 'ある生産ロットでアレルゲンの表示が抜けていました。最初に何をしますか？',
          a: 'そのロットの出荷を止め、事実（レシピ、フィルム、ロットの範囲）を確認し、全ケースの所在を追跡します。工場とDCの在庫を止め、小売に棚からの撤去を依頼し、販売済み分は返金を案内するお知らせを出し、行政にリコールを届け出て、表示変更の手順にある原因を直します。' }]
      }
    });
  })();

  /* ======================= 2. Rising costs and price increases ======================= */
  (function () {
    var st = K.stage('tfmcg-a2-');
    var I = st.I, side = sider(st);
    var nt = K.notes('cost-inflation', [
      ['h1', '# コスト上昇と値上げ'],
      ['cost', '1袋のコスト：原材料、包装、工場、運賃'],
      ['rise', 'じゃがいも、油、フィルム、エネルギー、運賃がすべて上昇'],
      ['sq', '同じ価格 → 1袋の利益が減る'],
      ['', ''],
      ['h2', '# 選択肢（100袋あたり）'],
      ['opA', 'A. 何もしない：価格は維持、利益率は低下'],
      ['opB', 'B. 出荷価格を上げ、数量が少し減る'],
      ['opC', 'C. 内容量を減らし価格は同じ：はっきり伝える'],
      ['more', '- ほかにも：ヘッジ、ロス削減、高付加価値品の構成比アップ'],
      ['', ''],
      ['h3', '# 小売との交渉'],
      ['buyer', '根拠、事前通知、時期。店頭価格は小売が決める'],
      ['', ''],
      ['h4', '# まとめ'],
      ['take', '根拠を持って、早めに、正直に値上げする']
    ]);
    var at = nt.at;
    /* cost of one bag (¥): [part, before, increase, tone] */
    var C = [['原材料', 35, 6, 'amber'], ['包装', 15, 3, 'blue'], ['工場・エネルギー', 15, 2, 'purple'], ['運賃', 10, 1, 'gray']];
    var PRICE = 130;
    var BEFORE = sum(C.map(function (c) { return c[1]; })), UP = sum(C.map(function (c) { return c[2]; })), AFTER = BEFORE + UP;
    var P0 = PRICE - BEFORE, P1 = PRICE - AFTER;
    var M0 = P0 / PRICE, M1 = P1 / PRICE;
    var POOL0 = 100 * P0, POOLA = 100 * P1;
    var PB = 142, VB = 94, POOLB = VB * (PB - AFTER);
    var CC = AFTER - 6, VC = 98, POOLC = VC * (PRICE - CC);
    var KEEP = Math.ceil(AFTER / (1 - M0));
    if (BEFORE !== 75 || AFTER !== 87 || P0 !== 55 || P1 !== 43 || POOL0 !== 5500 || POOLA !== 4300 || POOLB !== 5170 || POOLC !== 4802 || KEEP !== 151 || PB - PRICE !== UP) throw new Error('cost-inflation: data');
    var Y0 = 340, SC = 2, BW = 70, XB = 50, XA = 170;
    var seg = function (key, x, vals) {
      var y = Y0, out = '';
      C.forEach(function (c, k) {
        var h = vals[k] * SC; y -= h;
        out += I(key + k, x, y, '<b>' + vals[k] + '</b>', { w: BW, h: h, cls: 'tfmcg-seg ' + c[3] });
      });
      return out;
    };
    var bef = range(4).map(function (k) { return 'b' + k; }).join(' ') + ' bt';
    var aft = range(4).map(function (k) { return 'n' + k; }).join(' ') + ' nt';
    var chart = 'axis pline plab leg ' + bef;
    var opts = 'oA oB oC';
    var tone = function (a, best) { st.tone(a, opts, 'gray'); if (best) st.tone(a, best, 'green'); };
    S.push({
      level: 'adv', id: 'cost-inflation', title: 'コスト上昇と値上げ', pillar: '価格', file: 'cost-inflation.md',
      tag: 'コストが上がると、メーカーは<b>利益率、数量、信頼</b>のどれを取るか選ぶことになります。まず計算しましょう。',
      code: nt.code,
      html:
        I('axis', 30, Y0, '', { w: 230, h: 2, cls: 'tfmcg-axis' }) +
        I('pline', 30, Y0 - PRICE * SC, '', { w: 230, h: 2, cls: 'tfmcg-grid tfmcg-pline' }) +
        I('plab', 30, Y0 - PRICE * SC - 22, '出荷価格 ' + yen(PRICE), { w: 230, cls: 'tfmcg-cap' }) +
        seg('b', XB, C.map(function (c) { return c[1]; })) +
        seg('n', XA, C.map(function (c) { return c[1] + c[2]; })) +
        I('bt', XB - 10, Y0 + 6, '以前<br><b>' + yen(BEFORE) + '</b>', { w: BW + 20, cls: 'tfmcg-xl' }) +
        I('nt', XA - 10, Y0 + 6, '現在<br><b>' + yen(AFTER) + '</b>', { w: BW + 20, cls: 'tfmcg-xl' }) +
        I('leg', 30, 22, C.map(function (c) { return '<span style="color:var(--' + c[3] + ')">■</span> ' + c[0]; }).join(' &nbsp;'), { w: 530, cls: 'tfmcg-cap' }) +
        I('t0', 290, 70, '', { w: 120, cls: 'tfmcg-tile green' }) +
        I('t1', 430, 70, '', { w: 120, cls: 'tfmcg-tile red' }) +
        I('oA', 290, 70, '', { w: 260, cls: 'card gray tfmcg-card' }) +
        I('oB', 290, 170, '', { w: 260, cls: 'card gray tfmcg-card' }) +
        I('oC', 290, 270, '', { w: 260, cls: 'card gray tfmcg-card' }) +
        I('side', 572, 50, '', { w: 216, cls: 'card gray tfmcg-side' }) +
        I('moral', 0, 392, '<span>根拠を持って、早めに、正直に値上げする</span>', { w: 800, cls: 'moral tfmcg-moral' }),
      steps: [
        { line: at('h1', 'cost'), say: 'カリンチップス1袋を作って届けるコストは <b>' + yen(BEFORE) + '</b>でした。取引先への出荷価格は ' + yen(PRICE) + 'なので、残りは ' + yen(P0) + '。', run: function (a) {
          side(a, '1袋のコスト', C.map(function (c) { return c[0] + ': ' + yen(c[1]); }));
          st.paint(a, chart + ' side');
        }, wait: 3800 },
        { line: at('rise'), say: '1年で全項目が上がりました。原材料 +' + yen(C[0][2]) + '、包装 +' + yen(C[1][2]) + '、エネルギー +' + yen(C[2][2]) + '、運賃 +' + yen(C[3][2]) + '。1袋のコストは <b>' + yen(AFTER) + '</b>。', run: function (a) {
          side(a, 'コストが上がる理由', ['農作物と食用油の価格。', 'フィルムは石油が原料。円安で輸入コストも上昇。', 'ドライバーの労働時間に上限があり、運賃が上昇。']);
          st.paint(a, chart + ' ' + aft + ' side');
        }, wait: 4200 },
        { line: at('sq'), say: '同じ価格だと、1袋の利益は ' + yen(P0) + ' から <b>' + yen(P1) + '</b>に減ります。利益率は ' + pct(M0, 1) + ' から ' + pct(M1, 1) + '。', run: function (a) {
          st.text(a, 't0', K.tile('以前', yen(P0), pct(M0, 1) + ' 利益率'));
          st.text(a, 't1', K.tile('現在', yen(P1), pct(M1, 1) + ' 利益率'));
          side(a, '利益率の圧迫', ['+' + yen(UP) + ' のコスト増がそのまま利益から減る。', '利益率 ' + pct(M0, 1) + ' を保つには、価格を次の水準にする必要： ' + yen(KEEP) + '。']);
          st.paint(a, chart + ' ' + aft + ' t0 t1 side');
        }, wait: 4200 },
        { line: at('h2', 'opA'), say: '選択肢A、何もしない：100袋あたりの利益は ' + yen(POOL0) + ' から <b>' + yen(POOLA) + '</b>に減ります。今は楽でも、1年中つらくなります。', run: function (a) {
          st.text(a, 'oA', hd('A. 維持 ' + yen(PRICE)) + row('100袋あたりの利益', '100 × ' + yen(P1) + ' = ' + yen(POOLA)));
          tone(a, '');
          side(a, '何もしない', ['バイヤーとの交渉なし。', '利益の減少 ' + pct(1 - POOLA / POOL0) + '。']);
          st.paint(a, chart + ' ' + aft + ' oA side');
        }, wait: 4000 },
        { line: at('opB'), say: '選択肢B：出荷価格を <b>' + yen(PB) + '</b>に。星野は数量が ' + (100 - VB) + '% 減ると見込みますが、利益は <b>' + yen(POOLB) + '</b>で、3つの中で最も多くなります。', run: function (a) {
          st.text(a, 'oA', hd('A. 維持 ' + yen(PRICE)) + row('100袋あたりの利益', '100 × ' + yen(P1) + ' = ' + yen(POOLA)));
          st.text(a, 'oB', hd('B. 出荷価格 ' + yen(PB)) + row('100袋あたりの利益', VB + ' × ' + yen(PB - AFTER) + ' = ' + yen(POOLB)));
          tone(a, 'oB');
          side(a, '値上げ', ['数量の減少は推測：過去の価格改定で確かめる。', '競合も追随するとは限らない。']);
          st.paint(a, chart + ' ' + aft + ' oA oB side');
        }, wait: 4200 },
        { line: at('opC'), say: '選択肢C：同じ価格で60 gを54 gの袋に。コストは ' + yen(CC) + 'に下がり、利益は <b>' + yen(POOLC) + '</b>。ただし買い物客は気づき、ブランドへの信頼を失うかもしれません。', run: function (a) {
          st.text(a, 'oA', hd('A. 維持 ' + yen(PRICE)) + row('100袋あたりの利益', '100 × ' + yen(P1) + ' = ' + yen(POOLA)));
          st.text(a, 'oB', hd('B. 出荷価格 ' + yen(PB)) + row('100袋あたりの利益', VB + ' × ' + yen(PB - AFTER) + ' = ' + yen(POOLB)));
          st.text(a, 'oC', hd('C. 54 g で ' + yen(PRICE)) + row('100袋あたりの利益', VC + ' × ' + yen(PRICE - CC) + ' = ' + yen(POOLC)));
          tone(a, 'oB');
          side(a, '内容量を減らす', ['包装の内容量表示は正確に。', 'こっそり減らすとメディアに批判される。', 'やるなら公表する。']);
          st.paint(a, chart + ' ' + aft + ' ' + opts + ' side');
        }, wait: 4400 },
        { line: at('more'), say: 'ほかの手段で影響を和らげます。油と為替を数か月<b>ヘッジ</b>し、工場のロスを減らし、利益率の高いプレミアム品を伸ばします。', run: function (a) {
          st.text(a, 'oA', hd('A. 維持 ' + yen(PRICE)) + row('100袋あたりの利益', '100 × ' + yen(P1) + ' = ' + yen(POOLA)));
          st.text(a, 'oB', hd('B. 出荷価格 ' + yen(PB)) + row('100袋あたりの利益', VB + ' × ' + yen(PB - AFTER) + ' = ' + yen(POOLB)));
          st.text(a, 'oC', hd('C. 54 g で ' + yen(PRICE)) + row('100袋あたりの利益', VC + ' × ' + yen(PRICE - CC) + ' = ' + yen(POOLC)));
          tone(a, 'oB');
          side(a, 'ほかの手段', ['ヘッジで得られるのは時間で、安いコストではない。', 'フィルムを薄く、段取り替えを少なく。', '構成比の改善：プレミアムな味を増やす。']);
          st.paint(a, chart + ' ' + aft + ' ' + opts + ' side');
        }, wait: 4000 },
        { line: at('h3', 'buyer'), say: 'バイヤーには<b>コストの根拠</b>を示し、数か月前に通知し、開始日を合意します。星野は店頭価格を提案できますが、<b>決めるのは小売</b>です。', run: function (a) {
          st.text(a, 'oA', hd('A. 維持 ' + yen(PRICE)) + row('100袋あたりの利益', '100 × ' + yen(P1) + ' = ' + yen(POOLA)));
          st.text(a, 'oB', hd('B. 出荷価格 ' + yen(PB)) + row('100袋あたりの利益', VB + ' × ' + yen(PB - AFTER) + ' = ' + yen(POOLB)));
          st.text(a, 'oC', hd('C. 54 g で ' + yen(PRICE)) + row('100袋あたりの利益', VC + ' × ' + yen(PRICE - CC) + ' = ' + yen(POOLC)));
          tone(a, 'oB');
          side(a, 'バイヤーとの交渉', ['販売価格を強制すると独占禁止法違反。', '告知：「4月1日出荷分から」。', '棚の提案も一緒に持っていく。']);
          st.paint(a, chart + ' ' + aft + ' ' + opts + ' side');
        }, wait: 4400 },
        { line: at('h4', 'take'), say: 'コスト上昇は<b>数字の判断</b>であり<b>信頼の判断</b>です。計算し、早めに動き、バイヤーにも買い物客にも誠実に。', run: function (a) {
          side(a, 'まとめ', ['1個あたりのコストを項目別に把握。', '選択肢は売上でなく利益で比べる。', '内容量の変更は正直に。']);
          st.paint(a, chart + ' ' + aft + ' side moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'cost-inflation': {
        facts: [['1個あたりの売上原価', '1個分の原材料、包装、工場の人件費とエネルギー、多くの場合は運賃も含む。'],
          ['価格弾力性', '価格を変えたときに数量がどれだけ変わるか。過去の価格改定から推定する。'],
          ['シュリンクフレーション', '価格を据え置いて内容量を減らすこと。内容量の表示が正しければ合法だが、信頼を損なうことがある。'],
          ['ヘッジ', '原材料や通貨の価格を一定期間固定する契約。コスト上昇をなくすのではなく、先送りする。'],
          ['再販売価格の拘束', 'メーカーが小売の販売価格を強制すること。日本の独占禁止法で原則禁止。']],
        pitfalls: ['待ちすぎて、後でより大きな値上げが必要になる。',
          '選択肢を利益ではなく売上で比べる。',
          '数量が減らないと決めつける、または過去の価格改定を見ずに推測する。',
          'こっそり内容量を減らして見つかる。'],
        uses: ['主要取引先との年次の価格交渉。', '価格、内容量、コストの選択肢を比べる取締役会資料。',
          '明確な根拠でバイヤーにコスト上昇を説明する。'],
        interview: [{ q: '1個あたりのコストが16%上がりました。価格を16%上げますか？',
          a: '自動的には上げません。項目別に1個あたりの利益を出し、いくつかの価格で数量の減少を過去データから推定し、選択肢ごとに総利益を比べ、構成比や効率化などほかの手段も加えます。そのうえで根拠を持って早めに小売と時期を合意します。' }]
      }
    });
  })();

  /* ======================= 3. AI demand sensing ======================= */
  (function () {
    var st = K.stage('tfmcg-a3-');
    var I = st.I, side = sider(st);
    var nt = K.notes('ai-demand', [
      ['h1', '# AI需要センシングとその限界'],
      ['act', 'ソラ緑茶：週ごとのセルアウト、8週間'],
      ['old', '従来の方法：直近4週間の平均'],
      ['err', '誤差 = Σ|予測 − 実績| ÷ Σ実績'],
      ['', ''],
      ['h2', '# 需要を動かす要因を加える'],
      ['drv', '気温、販促、祝日、POSの傾向'],
      ['ai', '機械学習モデルがその影響を学ぶ'],
      ['val', '- 誤差が小さい → 安全在庫が減り、欠品も減る'],
      ['', ''],
      ['h3', '# 限界'],
      ['lim', '新商品、一度きりの出来事、劣化していくモデル'],
      ['hum', 'プランナーは例外を確認し、付加価値を測る'],
      ['', ''],
      ['h4', '# まとめ'],
      ['take', '予測はAIが得意、決めるのは人']
    ]);
    var at = nt.at;
    var A = [500, 520, 700, 560, 900, 600, 540, 760];
    var OLD = [520, 510, 510, 560, 570, 670, 690, 650];
    var AI = [530, 490, 620, 600, 790, 660, 500, 690];
    var TEMP = [22, 23, 30, 24, 31, 25, 23, 29];
    var SA = sum(A);
    var EO = sum(A.map(function (v, k) { return Math.abs(OLD[k] - v); }));
    var EA = sum(A.map(function (v, k) { return Math.abs(AI[k] - v); }));
    if (SA !== 5080 || EO !== 880 || EA !== 460 || Math.round(EO / SA * 1000) !== 173 || Math.round(EA / SA * 1000) !== 91) throw new Error('ai-demand: data');
    var Y0 = 300, X0 = 40, DX = 64, BW = 38;
    var yv = function (v) { return Y0 - (v - 200) * 0.22; };
    var wk = range(8);
    var bars = wk.map(function (k) { return 'b' + k + ' w' + k; }).join(' ');
    var olds = wk.map(function (k) { return 'o' + k; }).join(' ');
    var ais = wk.map(function (k) { return 'i' + k; }).join(' ');
    var temps = wk.map(function (k) { return 't' + k; }).join(' ') + ' tl';
    var frame = 'axis leg ' + bars;
    S.push({
      level: 'adv', id: 'ai-demand', title: 'AI需要センシングとその限界', pillar: 'AI', file: 'ai-demand.md',
      tag: '需要が<b>天気と販促</b>に左右される場合、機械学習で予測誤差を半分にできます。それでも計画に責任を持つのは人です。',
      code: nt.code,
      html:
        I('axis', X0 - 8, Y0, '', { w: 8 * DX + 4, h: 2, cls: 'tfmcg-axis' }) +
        I('leg', X0 - 8, 22, '<span style="color:var(--blue)">■</span> 実績 &nbsp; <span style="color:var(--muted)">●</span> 従来の予測 &nbsp; <span style="color:var(--purple)">●</span> AIの予測', { w: 520, cls: 'tfmcg-cap' }) +
        wk.map(function (k) {
          var x = X0 + k * DX, top = yv(A[k]);
          return I('b' + k, x, top, '<span class="tfmcg-bin tfmcg-low">' + A[k] + '</span>', { w: BW, h: Y0 - top, cls: 'tfmcg-col blue' }) +
            I('w' + k, x - 6, Y0 + 6, 'W' + (k + 1), { w: BW + 12, cls: 'tfmcg-tag gray' }) +
            I('o' + k, x + 3, yv(OLD[k]) - 7, '', { w: 14, h: 14, cls: 'tfmcg-dot gray' }) +
            I('i' + k, x + 21, yv(AI[k]) - 7, '', { w: 14, h: 14, cls: 'tfmcg-dot purple' }) +
            I('t' + k, x - 6, Y0 + 36, TEMP[k] + '°C', { w: BW + 12, cls: 'tfmcg-tag ' + (TEMP[k] >= 28 ? 'red' : 'gray') });
        }).join('') +
        I('tl', X0 - 8, Y0 + 66, '最高気温・W5は販促もあり', { w: 520, cls: 'tfmcg-cap' }) +
        I('e0', 300, 40, '', { w: 120, cls: 'tfmcg-tile gray' }) +
        I('e1', 430, 40, '', { w: 120, cls: 'tfmcg-tile purple' }) +
        I('side', 572, 50, '', { w: 216, cls: 'card gray tfmcg-side' }) +
        I('moral', 0, 392, '<span>予測はAIが得意、決めるのは人</span>', { w: 800, cls: 'moral tfmcg-moral' }),
      steps: [
        { line: at('h1', 'act'), say: 'ある地域の<b>ソラ緑茶</b>の週ごとのセルアウトです。ペットボトルのお茶は暑い週と販促の週に跳ね上がります。', run: function (a) {
          side(a, 'データ', ['小売が共有するPOSのセルアウト。', '範囲： ' + Math.min.apply(null, A) + ' から ' + Math.max.apply(null, A) + ' ケース／週。']);
          st.paint(a, frame + ' side');
        }, wait: 3600 },
        { line: at('old'), say: '従来の予測は<b>直近4週間の平均</b>です。いつも遅れて、山をすべて逃し、その後は行き過ぎます。', run: function (a) {
          side(a, '移動平均', ['シンプルで安定。', '需要の原因が見えない。']);
          st.paint(a, frame + ' ' + olds + ' side');
        }, wait: 3800 },
        { line: at('err'), say: '8週間で、従来の予測のずれは <b>' + EO + ' ケース</b>（販売 ' + K.n(SA) + ' ケース中）。誤差率は ' + pct(EO / SA, 1) + '。', run: function (a) {
          st.text(a, 'e0', K.tile('従来の誤差', pct(EO / SA, 1), EO + ' ÷ ' + K.n(SA)));
          side(a, '加重誤差', ['大きな週ほど重く数える。', 'W5だけでずれは ' + Math.abs(OLD[4] - A[4]) + '。']);
          st.paint(a, frame + ' ' + olds + ' e0 side');
        }, wait: 3800 },
        { line: at('h2', 'drv'), say: '山には原因があります。28°Cを超えた週と、<b>W5の販促</b>です。どちらも数日前にわかります。', run: function (a) {
          st.text(a, 'e0', K.tile('従来の誤差', pct(EO / SA, 1), EO + ' ÷ ' + K.n(SA)));
          side(a, '需要の要因', ['天気予報。', 'TPMの販促カレンダー。', 'ゴールデンウィークやお盆などの休暇。', '最新の日次POS。']);
          st.paint(a, frame + ' ' + olds + ' ' + temps + ' e0 side');
        }, wait: 4000 },
        { line: at('ai'), say: 'これらの要因を何年分も学んだ<b>機械学習モデル</b>は山を追えます。誤差は <b>' + pct(EA / SA, 1) + '</b>で、ほぼ半分です。', run: function (a) {
          st.text(a, 'e0', K.tile('従来の誤差', pct(EO / SA, 1), EO + ' ÷ ' + K.n(SA)));
          st.text(a, 'e1', K.tile('AIの誤差', pct(EA / SA, 1), EA + ' ÷ ' + K.n(SA)));
          side(a, '需要センシング', ['短期の予測を毎日更新。', '1°Cや販促1回でどれだけ増えるかを学ぶ。']);
          st.paint(a, frame + ' ' + olds + ' ' + ais + ' ' + temps + ' e0 e1 side');
          a.flash(st.id('e1'));
        }, wait: 4200 },
        { line: at('val'), say: '安全在庫は予測誤差に備えるものなので、<b>誤差が小さいほど少ない在庫</b>で同じサービスを保てます。暑い週の空の棚も減ります。', run: function (a) {
          st.text(a, 'e0', K.tile('従来の誤差', pct(EO / SA, 1), EO + ' ÷ ' + K.n(SA)));
          st.text(a, 'e1', K.tile('AIの誤差', pct(EA / SA, 1), EA + ' ÷ ' + K.n(SA)));
          side(a, '得られるもの', ['在庫とロスの削減（お茶にも賞味期限がある）。', '暑い日の販売機会ロスが減る。', 'トラックと工場の計画が良くなる。']);
          st.paint(a, frame + ' ' + olds + ' ' + ais + ' ' + temps + ' e0 e1 side');
        }, wait: 4000 },
        { line: at('h3', 'lim'), say: '限界：<b>新商品</b>には履歴がなく、<b>一度きりの出来事</b>（テレビでの紹介、台風）はデータになく、習慣が変わればモデルは<b>劣化</b>します。', run: function (a) {
          st.text(a, 'e0', K.tile('従来の誤差', pct(EO / SA, 1), EO + ' ÷ ' + K.n(SA)));
          st.text(a, 'e1', K.tile('AIの誤差', pct(EA / SA, 1), EA + ' ÷ ' + K.n(SA)));
          side(a, 'うまくいかない場面', ['新商品：似た商品を使う。', '出来事：プランナーが加える。', '劣化：毎月誤差を確認し直す。']);
          st.paint(a, frame + ' ' + ais + ' e0 e1 side');
        }, wait: 4200 },
        { line: at('hum'), say: 'プランナーは<b>例外</b>だけを確認し、修正をすべて記録し、その修正が付加価値を生んだか（<b>FVA</b>）を確かめます。', run: function (a) {
          st.text(a, 'e0', K.tile('従来の誤差', pct(EO / SA, 1), EO + ' ÷ ' + K.n(SA)));
          st.text(a, 'e1', K.tile('AIの誤差', pct(EA / SA, 1), EA + ' ÷ ' + K.n(SA)));
          side(a, '人が関わる仕組み', ['例外：計画との大きな差。', '修正には理由が必要。', '予備にシンプルなモデルを残す。']);
          st.paint(a, frame + ' ' + ais + ' e0 e1 side');
        }, wait: 4000 },
        { line: at('h4', 'take'), say: '<b>測れる原因</b>で需要が動くところにAIを使います。判断が必要な場面は人に任せ、誤差を測り続けます。', run: function (a) {
          side(a, 'まとめ', ['平均より要因。', '導入前後で誤差を測る。', '最終計画に責任を持つのは人。']);
          st.paint(a, frame + ' ' + ais + ' side moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'ai-demand': {
        facts: [['需要センシング', '最新のPOS、天気、販促データを使い、頻繁に更新する短期予測。'],
          ['需要の要因', '需要を変える既知の原因：気温、価格、販促、祝日、陳列。'],
          ['加重誤差（WAPE）', 'Σ|予測 − 実績| ÷ Σ実績。大きな期間ほど重く数える。'],
          ['モデルの劣化', '買い物客の習慣や市場が変わり、モデルの精度が時間とともに下がること。'],
          ['予測付加価値（FVA）', 'プロセスの各段階（人やモデル）が、前の段階より予測を良くしたかどうか。']],
        pitfalls: ['長いテスト期間ではなく、調子の良い1か月でモデルを評価する。',
          'セルアウトではなく、小売の先買いを含むセルインを学習させる。',
          'プランナーが何でも修正し、モデルの価値がなくなる。',
          'データ連携が止まったときの予備がない。'],
        uses: ['動きの速い飲料やスナックの毎日の補充。', '猛暑の前の増産計画。',
          '本当に売上を伸ばす販促を見つける。'],
        interview: [{ q: 'ベンダーがAIで予測誤差を50%減らせると言います。どう確かめますか？',
          a: '自社の履歴で公平な基準と比べるバックテストを行い、商品グループ別に多くの週で加重誤差とバイアスを測り、新商品と販促週を分けて確認し、切り替える前に現行の方法と並行してパイロットを行います。' }]
      }
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);
})();
