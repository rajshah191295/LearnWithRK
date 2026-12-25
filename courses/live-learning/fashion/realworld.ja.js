/* Fashion & Apparel track: Real world lessons (level 'pro'): a client project, the Japan market, a season trade-off.
 * 1. Client project: RFID in 120 stores  2. Japan: department stores and shōka shiire
 * 3. End-of-season review: the warm autumn.
 * Uses the stage kit window.TFASHION from core.js (paint() shows exactly the listed keys, so every step
 * paints its full end state). Notes lines are found by fixed keys with at(). Every number on stage comes from
 * the fixed data below, with checks that throw if it drifts. Every class and id starts with tfashion-.
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.TFASHION;
  var yen = K.yen, ym = K.ym, n = K.n, pct = K.pct, sum = K.sum, range = K.range, hd = K.hd, li = K.li, jp = K.jp, F = K.fmt;
  var S = [];
  var sideOf = function (st) {
    return function (a, title, lines) { st.text(a, 'side', hd(title) + lines.map(function (l) { return li(l); }).join('')); };
  };

  /* ======================= 1. Client project: RFID in 120 stores ======================= */
  (function () {
    var st = K.stage('tfashion-r1-');
    var I = st.I, side = sideOf(st);
    var nt = K.notes('rfid-project', [
      ['h1', '# 顧客：Sora Basics Japan（架空のSPA）'],
      ['brief', '120店 · 在庫データが不正確 · ネット注文が失敗する'],
      ['', ''],
      ['h2', '# 診断し、それからパイロット'],
      ['cause', 'システムは5、棚には2：在庫精度72%'],
      ['how', 'RFID：商品ごとのタグ、まとめて読む、見えなくてよい'],
      ['pilot', 'パイロット：RFIDありの5店となしの5店、8週'],
      ['res', '精度98% · 棚卸し1人日 · 売上+1.5%'],
      ['', ''],
      ['h3', '# 投資対効果と展開'],
      ['cost', 'リーダー¥180M（一度）· タグ年¥60M'],
      ['ben', '売上による粗利 + 削減した人件費：年¥369M'],
      ['roll', '展開：サプライヤーが工場でタグ付け、システムがタグを読む、スタッフを教育'],
      ['', ''],
      ['take', '→ 小さく証明し、サプライヤーを巻き込んで広げる']
    ]);
    var at = nt.at;
    var STORES = 120, PER_STORE = 250e6, SALES = STORES * PER_STORE;
    var ACC0 = 0.72, ACC1 = 0.98, FAIL = 0.09, UPLIFT = 0.015, GM = 0.5;
    var COUNT0 = 2 * 8, COUNT1 = 1, COUNTS = 4, DAY = 20000;
    var HW = STORES * 1.5e6, TAG = 10, ITEMS = 6e6, TAGS = TAG * ITEMS;
    var B_SALES = SALES * UPLIFT * GM, B_LAB = (COUNT0 - COUNT1) * COUNTS * STORES * DAY;
    var BEN = B_SALES + B_LAB, NET = BEN - TAGS, PAYBACK = Math.round(HW / NET * 12);
    if (SALES !== 30e9 || HW !== 180e6 || TAGS !== 60e6 || B_SALES !== 225e6 || B_LAB !== 144e6 || BEN !== 369e6 || NET !== 309e6 || PAYBACK !== 7) throw new Error('rfid-project: data');
    var M = function (v) { return ym(v, 0); };
    var html =
      I('b0', 30, 70, K.tile('店舗数', n(STORES), F('売上 {0}', '¥' + SALES / 1e9 + 'B')), { w: 170, cls: 'tfashion-tile blue' }) +
      I('b1', 215, 70, K.tile('在庫精度', pct(ACC0), 'データが棚と一致'), { w: 170, cls: 'tfashion-tile red' }) +
      I('b2', 400, 70, K.tile('失敗したネット注文', pct(FAIL), '店で商品が見つからない'), { w: 170, cls: 'tfashion-tile red' }) +
      I('b3', 30, 170, K.tile('棚卸し', F('{0}人日', COUNT0), '8人 × 2日、1店あたり'), { w: 260, cls: 'tfashion-tile amber' }) +
      /* system vs shelf */
      I('sy', 30, 70, K.node('システムの記録', 'SKU KN2041-09-M: 5'), { w: 200, h: 60, cls: 'tfashion-node blue' }) +
      I('sh', 330, 70, K.node('棚の上', '2点見つかった'), { w: 200, h: 60, cls: 'tfashion-node red' }) +
      I('gap0', 30, 160, li('<b>1</b>点はバックヤードに残っている'), { w: 250, cls: 'card gray tfashion-card' }) +
      I('gap1', 30, 214, li('<b>1</b>点は違うサイズでスキャンされた'), { w: 250, cls: 'card gray tfashion-card' }) +
      I('gap2', 30, 268, li('<b>1</b>点は盗まれ、記録されていない'), { w: 250, cls: 'card gray tfashion-card' }) +
      I('gapr', 300, 180, li('システムは商品をネットで売れると考えます。店のピッキング担当が見つけられず、注文は<b>失敗</b>します。', 'tfashion-bad'), { w: 270, cls: 'card red tfashion-card' }) +
      LL.svg(st.W('sw', 'M 230 100 L 326 100', { cls: 'dashed' })) +
      /* how rfid works */
      I('h0', 30, 80, K.node('工場でタグ付け', 'ソースタギング、固有のシリアル'), { w: 160, h: 64, cls: 'tfashion-node purple' }) +
      I('h1', 215, 80, K.node('ハンディリーダー', 'ラック1本分を一度に読む'), { w: 160, h: 64, cls: 'tfashion-node blue' }) +
      I('h2', 400, 80, K.node('在庫の記録', 'スキャンで更新'), { w: 160, h: 64, cls: 'tfashion-node green' }) +
      LL.svg(st.W('hw0', 'M 190 112 L 211 112') + st.W('hw1', 'M 375 112 L 396 112')) +
      I('hnote', 30, 180, li('バーコードは1点ずつ、見える状態で読む必要があります。RFIDタグは箱や畳んだ山越しでも電波で応答します。'), { w: 530, cls: 'card gray tfashion-card' }) +
      /* pilot */
      I('p0', 30, 70, K.node('テスト店5店', '毎週RFIDで棚卸し'), { w: 250, h: 56, cls: 'tfashion-node green' }) +
      I('p1', 310, 70, K.node('対照店5店', '規模と都市が近い、RFIDなし'), { w: 250, h: 56, cls: 'tfashion-node gray' }) +
      I('pr0', 30, 160, K.tile('在庫精度', pct(ACC0) + ' → ' + pct(ACC1)), { w: 170, cls: 'tfashion-tile green' }) +
      I('pr1', 215, 160, K.tile('棚卸し', F('{0} → {1}人日', COUNT0, COUNT1)), { w: 170, cls: 'tfashion-tile green' }) +
      I('pr2', 400, 160, K.tile('対照店との売上差', '+' + pct(UPLIFT, 1), '8週'), { w: 170, cls: 'tfashion-tile green' }) +
      /* business case */
      I('c0', 30, 70, K.tile('リーダーと導入', M(HW), F('{0}店 × {1}', STORES, ym(1.5e6, 1))), { w: 250, cls: 'tfashion-tile red' }) +
      I('c1', 310, 70, K.tile('年間タグ費用', M(TAGS), F('{0}点 × {1}', n(ITEMS), yen(TAG))), { w: 250, cls: 'tfashion-tile red' }) +
      I('c2', 30, 170, K.tile('売上増による粗利', M(B_SALES), F('{0} × {1} × 粗利率{2}', '¥' + SALES / 1e9 + 'B', pct(UPLIFT, 1), pct(GM))), { w: 250, cls: 'tfashion-tile green' }) +
      I('c3', 310, 170, K.tile('年間の人件費削減', M(B_LAB), F('{0}人日 × {1}回 × {2}店', COUNT0 - COUNT1, COUNTS, STORES)), { w: 250, cls: 'tfashion-tile green' }) +
      I('c4', 30, 270, K.tile('年間の純効果', M(NET), F('{0} − タグ{1}', M(BEN), M(TAGS))), { w: 250, cls: 'tfashion-tile purple' }) +
      I('c5', 310, 270, K.tile('投資回収期間', F('{0}か月', PAYBACK), F('{0} ÷ 年{1}', M(HW), M(NET))), { w: 250, cls: 'tfashion-tile purple' }) +
      /* rollout */
      I('ro', 16, 60, '<table class="tfashion-tbl tfashion-law"><tr><th>領域</th><th>リスク</th><th>対応</th></tr>' +
        '<tr><td>サプライヤー</td><td>タグの付け忘れ、違う商品への取り付け</td><td>工場でタグ付けし、入荷時に箱を抜き取り検査</td></tr>' +
        '<tr><td>システム</td><td>WMSとPOSがタグのシリアルを使わない</td><td>入荷、棚卸し、レジにシリアルを追加</td></tr>' +
        '<tr><td>店舗</td><td>棚卸しが雑、またはやらない</td><td>短い研修。週次の棚卸しを店舗ダッシュボードに表示</td></tr>' +
        '<tr><td>お客様</td><td>追跡される不安</td><td>タグは値札に付け、購入時に外す。分かりやすい告知</td></tr></table>', { w: 568, cls: 'card gray tfashion-card' }) +
      I('jpn', 16, 300, li('日本では、一部の大手アパレルチェーンがすでにRFIDタグで<b>セルフレジ</b>を使っています。かごを箱に入れると、すべての商品が一度に読まれます。'), { w: 568, cls: 'card green tfashion-card' }) +
      I('side', 600, 40, '', { w: 188, cls: 'card gray tfashion-side' }) +
      I('moral', 0, 392, '<span>小さく証明し、サプライヤーを巻き込んで広げる</span>', { w: 800, cls: 'moral tfashion-moral' });
    S.push({
      level: 'pro', id: 'rfid-project', title: '顧客プロジェクト：120店へのRFID導入', pillar: 'プロジェクト', file: 'rfid-project.md',
      tag: F('架空のSPAが不正確な在庫データをRFIDで直します。まずパイロット、次に<b>{0}か月</b>で回収できる投資対効果を示します。', PAYBACK),
      code: nt.code,
      html: html,
      steps: [
        { line: at('h1', 'brief'), say: F('顧客は<b>{0}店</b>を運営しています。店舗スタッフもネットのお客様も、システムにある商品が棚にないと不満を言っています。', STORES), run: function (a) {
          side(a, '依頼内容', ['ネット注文の失敗を直す。', '棚卸しの時間を減らす。', '3か月後に予算の判断。']);
          st.paint(a, 'b0 b1 b2 b3 side');
        }, wait: 3800 },
        { line: at('h2', 'cause'), say: 'まず診断です。抜き取りの棚卸しで、システムは<b>5</b>、棚には<b>2</b>。記録が現実と合うSKUは72%だけです。', run: function (a) {
          side(a, '診断', ['SKUの一部を手で数える。', 'システムと比べる。']);
          st.paint(a, 'sy sh sw side');
        }, wait: 4000 },
        { line: at('cause'), say: '差の原因はありふれたものです。バックヤードの在庫、レジでの<b>違うサイズのスキャン</b>、記録されない盗難です。', run: function (a) {
          side(a, '記録がずれる理由', ['小さな誤りが毎日積み重なる。', '棚卸しは年2回だけ。']);
          st.paint(a, 'sy sh sw gap0 gap1 gap2 gapr side');
        }, wait: 4200 },
        { line: at('how'), say: '<b>RFID</b>はすべての商品に固有のシリアルを持つタグを付けます。ハンディリーダーは、タグを1つずつ見なくても、ラック1本を数秒で数えます。', run: function (a) {
          side(a, 'RFIDを一言で', ['SKUごとではなく商品ごとのタグ。', '頻繁に数え、記録を正しく保つ。']);
          st.paint(a, 'h0 h1 h2 hw0 hw1 hnote side');
        }, wait: 4200 },
        { line: at('pilot'), say: 'ベンダーの約束だけで120店分を買わないこと。<b>パイロット</b>を行います。RFIDありの5店と、似たRFIDなしの5店で8週です。', run: function (a) {
          side(a, 'パイロットの設計', ['対照店は、何もしなくても起きたことを示す。', '始める前に指標を合意する。']);
          st.paint(a, 'p0 p1 side');
        }, wait: 4000 },
        { line: at('res'), say: F('結果：在庫精度<b>{0}</b>、棚卸しは{1}人日から{2}人日に減り、売上は対照店より<b>{3}</b>多く伸びました。', pct(ACC1), COUNT0, COUNT1, pct(UPLIFT, 1)), run: function (a) {
          side(a, 'パイロットの結果', ['見つかる商品が増えれば、売れる商品も増える。', '毎週の棚卸しで精度が高く保たれる。']);
          st.paint(a, 'p0 p1 pr0 pr1 pr2 side');
          a.flash(st.ids('pr0 pr1 pr2'));
        }, wait: 4200 },
        { line: at('h3', 'cost', 'ben'), say: F('投資対効果：リーダーは一度に<b>{0}</b>、タグは年{1}。粗利の増加と人件費の削減で年<b>{2}</b>になります。', M(HW), M(TAGS), M(BEN)), run: function (a) {
          side(a, '費用と効果', ['ベンダーではなくパイロットの数字を使う。', '年間のタグ費用を数える。']);
          st.paint(a, 'c0 c1 c2 c3 side');
        }, wait: 4400 },
        { line: at('ben'), say: F('純効果は年{0}なので、リーダーは約<b>{1}か月</b>で回収できます。取締役会は展開を承認します。', M(NET), PAYBACK), run: function (a) {
          side(a, '判断', ['回収は1年未満。', 'リスク：効果は店が毎週数えるかどうかにかかる。']);
          st.paint(a, 'c0 c1 c2 c3 c4 c5 side');
          a.flash(st.id('c5'));
        }, wait: 4000 },
        { line: at('roll'), say: '展開の大部分は人の仕事です。<b>サプライヤー</b>は工場でタグを付け、システムはシリアルを使い、店は数え続ける必要があります。', run: function (a) {
          st.paint(a, 'ro jpn');
        }, wait: 4800 },
        { line: at('take'), say: 'このパターンは多くの小売ITプロジェクトに当てはまります。<b>診断</b>し、<b>対照のあるパイロット</b>で証明し、変わる必要のある人と一緒に広げます。', run: function (a) {
          side(a, 'まとめ', ['実際の棚卸しで診断する。', '対照店を置いてパイロット。', 'サプライヤーの作業を早めに計画する。']);
          st.paint(a, 'c0 c1 c2 c3 c4 c5 side moral');
        }, wait: 3600 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'rfid-project': {
        facts: [['RFID', '無線自動識別：タグが電波でリーダーに応答するので、多くを一度に読める。'],
          ['ソースタギング', '工場でタグを付け、すべての商品がタグ付きで届くようにすること。'],
          ['在庫精度', 'システムの数量が実地棚卸しと一致するSKUの割合。'],
          ['対照群', '変更をしない似た店。季節の影響と効果を切り分けるのに使う。'],
          ['投資回収期間', '初期費用 ÷ 年間の純効果：投資を取り戻すまでの期間。']],
        pitfalls: ['対照店なしで、前後の数字だけでパイロットを判断する。',
          '年間のタグ費用を投資対効果から外す。',
          'サプライヤーが工場で確実にタグを付けられる前に展開を始める。'],
        uses: ['店舗運営とオムニチャネルのプロジェクト。', '店舗テクノロジーの投資対効果の検討。',
          '取締役会が信頼するパイロットの計画。'],
        interview: [{ q: 'RFIDのパイロットで売上+1.5%でした。季節ではなくRFIDの効果だとどう分かりますか？',
          a: '同じ週の、規模と立地が近い対照店と比べます。テスト店が対照店より1.5ポイント多く伸びたなら、季節は両方に同じく影響しているので、その差をRFIDの効果とみなせます。' }]
      }
    });
  })();

  /* ======================= 2. Japan: department stores and shōka shiire ======================= */
  (function () {
    var st = K.stage('tfashion-r2-');
    var I = st.I, side = sideOf(st);
    var nt = K.notes('shoka-shiire', [
      ['h1', '# 東京の百貨店の売り場'],
      ['floor', 'ブランドの売り場、販売員はブランドから来ることが多い'],
      ['', ''],
      ['h2', '# 3つの取引条件'],
      ['kai', '買取 kaitori：店が仕入れて在庫を持つ'],
      ['ita', '委託 itaku：委託販売、売れるまでブランドが在庫を持つ'],
      ['sho', '消化仕入 shōka shiire：売れた瞬間に店が仕入れる'],
      ['', ''],
      ['h3', '# Ren Brand の売り場（架空）、1か月'],
      ['flow', '店は売上の30%を歩率（buritsu）として取る'],
      ['pl', '売上¥10M → ブランドは¥7M → 商品、販売員、物流を払う'],
      ['risk', 'ブランドが在庫リスクと販売員の費用を持つ'],
      ['data', '店から毎日の売上データ、月末の締め（締め日）'],
      ['', ''],
      ['take', '→ 在庫リスクを持つ者がデータを持つべき']
    ]);
    var at = nt.at;
    var SALE = 30000, RATE = 0.3, KEEP = SALE * RATE, PAY = SALE - KEEP;
    var MS = 10e6, MSTORE = MS * RATE, MBRAND = MS - MSTORE;
    var LINES = [['商品原価', 3e6], ['販売員', 1.2e6], ['物流ほか', 0.5e6]];
    var CONTRIB = MBRAND - sum(LINES.map(function (l) { return l[1]; }));
    if (KEEP !== 9000 || PAY !== 21000 || MSTORE !== 3e6 || MBRAND !== 7e6 || CONTRIB !== 2.3e6) throw new Error('shoka-shiire: data');
    /* waterfall */
    var WX = 40, WD = 100, WW = 70, WB = 330, WS = 0.000022;
    var STEPS = [['売り場の売上', MS, 0, 'blue'], ['店の歩率分', -MSTORE, 0, 'gray'], ['商品原価', -LINES[0][1], 0, 'red'],
      ['販売員', -LINES[1][1], 0, 'amber'], ['物流', -LINES[2][1], 0, 'amber'], ['ブランドの手残り', CONTRIB, 1, 'green']];
    var lvl = 0, WF = STEPS.map(function (s) {
      var top, bot;
      if (s[2]) { top = s[1]; bot = 0; } else if (s[1] > 0) { bot = lvl; top = lvl + s[1]; lvl = top; } else { top = lvl; bot = lvl + s[1]; lvl = bot; }
      return { top: top, bot: bot };
    });
    if (Math.round(lvl) !== CONTRIB) throw new Error('shoka-shiire: waterfall');
    var wy = function (v) { return Math.round(WB - v * WS); };
    var wf = range(6).map(function (k) { return 'wf' + k + ' wv' + k + ' wl' + k; }).join(' ') + ' wax';
    var terms = [['kai', '買取', 'kaitori', '買取', '店', '店', '高い'],
      ['ita', '委託', 'itaku', '委託販売', 'ブランド', 'ブランドまたは店', '中程度'],
      ['sho', '消化仕入', 'shōka shiire', '売上仕入', 'ブランド', 'ブランド', '低〜中程度']];
    var row = function (k) {
      var t = terms[k];
      return '<tr class="tfashion-tr' + k + '"><td>' + jp(t[1], t[2]) + '<br><small>' + t[3] + '</small></td><td>' + t[4] + '</td><td>' + t[5] + '</td><td>' + t[6] + '</td></tr>';
    };
    var tbl = function (a, nrows) {
      st.text(a, 'tbl', '<table class="tfashion-tbl tfashion-terms"><tr><th>条件</th><th>売れ残りを持つ</th><th>販売員を置く</th><th>店のリスク</th></tr>' +
        range(nrows).map(row).join('') + '</table>');
    };
    var html =
      /* the floor */
      I('fl', 30, 70, '', { w: 540, h: 210, cls: 'tfashion-floor' }) +
      I('fl0', 54, 100, K.node('Ren Brand', 'ブランドの販売員'), { w: 150, h: 64, cls: 'tfashion-node purple' }) +
      I('fl1', 225, 100, K.node('ブランドB', 'ブランドの販売員'), { w: 150, h: 64, cls: 'tfashion-node blue' }) +
      I('fl2', 396, 100, K.node('ブランドC', '店の販売員'), { w: 150, h: 64, cls: 'tfashion-node gray' }) +
      I('fl3', 140, 196, K.node('店のレジ（POS）', 'すべての販売を店が打つ'), { w: 320, h: 56, cls: 'tfashion-node green' }) +
      I('flcap', 30, 40, jp('百貨店', 'hyakkaten', 'デパート'), { w: 540, cls: 'tfashion-cap' }) +
      I('tbl', 16, 60, '', { w: 568, cls: 'card gray tfashion-card' }) +
      /* money flow */
      I('m0', 30, 90, K.node('お客様', F('{0}を支払う', yen(SALE))), { w: 150, h: 60, cls: 'tfashion-node blue' }) +
      I('m1', 225, 90, K.node('百貨店', F('{0}を取る（{1}）', yen(KEEP), pct(RATE))), { w: 150, h: 60, cls: 'tfashion-node gray' }) +
      I('m2', 420, 90, K.node('Ren Brand', F('{0}を受け取る', yen(PAY))), { w: 150, h: 60, cls: 'tfashion-node purple' }) +
      LL.svg(st.W('mw0', 'M 180 120 L 221 120') + st.W('mw1', 'M 375 120 L 416 120')) +
      I('mnote', 30, 180, li('販売と在庫の移転は<b>同じ瞬間</b>に起きます。お客様が払うまで、コートは店の売り場にあってもブランドのものです。店は月次の締めの後にブランドへ支払います。'), { w: 540, cls: 'card gray tfashion-card' }) +
      /* waterfall */
      I('wax', WX - 12, WB, '', { w: 6 * WD, h: 2, cls: 'tfashion-axis' }) +
      STEPS.map(function (s, k) {
        var w = WF[k], top = wy(w.top), h = Math.max(2, wy(w.bot) - wy(w.top));
        return I('wf' + k, WX + k * WD, top, '', { w: WW, h: h, cls: 'tfashion-col ' + s[3] }) +
          I('wv' + k, WX + k * WD - 15, top - 20, (s[1] < 0 ? '−' : '') + ym(Math.abs(s[1]), 1), { w: WW + 30, cls: 'tfashion-val' }) +
          I('wl' + k, WX + k * WD - 15, WB + 6, s[0], { w: WW + 30, cls: 'tfashion-xl' });
      }).join('') +
      I('wcap', 24, 34, 'Ren Brand の売り場、1か月（架空）', { w: 540, cls: 'tfashion-cap' }) +
      /* risk */
      I('rk', 16, 60, '<table class="tfashion-tbl tfashion-terms"><tr><th></th><th>買取 kaitori</th><th>消化仕入 shōka shiire</th></tr>' +
        '<tr><td>店の利益率</td><td>高い</td><td>低い（歩率）</td></tr>' +
        '<tr><td>売れ残り</td><td>店</td><td>ブランド</td></tr>' +
        '<tr><td>販売員</td><td>店</td><td>通常ブランド</td></tr>' +
        '<tr><td>品揃えを決める人</td><td>店のバイヤー</td><td>ブランド</td></tr></table>', { w: 568, cls: 'card gray tfashion-card' }) +
      /* data */
      I('d0', 30, 80, K.node('店のPOS', '販売を記録'), { w: 150, h: 60, cls: 'tfashion-node green' }) +
      I('d1', 225, 80, K.node('日次の売上ファイル', '売り場・商品ごと'), { w: 150, h: 60, cls: 'tfashion-node gray' }) +
      I('d2', 420, 80, K.node('ブランドのERP', '在庫、売上、請求'), { w: 150, h: 60, cls: 'tfashion-node purple' }) +
      LL.svg(st.W('dw0', 'M 180 110 L 221 110') + st.W('dw1', 'M 375 110 L 416 110')) +
      I('dnote', 30, 170, li(F('月末の締め（{0}）で、ブランドは自社の売上と在庫を店の明細と照合します。差があれば、紛失か売上の漏れです。', jp('締め日', 'shimebi'))) +
        li('大都市では、海外からの訪問客への<b>免税販売</b>が百貨店の売上の重要な部分です。'), { w: 540, cls: 'card gray tfashion-card' }) +
      I('side', 600, 40, '', { w: 188, cls: 'card gray tfashion-side' }) +
      I('moral', 0, 392, '<span>在庫リスクを持つ者がデータを持つべき</span>', { w: 800, cls: 'moral tfashion-moral' });
    S.push({
      level: 'pro', id: 'shoka-shiire', title: '日本：百貨店と消化仕入', pillar: '日本', file: 'shoka-shiire.md',
      tag: '日本の百貨店では、コートは売れる瞬間まで<b>ブランド</b>のものであることが多い。それが消化仕入です。',
      code: nt.code,
      html: html,
      steps: [
        { line: at('h1', 'floor'), say: F('日本の<b>百貨店</b>（{0}）を歩いてみましょう。ブランドごとに売り場があり、多くの販売員は店ではなくブランドに雇われています。', jp('百貨店', 'hyakkaten')), run: function (a) {
          side(a, '売り場', ['店は建物とレジを持つ。', 'ブランドが売り場を運営する。']);
          st.paint(a, 'fl fl0 fl1 fl2 fl3 flcap side');
        }, wait: 4000 },
        { line: at('h2', 'kai'), say: F('<b>{0}</b>：店が商品を仕入れて所有し、値下げのリスクも持ちます。', jp('買取', 'kaitori')), run: function (a) {
          side(a, '買取', ['日本以外の多くの小売と同じ。', '店がリスクを取り、利益も多い。']);
          tbl(a, 1);
          st.paint(a, 'tbl side');
        }, wait: 3800 },
        { line: at('ita'), say: F('<b>{0}</b>：委託販売。商品が売れるまでブランドが所有し、売れなかった分は引き取ります。', jp('委託', 'itaku')), run: function (a) {
          side(a, '委託販売', ['商品はブランドに返品できる。', '売れ残りの所有権は移らない。']);
          tbl(a, 2);
          st.paint(a, 'tbl side');
        }, wait: 3800 },
        { line: at('sho'), say: F('<b>{0}</b>：お客様が買った瞬間に店が仕入れを計上します。それまで在庫はブランドのものです。', jp('消化仕入', 'shōka shiire')), run: function (a) {
          side(a, '売上仕入', ['百貨店の衣料品ではとても一般的。', '店のリスクは小さい。']);
          tbl(a, 3);
          st.paint(a, 'tbl side');
        }, wait: 4000 },
        { line: at('h3', 'flow'), say: F('お客様が店のレジで<b>{0}</b>を払います。店は歩率（{3}）{1}を取り、ブランドに<b>{2}</b>を支払う義務があります。', yen(SALE), pct(RATE), yen(PAY), jp('歩率', 'buritsu')), run: function (a) {
          side(a, 'お金の流れ', ['店が現金を受け取る。', 'ブランドは締めの後に支払われる。']);
          st.paint(a, 'm0 m1 m2 mw0 mw1 mnote side');
          a.send(st.id('m0'), st.id('m1'), '¥');
        }, wait: 4200 },
        { line: at('pl'), say: F('1か月では：売り場の売上{0}、店が{1}を取り、商品、販売員、物流を払った後のブランドの手残りは<b>{2}</b>です。', ym(MS, 0), ym(MSTORE, 0), ym(CONTRIB, 1)), run: function (a) {
          side(a, '売り場の損益', ['ブランドは自社の販売員の費用を払う。', '売れ残りは今月の費用に入っていない。']);
          st.paint(a, wf + ' wcap side');
        }, wait: 4400 },
        { line: at('risk'), say: 'つまり<b>ブランド</b>が売れ残りと販売員の費用を持ち、店はリスクの小さい安定した歩率を得ます。', run: function (a) {
          side(a, '誰がリスクを持つか', ['店：リスクは低く、利益も低い。', 'ブランド：売り場を管理でき、リスクも持つ。']);
          st.paint(a, 'rk side');
        }, wait: 4200 },
        { line: at('data'), say: '販売を打つのは店なので、ブランドは各店からの<b>日次の売上ファイル</b>に頼り、月次の締めで確認します。', run: function (a) {
          side(a, 'システム', ['百貨店グループごとにファイル形式が違う。', '売上、在庫、請求の照合。']);
          st.paint(a, 'd0 d1 d2 dw0 dw1 dnote side');
          a.send(st.id('d0'), st.id('d2'), '¥');
        }, wait: 4400 },
        { line: at('data'), say: 'ブランドの典型的なITプロジェクト：毎晩各店の売上ファイルを取り込み、締めの前に売り場の在庫と<b>追加発注の判断</b>を正しくします。', run: function (a) {
          side(a, 'プロジェクト案', ['月末ではなく毎晩の取り込み。', '売り場ごと、SKUごとの在庫。']);
          st.paint(a, 'd0 d1 d2 dw0 dw1 dnote side');
        }, wait: 4000 },
        { line: at('take'), say: '消化仕入ではブランドが在庫リスクを持つので、<b>データ</b>も持つ必要があります。すべての売り場の売上、在庫、販売員です。', run: function (a) {
          side(a, 'まとめ', ['まず取引条件を知る。', 'それが誰にどのデータが必要かを決める。']);
          tbl(a, 3);
          st.paint(a, 'tbl side moral');
        }, wait: 3600 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'shoka-shiire': {
        facts: [['買取 kaitori', '買取：小売が仕入れて在庫を所有する。'],
          ['委託 itaku', '委託販売：売れるまで供給者が商品を所有し、残りを引き取る。'],
          ['消化仕入 shōka shiire', '消化仕入：お客様が買った瞬間に店の仕入れが計上される。'],
          ['歩率 buritsu', '消化仕入やテナント契約で店が取る率（売上に対する割合）。'],
          ['締め日 shimebi', '請求期間の締めの日。売上と請求を照合する。']],
        pitfalls: ['ブランドのレポートで、売り場の在庫を店の在庫として扱う。',
          '月次の明細を待って何が売れたかを知り、追加発注が遅れる。',
          'ブランドが払う販売員の費用を入れずにチャネル間の利益率を比べる。'],
        uses: ['日本の百貨店で販売するブランドのプロジェクト。', '売上ファイルの取り込みと月末照合の設計。',
          '日本の小売用語を海外の本社に説明する。'],
        interview: [{ q: '消化仕入では、百貨店のブランド売り場に掛かっているコートは誰のものですか？',
          a: 'ブランドのものです。店はお客様がコートを買った瞬間にだけ仕入れを計上するので、売れ残りとその値下げのリスクはブランドに残ります。' }]
      }
    });
  })();

  /* ======================= 3. End-of-season review: the warm autumn ======================= */
  (function () {
    var st = K.stage('tfashion-r3-');
    var I = st.I, side = sideOf(st);
    var nt = K.notes('season-review', [
      ['h1', '# Kumo Apparel のコート、AW 2026（架空）'],
      ['res', '仕入れ10,000 · 販売計画7,000 · 販売4,500'],
      ['why', '暖かい10〜11月 · 90%を先に仕入れ · 厚手コート70%'],
      ['', ''],
      ['h2', '# 残り5,500着：2つのグループ'],
      ['grp', '定番のネイビーと黒2,000 · ファッションカラー3,500'],
      ['oa', 'A：今50%オフ、残りは処分業者'],
      ['ob', 'B：AW 2027まで保管（1着¥1,000）し、そのとき売る'],
      ['dec', 'グループごとに、これからの現金で決める'],
      ['', ''],
      ['h3', '# プロセスを直す'],
      ['jp', '新年のセールと福袋でファッションカラーを売り切る'],
      ['next', '来シーズン：予算30%を残す、軽いアウター、追加発注'],
      ['', ''],
      ['take', '→ グループごとに売り切り、それから仕入れ方を直す']
    ]);
    var at = nt.at;
    var BUY = 10000, MON = ['9月', '10月', '11月', 'Dec'];
    var PLAN = [1000, 2000, 2500, 1500], ACT = [900, 1100, 1200, 1300];
    var PS = sum(PLAN), AS = sum(ACT), LEFT = BUY - AS;
    var TICKET = 24000, HALF = TICKET / 2, JOB = 3000, HOLD = 1000;
    /* groups: [name, units, A: share sold at half, B: shares next year [full, half, jobber]] */
    var G = [['定番のネイビーと黒', 2000, 0.7, [0.6, 0.4, 0]], ['ファッションカラー', 3500, 0.7, [0.1, 0.4, 0.5]]];
    var optA = function (g) { var s = Math.round(g[1] * g[2]); return s * HALF + (g[1] - s) * JOB; };
    var optB = function (g) { var u = g[1], b = g[3]; return Math.round(u * b[0]) * TICKET + Math.round(u * b[1]) * HALF + Math.round(u * b[2]) * JOB - u * HOLD; };
    var VA = G.map(optA), VB = G.map(optB);
    var ALL_A = sum(VA), ALL_B = sum(VB), MIX = VB[0] + VA[1];
    if (PS !== 7000 || AS !== 4500 || LEFT !== 5500 || G[0][1] + G[1][1] !== LEFT || VA[0] !== 18.6e6 || VA[1] !== 32.55e6 ||
      VB[0] !== 36.4e6 || VB[1] !== 26.95e6 || ALL_A !== 51.15e6 || ALL_B !== 63.35e6 || MIX !== 68.95e6) throw new Error('season-review: data');
    var X0 = 60, DX = 120, BW = 40, BASE = 300, SCL = 0.07;
    var hy = function (v) { return Math.round(v * SCL); };
    var chart = 'axis cap lgp lga ' + range(4).map(function (k) { return 'pb' + k + ' ab' + k + ' ml' + k; }).join(' ');
    var M2 = function (v) { return ym(v, 2); };
    var cell = function (v, best) { return '<td class="' + (best ? 'tfashion-best' : '') + '">' + M2(v) + '</td>'; };
    var html =
      I('axis', X0 - 16, BASE, '', { w: 4 * DX, h: 2, cls: 'tfashion-axis' }) +
      I('cap', 24, 30, '月別のコート販売数：計画と実績', { w: 540, cls: 'tfashion-cap' }) +
      I('lgp', 300, 60, '■ 計画', { w: 110, cls: 'tfashion-flag gray' }) +
      I('lga', 420, 60, '■ 実績', { w: 110, cls: 'tfashion-flag red' }) +
      MON.map(function (m, k) {
        return I('pb' + k, X0 + k * DX, BASE - hy(PLAN[k]), '<span>' + n(PLAN[k]) + '</span>', { w: BW, h: hy(PLAN[k]), cls: 'tfashion-col tfashion-vbar gray' }) +
          I('ab' + k, X0 + k * DX + BW + 4, BASE - hy(ACT[k]), '<span>' + n(ACT[k]) + '</span>', { w: BW, h: hy(ACT[k]), cls: 'tfashion-col tfashion-vbar red' }) +
          I('ml' + k, X0 + k * DX, BASE + 6, m, { w: 2 * BW + 4, cls: 'tfashion-xl' });
      }).join('') +
      I('t0', 600, 236, K.tile('計画消化率', pct(PS / BUY), F('{1}中{0}', n(PS), n(BUY))), { w: 188, cls: 'tfashion-tile gray' }) +
      I('t1', 600, 310, K.tile('実際の消化率', pct(AS / BUY), F('残り{0}着', n(LEFT))), { w: 188, cls: 'tfashion-tile red' }) +
      I('rc0', 30, 70, li('<b>天気：</b>10月と11月が暖かく、お客様はコートを買うのを待った。'), { w: 540, cls: 'card amber tfashion-card' }) +
      I('rc1', 30, 150, li('<b>仕入れ：</b>3月の仕入れで予算の90%を使い、対応する余地がほとんど残らなかった。'), { w: 540, cls: 'card red tfashion-card' }) +
      I('rc2', 30, 230, li('<b>品揃え：</b>厚手のウールコートが構成の70%。軽いジャケットは早く売り切れた。'), { w: 540, cls: 'card red tfashion-card' }) +
      I('g0', 30, 80, K.tile('定番のネイビーと黒', n(G[0][1]), '来年も流行に合う'), { w: 260, cls: 'tfashion-tile blue' }) +
      I('g1', 310, 80, K.tile('ファッションカラー', n(G[1][1]), '今シーズンのトレンドカラー'), { w: 260, cls: 'tfashion-tile purple' }) +
      I('ga', 30, 186, li(F('<b>A · 今値下げ：</b>50%オフ（{0}）で70%が売れ、残りは処分業者が{1}で買う。', yen(HALF), yen(JOB))), { w: 540, cls: 'card amber tfashion-card' }) +
      I('gb', 30, 186, li(F('<b>B · 持ち越し：</b>1着{0}でAW 2027まで保管。定番は60%が定価、40%が半額で売れる。ファッションカラーは定価が10%だけ、半額40%、処分業者へ50%。', yen(HOLD))), { w: 540, cls: 'card blue tfashion-card' }) +
      I('tbl', 16, 60, '', { w: 568, cls: 'card gray tfashion-card' }) +
      I('mix', 16, 250, '', { w: 568, cls: 'card green tfashion-card' }) +
      I('jp', 30, 80, li(F('日本では、冬のセールと{0}は年明けごろに始まります。多くのブランドが{1}を売ります。いろいろな商品を入れた中身の見えない袋を、決まった価格で売るものです。', jp('初売り', 'hatsuuri', 'その年の最初のセール'), jp('福袋', 'fukubukuro', '福袋'))) +
        li('福袋なら、処分業者より良い価格で<b>ファッションカラー</b>を売り切れ、ブランドのお客様にも喜ばれます。'), { w: 540, cls: 'card green tfashion-card' }) +
      I('nx', 16, 60, '<table class="tfashion-tbl tfashion-law"><tr><th>原因</th><th>AW 2027での変更</th><th>見るKPI</th></tr>' +
        '<tr><td>天気</td><td>アウターを地域の気温に合わせて週ごとに配分</td><td>地域別の消化率</td></tr>' +
        '<tr><td>仕入れ</td><td>予算の30%を追加発注用に残す</td><td>10月時点のOTB残</td></tr>' +
        '<tr><td>品揃え</td><td>軽いアウターを増やし、最初の仕入れの厚手コートを減らす</td><td>厚さ別の定価消化率</td></tr></table>', { w: 568, cls: 'card gray tfashion-card' }) +
      I('side', 600, 40, '', { w: 188, cls: 'card gray tfashion-side' }) +
      I('moral', 0, 392, '<span>グループごとに売り切り、それから仕入れ方を直す</span>', { w: 800, cls: 'moral tfashion-moral' });
    var table = function (a, showB) {
      st.text(a, 'tbl', '<table class="tfashion-tbl tfashion-terms"><tr><th>現金の出どころ</th><th>A · 今値下げ</th><th>B · 持ち越し</th></tr>' +
        G.map(function (g, k) { return '<tr><td>' + g[0] + F(' ({0})', n(g[1])) + '</td>' + cell(VA[k], showB && VA[k] > VB[k]) + (showB ? cell(VB[k], VB[k] > VA[k]) : '<td>?</td>') + '</tr>'; }).join('') +
        '<tr><td>全コート</td>' + cell(ALL_A, false) + (showB ? cell(ALL_B, false) : '<td>?</td>') + '</tr></table>');
    };
    S.push({
      level: 'pro', id: 'season-review', title: 'シーズン末の振り返り：暖かい秋', pillar: 'トレードオフ', file: 'season-review.md',
      tag: '暖かい秋の後、コートが5,500着残りました。<b>2つのグループを別々に</b>扱うと、どの単一の答えより数百万円多くなります。',
      code: nt.code,
      html: html,
      steps: [
        { line: at('h1', 'res'), say: F('12月下旬です。Kumo Apparel はコートを<b>{0}着</b>仕入れ、今までに{1}着売る計画でした。売れたのは<b>{2}着</b>です。', n(BUY), n(PS), n(AS)), run: function (a) {
          side(a, '振り返り', ['あなたがシーズン末の振り返りを率いる。', '取締役会は1月までに計画を求めている。']);
          st.paint(a, chart + ' side t0 t1');
        }, wait: 4000 },
        { line: at('why'), say: '原因は3つ：<b>暖かい秋</b>、<b>90%を先に</b>使った仕入れ、厚手コートが70%の品揃えです。', run: function (a) {
          side(a, '根本原因', ['天気はきっかけ。', '仕入れ計画が損を大きくした。']);
          st.paint(a, 'rc0 rc1 rc2 side');
        }, wait: 4200 },
        { line: at('h2', 'grp'), say: F('残りの{0}着は同じではありません。ネイビーと黒の<b>定番{1}着</b>と、今シーズンのファッションカラーの<b>{2}着</b>です。', n(LEFT), n(G[0][1]), n(G[1][1])), run: function (a) {
          side(a, '問題を分ける', ['定番は価値を保つ。', 'トレンドカラーは早く価値を失う。']);
          st.paint(a, 'g0 g1 side');
        }, wait: 4000 },
        { line: at('oa'), say: F('<b>案A</b>：今50%オフ。70%が{0}で売れ、残りは処分業者に{1}で。', yen(HALF), yen(JOB)), run: function (a) {
          side(a, '案A', ['今すぐ現金。', '倉庫が空く。']);
          st.paint(a, 'g0 g1 ga side');
        }, wait: 3800 },
        { line: at('ob'), say: F('<b>案B</b>：1着{0}で来年の秋まで保管。定番はまたよく売れますが、ファッションカラーは古く見えます。', yen(HOLD)), run: function (a) {
          side(a, '案B', ['現金は1年後。', '場所とお金が寝る。']);
          st.paint(a, 'g0 g1 gb side');
        }, wait: 4000 },
        { line: at('oa', 'ob'), say: F('全コートを案Aにすると<b>{0}</b>。案Bではいくらでしょう？', M2(ALL_A)), run: function (a) {
          side(a, '比較', ['これからの現金だけ。', 'コートの原価はサンクコスト。']);
          table(a, false);
          st.paint(a, 'tbl side');
        }, wait: 3800 },
        { line: at('dec'), say: F('定番は持ち越しが勝ち（{0} 対 {1}）、ファッションカラーは値下げが勝ちます（{2} 対 {3}）。', M2(VB[0]), M2(VA[0]), M2(VA[1]), M2(VB[1])), run: function (a) {
          side(a, 'グループごと', ['グループごとに最善の答えがある。']);
          table(a, true);
          st.paint(a, 'tbl side');
        }, wait: 4200 },
        { line: at('dec'), say: F('だから組み合わせます。定番は持ち越し、カラーは売り切り。<b>{0}</b>で、全部に同じ答えの{1}や{2}を上回ります。', M2(MIX), M2(ALL_A), M2(ALL_B)), run: function (a) {
          side(a, '判断', ['組み合わせプランの勝ち。', F('全値下げより+{0}', M2(MIX - ALL_A))]);
          table(a, true);
          st.text(a, 'mix', li(F('<b>組み合わせプラン：{0}</b> = 定番の持ち越し{1} + ファッションカラーの値下げ{2}', M2(MIX), M2(VB[0]), M2(VA[1])), 'tfashion-good'));
          st.paint(a, 'tbl mix side');
          a.flash(st.id('mix'));
        }, wait: 4400 },
        { line: at('h3', 'jp'), say: F('日本では、新年のセールと<b>福袋</b>（{0}）がファッションカラーにぴったりの場所です。', jp('福袋', 'fukubukuro')), run: function (a) {
          side(a, '日本', ['福袋は秋に計画する。', 'お客様は売れ残りではなく、お得さを期待している。']);
          st.paint(a, 'jp side');
        }, wait: 4000 },
        { line: at('next', 'take'), say: '在庫の売り切りは今年を直します。<b>仕入れ方</b>を直すことが来年を守ります。予算を残し、構成を変え、天気に合わせることです。', run: function (a) {
          st.paint(a, 'nx moral');
        }, wait: 4400 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'season-review': {
        facts: [['持ち越し（キャリーオーバー）', '保管して次のシーズンに再び売る在庫。通常は流行に左右されない定番。'],
          ['保管コスト', '保管、荷役、保険、在庫に寝ているお金のコスト。'],
          ['福袋 fukubukuro', '福袋：いろいろな商品を入れた中身の見えない袋を決まった価格で売るもの。日本で年明けごろに売られる。'],
          ['初売り hatsuuri', '日本の小売で、新年最初のセール。'],
          ['根本原因', '結果の背後にある理由。直せば同じことが起きなくなる。']],
        pitfalls: ['仕入れ計画に対応の余地がなかったのに、天気だけのせいにする。',
          'グループごとに価値の下がり方が違うのに、全在庫に1つの処分方法を使う。',
          '保管費用と、来年古く見えるリスクを数えずに在庫を持ち越す。'],
        uses: ['MDと経理とのシーズン末の振り返り。', '処分と持ち越しの判断。',
          '来シーズンの仕入れルールを決める。'],
        interview: [{ q: '同じシーズンのコートで、ネイビーは持ち越し、トレンドカラーは値下げするのはなぜですか？',
          a: '定番は来年も価値を保つので、保管したほうが今半額で売るより稼げます。トレンドカラーは早く価値を失うので、保管コストを考えると、来年の弱い販売より今の現金のほうが勝ちます。' }]
      }
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);
})();
