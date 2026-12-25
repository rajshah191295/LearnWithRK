/* ERP Basics track — Foundations lessons (level 'core'): what ERP is, modules, master data vs transactions,
 * the one-database idea.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; notes are [key, text] pairs and steps find
 * their lines by key (keys are never translated), so Japanese stays aligned.
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest; wires()
 * draws exactly the listed wires), so a deep link or jump lands on the same picture as playback.
 * Numbers on stage come from fixed data below, with checks that throw if they drift.
 * Hoshi Cycle Co., Sakura Bike Shop, Tanaka Parts and every figure are fictional.
 * This file also defines window.TERP, the small helper kit the other level files of this track reuse
 * (core.js always loads first). CSS: core.css (every class and id prefixed terp-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  /* ======================= helper kit (shared by the whole track) ======================= */
  var TONES = 'gray blue green red amber purple';
  var T = window.TERP = {
    I: I, svg: svg, wire: wire, TONES: TONES,
    tone: function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); },
    range: function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; },
    ids: function (p, n) { return T.range(n).map(function (k) { return p + k; }); },
    sum: function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); },
    /* f('Stock {0} → {1}', 50, 30): one translatable sentence with numbered slots */
    f: function (s) { var args = arguments; return s.replace(/\{(\d+)\}/g, function (m, k) { return String(args[+k + 1]); }); },
    num: function (n) { return Math.round(n).toLocaleString('en-US'); },
    yen: function (n) { return (n < 0 ? '−¥' : '¥') + Math.abs(Math.round(n)).toLocaleString('en-US'); },
    hd: function (t) { return '<div class="hd">' + t + '</div>'; },
    li: function (html, cls) { return '<div class="terp-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; },
    fld: function (k, v, cls) { return '<div class="field' + (cls ? ' ' + cls : '') + '"><i>' + k + '</i><b>' + v + '</b></div>'; },
    kv: function (rows) { return '<div class="terp-kv">' + rows.map(function (r) { return '<i>' + r[0] + '</i><span>' + r[1] + '</span>'; }).join('') + '</div>'; },
    moral: function (id, x, y, w, text) { return I(id, x, y, '<span>' + text + '</span>', { w: w, cls: 'moral terp-moral hidden' }); },
    check: function (ok, name) { if (!ok) throw new Error('erp ' + name + '：データがずれた'); },
    /* notes panel from [key, text] pairs; at('k1', 'k2') -> line index (or array) by key */
    notes: function (name, pairs) {
      var keys = pairs.map(function (p) { return p[0]; });
      return {
        code: pairs.map(function (p) { return p[1]; }).join('\n'),
        at: function () {
          var out = [];
          for (var k = 0; k < arguments.length; k++) {
            var i = keys.indexOf(arguments[k]);
            if (i < 0) throw new Error('erp ' + name + '：注記行なし ' + arguments[k]);
            out.push(i);
          }
          return out.length === 1 ? out[0] : out;
        }
      };
    },
    /* show exactly the ids in `on` (space separated string or array) among `all` */
    paint: function (a, all, on) {
      var list = T.split(on), keep = {};
      list.forEach(function (k) { keep[k] = 1; });
      var off = all.filter(function (k) { return !keep[k]; });
      if (off.length) a.hide(off);
      if (list.length) a.show(list);
    },
    /* draw exactly the wires in `on` among `all` */
    wires: function (a, all, on) {
      var list = T.split(on), keep = {};
      list.forEach(function (k) { keep[k] = 1; });
      all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
    },
    /* add class c to exactly the ids in `on` among `all` */
    mark: function (a, all, on, c) {
      var list = T.split(on), keep = {};
      list.forEach(function (k) { keep[k] = 1; });
      all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
    },
    /* 'a b' or ['a', 'b c'] -> ['a', 'b', 'c'] */
    split: function (on) { return [].concat(on).join(' ').split(/\s+/).filter(Boolean); },
    /* a straight wire path between two points */
    line: function (x1, y1, x2, y2) { return 'M ' + x1 + ' ' + y1 + ' L ' + x2 + ' ' + y2; }
  };
  var tone = T.tone, f = T.f, yen = T.yen, num = T.num, hd = T.hd, li = T.li, fld = T.fld, kv = T.kv, paint = T.paint, wires = T.wires, mark = T.mark;

  var S = [];

  /* ======================= 1. What ERP is ======================= */
  var A_N = T.notes('what-is-erp', [
    ['h1', '# ERP · 統合基幹業務システム'],
    ['d1', '会社の中核業務を担うひとつのシステム：'],
    ['d2', '売る・買う・作る・保管する・支払う・報告する'],
    ['s0', ''],
    ['h2', '# ERP以前：孤立した島々'],
    ['b1', '- 各チームが独自のシートやツールを持つ'],
    ['b2', '- 同じ注文を何度も入力し直す'],
    ['b3', '- コピーがずれ、月末の数字が合わない'],
    ['s1', ''],
    ['h3', '# ERP導入後'],
    ['e1', '- 全チームの裏にひとつの共有データベース'],
    ['e2', '- 入力は1回、全員が同じレコードを見る'],
    ['e3', '- レポートはリアルタイムのデータから直接作成'],
    ['s2', ''],
    ['h4', '# 例（推奨ではありません）'],
    ['v1', 'SAP S/4HANA, Oracle, Microsoft Dynamics 365, Odoo …'],
    ['v2', '規模を問わず、基本の考え方は同じ'],
    ['s3', ''],
    ['h5', '# まとめ'],
    ['t1', '1回入力、全社で共有']
  ]);
  /* Hoshi Cycle: one month */
  var A_ORDERS = 1200, A_REKEY = 3, A_MIN = 2, A_PRICE = 48000, A_MISSING = 50;
  var A_HOURS = A_ORDERS * A_REKEY * A_MIN / 60;
  var A_SALES = A_ORDERS * A_PRICE, A_BOOKED = (A_ORDERS - A_MISSING) * A_PRICE, A_GAP = A_SALES - A_BOOKED;
  T.check(A_HOURS === 120 && A_SALES === 57600000 && A_BOOKED === 55200000 && A_GAP === 2400000, 'what-is-erp');
  /* [name, own tool, tone] */
  var A_DEPT = [['販売', 'orders.xlsx', 'blue'], ['倉庫', 'stock.xlsx', 'amber'], ['購買', 'buying.xlsx', 'purple'], ['経理', 'ledger tool', 'green']];
  var A_POS = [[20, 34], [262, 34], [20, 262], [262, 262]];
  var A_D = T.ids('terp-a-d', 4), A_W = T.ids('terp-a-w', 4);
  var A_ALL = A_D.concat(['terp-a-db', 'terp-a-side', 'terp-a-rk', 'terp-a-moral']);
  /* dept card: mode 'silo' (own file), 'erp' (screen on the shared database); rec = record line; bad = qty wrong */
  var aCards = function (a, mode, recs, bad) {
    A_DEPT.forEach(function (d, k) {
      var tool = mode === 'erp' ? '<span class="chip blue">ERP画面</span>' : '<span class="chip">' + d[1] + '</span>';
      a.text('terp-a-d' + k, hd(d[0]) + '<div class="row">' + tool + '</div>' + (recs[k] ? fld('SO-5001', recs[k], bad === k ? 'terp-bad' : '') : ''));
      if (bad === k) a.add('terp-a-d' + k, 'terp-bad'); else a.rm('terp-a-d' + k, 'terp-bad');
    });
  };
  var A_DBX = 175, A_DBY = 168, A_DBW = 120, A_DBH = 92;
  var aWire = function (k) {
    var p = A_POS[k], cx = p[0] + 100, cy = p[1] + (k < 2 ? 100 : 0);
    var tx = A_DBX + (k % 2 ? A_DBW - 18 : 18), ty = A_DBY + (k < 2 ? 6 : A_DBH - 6);
    return T.line(cx, cy, tx, ty);
  };
  S.push({
    level: 'core', id: 'what-is-erp', title: 'ERPとは', pillar: 'ERP', file: 'erp.md',
    tag: 'ERPは、ばらばらのスプレッドシートを<b>ひとつの共有システム</b>に置き換えます。データは1回入力するだけで、全チームが同じレコードを見られます。',
    code: A_N.code,
    html: svg(A_W.map(function (id, k) { return wire(id, aWire(k), {}); }).join('')) +
      A_DEPT.map(function (d, k) {
        return I('terp-a-d' + k, A_POS[k][0], A_POS[k][1], '', { w: 200, cls: 'card terp-card terp-dept ' + d[2] + ' hidden' });
      }).join('') +
      I('terp-a-db', A_DBX, A_DBY, '<b>ERP</b><small>共通データベース</small>', { w: A_DBW, h: A_DBH, cls: 'terp-db hidden' }) +
      I('terp-a-rk', 20, 176, '', { w: 442, cls: 'terp-tag red hidden' }) +
      I('terp-a-side', 488, 34, '', { w: 292, cls: 'card gray terp-side hidden' }) +
      T.moral('terp-a-moral', 0, 398, 800, '1回入力、全社で共有'),
    steps: [
      { line: A_N.at('h1', 'd1', 'd2'), say: '<b>ERP</b>（統合基幹業務システム）は、会社の中核業務を担うひとつのシステムです。まずはERPが<b>ない</b>状態を見てみましょう。', run: function (a) {
        aCards(a, 'silo', [], -1);
        a.text('terp-a-side', hd('ホシサイクル') + li('大阪でシティバイクを製造、 ' + f('月<b>{0}</b>件の受注。', num(A_ORDERS))) +
          li('各チームが<b>独自の</b>スプレッドシートや小さなツールを使っています。'));
        paint(a, A_ALL, A_D.concat('terp-a-side')); wires(a, A_W, '');
      }, wait: 3600 },
      { line: A_N.at('h2', 'b1'), say: 'ERP以前は、どのチームも<b>孤立した島</b>です。販売・倉庫・購買・経理がそれぞれ別々に記録を持っています。', run: function (a) {
        aCards(a, 'silo', ['自転車20台'], -1);
        a.text('terp-a-side', hd('新しい注文') + li('サクラバイクショップが<b>自転車20台</b>を注文します。販売担当がorders.xlsxに入力します。') +
          li('他のチームにはまだ見えません。'));
        paint(a, A_ALL, A_D.concat('terp-a-side')); wires(a, A_W, '');
        a.flash('terp-a-d0');
      }, wait: 3400 },
      { line: A_N.at('b2'), say: '同じ注文を倉庫・購買・経理がそれぞれ<b>入力し直し</b>ます。余分なコピーが3つできます。', run: function (a) {
        aCards(a, 'silo', ['自転車20台', '自転車20台', '自転車20台', '自転車20台'], -1);
        a.text('terp-a-rk', f('{0}件 × 再入力{1}回 × {2}分 = 月<b>{3}時間</b>', num(A_ORDERS), A_REKEY, A_MIN, A_HOURS));
        a.text('terp-a-side', hd('再入力') + li('引き継ぎのたびにメールや印刷物が届き、それを入力します。') +
          li(f('これに月<b>{0}時間</b>かかり、何の付加価値も生みません。', A_HOURS)));
        paint(a, A_ALL, A_D.concat('terp-a-side terp-a-rk')); wires(a, A_W, '');
        a.send('terp-a-d0', 'terp-a-d1', 'SO-5001'); a.later(500, function () { a.send('terp-a-d0', 'terp-a-d2', 'SO-5001'); });
        a.later(1000, function () { a.send('terp-a-d0', 'terp-a-d3', 'SO-5001'); });
      }, wait: 3800 },
      { line: A_N.at('b3'), say: 'コピーは<b>ずれて</b>いきます。入力ミスひとつ（20を200と入力）で、倉庫は10倍もの自転車を準備してしまいます。', run: function (a) {
        aCards(a, 'silo', ['自転車20台', '自転車200台', '自転車20台', '自転車20台'], 1);
        a.text('terp-a-side', hd('どのコピーが正しい？') + li('倉庫のコピーは<b>200</b>、販売は<b>20</b>。') +
          li('トラックに積み込むまで誰も気づきません。', 'terp-no'));
        paint(a, A_ALL, A_D.concat('terp-a-side')); wires(a, A_W, '');
        a.flash('terp-a-d1');
      }, wait: 3600 },
      { line: A_N.at('b3'), say: f('月末に数字が合いません。販売の報告は{0}、経理の計上は{1}。誰かが何日もかけて{2}の差異を探します。', yen(A_SALES), yen(A_BOOKED), yen(A_GAP)), run: function (a) {
        aCards(a, 'silo', [], -1);
        a.text('terp-a-d0', hd('販売') + '<div class="row"><span class="chip">orders.xlsx</span></div>' + fld('売上高', yen(A_SALES)));
        a.text('terp-a-d3', hd('経理') + '<div class="row"><span class="chip">ledger tool</span></div>' + fld('売上高', yen(A_BOOKED), 'terp-bad'));
        a.add('terp-a-d3', 'terp-bad');
        a.text('terp-a-side', hd('月末') + li(f('{0}件の注文が経理に届いていませんでした。', A_MISSING)) +
          li(f('差異：<b>{0}</b>。シートを1行ずつ確認して見つけるのに何日もかかります。', yen(A_GAP)), 'terp-no'));
        paint(a, A_ALL, A_D.concat('terp-a-side')); wires(a, A_W, '');
      }, wait: 4000 },
      { line: A_N.at('h3', 'e1'), say: 'ERPは全チームの裏に<b>ひとつの共有データベース</b>を置きます。画面はチームごとに分かれていても、データは1か所にあります。', run: function (a) {
        aCards(a, 'erp', [], -1);
        a.text('terp-a-side', hd('ひとつのデータベース') + li('販売・倉庫・購買・経理は、ひとつのシステムの<b>モジュール</b>になります。') +
          li('各モジュールはそのチームに必要なデータを表示します。'));
        paint(a, A_ALL, A_D.concat('terp-a-side terp-a-db')); wires(a, A_W, A_W);
      }, wait: 3600 },
      { line: A_N.at('e2'), say: '販売が注文を<b>1回</b>入力します。倉庫・購買・経理は同じレコードを参照するので、再入力は不要です。', run: function (a) {
        aCards(a, 'erp', ['自転車20台', '自転車20台', '自転車20台', '自転車20台'], -1);
        a.text('terp-a-side', hd('1回だけ入力') + li('SO-5001はひとつしかないので、食い違いようがありません。', 'terp-yes') +
          li(f('再入力時間：{0} h → <b>0 h</b>。', A_HOURS), 'terp-yes'));
        paint(a, A_ALL, A_D.concat('terp-a-side terp-a-db')); wires(a, A_W, A_W);
        a.send('terp-a-d0', 'terp-a-db', 'SO-5001');
        a.later(700, function () { a.send('terp-a-db', 'terp-a-d1', 'SO-5001', 'ok'); a.send('terp-a-db', 'terp-a-d2', 'SO-5001', 'ok'); a.send('terp-a-db', 'terp-a-d3', 'SO-5001', 'ok'); });
      }, wait: 3800 },
      { line: A_N.at('e3'), say: 'レポートは<b>リアルタイムのデータ</b>を読むため、販売と経理の売上高は一致します。月末の差異は仕組み上なくなります。', run: function (a) {
        aCards(a, 'erp', [], -1);
        a.text('terp-a-d0', hd('販売') + '<div class="row"><span class="chip blue">ERP画面</span></div>' + fld('売上高', yen(A_SALES), 'terp-good'));
        a.text('terp-a-d3', hd('経理') + '<div class="row"><span class="chip blue">ERP画面</span></div>' + fld('売上高', yen(A_SALES), 'terp-good'));
        a.text('terp-a-side', hd('唯一の正しいデータ') + li('どちらのレポートも同じ計上済み請求書を参照します。') +
          li(f('差異：{0} → <b>¥0</b>。', yen(A_GAP)), 'terp-yes'));
        paint(a, A_ALL, A_D.concat('terp-a-side terp-a-db')); wires(a, A_W, A_W);
      }, wait: 3800 },
      { line: A_N.at('h4', 'v1', 'v2', 'h5', 't1'), say: 'ERPは大企業グループ向けから中小企業向けまで、多くのベンダーが提供しています。名前は違っても<b>基本の考え方</b>は同じです。', run: function (a) {
        aCards(a, 'erp', [], -1);
        a.text('terp-a-side', hd('例であり、推奨ではありません') +
          '<div class="terp-vend"><span class="chip">SAP S/4HANA</span><span class="chip">Oracle</span><span class="chip">Microsoft Dynamics 365</span><span class="chip">Odoo</span></div>' +
          li('クラウド（利用型）またはオンプレミス（自社データセンターで運用）。') +
          li('このトラックは<b>ベンダー中立</b>です。考え方はどの製品にも通用します。'));
        paint(a, A_ALL, A_D.concat('terp-a-side terp-a-db terp-a-moral')); wires(a, A_W, A_W);
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. ERP modules ======================= */
  var B_N = T.notes('erp-modules', [
    ['h1', '# ERPのモジュール'],
    ['d1', 'モジュール＝ひとつの業務領域の画面とルール'],
    ['s0', ''],
    ['h2', '# 主なモジュール'],
    ['m1', '販売 · 見積、受注、出荷、請求'],
    ['m2', '在庫 · 品目別・保管場所別の在庫'],
    ['m3', '生産 · 部品表、製造指図'],
    ['m4', '購買 · 仕入先、発注'],
    ['m5', '財務 · 元帳、買掛金、売掛金'],
    ['m6', '人事 · 従業員、勤怠、給与'],
    ['s1', ''],
    ['h3', '# 1件の注文、多くのモジュール'],
    ['o1', '販売 → 在庫 → 生産 → 購買'],
    ['o2', 'どのステップも財務に反映される'],
    ['s2', ''],
    ['h4', '# 名称はベンダーごとに異なる'],
    ['n1', '例：SAPはSD, MM, PP, FI, CO · 他社はOrder Management, Procurement …'],
    ['s3', ''],
    ['h5', '# まとめ'],
    ['t1', 'モジュールはひとつの共有データへの窓']
  ]);
  /* the order: 50 bikes; stock 30 -> build 20; each bike needs 2 wheels; wheel stock 10 -> buy 30; 1.5 h per bike */
  var B_ORDER = 50, B_STOCK = 30, B_BUILD = B_ORDER - B_STOCK, B_WPB = 2, B_WNEED = B_BUILD * B_WPB, B_WSTOCK = 10, B_WBUY = B_WNEED - B_WSTOCK;
  var B_HPB = 1.5, B_HOURS = B_BUILD * B_HPB, B_PRICE = 48000, B_REV = B_ORDER * B_PRICE, B_WPRICE = 4000, B_WCOST = B_WBUY * B_WPRICE;
  T.check(B_BUILD === 20 && B_WNEED === 40 && B_WBUY === 30 && B_HOURS === 30 && B_REV === 2400000 && B_WCOST === 120000, 'erp-modules');
  /* [name, holds, tone] */
  var B_MOD = [['販売', '受注、請求書', 'blue'], ['在庫', '場所別の在庫', 'amber'], ['生産', '部品表、製造指図', 'purple'],
    ['購買', '仕入先、発注', 'red'], ['財務', '元帳、売掛金、買掛金', 'green'], ['HR', '従業員、勤怠、給与', 'gray']];
  var B_C = { x: 228, y: 222 }, B_RX = 168, B_RY = 150, B_BW = 150, B_BH = 56;
  var B_BOX = B_MOD.map(function (m, k) {
    var t = (-90 + 60 * k) * Math.PI / 180;
    return { x: Math.round(B_C.x + B_RX * Math.cos(t) - B_BW / 2), y: Math.round(B_C.y + B_RY * Math.sin(t) - B_BH / 2) };
  });
  var B_M = T.ids('terp-b-m', 6), B_W = T.ids('terp-b-w', 6);
  var B_ALL = B_M.concat(['terp-b-core', 'terp-b-side', 'terp-b-moral']);
  var bNodes = function (a, on, sub) {
    B_MOD.forEach(function (m, k) { a.text('terp-b-m' + k, '<b>' + m[0] + '</b><small>' + ((sub && sub[k]) || m[1]) + '</small>'); });
    mark(a, B_M, on.map(function (k) { return 'terp-b-m' + k; }), 'terp-on');
  };
  var bBase = function (a, on, sub, side) {
    bNodes(a, on, sub); a.text('terp-b-side', side);
    paint(a, B_ALL, B_M.concat('terp-b-core terp-b-side')); wires(a, B_W, B_W);
  };
  S.push({
    level: 'core', id: 'erp-modules', title: 'ERPのモジュール', pillar: 'モジュール', file: 'modules.md',
    tag: '販売・在庫・生産・購買・財務・人事は<b>モジュール</b>です。同じデータを別々の画面で見ています。',
    code: B_N.code,
    html: svg(B_BOX.map(function (b, k) { return wire('terp-b-w' + k, T.line(B_C.x, B_C.y, b.x + B_BW / 2, b.y + B_BH / 2), { cls: 'dashed' }); }).join('')) +
      B_MOD.map(function (m, k) { return I('terp-b-m' + k, B_BOX[k].x, B_BOX[k].y, '', { w: B_BW, h: B_BH, cls: 'terp-node ' + m[2] + ' hidden' }); }).join('') +
      I('terp-b-core', B_C.x - 60, B_C.y - 40, '<b>共有データ</b><small>共通データベース</small>', { w: 120, h: 80, cls: 'terp-db hidden' }) +
      I('terp-b-side', 470, 40, '', { w: 310, cls: 'card gray terp-side hidden' }) +
      T.moral('terp-b-moral', 0, 400, 800, 'モジュールはひとつの共有データへの窓'),
    steps: [
      { line: B_N.at('h1', 'd1'), say: '<b>モジュール</b>とは、ひとつの業務領域の画面・ルール・データの集まりです。すべてのモジュールがひとつのデータベースを共有します。', run: function (a) {
        bBase(a, [], null, hd('モジュール') + li('各チームは主に<b>自分の</b>モジュールで作業します。') + li('その裏では、すべてのモジュールが<b>同じテーブル</b>を読み書きしています。'));
      }, wait: 3400 },
      { line: B_N.at('h2', 'm1', 'm2', 'm3', 'm4', 'm5', 'm6'), say: '代表的なのは<b>販売・在庫・生産・購買・財務・人事</b>です。1件の注文がそれらをどう流れるか追ってみましょう。', run: function (a) {
        bBase(a, [0, 1, 2, 3, 4, 5], null, hd('代表的な6つのモジュール') + li('すべての会社が全部を使うわけではありません。商社なら生産はないかもしれません。') +
          li('多くの会社は財務＋販売＋購買＋在庫から始めます。'));
      }, wait: 3600 },
      { line: B_N.at('h3', 'o1', 'm1'), say: f('<b>販売</b>：サクラバイクショップが自転車{0}台を注文します。注文は共有データベースに1回だけ保存されます。', B_ORDER), run: function (a) {
        bBase(a, [0], [f('受注：{0}台', B_ORDER)], hd('1 · 販売') + li(f('受注SO-5002：<b>City Bike C1 × {0}</b>、単価{1}。', B_ORDER, yen(B_PRICE))) +
          li(f('受注金額：<b>{0}</b>。', yen(B_REV))));
        a.flash('terp-b-m0');
      }, wait: 3400 },
      { line: B_N.at('m2'), say: f('<b>在庫</b>が在庫を確認します。引当可能なのは{0}台だけなので、{1}台不足しています。', B_STOCK, B_BUILD), run: function (a) {
        bBase(a, [0, 1], [f('受注：{0}台', B_ORDER), f('引当可：{0} · 不足{1}', B_STOCK, B_BUILD)], hd('2 · 在庫') +
          li(f('{0}台は本日出荷できます。', B_STOCK)) + li(f('<b>{0}台</b>はまず製造が必要です。', B_BUILD), 'terp-no'));
        a.send('terp-b-m0', 'terp-b-m1', f('{0}台？', B_ORDER));
      }, wait: 3400 },
      { line: B_N.at('m3'), say: f('<b>生産</b>が自転車{0}台の製造指図を計画します。部品表によると1台に車輪{1}本が必要なので、合計{2}本です。', B_BUILD, B_WPB, B_WNEED), run: function (a) {
        bBase(a, [1, 2], [null, f('引当可：{0} · 不足{1}', B_STOCK, B_BUILD), f('製造{0} · 車輪{1}本', B_BUILD, B_WNEED)], hd('3 · 生産') +
          li(f('<b>自転車{0}台</b>の製造指図。', B_BUILD)) + li(f('<b>部品表</b>（BOM）：部品の一覧です。自転車{0}台 × 車輪{1}本 = <b>{2}</b>。', B_BUILD, B_WPB, B_WNEED)));
        a.send('terp-b-m1', 'terp-b-m2', f('製造{0}', B_BUILD));
      }, wait: 3800 },
      { line: B_N.at('m4'), say: f('<b>購買</b>は在庫の車輪が{0}本と確認し、田中パーツに{1}本を発注します。', B_WSTOCK, B_WBUY), run: function (a) {
        bBase(a, [2, 3], [null, null, f('製造{0} · 車輪{1}本', B_BUILD, B_WNEED), f('発注：車輪{0}本', B_WBUY)], hd('4 · 購買') +
          li(f('必要{0}本、在庫{1}本：<b>{2}本</b>を購入。', B_WNEED, B_WSTOCK, B_WBUY)) + li(f('田中パーツへの発注：{0} × {1} = <b>{2}</b>。', B_WBUY, yen(B_WPRICE), yen(B_WCOST))));
        a.send('terp-b-m2', 'terp-b-m3', f('車輪{0}本', B_WNEED));
      }, wait: 3600 },
      { line: B_N.at('o2', 'm5', 'm6'), say: 'どのステップも<b>財務</b>に反映されます。仕入先への債務、在庫金額、そして後に売上高です。人事は組立時間を加えます。', run: function (a) {
        bBase(a, [4, 5], [null, null, null, null, '買掛金、在庫、売上', f('組立{0} h', B_HOURS)], hd('5 · 財務と人事') +
          li(f('田中パーツへの<b>買掛金</b>：{0}。', yen(B_WCOST))) + li(f('請求時の<b>売上高</b>：{0}。', yen(B_REV))) +
          li(f('人事：{0}台 × {1} h = 製造指図に<b>{2} h</b>分の労務費。', B_BUILD, B_HPB, B_HOURS)));
        a.send('terp-b-m3', 'terp-b-m4', yen(B_WCOST)); a.later(500, function () { a.send('terp-b-m0', 'terp-b-m4', yen(B_REV)); });
        a.later(900, function () { a.send('terp-b-m5', 'terp-b-m2', f('{0} h', B_HOURS)); });
      }, wait: 4000 },
      { line: B_N.at('h4', 'n1'), say: 'ベンダーによって<b>モジュール名は異なります</b>。たとえばSAPはSD、MM、FIといった略称を使います。中身の業務領域は同じです。', run: function (a) {
        bBase(a, [], ['SD', 'MM / WM', 'PP', 'MM', 'FI / CO', 'HCM'], hd('領域は同じ、名前が違う') + li('例として、モジュールにSAP式のコードを表示しています。') +
          li('他社ではOrder Management、Procurement、Financialsなどと呼びます。') + li('<b>プロセス</b>を学べば、名称は後からついてきます。'));
      }, wait: 3800 },
      { line: B_N.at('h5', 't1'), say: 'つまりモジュールは<b>ひとつのデータへの窓</b>です。1件の受注が、二度入力されることなく6つのモジュールを通りました。', run: function (a) {
        bNodes(a, [0, 1, 2, 3, 4, 5], null);
        a.text('terp-b-side', hd('1件の注文、6つのモジュール') + li(f('販売{0}台、製造{1}台、車輪購入{2}本、作業{3} h。', B_ORDER, B_BUILD, B_WBUY, B_HOURS)) +
          li('入力は販売での1回だけ。残りはすべて共有データから流れました。', 'terp-yes'));
        paint(a, B_ALL, B_M.concat('terp-b-core terp-b-side terp-b-moral')); wires(a, B_W, B_W);
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. Master data vs transactions ======================= */
  var C_N = T.notes('master-vs-transaction', [
    ['h1', '# マスタデータ'],
    ['m1', '業務で繰り返し扱う対象'],
    ['m2', '得意先、品目、仕入先、勘定科目'],
    ['m3', '- 変更はまれ。多くの伝票で再利用'],
    ['s0', ''],
    ['h2', '# トランザクションデータ'],
    ['t1', '出来事：受注、出荷、請求、入金'],
    ['t2', '- 1日に大量発生。それぞれ日付と番号を持つ'],
    ['t3', '- マスタデータをIDで参照し、コピーしない'],
    ['t4', '- 計上済み伝票は修正せず、取り消す'],
    ['s1', ''],
    ['h3', '# 分ける理由'],
    ['w1', '- 住所を1回直せば、以降の注文すべてに反映'],
    ['w2', '- マスタの価格が誤れば、すべてが誤る'],
    ['s2', ''],
    ['h4', '# まとめ'],
    ['k1', 'マスタデータは1回入力され、何千回も使われる']
  ]);
  var C_PRICE = 48000, C_BAD = 4800, C_QTY = 20, C_ORDERS = 240;
  var C_VAL = C_QTY * C_PRICE, C_BADVAL = C_QTY * C_BAD, C_LOSS = C_VAL - C_BADVAL;
  T.check(C_VAL === 960000 && C_BADVAL === 96000 && C_LOSS === 864000, 'master-vs-transaction');
  /* master cards: [id suffix, title, rows, tone] */
  var C_MS = [
    ['c', '得意先 C-100', [['名称', 'サクラバイクショップ'], ['支払条件', '30日払い'], ['与信限度額', yen(5000000)]], 'blue'],
    ['m', '品目 M-200', [['名称', 'City Bike C1'], ['単位', '個'], ['単価', yen(C_PRICE)]], 'amber'],
    ['v', '仕入先 V-300', [['名称', '田中パーツ'], ['支払条件', '60日払い'], ['銀行', '••• 4417']], 'purple']
  ];
  var cMaster = function (a, k, priceBad) {
    var m = C_MS[k], rows = m[2].slice();
    if (k === 1 && priceBad) rows[2] = ['単価', '<b class="terp-bad">' + yen(C_BAD) + '</b>'];
    a.text('terp-c-' + m[0], hd(m[1]) + kv(rows));
  };
  var C_MID = ['terp-c-c', 'terp-c-m', 'terp-c-v'];
  var C_DOCS = T.ids('terp-c-o', 3), C_W = ['terp-c-w0', 'terp-c-w1'];
  var C_ALL = C_MID.concat(C_DOCS, ['terp-c-tbl', 'terp-c-side', 'terp-c-stack', 'terp-c-moral']);
  var C_MY = [30, 152, 274];
  var cDoc = function (a, bad) {
    a.text('terp-c-o0', '<b>受注 SO-5001</b>' + kv([['得意先', 'C-100'], ['品目', 'M-200'], ['数量', C_QTY],
      ['金額', bad ? '<b class="terp-bad">' + yen(C_BADVAL) + '</b>' : yen(C_VAL)]]));
    if (bad) a.add('terp-c-o0', 'terp-bad'); else a.rm('terp-c-o0', 'terp-bad');
  };
  var cBase = function (a, priceBad) { if (!priceBad) a.rm('terp-c-m', 'terp-bad'); C_MS.forEach(function (m, k) { cMaster(a, k, priceBad); }); cDoc(a, priceBad); };
  S.push({
    level: 'core', id: 'master-vs-transaction', title: 'マスタデータとトランザクション', pillar: 'データ', file: 'data.md',
    tag: '<b>マスタデータ</b>（得意先・品目・仕入先）は1回入力され、<b>トランザクション</b>（受注・請求書）がそれを何千回も参照します。',
    code: C_N.code,
    html: svg(wire('terp-c-w0', T.line(268, 300, 238, 80), {}) + wire('terp-c-w1', T.line(268, 318, 238, 200), {})) +
      C_MS.map(function (m, k) { return I('terp-c-' + m[0], 20, C_MY[k], '', { w: 218, cls: 'card terp-card ' + m[3] + ' hidden' }); }).join('') +
      I('terp-c-o0', 268, 262, '', { w: 190, cls: 'terp-doc blue terp-front hidden' }) +
      I('terp-c-o1', 278, 252, '<b>SO-5002</b>', { w: 190, h: 120, cls: 'terp-doc gray hidden' }) +
      I('terp-c-o2', 288, 242, '<b>SO-5003</b>', { w: 190, h: 120, cls: 'terp-doc gray hidden' }) +
      I('terp-c-stack', 268, 30, '', { w: 190, cls: 'terp-tag blue hidden' }) +
      I('terp-c-tbl', 20, 30, '', { w: 440, cls: 'card gray terp-card hidden' }) +
      I('terp-c-side', 488, 30, '', { w: 292, cls: 'card gray terp-side hidden' }) +
      T.moral('terp-c-moral', 0, 400, 800, '1回入力、何千回も利用'),
    steps: [
      { line: C_N.at('h1', 'm1', 'm2'), say: '<b>マスタデータ</b>は、会社が繰り返し扱う対象を表します。まずは<b>得意先</b>マスタです。', run: function (a) {
        cBase(a, false);
        a.text('terp-c-side', hd('得意先マスタ') + li('相手は誰か、どこへ届けるか、支払期日（<b>支払条件</b>）、与信をいくらまで認めるか。') +
          li('得意先の新規登録時に1回だけ入力します。'));
        paint(a, C_ALL, 'terp-c-c terp-c-side'); wires(a, C_W, '');
      }, wait: 3600 },
      { line: C_N.at('m2', 'm3'), say: '<b>品目</b>マスタと<b>仕入先</b>マスタで全体がそろいます。どちらもめったに変わりません。', run: function (a) {
        cBase(a, false);
        a.text('terp-c-side', hd('品目と仕入先') + li('<b>品目</b>：名称、単位、販売価格など（重量、原価、税区分）。') +
          li('<b>仕入先</b>：どこから買い、どう支払うか。') + li('大企業ではそれぞれ何千件もあります。'));
        paint(a, C_ALL, C_MID.concat('terp-c-side')); wires(a, C_W, '');
      }, wait: 3600 },
      { line: C_N.at('h2', 't1', 't2'), say: '<b>トランザクションデータ</b>は出来事を記録します。受注、出荷、請求、入金です。それぞれ番号と日付を持ちます。', run: function (a) {
        cBase(a, false);
        a.text('terp-c-side', hd('トランザクションの例') + li('受注<b>SO-5001</b>、6月2日付。') + li('1日に大量に発生し、どんどん増えます。'));
        paint(a, C_ALL, C_MID.concat('terp-c-o0 terp-c-side')); wires(a, C_W, '');
        a.flash('terp-c-o0');
      }, wait: 3400 },
      { line: C_N.at('t3'), say: f('受注が保持するのは<b>ID</b>（C-100、M-200）と数量だけです。価格は品目マスタから取得します：{0} × {1} = {2}。', C_QTY, yen(C_PRICE), yen(C_VAL)), run: function (a) {
        cBase(a, false);
        a.text('terp-c-side', hd('コピーではなく参照') + li('受注はC-100とM-200を参照します。') +
          li(f('金額 = {0} × {1} = <b>{2}</b>。', C_QTY, yen(C_PRICE), yen(C_VAL))) + li('支払条件と住所は得意先マスタから取得します。'));
        paint(a, C_ALL, C_MID.concat('terp-c-o0 terp-c-side')); wires(a, C_W, 'terp-c-w0 terp-c-w1');
      }, wait: 3800 },
      { line: C_N.at('t2', 'm3'), say: f('1年間で<b>{0}件の受注</b>が同じ得意先レコードを参照します。マスタはひとつ、トランザクションは多数です。', C_ORDERS), run: function (a) {
        cBase(a, false);
        a.text('terp-c-stack', f('今年の受注<b>{0}</b>件 → C-100', C_ORDERS));
        a.text('terp-c-side', hd('1対多') + li(f('得意先レコード1件、受注{0}件。', C_ORDERS)) + li('仕入先V-300も同じように発注から参照されます。'));
        paint(a, C_ALL, C_MID.concat(C_DOCS, ['terp-c-stack', 'terp-c-side'])); wires(a, C_W, C_W);
      }, wait: 3600 },
      { line: C_N.at('m3', 't2', 't4'), say: '扱い方は異なります。マスタは<b>メンテナンス</b>されますが、計上済みトランザクションは<b>決して修正せず</b>、新しい伝票で取り消すだけです。', run: function (a) {
        a.text('terp-c-tbl', hd('マスタとトランザクション') +
          '<div class="terp-kv" style="grid-template-columns:1.1fr 1fr 1fr"><i></i><span><b>マスタ</b></span><span><b>トランザクション</b></span>' +
          '<i>例</i><span>得意先 C-100</span><span>受注 SO-5001</span>' +
          '<i>件数</i><span>数千件</span><span>数百万件</span>' +
          '<i>変更</i><span>まれ、管理者が実施</span><span>毎日新規発生</span>' +
          '<i>誤りの訂正</i><span>修正＋履歴</span><span>取消・再計上</span>' +
          '<i>責任者</i><span>データ管理チーム</span><span>業務担当者</span></div>');
        a.text('terp-c-side', hd('なぜ修正しないのか？') + li('計上済み伝票は<b>監査証跡</b>です。訂正は新しい、目に見える伝票で行います。') +
          li('マスタは<b>変更履歴</b>を残します。誰が、何を、いつ変更したか。'));
        paint(a, C_ALL, 'terp-c-tbl terp-c-side'); wires(a, C_W, '');
      }, wait: 4200 },
      { line: C_N.at('h3', 'w1'), say: '分けておく効果は明らかです。サクラが移転しても、<b>住所を1回</b>直すだけで、以降の受注と出荷すべてに反映されます。', run: function (a) {
        cBase(a, false);
        a.text('terp-c-c', hd('得意先 C-100') + kv([['名称', 'サクラバイクショップ'], ['住所', '<b>新：北区</b>'], ['支払条件', '30日払い']]));
        a.text('terp-c-side', hd('1回の変更ですべてに反映') + li('240件の受注を探し回る必要はありません。', 'terp-yes') +
          li('過去の計上済み伝票は旧住所のまま。履歴は正しく保たれます。'));
        paint(a, C_ALL, C_MID.concat('terp-c-o0 terp-c-side')); wires(a, C_W, 'terp-c-w0 terp-c-w1');
        a.flash('terp-c-c');
      }, wait: 3800 },
      { line: C_N.at('w2'), say: f('危険も同じように増幅されます。誰かが価格を{1}ではなく{0}と入力すると、以降の受注はすべて10倍ずれてしまいます。', yen(C_BAD), yen(C_PRICE)), run: function (a) {
        cBase(a, true);
        a.add('terp-c-m', 'terp-bad');
        a.text('terp-c-side', hd('不正なマスタデータは被害を広げる') + li(f('SO-5001が{1}ではなく<b>{0}</b>で請求されます。', yen(C_BADVAL), yen(C_VAL)), 'terp-no') +
          li(f('この受注だけで損失：<b>{0}</b>。', yen(C_LOSS)), 'terp-no') + li('だからこそマスタには責任者・承認・チェックが必要です。'));
        paint(a, C_ALL, C_MID.concat('terp-c-o0 terp-c-side')); wires(a, C_W, 'terp-c-w0 terp-c-w1');
        a.flash('terp-c-m');
      }, wait: 4000 },
      { line: C_N.at('h4', 'k1'), say: 'マスタデータは<b>1回入力され、何千回も使われる</b>ため、その品質は良くも悪くも何倍にも効いてきます。', run: function (a) {
        cBase(a, false); a.rm('terp-c-m', 'terp-bad');
        a.text('terp-c-stack', f('今年の受注<b>{0}</b>件 → C-100', C_ORDERS));
        a.text('terp-c-side', hd('ポイント') + li('<b>マスタ</b>：誰と何。<b>トランザクション</b>：いつ何が起きたか。') +
          li('きれいなマスタ＝正確な受注・請求書・レポート。', 'terp-yes'));
        paint(a, C_ALL, C_MID.concat(C_DOCS, ['terp-c-stack', 'terp-c-side', 'terp-c-moral'])); wires(a, C_W, C_W);
        a.rm('terp-c-m', 'terp-bad');
      }, wait: 4000 }
    ]
  });

  /* ======================= 4. The one-database idea ======================= */
  var D_N = T.notes('one-database', [
    ['h1', '# ひとつの出来事、ひとつのデータベース'],
    ['e1', '倉庫がSO-5001の出荷を計上'],
    ['s0', ''],
    ['h2', '# 同時に更新されるもの'],
    ['u1', '- 在庫：手持在庫が減る'],
    ['u2', '- 財務：在庫金額が減り、売上原価が増える'],
    ['u3', '- 販売：受注ステータス＝出荷済・請求待ち'],
    ['u4', '- 計画：次の顧客向けの引当可能在庫'],
    ['s1', ''],
    ['h3', '# すべてか、無か'],
    ['a1', 'ひとつのデータベーストランザクション：一部でも失敗すれば、'],
    ['a2', '何も保存されず、中途半端な出荷計上は残らない'],
    ['s2', ''],
    ['h4', '# データベースが分かれていると'],
    ['b1', '別々のシステムを夜間バッチで同期：'],
    ['b2', '数字は何時間も古いまま、同期も失敗する'],
    ['s3', ''],
    ['h5', '# その代償'],
    ['p1', '密な連携：誤った変更が全体に波及する'],
    ['p2', 'だからERPには統制と入念なテストが必要'],
    ['s4', ''],
    ['h6', '# まとめ'],
    ['k1', 'ひとつの出来事がすべてのビューを同時に更新']
  ]);
  var D_QTY = 20, D_ON = 50, D_AFTER = D_ON - D_QTY, D_COST = 30000, D_VAL = D_QTY * D_COST, D_INV0 = D_ON * D_COST, D_INV1 = D_AFTER * D_COST;
  var D_BATCH = 2, D_POST = 8, D_STALE = 24 - D_POST + D_BATCH;
  T.check(D_AFTER === 30 && D_VAL === 600000 && D_INV0 === 1500000 && D_INV1 === 900000 && D_STALE === 18, 'one-database');
  /* table cards on the right: [id, title, tone] */
  var D_TB = [['terp-d-t0', '在庫', 'amber'], ['terp-d-t1', '財務', 'green'], ['terp-d-t2', '受注', 'blue'], ['terp-d-t3', '計画', 'purple']];
  var D_TY = [14, 96, 214, 298];
  var D_T = D_TB.map(function (t) { return t[0]; }), D_W = T.ids('terp-d-w', 4);
  var D_ALL = D_T.concat(['terp-d-ev', 'terp-d-db', 'terp-d-side', 'terp-d-x', 'terp-d-moral']);
  /* state: 0 = before, 1 = after; fail = show rollback */
  var dTables = function (a, st, on) {
    var after = st === 1;
    a.text('terp-d-t0', hd('在庫 · City Bike C1') + fld('手持在庫', after ? '<b>' + D_AFTER + '</b>' : D_ON, after ? 'terp-good' : ''));
    a.text('terp-d-t1', hd('財務 · 元帳') + fld('在庫', after ? yen(D_INV1) : yen(D_INV0), after ? 'terp-good' : '') +
      (after ? fld('売上原価', '+' + yen(D_VAL), 'terp-good') : ''));
    a.text('terp-d-t2', hd('受注 SO-5001') + fld('ステータス', after ? '出荷済 · 請求待ち' : '未出荷', after ? 'terp-good' : ''));
    a.text('terp-d-t3', hd('計画') + fld('引当可能数', after ? D_AFTER : D_ON, after ? 'terp-good' : ''));
    mark(a, D_T, on || [], 'terp-on');
  };
  S.push({
    level: 'core', id: 'one-database', title: 'ひとつの出来事、ひとつのデータベース', pillar: '連携', file: 'one-db.md',
    tag: 'ERPでは、出荷のようなひとつの業務イベントが<b>在庫・財務・販売・計画を同時に</b>更新します。',
    code: D_N.code,
    html: svg(D_TY.map(function (y, k) { return wire('terp-d-w' + k, T.line(338, 210, 470, y + 34), {}); }).join('')) +
      I('terp-d-ev', 20, 150, '', { w: 190, cls: 'terp-doc amber hidden' }) +
      I('terp-d-db', 232, 160, '<b>ERP</b><small>共通データベース</small>', { w: 110, h: 96, cls: 'terp-db hidden' }) +
      D_TB.map(function (t, k) { return I(t[0], 470, D_TY[k], '', { w: 310, cls: 'card terp-card terp-node-l ' + t[2] + ' hidden' }); }).join('') +
      I('terp-d-x', 20, 290, '', { w: 300, cls: 'terp-tag red hidden' }) +
      I('terp-d-side', 20, 22, '', { w: 300, cls: 'card gray terp-side hidden' }) +
      T.moral('terp-d-moral', 0, 404, 800, 'ひとつの出来事がすべてのビューを同時に更新'),
    steps: [
      { line: D_N.at('h1', 'e1'), say: f('倉庫がSO-5001の<b>自転車{0}台</b>を出荷します。ERPではこれがひとつの計上、つまり出荷に伴う出庫です。', D_QTY), run: function (a) {
        a.text('terp-d-ev', '<b>出荷を計上</b>' + kv([['受注', 'SO-5001'], ['数量', D_QTY], ['品目', 'City Bike C1']]));
        dTables(a, 0);
        paint(a, D_ALL, 'terp-d-ev terp-d-db'); wires(a, D_W, '');
      }, wait: 3200 },
      { line: D_N.at('h2', 'u1'), say: f('<b>在庫</b>は転記を保存した瞬間に{0}から{1}に減ります。', D_ON, D_AFTER), run: function (a) {
        a.text('terp-d-ev', '<b>出荷を計上</b>' + kv([['受注', 'SO-5001'], ['数量', D_QTY], ['品目', 'City Bike C1']]));
        dTables(a, 1, ['terp-d-t0']);
        paint(a, D_ALL, 'terp-d-ev terp-d-db terp-d-t0'); wires(a, D_W, 'terp-d-w0');
        a.send('terp-d-ev', 'terp-d-db', 'SO-5001'); a.later(600, function () { a.send('terp-d-db', 'terp-d-t0', '−' + D_QTY); });
      }, wait: 3400 },
      { line: D_N.at('u2'), say: f('<b>財務</b>にも反映されます。棚卸資産が{0}（{1} × 原価{2}）減り、売上原価が同額増えます。', yen(D_VAL), D_QTY, yen(D_COST)), run: function (a) {
        a.text('terp-d-ev', '<b>出荷を計上</b>' + kv([['受注', 'SO-5001'], ['数量', D_QTY], ['品目', 'City Bike C1']]));
        dTables(a, 1, ['terp-d-t1']);
        paint(a, D_ALL, 'terp-d-ev terp-d-db terp-d-t0 terp-d-t1'); wires(a, D_W, 'terp-d-w0 terp-d-w1');
        a.send('terp-d-db', 'terp-d-t1', yen(D_VAL));
      }, wait: 3800 },
      { line: D_N.at('u3', 'u4'), say: '<b>受注</b>は「出荷済み・請求待ち」と表示され、<b>計画</b>は次の顧客に回せる自転車が30台だけだと把握します。', run: function (a) {
        a.text('terp-d-ev', '<b>出荷を計上</b>' + kv([['受注', 'SO-5001'], ['数量', D_QTY], ['品目', 'City Bike C1']]));
        dTables(a, 1, ['terp-d-t2', 'terp-d-t3']);
        paint(a, D_ALL, ['terp-d-ev', 'terp-d-db'].concat(D_T)); wires(a, D_W, D_W);
        a.send('terp-d-db', 'terp-d-t2', '出荷済'); a.later(400, function () { a.send('terp-d-db', 'terp-d-t3', String(D_AFTER)); });
      }, wait: 3800 },
      { line: D_N.at('h2', 'u1', 'u2', 'u3', 'u4'), say: '4つのビュー、<b>1回の転記</b>。インターフェースも待ち時間もありません。全員が同じ数字を同時に見ます。', run: function (a) {
        a.text('terp-d-ev', '<b>出荷を計上</b>' + kv([['受注', 'SO-5001'], ['数量', D_QTY], ['品目', 'City Bike C1']]));
        dTables(a, 1, D_T);
        paint(a, D_ALL, ['terp-d-ev', 'terp-d-db'].concat(D_T)); wires(a, D_W, D_W);
      }, wait: 3400 },
      { line: D_N.at('h3', 'a1', 'a2'), say: '<b>すべてか無か</b>です。財務側が失敗すれば（例えば期間が締め済み）、在庫の変更も取り消されます。', run: function (a) {
        a.text('terp-d-ev', '<b>出荷を計上</b>' + kv([['受注', 'SO-5001'], ['数量', D_QTY], ['品目', 'City Bike C1']]));
        dTables(a, 0);
        a.text('terp-d-x', '✗ 財務：期間締め済み → 転記全体をロールバック');
        paint(a, D_ALL, ['terp-d-ev', 'terp-d-db', 'terp-d-x'].concat(D_T)); wires(a, D_W, D_W);
        a.flash('terp-d-x');
      }, wait: 4000 },
      { line: D_N.at('h4', 'b1', 'b2'), say: f('1つのデータベースがなければ、別々のシステムは<b>夜間バッチ</b>で同期します。{0}:00に計上した出荷が財務に届くのは翌日{1}:00で、{2}時間遅れです。', D_POST, D_BATCH, D_STALE), run: function (a) {
        a.text('terp-d-side', hd('別々のシステム') + li(f('出荷の計上は<b>{0}:00</b>、財務へのバッチは<b>0{1}:00</b>に実行されます。', D_POST, D_BATCH)) +
          li(f('<b>{0}時間</b>、在庫と財務の数字が食い違います。', D_STALE), 'terp-no') + li('バッチが失敗すれば、誰かが見つけて再送しなければなりません。', 'terp-no'));
        dTables(a, 1, []);
        paint(a, D_ALL, ['terp-d-side'].concat(D_T)); wires(a, D_W, '');
      }, wait: 4200 },
      { line: D_N.at('h5', 'p1', 'p2'), say: '密な連携の代償：<b>誤った変更</b>（設定ミスやバグのあるアドオン）もすべてに波及します。ERPにはガバナンスとテストが必要です。', run: function (a) {
        a.text('terp-d-side', hd('統合の代償') + li('勘定設定を1つ誤る → すべての出荷が誤った勘定に転記されます。', 'terp-no') +
          li('そのため、変更はオーナー、テストシステム、承認を経て行います。') + li('この先のレッスン：設定、テスト、本番切替。'));
        dTables(a, 1, []);
        paint(a, D_ALL, ['terp-d-side'].concat(D_T)); wires(a, D_W, '');
      }, wait: 4000 },
      { line: D_N.at('h6', 'k1'), say: 'ERPの核心：<b>1つの出来事がすべてのビューを同時に更新する</b>。1つのデータベースで、すべてか無かで。', run: function (a) {
        a.text('terp-d-ev', '<b>出荷を計上</b>' + kv([['受注', 'SO-5001'], ['数量', D_QTY], ['品目', 'City Bike C1']]));
        dTables(a, 1, D_T);
        paint(a, D_ALL, ['terp-d-ev', 'terp-d-db', 'terp-d-moral'].concat(D_T)); wires(a, D_W, D_W);
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'what-is-erp': {
      facts: [['ERP', '統合基幹業務システム：主要な業務プロセスを1つに統合したシステム'], ['モジュール', '販売や財務など、1つの領域を担うERPの部分'],
        ['信頼できる唯一の情報源', '全チームが参照する、合意された各レコードの唯一のコピー'], ['再入力', '別のシステムにすでにあるデータを入力し直すこと']],
      pitfalls: ['ERPをITプロジェクトとしてだけ扱う：実際には全チームの働き方が変わります。', '古いスプレッドシートを「念のため」残し、2つの真実が残り続ける。',
        'ERPで壊れたプロセスが直ると期待する：壊れたプロセスが速くなるだけです。'],
      uses: ['製造業者が部門ごとの15のツールを1つのERPに置き換える。', '成長中のスタートアップが倉庫を持つのを機に、会計ソフトから小規模なクラウドERPに移る。'],
      interview: [{ q: 'ERPが解決する課題を一言で言うと？', a: 'データのサイロをなくします。全部門が1つの共有データベースで作業するため、入力は1回で済み、レポートの数字が一致します。' },
        { q: 'スプレッドシートでは限界だというサインを2つ挙げてください。', a: '同じデータをチーム間で入力し直している。月末の数字が手作業の照合なしではチーム間で一致しない。' }]
    },
    'erp-modules': {
      facts: [['販売（SD／受注管理）', '見積、受注、出荷、請求'], ['購買（MM／調達）', '購買依頼、発注、入庫'],
        ['生産（PP／製造）', '部品表、工程表、製造指図、MRP'], ['財務会計（FI）／管理会計（CO）', '外部向けの帳簿／社内向けの原価・利益'],
        ['BOM', '部品表：製品の部品リスト']],
      pitfalls: ['各モジュールを単独で設計する：価値はモジュール間の受け渡しにあります。', '段階導入せず、初日から全モジュールを購入する。',
        '背後の業務プロセスを知らずにベンダーのコード（SD、MM）だけを覚える。'],
      uses: ['卸売業者が販売、購買、在庫、財務を使い、生産は使わない。', '資材所要量計画（MRP）が受注から製造指図と発注を作成する。'],
      interview: [{ q: 'なぜほぼすべてのモジュールが財務とつながるのですか？', a: 'ほぼすべての業務イベントにお金の影響があるからです：在庫評価額、買掛金、売掛金、売上、原価。ERPがそれを自動で転記します。' }]
    },
    'master-vs-transaction': {
      facts: [['マスタデータ', '長く使うレコード：得意先、品目、仕入先、勘定科目'], ['トランザクションデータ', '日付のある出来事：受注、出荷、請求書、入金'],
        ['設定', '第3の種類：会社コード、プラント、伝票タイプなど。プロジェクトで一度設定します'], ['取消', '転記済みの伝票を打ち消す新しい伝票。監査証跡は残ります']],
      pitfalls: ['既存の得意先を探さずに重複して作成する。', 'オーナーや承認なしに誰でもマスタを編集できるようにする。',
        'マスタデータを手作業で伝票に写し、ずれが生じる。'],
      uses: ['データチームが新しい仕入先を承認してから、購買が使えるようになる。', '価格変更を有効開始日付きでマスタに登録する。'],
      interview: [{ q: '価格表はマスタデータですか、トランザクションデータですか？', a: 'マスタデータです（条件データや価格データとも呼ばれます）。出来事ではなく、維持管理されて多くの受注で再利用されます。' },
        { q: '転記済みの請求書はどう訂正しますか？', a: '編集はしません。取消やクレジットノートを転記し、必要なら正しい請求書を新たに発行します。こうして監査証跡が完全に残ります。' }]
    },
    'one-database': {
      facts: [['転記', '業務伝票を保存し、在庫と帳簿を更新すること'], ['データベーストランザクション', 'まとめて保存される一連の変更。すべてか無か'],
        ['バッチインターフェース', 'スケジュールに従いシステム間でデータを移すジョブ'], ['リアルタイム', '後からではなく、転記した瞬間に更新']],
      pitfalls: ['環境の一部がまだ別システムなのに、「統合」なら即時だと思い込む。', '波及効果をテストせずに本番環境で共有設定を変更する。'],
      uses: ['納期回答（Available-to-promise）：販売は最新の在庫から納期を提示できます。', 'CFOが月末の連結を待たず、製品別の利益をその日のうちに確認する。'],
      interview: [{ q: '1つの共有データベースの主なメリットと主なリスクは何ですか？', a: 'メリット：1つの出来事がすべてのビューを同時に一貫して更新すること。リスク：結合が密なため、誤った変更や誤ったデータがすべてに広がること。ガバナンスとテストが必要です。' }]
    }
  });
})();
