/* Retail track: Real-world lessons (level 'pro'): the Japan retail market, a client case (automated
 * ordering rollout) and point-card economics. Uses the kit window.TRETAIL from core.js.
 * Notes lines are found by fixed keys (at('key')), so translations never break the lookup.
 * Every step paints its full end state; every number on stage comes from the fixed data below, with
 * checks that throw if it drifts. Every class and id starts with tretail- (CSS: realworld.css).
 * People, companies and figures are fictional examples; market facts are stated with their year.
 * General education, not legal or financial advice. */
(function () {
  'use strict';
  var K = window.TRETAIL;
  var yen = K.yen, pct = K.pct, sum = K.sum, range = K.range, hd = K.hd, li = K.li, jp = K.jp;
  var S = [];

  /* ======================= 1. The Japan retail market ======================= */
  (function () {
    var st = K.stage('tretail-p1-');
    var I = st.I;
    var nt = K.notes('japan-market', [
      ['h1', '# 日本の小売市場 · 駅前の1ブロック'],
      ['', ''],
      ['cvs', 'コンビニ: 全国55,000店超（2020年代半ば）'],
      ['dlv', '温度帯別に1日数回の納品'],
      ['svc', 'サービス: 公共料金、宅配便、ATM、チケット、コピー'],
      ['', ''],
      ['sm', 'スーパー: 人手不足 → セミセルフレジ'],
      ['dept', '百貨店: デパ地下、ギフト、消化仕入'],
      ['gift', 'ギフトシーズン: お中元 ochūgen（夏）、お歳暮 oseibo（年末）'],
      ['drug', 'ドラッグストア: 医薬品に加え食品・日用品'],
      ['', ''],
      ['pay', '価格は税込表示（総額表示）'],
      ['cash', 'キャッシュレス: 支払いの約4割（2023年）'],
      ['pts', 'ポイントカードはどこでも → 次のレッスンへ'],
      ['', ''],
      ['take', '→ 日本では密度・鮮度・サービスが勝負']
    ]);
    var at = nt.at;
    /* map pins: [key, label, japanese, x, y, tone] (a fictional neighbourhood) */
    var PINS = [['stn', '駅', '駅', 40, 70, 'gray'], ['dep', '百貨店', '百貨店', 120, 120, 'purple'],
      ['k0', 'コンビニ A', 'コンビニ', 330, 70, 'green'], ['drg', 'ドラッグストア', 'ドラッグストア', 420, 130, 'red'],
      ['sup', 'スーパー', 'スーパー', 40, 230, 'blue'], ['k1', 'コンビニ B', 'コンビニ', 170, 270, 'green'],
      ['k2', 'コンビニ C', 'コンビニ', 400, 250, 'green']];
    var KONBINI = 3, NATION = '55,000+', CASHLESS = 0.4;
    /* semi-self register test at a fictional supermarket: customers per hour per lane */
    var LANE_FULL = 60, LANE_SEMI = 90, LIFT = LANE_SEMI / LANE_FULL - 1;
    if (PINS.filter(function (p) { return p[0].charAt(0) === 'k'; }).length !== KONBINI || pct(LIFT) !== '50%' || CASHLESS !== 0.4) throw new Error('japan-market: data');
    var pins = PINS.map(function (p) { return 'pin' + p[0]; });
    var map = 'blk0 blk1 blk2 blk3 rdh rdv rail';
    var allPins = pins.join(' ');
    var only = function (keys) { return keys.split(' ').map(function (k) { return 'pin' + k; }).join(' '); };
    var side = function (a, title, lines) { st.text(a, 'side', hd(title) + lines.map(function (l) { return li(l); }).join('')); };
    var dim = function (a, keep) { st.mark(a, allPins, pins.filter(function (p) { return keep.split(' ').map(function (k) { return 'pin' + k; }).indexOf(p) < 0; }).join(' '), 'tretail-dim'); };
    S.push({
      level: 'pro', id: 'japan-market', title: '日本の小売市場', pillar: '日本', file: 'japan-market.md',
      tag: '駅前の1ブロックで日本の買い物がわかります: <b>密集した</b>コンビニ、生鮮食品、ギフト、ポイント。',
      code: nt.code,
      html:
        I('blk0', 20, 56, '', { w: 250, h: 128, cls: 'tretail-pblk' }) +
        I('blk1', 300, 56, '', { w: 260, h: 128, cls: 'tretail-pblk' }) +
        I('blk2', 20, 214, '', { w: 250, h: 110, cls: 'tretail-pblk' }) +
        I('blk3', 300, 214, '', { w: 260, h: 110, cls: 'tretail-pblk' }) +
        I('rdh', 20, 188, '', { w: 540, h: 22, cls: 'tretail-prd' }) +
        I('rdv', 274, 56, '', { w: 22, h: 268, cls: 'tretail-prd' }) +
        I('rail', 20, 50, '', { w: 250, h: 6, cls: 'tretail-prail' }) +
        PINS.map(function (p) { return I('pin' + p[0], p[3], p[4], '<b>' + p[1] + '</b><small>' + p[2] + '</small>', { w: 130, cls: 'tretail-ppin ' + p[5] }); }).join('') +
        I('dc', 470, 336, 'DC トラック', { w: 90, cls: 'tretail-tag gray' }) +
        I('lane0', 40, 70, K.tile('有人レーン', LANE_FULL + ' / 時間', '1人がスキャンと会計を担当'), { w: 240, cls: 'tretail-tile gray' }) +
        I('lane1', 300, 70, K.tile('セミセルフレーン', LANE_SEMI + ' / 時間', 'スタッフがスキャン、客は精算機で支払い'), { w: 240, cls: 'tretail-tile green' }) +
        I('lane2', 40, 186, K.tile('レーンあたり客数', '+' + pct(LIFT), '架空の店舗でのテスト'), { w: 500, cls: 'tretail-tile blue' }) +
        I('side', 580, 56, '', { w: 204, cls: 'card gray tretail-side' }) +
        I('moral', 0, 392, '<span>日本の小売は密度・鮮度・サービスが勝負</span>', { w: 800, cls: 'moral tretail-moral' }),
      steps: [
        { line: at('h1'), say: '日本の都市で駅を出ると、数百メートル以内にほとんどの<b>業態</b>がそろっています。', run: function (a) {
          side(a, '駅前 ekimae', ['「駅の前」の意味。多くの町でいちばんにぎわう商業地です。', '人は歩いて電車で移動するため、店同士が近くにあります。']);
          st.paint(a, map + ' ' + allPins + ' side');
          dim(a, 'stn dep k0 drg sup k1 k2');
        }, wait: 3800 },
        { line: at('cvs'), say: '全国に<b>55,000店以上のコンビニ</b>があります(2020年代半ば)。この一角だけでも ' + KONBINI + '店あり、チェーンもさまざまです。', run: function (a) {
          side(a, 'コンビニ', ['大半は大手数社のフランチャイズ店。', '小型・長時間営業で、家や職場の近く。', '全国: ' + NATION + '。']);
          st.paint(a, map + ' ' + allPins + ' side');
          dim(a, 'k0 k1 k2');
        }, wait: 3800 },
        { line: at('dlv'), say: 'コンビニには温度帯別に<b>1日に何度も配送</b>があり、小さな棚でも弁当やパンが新鮮に保たれます。', run: function (a) {
          side(a, '新鮮・少量・多頻度', ['DCから温度帯ごとの共同配送。', '在庫は少なく、回転は速く、廃棄は少なく。']);
          st.paint(a, map + ' ' + allPins + ' dc side');
          dim(a, 'k0 k1 k2');
          ['k0', 'k2', 'k1'].forEach(function (k, i) { a.later(i * 450, function () { a.send(st.id('dc'), st.id('pin' + k), '▪'); }); });
        }, wait: 4000 },
        { line: at('svc'), say: 'コンビニは<b>サービス窓口</b>でもあります。公共料金の支払い、荷物の発送・受け取り、ATM、チケット購入ができます。', run: function (a) {
          side(a, '来店の理由', ['サービスが来店を生み、来店が菓子や飲料の売上を生む。', '荷物: ネット注文をコンビニで受け取り。']);
          st.paint(a, map + ' ' + allPins + ' side');
          dim(a, 'k0 k1 k2');
        }, wait: 3800 },
        { line: at('sm'), say: 'スーパーは<b>人手不足</b>に直面しています。多くの店がセミセルフレジを導入し、スキャンは店員、支払いはお客様が機械で行います。', run: function (a) {
          side(a, 'セミセルフレジ', ['スキャンは慣れた店員が担当(ミスが少ない)。', '支払いを機械に移し、レジの流れが速くなる。']);
          st.paint(a, 'lane0 lane1 lane2 side');
        }, wait: 4000 },
        { line: at('dept', 'gift'), say: '駅前の<b>百貨店</b>は、ブランド、有名な地下食品売場(デパ地下)、ギフトシーズンで成り立っています。', run: function (a) {
          side(a, '百貨店', [jp('デパ地下', 'depachika', '地下食品売場'), jp('お中元', 'お中元', '夏の贈答'), jp('お歳暮', 'oseibo', '年末の贈答'), '多くは消化仕入: 売れるまで在庫はブランド側のもの。']);
          st.paint(a, map + ' ' + allPins + ' side');
          dim(a, 'stn dep');
        }, wait: 4400 },
        { line: at('drug'), say: '<b>ドラッグストア</b>は医薬品や化粧品に加え、食品や日用品も安く売り、スーパーと競合しています。', run: function (a) {
          side(a, 'ドラッグストア', ['医薬品の粗利で食品・飲料の安さを支える。', '勢いがあり成長中の業態。']);
          st.paint(a, map + ' ' + allPins + ' side');
          dim(a, 'drg sup');
        }, wait: 3800 },
        { line: at('pay', 'cash', 'pts'), say: '棚の価格は税込です(<b>総額表示</b>)。キャッシュレス決済は約<b>4割</b>(2023年)で増加中、ほぼどのレジでも<b>ポイントカード</b>を聞かれます。', run: function (a) {
          side(a, 'レジで', ['現金、クレジットカード、ICカード、QRアプリが並存。', '「ポイントカードはお持ちですか?」レジの定番フレーズ']);
          st.paint(a, map + ' ' + allPins + ' side');
          dim(a, 'k0 sup dep drg k1 k2');
        }, wait: 4400 },
        { line: at('take'), say: '日本の小売は<b>密度・鮮度・サービス</b>が勝負です。システムは多頻度小口配送、多様な決済、ポイントに対応する必要があります。', run: function (a) {
          side(a, 'プロジェクトでは', ['多頻度配送と短い消費期限を前提に。', '多様な決済とポイント制度を前提に。']);
          st.paint(a, map + ' ' + allPins + ' side moral');
          dim(a, 'stn dep k0 drg sup k1 k2');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'japan-market': {
        facts: [['コンビニ', 'コンビニエンスストア。2020年代半ばで全国55,000店以上、大半は数チェーンのフランチャイズ。'],
          ['デパ地下', '百貨店の地下にある食品売場。'],
          ['お中元 / お歳暮', '夏と年末のギフトシーズン。百貨店にとって重要。'],
          ['総額表示', '消費者向けの価格は消費税込みで表示する義務(2021年4月から)。'],
          ['セミセルフレジ', '店員が商品をスキャンし、お客様は別の機械で支払う。']],
        pitfalls: ['欧米の大型店舗をそのまま密集した日本の町に持ち込む。', '店は1日数回の配送が必要なのに、1日1回前提でシステムを設計する。',
          'POSや決済のプロジェクトでポイント制度を忘れる。'],
        uses: ['市場参入と立地選定。', '日本のチェーン向け店舗システムの設計。', '海外の同僚に日本の小売を説明する。'],
        interview: [{ q: '日本のコンビニはなぜ1日1回の大口配送ではなく、何度も配送を受けるのでしょうか?',
          a: '棚が小さく、弁当・パン・チルド食品など多くの商品は日持ちが短いからです。温度帯別の多頻度配送により、少ない在庫と廃棄で棚を満杯かつ新鮮に保てます。' }]
      }
    });
  })();

  /* ======================= 2. Client case: automated ordering ======================= */
  (function () {
    var st = K.stage('tretail-p2-');
    var I = st.I;
    var nt = K.notes('client-case', [
      ['h1', '# 顧客事例 · Aozora Foods(架空)'],
      ['brief', 'スーパー120店 · 手作業で発注 · 1日90分'],
      ['pain', '欠品 6.0% · 廃棄 (haiki) 売上の2.4%'],
      ['', ''],
      ['h2', '# 現状調査'],
      ['root', '勘による発注 · ケース入数の誤り · 販促が計画外'],
      ['fix', 'モデルより先に商品マスタを修正'],
      ['', ''],
      ['h3', '# パイロット(PoC): 5店 vs 対照5店、8週間'],
      ['res', '欠品 6.0 → 3.5% · 廃棄 2.4 → 1.8% · 90 → 30分'],
      ['ctl', '対照店はほぼ変化なし: 効果は本物'],
      ['', ''],
      ['h4', '# ビジネスケース'],
      ['plan', '全店展開ではパイロット効果の半分で計画'],
      ['pay', '投資回収は約10か月'],
      ['', ''],
      ['h5', '# リスクと展開'],
      ['risk', 'スタッフの信頼 · 祝日とゴールデンウィーク · マスタデータの劣化'],
      ['wave', '段階展開: 5 → 20 → 50 → 120店'],
      ['', ''],
      ['take', '→ データを直し、対照群で証明し、控えめに計画']
    ]);
    var at = nt.at;
    var STORES = 120, PILOT = 5;
    /* KPIs: [name, baseline, pilot, control after, unit] */
    var KPI = [['欠品', 6.0, 3.5, 5.8, '%'], ['廃棄', 2.4, 1.8, 2.3, '%'], ['発注時間', 90, 30, 88, ' 分']];
    var SALES = 800000000, GMR = 0.3, WAGE = 1250, DAYS = 360;
    var WASTE_B = SALES * (KPI[1][1] - KPI[1][2]) / 100;
    var LIFT_B = SALES * 0.008 * GMR;
    var TIME_B = (KPI[2][1] - KPI[2][2]) / 60 * DAYS * WAGE;
    var PER = WASTE_B + LIFT_B + TIME_B, FULL = PER * STORES, PLAN = FULL / 2;
    var ONE_OFF = 300000000, RUN = 60000000, PAYBACK = Math.round(12 * ONE_OFF / (PLAN - RUN));
    var MASTER = 12000, BAD = 1800;
    if (Math.round(WASTE_B) !== 4800000 || Math.round(LIFT_B) !== 1920000 || TIME_B !== 450000 || Math.round(PER) !== 7170000 ||
      Math.round(PLAN) !== 430200000 || PAYBACK !== 10 || BAD / MASTER !== 0.15) throw new Error('client-case: data');
    var M = function (n) { return '¥' + (Math.round(n / 100000) / 10) + 'M'; };
    var fmt = function (v, u) { return (u === '%' ? v.toFixed(1) : String(v)) + u; };
    /* KPI bars: 3 groups x (baseline, pilot, control) */
    var GX = [40, 220, 400], BW = 40, BASE = 290, H = 150;
    var kb = function (g, k) { return 'k' + g + '_' + k; };
    var kpis = function (withCtl) {
      var out = [];
      range(3).forEach(function (g) { out.push(kb(g, 0), kb(g, 1), 'kl' + g); if (withCtl) out.push(kb(g, 2)); });
      return out.join(' ') + ' kax';
    };
    /* rollout waves: [label, stores, start month, length] */
    var WAVES = [['パイロット', 5, 0, 2], ['第1弾', 20, 2, 2], ['第2弾', 50, 4, 3], ['第3弾', 120, 7, 3]];
    if (WAVES[3][1] !== STORES || WAVES[0][1] !== PILOT) throw new Error('client-case: waves');
    var waves = range(4).map(function (k) { return 'wl' + k + ' wb' + k; }).join(' ');
    var side = function (a, title, lines) { st.text(a, 'side', hd(title) + lines.map(function (l) { return li(l); }).join('')); };
    S.push({
      level: 'pro', id: 'client-case', title: '顧客事例: 自動発注の展開', pillar: '顧客事例', file: 'client-case.md',
      tag: 'スーパーチェーンが手作業の発注から<b>予測にもとづく発注</b>へ移行し、拡大前に効果を実証します。',
      code: nt.code,
      html:
        I('b0', 30, 70, K.tile('店舗数', String(STORES), 'Aozora Foods'), { w: 160, cls: 'tretail-tile blue' }) +
        I('b1', 210, 70, K.tile('発注時間', KPI[2][1] + ' 分', '1店舗・1日あたり'), { w: 160, cls: 'tretail-tile amber' }) +
        I('b2', 390, 70, K.tile('欠品 · 廃棄', fmt(KPI[0][1], '%') + ' · ' + fmt(KPI[1][1], '%'), '欠品 · 廃棄'), { w: 170, cls: 'tretail-tile red' }) +
        I('d0', 30, 180, hd('判明した根本原因') + li('勘による発注。店長ごとにやり方が違う。') +
          li('<b>' + BAD + ' / ' + MASTER + '</b> 件の商品レコード (' + pct(BAD / MASTER) + ') でケース入数やステータスに誤り。') +
          li('販促は本部で計画されるが、店への連絡が遅い。'), { w: 530, cls: 'card purple tretail-card' }) +
        /* KPI chart */
        I('kax', 30, BASE, '', { w: 530, h: 2, cls: 'tretail-axis' }) +
        KPI.map(function (k, g) {
          var vals = [k[1], k[2], k[3]], tones = ['gray', 'green', 'amber'];
          return vals.map(function (v, j) {
            var h = Math.round(H * v / k[1]);
            return I(kb(g, j), GX[g] + j * (BW + 8), BASE - h, '<span>' + fmt(v, k[4]) + '</span>', { w: BW, h: h, cls: 'tretail-col tretail-pbar ' + tones[j] });
          }).join('') + I('kl' + g, GX[g] - 6, BASE + 6, k[0], { w: 3 * BW + 28, cls: 'tretail-xl' });
        }).join('') +
        I('klg', 30, 56, '<i class="tretail-pk gray"></i>導入前 <i class="tretail-pk green"></i>パイロット店 <i class="tretail-pk amber"></i>対照店', { w: 530, cls: 'tretail-cap' }) +
        /* business case */
        I('c0', 30, 64, K.tile('廃棄削減', M(WASTE_B), '0.6 pt × ' + M(SALES)), { w: 165, cls: 'tretail-tile green' }) +
        I('c1', 212, 64, K.tile('欠品削減', M(LIFT_B), '売上 +0.8% × 粗利率 30%'), { w: 165, cls: 'tretail-tile blue' }) +
        I('c2', 394, 64, K.tile('時間削減', M(TIME_B), '1日1時間 × ' + DAYS + ' 日'), { w: 165, cls: 'tretail-tile amber' }) +
        I('c3', 30, 170, K.tile('1店舗あたり · 年間', M(PER), '× ' + STORES + ' 店 = ' + M(FULL)), { w: 260, cls: 'tretail-tile purple' }) +
        I('c4', 300, 170, K.tile('半分で計画', M(PLAN) + ' / 年', '費用 ' + M(ONE_OFF) + ' + ' + M(RUN) + ' / 年 → 回収 約' + PAYBACK + ' か月'), { w: 260, cls: 'tretail-tile green' }) +
        /* risks */
        I('r0', 30, 60, hd('リスク → 対策') +
          li('<b>スタッフの信頼</b>: 店長は修正可能。理由を記録し毎週見直す。') +
          li('<b>祝日</b>: ゴールデンウィーク、お盆、台風をイベントとして追加。') +
          li('<b>マスタデータの劣化</b>: カテゴリごとにデータ責任者、毎週チェック。') +
          li('<b>KPI</b>: 店の賞与に売上だけでなく廃棄と欠品も反映。'), { w: 530, cls: 'card red tretail-card' }) +
        /* waves */
        I('wax', 150, 296, '0 → 10か月', { w: 400, cls: 'tretail-xl' }) +
        WAVES.map(function (w, k) {
          return I('wl' + k, 20, 76 + k * 52, w[0] + ' · ' + w[1], { w: 120, h: 36, cls: 'tretail-blab' }) +
            I('wb' + k, 150 + w[2] * 40, 76 + k * 52, '<span>' + w[1] + ' 店舗</span>', { w: w[3] * 40 - 4, h: 36, cls: 'tretail-bar ' + ['gray', 'blue', 'purple', 'green'][k] });
        }).join('') +
        I('side', 580, 56, '', { w: 204, cls: 'card gray tretail-side' }) +
        I('moral', 0, 392, '<span>データを直し、対照群で証明し、控えめに計画</span>', { w: 800, cls: 'moral tretail-moral' }),
      steps: [
        { line: at('h1', 'brief', 'pain'), say: '<b>Aozora Foods</b> は ' + STORES + ' 店のスーパーを運営しています。スタッフは1日 ' + KPI[2][1] + ' 分かけて手作業で発注していますが、欠品も廃棄もなくなりません。', run: function (a) {
          side(a, '依頼内容', ['「廃棄と欠品を減らし、スタッフの時間を取り戻したい」', '私たちの役割: 調査から展開までのITパートナー。']);
          st.paint(a, 'b0 b1 b2 side');
        }, wait: 4000 },
        { line: at('h2', 'root'), say: '店舗での調査で<b>根本原因</b>が見つかります。勘による発注、誤った商品レコード、店に知らされない販促です。', run: function (a) {
          side(a, '現状調査', ['3店舗で発注作業を観察。', '商品マスタと発注ログを読む。']);
          st.paint(a, 'b0 b1 b2 d0 side');
        }, wait: 4000 },
        { line: at('fix'), say: 'まず<b>商品マスタ</b>を直します。レコードの ' + pct(BAD / MASTER) + ' に誤りがありました。悪いデータで予測しても、間違った物を速く発注するだけです。', run: function (a) {
          side(a, 'データが先', ['ケース入数、発注曜日、終売品。', 'カテゴリごとにデータの責任者を明確に。']);
          st.paint(a, 'd0 side');
          a.flash(st.id('d0'));
        }, wait: 4000 },
        { line: at('h3', 'res'), say: '8週間の<b>パイロット</b>(PoC)を ' + PILOT + ' 店舗で実施。欠品 ' + fmt(KPI[0][1], '%') + ' → ' + fmt(KPI[0][2], '%') + '、廃棄 ' + fmt(KPI[1][1], '%') + ' → ' + fmt(KPI[1][2], '%') + '、発注時間 ' + KPI[2][1] + ' → ' + KPI[2][2] + ' 分になりました。', run: function (a) {
          side(a, 'パイロット結果', ['パイロット店はチェーン全体に近い店を選定。', '同じ期間、同じ販促。']);
          st.paint(a, kpis(false) + ' klg side');
        }, wait: 4400 },
        { line: at('ctl'), say: '5店の<b>対照店</b>は手作業の発注を続け、ほとんど変化しませんでした。つまり効果は季節ではなく、新しい発注方法によるものです。', run: function (a) {
          side(a, 'なぜ対照群か', ['対照群がなければ、冷夏や新しい競合店でも変化を説明できてしまう。', 'ステアリングコミッティは公正なテストを信頼する。']);
          st.paint(a, kpis(true) + ' klg side');
        }, wait: 4200 },
        { line: at('h4', 'plan', 'pay'), say: '1店舗あたり年間約 ' + M(PER) + ' の効果です。全店展開ではパイロット効果の<b>半分で計画</b>します。年間 ' + M(PLAN) + ' 、投資回収は約 ' + PAYBACK + ' か月です。', run: function (a) {
          side(a, 'ビジネスケース', ['パイロットは手厚く見られるが、全店展開ではそうはいかない。', '控えめに約束し、実績で報告する。']);
          st.paint(a, 'c0 c1 c2 c3 c4 side');
        }, wait: 4600 },
        { line: at('h5', 'risk'), say: '大きな<b>リスク</b>は人とデータです。数字を信用しないスタッフ、モデルが知らない祝日、再び崩れていくマスタデータです。', run: function (a) {
          side(a, 'ステアリングの決定事項', ['手動での修正を残す。', 'データ責任者はIT部門だけでなく本部にも。']);
          st.paint(a, 'r0 side');
        }, wait: 4200 },
        { line: at('wave'), say: '<b>段階的</b>に展開します: ' + WAVES.map(function (w) { return w[1]; }).join(' → ') + ' 店と広げ、各段階の間で学びを得て、ゴールデンウィークや年末の繁忙期は避けます。', run: function (a) {
          side(a, '展開', ['各店に「推進役」を育成。', '段階ごとに同じKPIを追跡。']);
          st.paint(a, 'wax ' + waves + ' side');
        }, wait: 4200 },
        { line: at('take'), say: 'データを直し、<b>対照群</b>で証明し、パイロットより控えめに計画する。それがプロジェクトが信頼を得る方法です。', run: function (a) {
          side(a, '日本語の用語', [jp('発注', 'hacchū', 'order'), jp('欠品', 'keppin', 'stockout'), jp('廃棄', 'haiki', 'waste'), 'PoC: 概念実証']);
          st.paint(a, 'wax ' + waves + ' side moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'client-case': {
        facts: [['自動発注', '予測・在庫・リードタイムからシステムが発注案を出し、スタッフが確認・調整する。'],
          ['対照群', '従来の方法を続ける似た店舗。プロジェクトの効果を季節要因と切り分ける。'],
          ['PoC(概念実証)', '成功基準を合意した、期間限定の小規模テスト。'],
          ['投資回収', '初期費用 ÷ 年間純効果。ここではパイロット効果の半分で約10か月。']],
        pitfalls: ['優秀な店をパイロットに選び、結果が再現できない。', '商品マスタを整える前にモデルを始める。',
          '1年で最も大変なゴールデンウィークや年末に展開する。', 'ビジネスケースでパイロット効果を満額約束する。'],
        uses: ['小売の顧客向け提案書やステアリングコミッティ資料。', '店舗レベルの変更に公正なパイロットを設計する。',
          'CFOが納得するビジネスケースを書く。'],
        interview: [{ q: 'パイロットで廃棄が25%減りました。CFOが疑うのはなぜで、どう答えますか?',
          a: 'パイロット店は手厚く見られ、季節要因が効いた可能性もあるからです。同じ期間の似た店舗による対照群を示し、店舗の選び方を説明し、ビジネスケースはパイロット効果の一部(例: 半分)で計画します。' }]
      }
    });
  })();

  /* ======================= 3. Point cards and loyalty economics ======================= */
  (function () {
    var st = K.stage('tretail-p3-');
    var I = st.I;
    var nt = K.notes('point-cards', [
      ['h1', '# 日本のポイントカード'],
      ['own', '自社カード・アプリ · チェーン横断の共通ポイント'],
      ['ex', '例: Ponta、d Point、Rakuten Point、V Point(2024–2026年時点)'],
      ['', ''],
      ['h2', '# ポイントのコスト · Hikari Mart(架空)'],
      ['rate', '¥100の購入 → 1ポイント = ¥1 · 会員売上 年間¥30B'],
      ['issue', '発行 ¥300M · 80%利用 → コスト ¥240M'],
      ['brk', 'Breakage: 使われないポイント · 未使用分は負債'],
      ['', ''],
      ['h3', '# 価値'],
      ['lift', '来店増: 売上 +¥1.5B × 粗利率30% = ¥450M'],
      ['pl', '¥450M − ポイント ¥240M − 運営費 ¥120M = ¥90M'],
      ['test', '効果は本物? ホールドアウト群で検証'],
      ['', ''],
      ['h4', '# ID-POSデータ'],
      ['seg', '誰が何をいつ買ったか: セグメント、オファー、品揃え'],
      ['appi', 'APPI: 目的を明示し、共有には同意を得る'],
      ['', ''],
      ['take', '→ ポイントはコスト。データとロイヤルティで回収する']
    ]);
    var at = nt.at;
    var MEMBER_SALES = 30000000000, RATE = 0.01, REDEEM = 0.8, GMR = 0.3, LIFT_SALES = 1500000000, RUNC = 120000000;
    var ISSUED = MEMBER_SALES * RATE, COST = ISSUED * REDEEM, BREAK = ISSUED - COST, LIFT_GM = LIFT_SALES * GMR, NET = LIFT_GM - COST - RUNC;
    if (ISSUED !== 300000000 || COST !== 240000000 || Math.round(BREAK) !== 60000000 || LIFT_GM !== 450000000 || NET !== 90000000) throw new Error('point-cards: data');
    var M = function (n) { return '¥' + Math.round(n / 1000000) + 'M'; };
    /* P&L waterfall in ¥M: [label, value, tone] */
    var WF = [['粗利増', LIFT_GM, 'green'], ['利用ポイント', -COST, 'red'], ['運営費', -RUNC, 'amber'], ['純効果', NET, 'purple']];
    var BASE = 300, SC = 0.0000005, X0 = 60, DX = 130, CW = 90;
    var span = [], run = 0;
    WF.forEach(function (w, k) {
      if (k === 0) { span.push([0, w[1]]); run = w[1]; } else if (k === 3) span.push([0, w[1]]); else { span.push([run + w[1], run]); run += w[1]; }
    });
    if (span[2][0] !== NET) throw new Error('point-cards: waterfall');
    var wf = range(4).map(function (k) { return 'w' + k + ' wv' + k + ' wl' + k; }).join(' ') + ' wax';
    /* ID-POS segments: [name, share of members, share of sales, tone] */
    var SEG = [['優良', 0.15, 0.45, 'green'], ['定期', 0.30, 0.35, 'blue'], ['時々', 0.35, 0.17, 'amber'], ['離反予備', 0.20, 0.03, 'red']];
    if (Math.abs(sum(SEG.map(function (s) { return s[1]; })) - 1) > 1e-9 || Math.abs(sum(SEG.map(function (s) { return s[2]; })) - 1) > 1e-9) throw new Error('point-cards: segments');
    var segs = range(4).map(function (k) { return 'g' + k; }).join(' ');
    var side = function (a, title, lines) { st.text(a, 'side', hd(title) + lines.map(function (l) { return li(l); }).join('')); };
    S.push({
      level: 'pro', id: 'point-cards', title: 'ポイントカードとロイヤルティの経済性', pillar: 'ロイヤルティ', file: 'point-cards.md',
      tag: 'ポイントはお客様には無料に感じられますが、小売業者には現実の<b>コスト</b>です。<b>データ</b>と来店増でそれを回収しなければなりません。',
      code: nt.code,
      html:
        I('wal', 40, 70, hd('よくある財布の中身') +
          '<div class="row"><span class="chip green">自社カード</span><span class="chip blue">共通ポイント</span><span class="chip purple">自社アプリ</span><span class="chip amber">薬局カード</span></div>' +
          li('自社プログラム: チェーン独自のカードやアプリ、独自ルール。') +
          li('共通プログラム: 多くのチェーンやサービスで使える共通のポイント。'), { w: 520, cls: 'card blue tretail-card' }) +
        I('t0', 40, 70, K.tile('会員売上', '¥' + (MEMBER_SALES / 1e9) + 'B', '年間'), { w: 160, cls: 'tretail-tile blue' }) +
        I('t1', 220, 70, K.tile('発行ポイント', M(ISSUED), pct(RATE) + ' (対売上)'), { w: 160, cls: 'tretail-tile purple' }) +
        I('t2', 400, 70, K.tile('利用ポイント', M(COST), pct(REDEEM) + ' 利用'), { w: 160, cls: 'tretail-tile red' }) +
        I('t3', 40, 186, K.tile('ブレイケージ', M(BREAK), '発行後に未使用'), { w: 250, cls: 'tretail-tile gray' }) +
        I('t4', 310, 186, K.tile('負債', '未使用残高', '利用・失効まで会員への債務'), { w: 250, cls: 'tretail-tile amber' }) +
        I('wax', X0 - 10, BASE, '', { w: 4 * DX, h: 2, cls: 'tretail-axis' }) +
        WF.map(function (w, k) {
          var lo = span[k][0], hi = span[k][1], x = X0 + k * DX;
          return I('w' + k, x, Math.round(BASE - hi * SC), '', { w: CW, h: Math.max(4, Math.round((hi - lo) * SC)), cls: 'tretail-col ' + w[2] }) +
            I('wv' + k, x - 10, Math.round(BASE - hi * SC) - 21, (w[1] < 0 ? '−' : '') + M(Math.abs(w[1])), { w: CW + 20, cls: 'tretail-val' }) +
            I('wl' + k, x - 10, BASE + 8, w[0], { w: CW + 20, cls: 'tretail-xl' });
        }).join('') +
        I('hold', 40, 70, hd('ホールドアウトテスト') +
          li('会員の5%を無作為に選び、3か月間オファーを<b>一切</b>出さない。') +
          li('他の会員と購買額を比べる。その差が本当の効果。') +
          li('会員はもともと多く買う。会員と非会員の比較は効果を過大評価する。', 'tretail-bad'), { w: 520, cls: 'card purple tretail-card' }) +
        SEG.map(function (s, k) {
          return I('g' + k, 40 + k * 132, 80, '<b>' + s[0] + '</b><small>' + pct(s[1]) + ' の会員</small><b>' + pct(s[2]) + '</b><small>売上シェア</small>', { w: 122, h: 110, cls: 'tretail-seg ' + s[3] });
        }).join('') +
        I('gx', 40, 210, hd('ID-POSデータでできること') +
          li('離反しそうな会員に、離れる前にオファー。') + li('品揃えの判断: 優良会員が買う商品は何か。'), { w: 520, cls: 'card green tretail-card' }) +
        I('appi', 40, 210, hd('APPIと信頼') + li('データの利用目的を示し、提携先と共有する前に同意を得る。') +
          li('カード情報並みに保護し、会員が利用状況を確認・停止できるように。'), { w: 520, cls: 'card red tretail-card' }) +
        I('side', 580, 56, '', { w: 204, cls: 'card gray tretail-side' }) +
        I('moral', 0, 392, '<span>ポイントはコスト。データとロイヤルティで回収する</span>', { w: 800, cls: 'moral tretail-moral' }),
      steps: [
        { line: at('h1', 'own', 'ex'), say: '日本ではほぼどのレジでも<b>ポイントカード</b>を聞かれます。買い物客は自社カードと共通ポイントを1つの財布やスマホに入れています。', run: function (a) {
          side(a, '2つの種類', ['自社型: データはすべてチェーンのもの。', '共通型(例: Ponta、d Point、Rakuten Point、V Point): 集客力は広いが、データは共有で手数料も発生。']);
          st.paint(a, 'wal side');
        }, wait: 4200 },
        { line: at('h2', 'rate'), say: 'Hikari Mart は<b>¥100ごとに1ポイント</b>(1%)を付与します。会員の購買額は年間 ' + '¥' + (MEMBER_SALES / 1e9) + 'B。つまり発行ポイントは ' + M(ISSUED) + ' 分です。', run: function (a) {
          side(a, '付与率', ['1%は小さく聞こえるが、店の利益は売上の数%しかないことが多い。', 'だからポイントは利益の大きな部分を食う。']);
          st.paint(a, 't0 t1 side');
        }, wait: 4200 },
        { line: at('issue'), say: 'ポイントの約 ' + pct(REDEEM) + ' がレジで使われます。年間 <b>' + M(COST) + '</b> の実コストです。', run: function (a) {
          side(a, 'ポイント利用', ['使われたポイントは店が負担する値引き。', 'ポイント2倍デーはコストを急増させる。']);
          st.paint(a, 't0 t1 t2 side');
        }, wait: 3800 },
        { line: at('brk'), say: '<b>ブレイケージ</b>(' + M(BREAK) + ')は使われないポイントです。利用か失効までは、未使用残高が会計上の<b>負債</b>になります。', run: function (a) {
          side(a, '会計', ['未使用ポイントは通常、負債として計上。', '自社での計上方法は経理チームに確認を。']);
          st.paint(a, 't0 t1 t2 t3 t4 side');
        }, wait: 4000 },
        { line: at('h3', 'lift', 'pl'), say: '価値は<b>来店の増加</b>です: ' + ('¥' + (LIFT_SALES / 1e9) + 'B') + ' の売上増で粗利 ' + M(LIFT_GM) + ' が生まれます。ポイント費用と運営費を引くと ' + M(NET) + ' が残ります。', run: function (a) {
          side(a, 'プログラムの損益', ['黒字だが薄い。', '前提を1つ変えれば赤字にもなりうる。']);
          st.paint(a, wf + ' side');
        }, wait: 4400 },
        { line: at('test'), say: 'その ' + ('¥' + (LIFT_SALES / 1e9) + 'B') + ' は本物でしょうか? 会員はもともと多く買います。本当の効果がわかるのは<b>ホールドアウトテスト</b>だけです。', run: function (a) {
          side(a, '正直に測る', ['ホールドアウト: オファーなしの無作為グループ。', '効果は1つの数字でなく幅で報告。']);
          st.paint(a, 'hold side');
        }, wait: 4000 },
        { line: at('h4', 'seg'), say: '<b>ID-POS</b>データは購買を会員に結びつけます。ここでは会員の ' + pct(SEG[0][1]) + ' が会員売上の ' + pct(SEG[0][2]) + ' を占めています。', run: function (a) {
          side(a, 'セグメント', ['最新購買日・頻度・金額(RFM)で会員を分類。', '離反しそうな会員に再来店の理由を。']);
          st.paint(a, segs + ' gx side');
        }, wait: 4200 },
        { line: at('appi'), say: 'これは日本のAPPIにおける<b>個人情報</b>です。目的を明示し、提携先と共有する前に同意を得て、しっかり保護します。', run: function (a) {
          side(a, '信頼', ['データ漏えいの損失はプログラムの稼ぎを上回る。', '一般的な教育であり、法的助言ではありません。']);
          st.paint(a, segs + ' appi side');
        }, wait: 4000 },
        { line: at('take'), say: 'ポイントは現実の<b>コスト</b>です。回収できるのは来店増と上手なデータ活用だけなので、両方を正直に測りましょう。', run: function (a) {
          side(a, 'まとめ', ['付与率、利用率、ブレイケージを把握する。', 'ホールドアウトで効果を証明する。']);
          st.paint(a, wf + ' side moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'point-cards': {
        facts: [['付与率', '購買額あたりの付与ポイント。¥100ごとに1ポイントなら1%。'],
          ['利用率', '発行ポイントのうち使われる割合。使われたポイントは実質的な値引き。'],
          ['ブレイケージ', '発行されたが使われないポイント(失効・忘れ)。'],
          ['ID-POS (ID付きPOS)', '会員IDにひもづく売上データ。ポイント制度の主要なデータ資産。'],
          ['ホールドアウト群', '本当の効果を測るため、オファー対象から外す無作為の会員群。']],
        pitfalls: ['会員売上をすべてプログラムの効果とみなす。', '粗利増を測らずにポイント2倍デーを実施する。',
          '明確な同意なしに会員データを提携先と共有する(APPI)。', '未使用ポイントの負債を忘れる。'],
        uses: ['ロイヤルティプログラムの損益の設計・レビュー。', '離反しそうな会員へのターゲットオファー。', '共通ポイントに参加するかどうかの判断。'],
        interview: [{ q: 'ロイヤルティ担当者が「会員は非会員の2倍買うので、プログラムで売上が2倍になる」と言います。何が間違っていますか?',
          a: '選択バイアスです。よく買う人ほど入会します。プログラムの効果は、似た会員同士でプログラムの有無による差であり、無作為のホールドアウト群で測ります。' }]
      }
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);
})();
