/* Retail track: Intermediate lessons (level 'mid'): POS and the store systems map (sample architecture),
 * inventory and replenishment, store KPIs. Uses the kit window.TRETAIL from core.js.
 * Notes lines are found by fixed keys (at('key')), so translations never break the lookup.
 * Every step paints its full end state; every number on stage comes from the fixed data below, with
 * checks that throw if it drifts. Every class and id starts with tretail- (CSS: intermediate.css).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.TRETAIL;
  var yen = K.yen, pct = K.pct, sum = K.sum, range = K.range, hd = K.hd, li = K.li, jp = K.jp;
  var S = [];

  /* ======================= 1. POS and the store systems map ======================= */
  (function () {
    var st = K.stage('tretail-m1-');
    var I = st.I;
    var nt = K.notes('pos-systems', [
      ['h1', '# レジでの1回の販売'],
      ['scan', '1. スキャン: POS が JAN コードを読む'],
      ['look', '2. 商品マスタで品名と価格を検索'],
      ['pay', '3. 支払: 現金、カード、IC カード、QR コード'],
      ['log', '4. 取引ログを書き込む (レシートを印刷)'],
      ['', ''],
      ['h2', '# システム全体図 (構成例)'],
      ['store', '店舗: POS → 店舗バックオフィス'],
      ['md', '本部 MD: 商品・価格マスタ、発注'],
      ['edi', '仕入先は EDI 経由 · DC / WMS が店舗へ配送'],
      ['dwh', 'データウェアハウス / BI: 全販売・全店舗'],
      ['crm', 'CRM / ポイント: レシートに会員 ID = ID-POS'],
      ['ec', 'EC / OMS: 店舗と在庫を共有'],
      ['', ''],
      ['take', '→ 1回の販売が全システムに届く: マスタデータが鍵']
    ]);
    var at = nt.at;
    /* basket: [item, JAN, unit price (tax incl.), qty] */
    var BASKET = [['おにぎり 鮭', '4901234500012', 160, 2], ['緑茶 500 ml', '4901234500029', 140, 1]];
    var TOTAL = sum(BASKET.map(function (b) { return b[2] * b[3]; }));
    var UNITS = sum(BASKET.map(function (b) { return b[3]; }));
    if (TOTAL !== 460 || UNITS !== 3) throw new Error('pos-systems: data');
    /* till flow */
    var FLOW = [['スキャン', 'JAN コード', 'blue'], ['商品マスタ', '品名 · 価格', 'purple'], ['支払', 'IC カード', 'green'], ['取引ログ', 'receipt', 'amber']];
    var fx = function (k) { return 16 + k * 196; };
    var flow = range(4).map(function (k) { return 'f' + k; }).join(' ');
    var fw = range(3).map(function (k) { return 'fw' + k; }).join(' ');
    /* systems map: [key, name, sub, x, y, tone] */
    var SYS = [['pos', 'POS レジ', 'スキャン · 支払 · 記録', 20, 92, 'blue'], ['bo', '店舗バックオフィス', '店舗サーバー', 20, 212, 'blue'],
      ['mdm', '本部 MD', '商品・価格マスタ', 292, 52, 'purple'], ['erp', 'ERP / 会計', '売上・原価・買掛金', 292, 132, 'gray'],
      ['dwh', 'データウェアハウス / BI', '全販売・全店舗', 292, 212, 'green'], ['crm', 'CRM / ポイント', '会員 · ID-POS', 292, 292, 'amber'],
      ['sup', '仕入先', 'EDI で発注', 566, 52, 'red'], ['dc', 'DC / WMS', 'ピッキング・店舗出荷', 566, 132, 'gray'], ['ecm', 'EC / OMS', 'ネット注文', 566, 212, 'purple']];
    var SW = 200, SH = 56;
    var box = {}; SYS.forEach(function (s) { box[s[0]] = { x: s[3], y: s[4] }; });
    var mid = function (k, side) {
      var b = box[k];
      if (side === 'r') return [b.x + SW, b.y + SH / 2];
      if (side === 'l') return [b.x, b.y + SH / 2];
      if (side === 'b') return [b.x + SW / 2, b.y + SH];
      return [b.x + SW / 2, b.y];
    };
    var ln = function (p, q) { return 'M ' + p[0] + ' ' + p[1] + ' L ' + q[0] + ' ' + q[1]; };
    /* links: [key, from, side, to, side] */
    var LINKS = [['l0', 'pos', 'b', 'bo', 't'], ['l1', 'bo', 'r', 'mdm', 'l'], ['l2', 'bo', 'r', 'dwh', 'l'], ['l3', 'pos', 'r', 'crm', 'l'],
      ['l4', 'mdm', 'r', 'sup', 'l'], ['l5', 'mdm', 'r', 'dc', 'l'], ['l6', 'mdm', 'b', 'erp', 't'], ['l7', 'ecm', 'l', 'dwh', 'r'], ['l8', 'dc', 'b', 'ecm', 't']];
    var sys = function (keys) { return keys.split(' ').map(function (k) { return 's' + k; }).join(' '); };
    var lks = function (n) { return LINKS.slice(0, n).map(function (l) { return l[0]; }).join(' '); };
    var ALLSYS = sys(SYS.map(function (s) { return s[0]; }).join(' '));
    var note = function (a, html) { st.text(a, 'note', html); };
    var pk = function (a, from, to, label, d) { a.later(d || 0, function () { a.send(st.id('s' + from), st.id('s' + to), label); }); };
    S.push({
      level: 'mid', id: 'pos-systems', title: 'POS と店舗システム全体図', pillar: 'システム', file: 'pos-systems.md',
      tag: 'レジでの1回の「ピッ」が、社内の<b>すべてのシステム</b>にデータを送ります。',
      code: nt.code,
      html:
        LL.svg(range(3).map(function (k) { return st.W('fw' + k, 'M ' + (fx(k) + 170 + 3) + ' 86 L ' + (fx(k + 1) - 4) + ' 86', {}); }).join('') +
          LINKS.map(function (l) { return st.W(l[0], ln(mid(l[1], l[2]), mid(l[3], l[4])), { marker: 'none' }); }).join('')) +
        FLOW.map(function (f, k) { return I('f' + k, fx(k), 56, K.node((k + 1) + ' · ' + f[0], f[1]), { w: 170, h: 60, cls: 'tretail-node ' + f[2] }); }).join('') +
        I('basket', 16, 150, hd('買い物かご') + BASKET.map(function (b) {
          return '<div class="field"><i>' + b[0] + ' ×' + b[3] + '</i><b>' + yen(b[2] * b[3]) + '</b></div>';
        }).join('') + '<div class="field"><i>合計 · 税込</i><b>' + yen(TOTAL) + '</b></div>', { w: 250, cls: 'card blue tretail-card' }) +
        I('master', 280, 150, hd('商品マスタ検索') + BASKET.map(function (b) {
          return li('<span class="tretail-mcode">' + b[1] + '</span><br>→ ' + b[0] + ' · ' + yen(b[2]));
        }).join(''), { w: 240, cls: 'card purple tretail-card' }) +
        I('tlog', 534, 150, hd('取引ログ') +
          '<div class="tretail-mlog">店舗 0142 · レジ 2 · 07:42<br>3 行 · ' + UNITS + ' 点 · ' + yen(TOTAL) + '<br>支払: IC カード · 会員: 8812…</div>', { w: 250, cls: 'card amber tretail-card' }) +
        SYS.map(function (s) { return I('s' + s[0], s[3], s[4], K.node(s[1], s[2]), { w: SW, h: SH, cls: 'tretail-node ' + s[5] }); }).join('') +
        I('lay0', 20, 52, '店舗', { w: 200, cls: 'tretail-cap' }) +
        I('lay1', 20, 280, '中央に本部、右に取引先', { w: 250, cls: 'tretail-cap' }) +
        I('note', 16, 332, '', { w: 768, cls: 'card gray tretail-card' }) +
        I('side', 566, 292, '', { w: 218, cls: 'tretail-tag gray' }) +
        I('moral', 0, 392, '<span>1回の販売が全システムに届く: マスタデータが鍵</span>', { w: 800, cls: 'moral tretail-moral' }),
      steps: [
        { line: at('h1', 'scan'), say: 'お客様が ' + UNITS + ' 点の商品をレジに持ってきます。<b>POS</b> (販売時点情報管理) が各商品の JAN バーコードを読み取ります。', run: function (a) {
          note(a, li('スキャナーが読むのは番号だけ。それ以外の情報はすべて背後のシステムから来ます。'));
          st.paint(a, flow + ' ' + fw + ' basket note');
          st.mark(a, flow, 'f0', 'tretail-on');
        }, wait: 3600 },
        { line: at('look'), say: 'POS は各コードを<b>商品マスタ</b>で検索し、品名と本日の価格を取得します。', run: function (a) {
          note(a, li('マスタが間違っていれば、チェーン中のすべてのレジが誤った価格で会計します。<b>マスタデータ</b>は極めて重要です。'));
          st.paint(a, flow + ' ' + fw + ' basket master note');
          st.mark(a, flow, 'f1', 'tretail-on');
          a.send(st.id('basket'), st.id('master'), 'JAN');
        }, wait: 3800 },
        { line: at('pay'), say: 'お客様は ' + yen(TOTAL) + ' を<b>IC カード</b>で支払い、ポイントカードも提示します。どちらもレジで読み取ります。', run: function (a) {
          note(a, li('日本では現金、クレジットカード、交通系 IC カード、QR コード決済など多くの支払手段が併用されています。'));
          st.paint(a, flow + ' ' + fw + ' basket master note');
          st.mark(a, flow, 'f2', 'tretail-on');
        }, wait: 3600 },
        { line: at('log'), say: 'POS は<b>取引ログ</b>を書き込みます: 店舗、レジ、時刻、商品、支払、会員 ID。この記録が他のすべての元になります。', run: function (a) {
          note(a, li('買い物1回 = 取引1件。繁盛店では1日に数千件になります。'));
          st.paint(a, flow + ' ' + fw + ' basket master tlog note');
          st.mark(a, flow, 'f3', 'tretail-on');
          a.send(st.id('master'), st.id('tlog'), 'log');
        }, wait: 3800 },
        { line: at('h2', 'store'), say: '視点を広げましょう。<b>店舗</b>では、POS レジがログを店舗バックオフィス (ストアサーバー) に送ります。', run: function (a) {
          st.text(a, 'side', '店舗層: レジ + バックオフィス');
          st.paint(a, sys('pos bo') + ' l0 lay0 side');
          pk(a, 'pos', 'bo', '売上');
        }, wait: 3600 },
        { line: at('md'), say: '本部では<b>MD システム</b>が商品・価格マスタを管理し、店舗の発注と売上を受け取ります。', run: function (a) {
          st.text(a, 'side', '価格は下りへ、売上と発注は上りへ');
          st.paint(a, sys('pos bo mdm erp') + ' ' + lks(2) + ' l6 lay0 side');
          pk(a, 'bo', 'mdm', '発注'); pk(a, 'mdm', 'bo', '価格', 500); pk(a, 'mdm', 'erp', '¥', 900);
        }, wait: 3800 },
        { line: at('edi'), say: '発注は <b>EDI で仕入先</b>へ送られ (電子データ交換)、<b>DC</b> が商品をピッキングして店舗へ出荷します。', run: function (a) {
          st.text(a, 'side', 'EDI: 電話や FAX ではなくデータで発注');
          st.paint(a, sys('pos bo mdm erp sup dc') + ' l0 l1 l4 l5 l6 lay0 side');
          pk(a, 'mdm', 'sup', 'EDI 発注'); pk(a, 'mdm', 'dc', '出荷指示', 600);
        }, wait: 3800 },
        { line: at('dwh', 'crm', 'ec'), say: 'すべての販売は<b>データウェアハウス</b>に集まり、会員 ID が買い物とお客様を結び付けます (<b>ID-POS</b>)。EC サイトも同じ在庫を共有します。', run: function (a) {
          st.text(a, 'side', '同じデータを多用途に: レポート、予測、ポイント');
          st.paint(a, ALLSYS + ' ' + lks(9) + ' lay0 lay1 side');
          pk(a, 'bo', 'dwh', '売上'); pk(a, 'pos', 'crm', '会員', 400); pk(a, 'ecm', 'dwh', 'Web', 800);
        }, wait: 4200 },
        { line: at('take'), say: '1回の「ピッ」が全システムに届きます。<b>マスタデータ</b>とインターフェースを正しく整えれば、残りはうまく回ります。', run: function (a) {
          st.text(a, 'side', 'マスタデータの品質が土台');
          st.paint(a, ALLSYS + ' ' + lks(9) + ' lay0 lay1 side moral');
        }, wait: 3600 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'pos-systems': {
        facts: [['POS', '販売時点情報管理。スキャン、価格付け、支払受付、販売記録を行うレジシステムです。'],
          ['商品マスタ', 'SKU ごとに1レコード: コード、品名、価格、税率、仕入先、分類。'],
          ['EDI', '電子データ交換。発注書・納品書・請求書を企業間でデータとしてやり取りします。'],
          ['ID-POS (ID付きPOS)', '会員 ID と紐付いた POS データ。誰が何をいつ買ったかが継続的にわかります。'],
          ['WMS / OMS', '倉庫管理システム / 受注管理システム (EC 注文、フルフィルメント)。']],
        pitfalls: ['検証済みのスケジュールなしにマスタの価格を変更すること。翌朝すべてのレジで価格が誤ります。',
          '明確なデータフローを作らず、システム同士を個別に直結すること。',
          'ストアサーバーの障害。レジはオフラインで販売を続け、後でログを送る必要があります。'],
        uses: ['POS や ERP の刷新前の現行システムの整理。', '価格エラーの原因となったマスタ変更の追跡。',
          '売上レポート用のデータウェアハウス連携の設計。'],
        interview: [{ q: '今朝、300 店舗で価格が誤っています。まずどこを調べますか？',
          a: '本部の商品・価格マスタと直近の変更バッチ (何が変わり、いつ送信されたか)、次に店舗側でのそのバッチの受信状況です。1つのマスタが全レジに配信されるので、1つの誤った変更が全店に現れます。' }]
      }
    });
  })();

  /* ======================= 2. Inventory and replenishment ======================= */
  (function () {
    var st = K.stage('tretail-m2-');
    var I = st.I;
    var nt = K.notes('replenishment', [
      ['h1', '# 在庫と補充'],
      ['in', '予測 1日12個 · リードタイム 3日 · 1ケース 60個'],
      ['rop', '発注点 = リードタイム中の需要 + 安全在庫'],
      ['calc', '         = 12 × 3 + 14 = 50'],
      ['', ''],
      ['h2', '# ある商品の10日間'],
      ['run', '在庫 ≤ 50 → 60個発注 → 3日後に入荷'],
      ['spike', '需要急増・安全在庫なし → 欠品 (stockout)'],
      ['safe', '同じ急増・安全在庫 14 → 棚は空にならない'],
      ['cost', '安全の代償: 平均在庫が増える'],
      ['', ''],
      ['h3', '# 帳簿在庫と実在庫'],
      ['phantom', 'システム上 23、棚には 19 → 発注が遅れる'],
      ['jp', '発注 hacchū · order · 在庫 zaiko · stock · 欠品 keppin · stockout'],
      ['', ''],
      ['take', '→ 適時に発注し、余裕を持ち、記録を正しく']
    ]);
    var at = nt.at;
    var FORECAST = 12, LEAD = 3, SAFETY = 14, CASE = 60, START = 70;
    var ROP = FORECAST * LEAD + SAFETY;
    /* simulate: order at end of day d when stock <= rop and nothing on order; it arrives at the start of day d + LEAD */
    var simulate = function (sales, rop) {
      var stock = START, due = {}, open = false, out = [], orders = [], arrivals = [], lost = 0;
      sales.forEach(function (s, d) {
        if (due[d]) { stock += due[d]; open = false; arrivals.push(d); }
        var sold = Math.min(stock, s); lost += s - sold; stock -= sold;
        if (stock <= rop && !open) { due[d + LEAD] = CASE; open = true; orders.push(d); }
        out.push(stock);
      });
      return { end: out, orders: orders, arrivals: arrivals, lost: lost, avg: sum(out) / out.length, min: Math.min.apply(null, out) };
    };
    var NORMAL = [11, 14, 12, 9, 13, 15, 12, 10, 16, 13];
    var SPIKE = [11, 14, 20, 22, 13, 15, 12, 10, 16, 13];
    var A = simulate(NORMAL, ROP), B = simulate(SPIKE, FORECAST * LEAD), C = simulate(SPIKE, ROP);
    var BOOK = 23, PHYS = 19;
    if (ROP !== 50 || A.end.join() !== '59,45,33,24,71,56,44,34,18,65' || A.min !== 18 ||
      B.end.join() !== '59,45,25,3,0,45,33,23,7,54' || B.lost !== 10 || C.lost !== 0 || C.min !== 3 ||
      B.avg !== 29.4 || C.avg !== 41.4 || BOOK - PHYS !== 4) throw new Error('replenishment: data');
    var SC = [A, B, C], ROPS = [ROP, FORECAST * LEAD, ROP], TONE = ['blue', 'red', 'green'];
    /* chart geometry */
    var BASE = 296, PX = 2.4, X0 = 70, DX = 46, BW = 30;
    var yAt = function (v) { return Math.round(BASE - v * PX); };
    var bars = function (s, n) { return range(n === undefined ? 10 : n).map(function (d) { return 'b' + s + '_' + d; }).join(' '); };
    var marks = function (s) {
      return SC[s].orders.map(function (d) { return 'o' + s + '_' + d; }).concat(SC[s].arrivals.map(function (d) { return 'r' + s + '_' + d; })).join(' ');
    };
    var axis = 'axis ' + range(10).map(function (d) { return 'x' + d; }).join(' ');
    var side = function (a, title, lines) { st.text(a, 'side', hd(title) + lines.map(function (l) { return li(l); }).join('')); };
    S.push({
      level: 'mid', id: 'replenishment', title: '在庫と補充', pillar: '在庫', file: 'replenishment.md',
      tag: '棚が空になる<b>前</b>に発注します。発注点と少しの安全在庫で、ほとんどは解決します。',
      code: nt.code,
      html:
        I('t0', 30, 70, K.tile('予測', FORECAST + ' / 日'), { w: 160, cls: 'tretail-tile blue' }) +
        I('t1', 210, 70, K.tile('リードタイム', LEAD + ' 日'), { w: 160, cls: 'tretail-tile purple' }) +
        I('t2', 390, 70, K.tile('ケース入数', CASE + ' 個'), { w: 160, cls: 'tretail-tile gray' }) +
        I('rop', 30, 180, K.tile('発注点', ROP + ' 個', FORECAST + ' × ' + LEAD + ' + 安全在庫 ' + SAFETY), { w: 520, cls: 'tretail-tile green' }) +
        I('axis', X0 - 10, BASE, '', { w: 10 * DX + 4, h: 2, cls: 'tretail-axis' }) +
        range(10).map(function (d) { return I('x' + d, X0 + d * DX - 6, BASE + 6, 'D' + (d + 1), { w: BW + 12, cls: 'tretail-xl' }); }).join('') +
        I('rl0', X0 - 10, yAt(ROP), '<span>発注点 ' + ROP + '</span>', { w: 10 * DX + 4, cls: 'tretail-mrop' }) +
        I('rl1', X0 - 10, yAt(FORECAST * LEAD), '<span>発注点 ' + (FORECAST * LEAD) + '</span>', { w: 10 * DX + 4, cls: 'tretail-mrop red' }) +
        SC.map(function (sc, s) {
          return sc.end.map(function (v, d) {
            return I('b' + s + '_' + d, X0 + d * DX, yAt(v), '<span>' + v + '</span>', { w: BW, h: Math.max(3, BASE - yAt(v)), cls: 'tretail-col tretail-mbar ' + (v === 0 ? 'red' : TONE[s]) });
          }).join('') +
            sc.orders.map(function (d) { return I('o' + s + '_' + d, X0 + d * DX - 8, 46, '発注', { w: BW + 16, cls: 'tretail-mflag amber' }); }).join('') +
            sc.arrivals.map(function (d) { return I('r' + s + '_' + d, X0 + d * DX - 8, 46, '+' + CASE, { w: BW + 16, cls: 'tretail-mflag green' }); }).join('');
        }).join('') +
        I('side', 600, 56, '', { w: 184, cls: 'card gray tretail-side' }) +
        I('a0', 30, 70, K.tile('平均在庫 · 安全在庫なし', String(B.avg), '機会損失 ' + B.lost), { w: 250, cls: 'tretail-tile red' }) +
        I('a1', 300, 70, K.tile('平均在庫 · 安全在庫 14', String(C.avg), '機会損失 ' + C.lost), { w: 250, cls: 'tretail-tile green' }) +
        I('p0', 30, 180, K.tile('帳簿在庫 (システム)', String(BOOK)), { w: 250, cls: 'tretail-tile purple' }) +
        I('p1', 300, 180, K.tile('実在庫 (棚)', String(PHYS), (BOOK - PHYS) + ' 個不足'), { w: 250, cls: 'tretail-tile red' }) +
        I('moral', 0, 392, '<span>適時に発注し、余裕を持ち、記録を正しく</span>', { w: 800, cls: 'moral tretail-moral' }),
      steps: [
        { line: at('h1', 'in'), say: '棚の1商品: 1日に約 <b>' + FORECAST + ' 個</b>売れる見込みで、発注から入荷まで <b>' + LEAD + ' 日</b>かかります。', run: function (a) {
          side(a, '問い', ['いつ、いくつ発注するか？', '遅すぎれば欠品、早すぎれば資金が在庫に眠ります。']);
          st.paint(a, 't0 t1 t2 side');
        }, wait: 3600 },
        { line: at('rop', 'calc'), say: '<b>発注点</b> = リードタイム中の販売数 (' + FORECAST + ' × ' + LEAD + ' = ' + (FORECAST * LEAD) + ') + <b>安全在庫</b> (' + SAFETY + '): ' + ROP + '。', run: function (a) {
          side(a, '発注点', ['在庫が ' + ROP + 'まで減ったら1ケース発注します。', '安全在庫は、予測が低すぎた分をカバーします。']);
          st.paint(a, 't0 t1 t2 rop side');
        }, wait: 3800 },
        { line: at('h2', 'run'), say: '1〜4日目: 在庫は ' + A.end[1] + ' (2日目) まで下がって発注点を割るので、<b>発注 ' + CASE + '</b>。', run: function (a) {
          side(a, '通常の週', ['日ごとの閉店時在庫。', '発注日 ' + (A.orders[0] + 1) + '、入荷予定日 ' + (A.arrivals[0] + 1) + '。']);
          st.paint(a, axis + ' rl0 ' + bars(0, 4) + ' o0_1 side');
        }, wait: 3800 },
        { line: at('run'), say: 'ケースは ' + (A.arrivals[0] + 1) + ' 日目に届き、サイクルが繰り返されます。最低在庫は <b>' + A.min + '</b>。余裕分はほとんど使われていません。', run: function (a) {
          side(a, '通常の週', ['10日間で発注は2回。', '最低在庫 ' + A.min + '、欠品なし。']);
          st.paint(a, axis + ' rl0 ' + bars(0) + ' ' + marks(0) + ' side');
        }, wait: 3800 },
        { line: at('spike'), say: '次は売れ行きの良い週: 販売数が ' + SPIKE[2] + ' と ' + SPIKE[3] + 'に急増。<b>安全在庫なし</b> (発注点 ' + (FORECAST * LEAD) + ') では5日目に棚が空になり、 ' + B.lost + ' 個の販売機会を失います。', run: function (a) {
          side(a, '急増・余裕なし', ['発注が遅すぎた · 発注日 ' + (B.orders[0] + 1) + '。', '販売機会ロス: <b>' + B.lost + '</b> 個 (欠品 keppin)。']);
          st.paint(a, axis + ' rl1 ' + bars(1) + ' ' + marks(1) + ' side');
          a.flash(st.id('b1_4'));
        }, wait: 4200 },
        { line: at('safe'), say: '同じ急増でも、発注点を ' + ROP + 'にすると棚は ' + C.min + ' まで減りますが<b>空になりません</b>。安全在庫が役目を果たしました。', run: function (a) {
          side(a, '急増・余裕あり', ['最低在庫 ' + C.min + '。', '販売機会ロス: <b>' + C.lost + '</b>。']);
          st.paint(a, axis + ' rl0 ' + bars(2) + ' ' + marks(2) + ' side');
        }, wait: 4000 },
        { line: at('cost'), say: '代償: 平均在庫は <b>' + C.avg + '</b> 個 (安全在庫なしなら ' + B.avg + ')。在庫に眠る資金、売場スペース、廃棄リスクが増えます。', run: function (a) {
          side(a, 'トレードオフ', ['余裕の大きさは経営判断です: サービスレベル対在庫コスト。', '賞味期限の短い生鮮食品は余裕を小さくします。']);
          st.paint(a, 'a0 a1 side');
        }, wait: 4000 },
        { line: at('h3', 'phantom', 'jp'), say: 'これはすべて<b>帳簿在庫</b>が正しい前提です。システム上は ' + BOOK + ' 個あるのに実際は ' + PHYS + ' 個しかなければ、発注は遅れます。', run: function (a) {
          side(a, '幽霊在庫', ['盗難、破損、スキャンミスで記録がずれていきます。', '定期的な棚卸 (棚卸 tanaoroshi) で帳簿を正します。']);
          st.paint(a, 'a0 a1 p0 p1 side');
        }, wait: 4000 },
        { line: at('take'), say: '適時に発注し、適切な余裕を持ち、記録を正しく保つ。これが<b>補充</b>のほぼすべてです。', run: function (a) {
          side(a, '日本語の用語', [jp('発注', 'hacchū', '発注'), jp('在庫', 'zaiko', 'stock'), jp('欠品', 'keppin', 'stockout')]);
          st.paint(a, axis + ' rl0 ' + bars(2) + ' ' + marks(2) + ' side moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'replenishment': {
        facts: [['発注点 (ROP)', 'リードタイム中の需要 + 安全在庫。在庫がここまで減ったら発注します。'],
          ['リードタイム', '発注してから棚に並ぶまでの日数。'],
          ['安全在庫', '予測を上回る需要やリードタイムに備える余裕分。'],
          ['帳簿在庫と実在庫', 'システム上の数と実際に数えた数。差はロスか誤りです。'],
          ['棚卸 (tanaoroshi)', '実在庫を数えて帳簿を修正する作業。']],
        pitfalls: ['全商品で同じ安全在庫にすること。売れ筋と死に筋では必要な余裕が違います。',
          '何か月も棚卸していない帳簿在庫を信じること (幽霊在庫)。',
          'ケース入数や最低発注量を無視すること。必要以上の発注を強いられます。'],
        uses: ['スーパーやドラッグストアの定番品の自動補充。', '店舗グループごとの DC 在庫水準の設定。',
          '欠品が多い商品とその理由の分析。'],
        interview: [{ q: '日販 12、リードタイム 3日、安全在庫 14。発注点はいくつ？リードタイムが 5日になったらどう変わりますか？',
          a: 'ROP = 12 × 3 + 14 = 50。リードタイム 5日なら 12 × 5 + 14 = 74。リードタイムが長いほど発注点は高くなります (通常は安全在庫も増えます)。' }]
      }
    });
  })();

  /* ======================= 3. Store KPIs ======================= */
  (function () {
    var st = K.stage('tretail-m3-');
    var I = st.I;
    var nt = K.notes('store-kpis', [
      ['h1', '# 店舗 KPI · Hikari Mart Kita (1年間)'],
      ['prof', '売上 ¥360M · 400 m² · 粗利率 30% · 在庫 ¥24M (原価)'],
      ['', ''],
      ['spsm', 'm² 当たり売上 = 売上 ÷ 売場面積'],
      ['st', '消化率 = 販売数 ÷ 入荷数'],
      ['shrink', 'ロス = 帳簿在庫 − 実在庫'],
      ['turn', '在庫回転率 = 売上原価 ÷ 平均在庫 (原価)'],
      ['gmroi', 'GMROI = 粗利 ÷ 平均在庫 (原価)'],
      ['', ''],
      ['h2', '# KPI ツリー'],
      ['tree', '売上 = 客数 × 客単価'],
      ['', ''],
      ['take', '→ KPI は単独でなく組み合わせて読む']
    ]);
    var at = nt.at;
    var SALES = 360000000, AREA = 400, GMR = 0.3, INV = 24000000;
    var GM = SALES * GMR, COGS = SALES - GM;
    var SPSM = SALES / AREA, B_SALES = 248000000, B_SPSM = B_SALES / AREA;
    var RECV = 1200, SOLD = 900, STR = SOLD / RECV;
    var BOOKV = 25800000, PHYSV = 24000000, SHRINK = BOOKV - PHYSV, SHR = SHRINK / SALES;
    var TURN = COGS / INV, DAYS = Math.round(365 / TURN), GMROI = GM / INV, INV2 = 36000000, GMROI2 = GM / INV2;
    var OPEN = 360, CUST = 1250, BASKET = 800, DAY = CUST * BASKET;
    if (GM !== 108000000 || COGS !== 252000000 || SPSM !== 900000 || B_SPSM !== 620000 || STR !== 0.75 || SHRINK !== 1800000 ||
      pct(SHR, 1) !== '0.5%' || TURN !== 10.5 || DAYS !== 35 || GMROI !== 4.5 || GMROI2 !== 3 || DAY * OPEN !== SALES) throw new Error('store-kpis: data');
    var M = function (n) { return '¥' + (n / 1000000) + 'M'; };
    /* scoreboard rows: [key, label, value] */
    var BOARD = [['k0', 'm² 当たり売上', yen(SPSM)], ['k1', '消化率', pct(STR)], ['k2', 'ロス', pct(SHR, 1) + ' (対売上)'],
      ['k3', '在庫回転率', TURN + '× · ' + DAYS + ' 日'], ['k4', 'GMROI', String(GMROI)]];
    var board = function (n) { return 'bhd ' + BOARD.slice(0, n).map(function (b) { return b[0]; }).join(' '); };
    var note = function (a, html) { st.text(a, 'note', html); };
    var BW = 0.0004; /* px per yen for the m² bars */
    S.push({
      level: 'mid', id: 'store-kpis', title: '押さえるべき店舗KPI', pillar: 'KPI', file: 'store-kpis.md',
      tag: '5つの数字で、店舗の<b>売場</b>・<b>在庫</b>・<b>棚</b>がどれだけ効率よく働いているかがわかります。',
      code: nt.code,
      html:
        I('i0', 20, 56, K.tile('売上 · 年間', M(SALES)), { w: 128, cls: 'tretail-tile blue' }) +
        I('i1', 158, 56, K.tile('売場', AREA + ' m²'), { w: 128, cls: 'tretail-tile gray' }) +
        I('i2', 296, 56, K.tile('粗利益', M(GM), pct(GMR)), { w: 128, cls: 'tretail-tile green' }) +
        I('i3', 434, 56, K.tile('在庫（原価）', M(INV)), { w: 128, cls: 'tretail-tile purple' }) +
        /* sales per m² */
        I('qcap', 20, 150, 'm²あたり年間売上', { w: 540, cls: 'tretail-cap' }) +
        I('qa', 20, 176, 'Kita', { w: 60, h: 34, cls: 'tretail-blab' }) +
        I('qb', 90, 176, '<span>' + yen(SPSM) + '</span>', { w: Math.round(SPSM * BW), h: 34, cls: 'tretail-bar green' }) +
        I('qc', 20, 220, 'Store B', { w: 60, h: 34, cls: 'tretail-blab' }) +
        I('qd', 90, 220, '<span>' + yen(B_SPSM) + '</span>', { w: Math.round(B_SPSM * BW), h: 34, cls: 'tretail-bar amber' }) +
        /* sell-through */
        I('scap', 20, 150, '夏ギフト: 入荷 ' + RECV + '、販売 ' + SOLD, { w: 540, cls: 'tretail-cap' }) +
        I('sbg', 20, 180, '', { w: 520, h: 40, cls: 'tretail-bar gray' }) +
        I('sfg', 20, 180, '<span>' + pct(STR) + ' 販売</span>', { w: Math.round(520 * STR), h: 40, cls: 'tretail-bar blue' }) +
        I('slft', 20 + Math.round(520 * STR) + 8, 228, (RECV - SOLD) + ' 残り → 値下げか返品', { w: 220, cls: 'tretail-cap' }) +
        /* shrink */
        I('hcap', 20, 150, '棚卸後の在庫（原価）', { w: 540, cls: 'tretail-cap' }) +
        I('ha', 20, 176, '帳簿', { w: 70, h: 34, cls: 'tretail-blab' }) +
        I('hb', 100, 176, '<span>' + M(BOOKV) + '</span>', { w: Math.round(BOOKV / 80000), h: 34, cls: 'tretail-bar purple' }) +
        I('hc', 20, 220, '実地', { w: 70, h: 34, cls: 'tretail-blab' }) +
        I('hd', 100, 220, '<span>' + M(PHYSV) + '</span>', { w: Math.round(PHYSV / 80000), h: 34, cls: 'tretail-bar blue' }) +
        I('he', 100 + Math.round(PHYSV / 80000) + 2, 220, '', { w: Math.round(SHRINK / 80000) - 2, h: 34, cls: 'tretail-bar red' }) +
        I('hf', 100 + Math.round(BOOKV / 80000) + 10, 226, '← ' + M(SHRINK) + ' 個不足', { w: 150, cls: 'tretail-cap' }) +
        /* turnover and GMROI */
        I('tq', 20, 150, K.tile('在庫回転率', TURN + '×', M(COGS) + ' ÷ ' + M(INV) + ' · 約 ' + DAYS + ' 日分の在庫'), { w: 540, cls: 'tretail-tile blue' }) +
        I('gq', 20, 232, K.tile('GMROI', String(GMROI), M(GM) + ' ÷ ' + M(INV) + ' · 在庫 ¥1 あたり ¥' + GMROI + ' / 年'), { w: 260, cls: 'tretail-tile green' }) +
        I('gr', 300, 232, K.tile('同じ粗利で在庫 ' + M(INV2), String(GMROI2), '在庫過多でGMROIが低下'), { w: 260, cls: 'tretail-tile red' }) +
        /* KPI tree */
        I('tr0', 200, 150, K.node('1日の売上', yen(DAY)), { w: 180, h: 56, cls: 'tretail-node blue' }) +
        I('tr1', 60, 250, K.node('客数', CUST + ' / 日'), { w: 180, h: 56, cls: 'tretail-node purple' }) +
        I('tr2', 340, 250, K.node('客単価', yen(BASKET)), { w: 180, h: 56, cls: 'tretail-node amber' }) +
        LL.svg(st.W('tw0', 'M 270 208 L 160 246', { marker: 'none' }) + st.W('tw1', 'M 310 208 L 420 246', { marker: 'none' })) +
        I('trx', 250, 224, '×', { w: 80, cls: 'tretail-val' }) +
        I('bhd', 586, 56, 'KPIボード', { w: 198, cls: 'tretail-cap' }) +
        BOARD.map(function (b, k) { return I(b[0], 586, 80 + k * 50, '<small>' + b[1] + '</small><b>' + b[2] + '</b>', { w: 198, cls: 'tretail-tag tretail-mrow blue' }); }).join('') +
        I('note', 16, 332, '', { w: 768, cls: 'card gray tretail-card' }) +
        I('moral', 0, 392, '<span>KPIは単独でなく組み合わせて読む</span>', { w: 800, cls: 'moral tretail-moral' }),
      steps: [
        { line: at('h1', 'prof'), say: '<b>Hikari Mart Kita</b> は年間売上 ' + M(SALES) + ' 、売場 ' + AREA + ' m²、平均在庫は ' + M(INV) + ' です。', run: function (a) {
          note(a, li('KPI（重要業績評価指標）は、こうした数字を店長が行動に移せる問いに変えます。'));
          st.paint(a, 'i0 i1 i2 i3 note');
        }, wait: 3600 },
        { line: at('spsm'), say: '<b>m²あたり売上</b>: 年間 ' + M(SALES) + ' ÷ ' + AREA + ' = ' + yen(SPSM) + ' です。同じ広さの Store B は ' + yen(B_SPSM) + '。', run: function (a) {
          note(a, li('売場は店舗で最も希少な資産です。このKPIで規模の違う店舗同士や、店内の棚同士を比較できます。'));
          st.paint(a, 'i0 i1 i2 i3 qcap qa qb qc qd ' + board(1) + ' note');
        }, wait: 3800 },
        { line: at('st'), say: '<b>消化率</b>: ギフト ' + SOLD + ' / ' + RECV + ' セットが売れ、 ' + pct(STR) + 'です。残りの ' + (RECV - SOLD) + ' セットは値下げか返品が必要です。', run: function (a) {
          note(a, li('終了日のある季節商品やファッション商品で特に役立ち、仕入れの良し悪しがわかります。'));
          st.paint(a, 'i0 i1 i2 i3 scap sbg sfg slft ' + board(2) + ' note');
        }, wait: 3800 },
        { line: at('shrink'), say: '<b>ロス</b>: 棚卸の結果は ' + M(PHYSV) + ' 、帳簿上は ' + M(BOOKV) + '. ' + M(SHRINK) + ' が消失: ' + pct(SHR, 1) + ' です。', run: function (a) {
          note(a, li('万引き、破損、検品ミス、スキャンミスが原因です。利益率3%では、ロス1ポイントが大きな痛手です。'));
          st.paint(a, 'i0 i1 i2 i3 hcap ha hb hc hd he hf ' + board(3) + ' note');
        }, wait: 3800 },
        { line: at('turn'), say: '<b>在庫回転率</b>: 売上原価 ' + M(COGS) + ' ÷ 在庫 ' + M(INV) + ' = ' + TURN + ' 回転 / 年、約 ' + DAYS + ' 日分の在庫です。', run: function (a) {
          note(a, li('回転が速いほど商品は新鮮で、寝かせる資金も少なくなります。食品は回転が速く、家具は遅めです。'));
          st.paint(a, 'i0 i1 i2 i3 tq ' + board(4) + ' note');
        }, wait: 3800 },
        { line: at('gmroi'), say: '<b>GMROI</b>（在庫投資粗利益率）: ' + M(GM) + ' ÷ ' + M(INV) + ' = ' + GMROI + '。在庫 ¥1 あたり年間 ¥' + GMROI + ' の粗利を稼ぎます。', run: function (a) {
          note(a, li('GMROIは粗利と在庫を結びつけます。何か月も売れない高粗利商品は、低粗利の売れ筋より悪いこともあります。'));
          st.paint(a, 'i0 i1 i2 i3 tq gq ' + board(5) + ' note');
        }, wait: 4000 },
        { line: at('gmroi'), say: '同じ粗利で在庫を ' + M(INV2) + ' 持つと、GMROI は <b>' + GMROI2 + '</b> に低下。余分な在庫はタダではありません。', run: function (a) {
          note(a, li('バイヤーにはカテゴリ別のGMROI目標がよく設定され、粗利と在庫のバランスを同時に取ります。'));
          st.paint(a, 'i0 i1 i2 i3 tq gq gr ' + board(5) + ' note');
        }, wait: 3800 },
        { line: at('h2', 'tree'), say: '<b>KPIツリー</b>で売上を分解: 客数 ' + CUST + ' 人/日 × 客単価 ' + yen(BASKET) + ' = ' + yen(DAY) + ' / 日、 ' + OPEN + ' 日 / 年。', run: function (a) {
          note(a, li('売上が落ちたら、ツリーで見るべき場所がわかります。客数（来店）が減ったのか、客単価が下がったのか。'));
          st.paint(a, 'tr0 tr1 tr2 tw0 tw1 trx ' + board(5) + ' note');
        }, wait: 4000 },
        { line: at('take'), say: '1つのKPIだけでは全体はわかりません。<b>売場・在庫・棚</b>の数字を合わせて読み、過去や他店と比べましょう。', run: function (a) {
          st.paint(a, 'tr0 tr1 tr2 tw0 tw1 trx ' + board(5) + ' moral');
        }, wait: 3600 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'store-kpis': {
        facts: [['m² 当たり売上', '売上 ÷ 売場面積。規模の違う店舗や棚を比較できます。'],
          ['消化率', '期間内の販売数 ÷ 入荷数。季節品やファッションの仕入れで重要です。'],
          ['ロス', '帳簿在庫 − 実地在庫。通常は売上比%で示します。'],
          ['在庫回転率', '売上原価 ÷ 平均在庫（原価）。365 ÷ 回転率 ≈ 在庫日数。'],
          ['GMROI', '粗利 ÷ 平均在庫（原価）。在庫1円あたりの粗利。']],
        pitfalls: ['原価ベースと売価ベースの在庫を同じ比率に混ぜること。',
          '在庫を詰め込んでm²あたり売上を追い、GMROIとロスを悪化させること。',
          '業態の違うKPI（コンビニと百貨店など）を同じビジネスのように比べること。'],
        uses: ['チェーン全体での月次店舗レビューと店舗ランキング。', 'カテゴリレビュー: どの棚が売場に見合う稼ぎを出しているか。',
          '粗利と在庫のバランスを取るバイヤー目標の設定。'],
        interview: [{ q: '2つのカテゴリはどちらも粗利 ¥10M。一方の在庫は ¥2M、もう一方は ¥5M です。どちらが優れていて、どのKPIでわかりますか？',
          a: 'GMROI: 10 ÷ 2 = 5.0 対 10 ÷ 5 = 2.0。前者は在庫1円あたりの粗利が多く、同じ粗利でも資本を効率よく使っています。' }]
      }
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);
})();
