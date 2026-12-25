/* Smart Cities track: Real world lessons (level 'pro').
 * Client-style work: winning a city tender (comprehensive evaluation), an on-demand bus in a shrinking town, an
 * incident review when river data goes silent, and the Japan smart city market (leading into the mini project).
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their lines by key with N.at('key').
 * Every step paints its full end state (paint/wires/css), so a deep link or a jump lands on the same picture.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * Policies are described as of 2026, by structure only. General education, not legal or financial advice.
 * People, towns, companies and figures are fictional examples; prices are example prices.
 * CSS: realworld.css (ids smc4-); the shared kit (smc-) is in core.css. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  /* ---------- kit (the same block opens every level file) ---------- */
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var f = function (s) { var v = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return v[+k + 1]; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var num = function (v, d) { var s = (d ? v.toFixed(d) : String(Math.round(v))); return s.replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (html, cls) { return '<div class="smc-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };
  var moral = function (id, text) { return I(id, 0, 402, '<span>' + text + '</span>', { w: 800, cls: 'moral smc-moral hidden' }); };
  var side = function (id) { return I(id, 508, 16, '', { w: 274, cls: 'card gray smc-side hidden' }); };
  var box = function (id, x, y, w, h, html, t) { return I(id, x, y, html, { w: w, h: h, cls: 'smc-box ' + (t || 'gray') + ' hidden' }); };
  var tag = function (id, x, y, w, html, t) { return I(id, x, y, html, { w: w, cls: 'smc-tag ' + (t || 'gray') + ' hidden' }); };
  var bt = function (b, s) { return '<b>' + b + '</b>' + (s ? '<small>' + s + '</small>' : ''); };
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error('smart-cities ' + name + ': notes key not found: ' + arguments[k]);
          out.push(i);
        }
        return out;
      }
    };
  };
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  var wires = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };
  var sideSet = function (a, id, title, lines) { a.text(id, hd(title) + lines.map(function (l) { return li(l); }).join('')); };


  var S = [];

  /* ======================= 13. Winning a city tender ======================= */
  /* comprehensive evaluation: technical score (max 70) + price score (max 30 × lowest bid ÷ this bid). ¥ million */
  var TD = { tech: 70, price: 30, cap: 300 };
  var TD_B = [['ホシノ・システムズ', 58, 280], ['カワベ・データ', 46, 220], ['ソラ・クラウド', 62, 298]];
  var TD_LOW = Math.min.apply(null, TD_B.map(function (r) { return r[2]; }));
  var tdPrice = function (bid) { return TD.price * TD_LOW / bid; };
  var TD_TOT = TD_B.map(function (r) { return r[1] + tdPrice(r[2]); });
  var TD_GAIN = [['オープンAPIとデータ出力を契約に明記', 3], ['応答時間付きの運用計画', 2], ['市内に常駐するサポート人員', 1]];
  var TD_NEW = TD_B[0][1] + sum(TD_GAIN.map(function (r) { return r[1]; }));
  var TD_NEWTOT = TD_NEW + tdPrice(TD_B[0][2]);
  var TD_NEED = TD_TOT[2] - TD_B[0][1];                 /* price score Hoshino would need without better tech */
  var TD_MAXBID = Math.floor(TD.price * TD_LOW / TD_NEED);
  if (TD_LOW !== 220 || TD_TOT[0].toFixed(1) !== '81.6' || TD_TOT[1].toFixed(1) !== '76.0' || TD_TOT[2].toFixed(1) !== '84.1' || TD_NEW !== 64 ||
    TD_NEWTOT.toFixed(1) !== '87.6' || TD_MAXBID !== 252) throw new Error('sc-tender: data');
  var td = notes('sc-tender', [
    ['h1', '# 青川市 都市データ基盤の入札'],
    ['s1', f('構築＋5年間の運用・上限{0}百万円', TD.cap)],
    ['s2', f('点数 = 技術点（最大{0}）+ 価格点（最大{1}）', TD.tech, TD.price)],
    ['s3', '価格点 = 30 × 最低入札額 ÷ 自社の入札額'],
    ['b1', ''],
    ['h2', '# 第1ラウンド（仮の点数）'],
    ['r1', f('ホシノ{0}・カワベ{1}・ソラ{2}', TD_TOT[0].toFixed(1), TD_TOT[1].toFixed(1), TD_TOT[2].toFixed(1))],
    ['b2', ''],
    ['h3', '# 市が重視するものを読む'],
    ['v1', 'オープンデータの権利、運用、地元サポート'],
    ['v2', f('提案を書き直し：技術点{0} → {1}', TD_B[0][1], TD_NEW)],
    ['v3', f('代わりに値下げなら：勝つには入札額 ≤ {0}百万円', TD_MAXBID)],
    ['b3', ''],
    ['h4', '# まとめ'],
    ['t1', '市が重視するもので勝ち、実行できる額で入札する']
  ]);
  var TD_R = ids('smc4-td-r', 3), TD_T = ids('smc4-td-t', 3), TD_P = ids('smc4-td-p', 3), TD_G = ids('smc4-td-g', 3);
  var TD_ALL = TD_R.concat(TD_T, TD_P, TD_G, ['smc4-td-rule', 'smc4-td-ax', 'smc4-td-lg', 'smc4-td-win', 'smc4-td-cut', 'smc4-td-side', 'smc4-td-moral']);
  var TD_PX = 3.5, TD_X0 = 170;
  var tdHtml = TD_B.map(function (r, k) {
    var y = 70 + k * 74;
    return I('smc4-td-r' + k, 20, y + 4, bt(r[0], f('入札{0}百万円', r[2])), { w: 140, cls: 'smc4-name hidden' }) +
      I('smc4-td-t' + k, TD_X0, y, '<span>' + r[1] + '</span>', { w: Math.round(r[1] * TD_PX), h: 40, cls: 'smc-seg blue hidden' }) +
      I('smc4-td-p' + k, TD_X0 + Math.round(r[1] * TD_PX), y, '<span>' + tdPrice(r[2]).toFixed(1) + '</span>', { w: Math.round(tdPrice(r[2]) * TD_PX), h: 40, cls: 'smc-seg amber hidden' });
  }).join('');
  var tdBars = function (a, hoshTech) {
    /* Hoshino's technical bar grows when the proposal is rewritten */
    var t = hoshTech, p = tdPrice(TD_B[0][2]);
    a.css('smc4-td-t0', 'width', Math.round(t * TD_PX) + 'px'); a.text('smc4-td-t0', '<span>' + t + '</span>');
    a.css('smc4-td-p0', 'left', (TD_X0 + Math.round(t * TD_PX)) + 'px');
    a.text('smc4-td-win', t === TD_NEW ? f('ホシノ・システムズが{0}で勝利', (t + p).toFixed(1)) : f('ソラ・クラウドが{0}で首位', TD_TOT[2].toFixed(1)));
  };
  var TD_ROWS = TD_R.concat(TD_T, TD_P).join(' ') + ' smc4-td-ax smc4-td-lg';
  S.push({
    level: 'pro', id: 'sc-tender', title: '顧客プロジェクト：自治体の入札に勝つ', pillar: '顧客事例', file: 'tender.md',
    tag: '公共の入札は<b>品質と価格</b>を合わせて採点します。値下げする前に、市が何を重視しているかを読みましょう。',
    code: td.code,
    html:
      tag('smc4-td-rule', 20, 14, 470, f('合計 = 技術点（最大{0}）+ 価格点（最大{1}）・価格点 = 30 × {2}百万円 ÷ 入札額', TD.tech, TD.price, TD_LOW), 'gray') +
      I('smc4-td-lg', 170, 46, '<i class="smc-sw blue"></i>技術点 <i class="smc-sw amber"></i>価格点', { w: 320, cls: 'smc-cap hidden' }) +
      I('smc4-td-ax', TD_X0, 66, '', { w: 2, h: 220, cls: 'smc-axis hidden' }) + tdHtml +
      TD_GAIN.map(function (r, k) { return tag('smc4-td-g' + k, 20, 296 + k * 30, 470, f('+{0} · {1}', r[1], r[0]), 'green'); }).join('') +
      tag('smc4-td-win', 20, 296, 470, '', 'purple') +
      I('smc4-td-cut', 20, 296, f('価格だけで勝つ道：ホシノは{0}百万円以下で入札する必要があり、原価見積もりを{1}百万円下回ります。実行が危うい。', TD_MAXBID, TD_B[0][2] - TD_MAXBID), { w: 470, h: 50, cls: 'smc-alert hidden' }) +
      side('smc4-td-side') +
      moral('smc4-td-moral', '市が重視するもので勝ち、実行できる額で入札する'),
    steps: [
      { line: td.at('h1', 's1'), say: f('青川市が都市データ基盤を入札にかけます。構築と5年間の運用で、上限は<b>{0}百万円</b>です。あなたはホシノ・システムズ（架空）の社員です。', TD.cap), run: function (a) {
        tdBars(a, TD_B[0][1]);
        sideSet(a, 'smc4-td-side', '入札資料', ['要件：基盤がすべきこと。', '評価基準とその配点。', '契約条件：データの権利、SLA、出口。']);
        paint(a, TD_ALL, 'smc4-td-rule smc4-td-side');
      }, wait: 3800 },
      { line: td.at('s2', 's3'), say: '市は<b>総合評価</b>を使います。最大70点の技術点と、最大30点の価格点です。最も安いものが自動的に最善とは限りません。', run: function (a) {
        tdBars(a, TD_B[0][1]);
        sideSet(a, 'smc4-td-side', '2つの点数', ['技術点：公開された基準で審査委員会が評価。', '価格点：最低入札者が30点満点。', '日本の公共機関は複雑なIT案件でこの方式を使う。']);
        paint(a, TD_ALL, 'smc4-td-rule smc4-td-side');
        a.flash('smc4-td-rule');
      }, wait: 4000 },
      { line: td.at('h2'), say: f('3社が入札します。カワベ・データが{0}百万円で最安なので、<b>価格点30点</b>満点を得ます。', TD_LOW), run: function (a) {
        tdBars(a, TD_B[0][1]);
        sideSet(a, 'smc4-td-side', '価格点', TD_B.map(function (r) { return f('{0}: 30 × {1} ÷ {2} = {3}', r[0], TD_LOW, r[2], tdPrice(r[2]).toFixed(1)); }));
        paint(a, TD_ALL, TD_R.concat(TD_P).join(' ') + ' smc4-td-rule smc4-td-side');
        TD_P.forEach(function (id, k) { a.css(id, 'left', TD_X0 + 'px'); });
      }, wait: 4000 },
      { line: td.at('r1'), say: f('技術点を足します。ソラ・クラウドが<b>{0}</b>で首位、ホシノは{1}で2位です。', TD_TOT[2].toFixed(1), TD_TOT[0].toFixed(1)), run: function (a) {
        tdBars(a, TD_B[0][1]);
        TD_P.forEach(function (id, k) { if (k) a.css(id, 'left', (TD_X0 + Math.round(TD_B[k][1] * TD_PX)) + 'px'); });
        sideSet(a, 'smc4-td-side', '合計', TD_B.map(function (r, k) { return f('{0}: {1} + {2} = <b>{3}</b>', r[0], r[1], tdPrice(r[2]).toFixed(1), TD_TOT[k].toFixed(1)); }));
        paint(a, TD_ALL, TD_ROWS + ' smc4-td-rule smc4-td-win smc4-td-side');
        a.flash('smc4-td-t2 smc4-td-p2');
      }, wait: 4200 },
      { line: td.at('h3', 'v1'), say: '営業チームは値下げしたがっています。まず評価基準を読みましょう。市は<b>オープンデータの権利</b>、運用、地元サポートに点を与えています。', run: function (a) {
        tdBars(a, TD_B[0][1]);
        TD_P.forEach(function (id, k) { if (k) a.css(id, 'left', (TD_X0 + Math.round(TD_B[k][1] * TD_PX)) + 'px'); });
        sideSet(a, 'smc4-td-side', '点が隠れている場所', ['前回の事業の教訓：ロックイン、遅い修理。', '質問期間に「運用」の意味を尋ねる。', '調達担当だけでなく、事業部署と話す。']);
        paint(a, TD_ALL, TD_ROWS + ' smc4-td-rule smc4-td-side');
      }, wait: 4200 },
      { line: td.at('v2'), say: f('ホシノは提案を書き直します。オープンAPIとデータ出力の条項、応答時間付きの運用計画、市内の人員です。<b>+{0}点</b>。', TD_NEW - TD_B[0][1]), run: function (a) {
        tdBars(a, TD_B[0][1]);
        TD_P.forEach(function (id, k) { if (k) a.css(id, 'left', (TD_X0 + Math.round(TD_B[k][1] * TD_PX)) + 'px'); });
        sideSet(a, 'smc4-td-side', 'どの変更も安く済む', ['APIはすでにある：契約に書くだけ。', '運用計画は他市の手順書を再利用。', 'エンジニア1人が市に移る。']);
        paint(a, TD_ALL, TD_ROWS + ' ' + TD_G.join(' ') + ' smc4-td-rule smc4-td-side');
      }, wait: 4200 },
      { line: td.at('v2'), say: f('価格は同じで、技術点{0} → {1}。ホシノの合計は<b>{2}</b>となり、ソラを上回ります。', TD_B[0][1], TD_NEW, TD_NEWTOT.toFixed(1)), run: function (a) {
        tdBars(a, TD_NEW);
        TD_P.forEach(function (id, k) { if (k) a.css(id, 'left', (TD_X0 + Math.round(TD_B[k][1] * TD_PX)) + 'px'); });
        sideSet(a, 'smc4-td-side', '新しい合計', [f('ホシノ：{0} + {1} = <b>{2}</b>', TD_NEW, tdPrice(TD_B[0][2]).toFixed(1), TD_NEWTOT.toFixed(1)), f('ソラ・クラウド：{0}', TD_TOT[2].toFixed(1)), f('カワベ・データ：{0}', TD_TOT[1].toFixed(1))]);
        paint(a, TD_ALL, TD_ROWS + ' smc4-td-rule smc4-td-win smc4-td-side');
        a.flash('smc4-td-t0 smc4-td-win');
      }, wait: 4200 },
      { line: td.at('v3'), say: f('価格だけで勝つには<b>{0}百万円</b>以下での入札が必要で、原価を{1}百万円下回ります。入札に勝って、プロジェクトに負けるのです。', TD_MAXBID, TD_B[0][2] - TD_MAXBID), run: function (a) {
        tdBars(a, TD_B[0][1]);
        TD_P.forEach(function (id, k) { if (k) a.css(id, 'left', (TD_X0 + Math.round(TD_B[k][1] * TD_PX)) + 'px'); });
        sideSet(a, 'smc4-td-side', '価格の罠', [f('必要な価格点：{0} − {1} = {2}', TD_TOT[2].toFixed(1), TD_B[0][1], TD_NEED.toFixed(1)), f('入札額 ≤ 30 × {0} ÷ {1} = {2}', TD_LOW, TD_NEED.toFixed(1), TD_MAXBID), '安すぎる案件は、まずテストと人員が削られる。']);
        paint(a, TD_ALL, TD_ROWS + ' smc4-td-rule smc4-td-cut smc4-td-side');
        a.flash('smc4-td-cut');
      }, wait: 4400 },
      { line: td.at('h4', 't1'), say: 'まとめ：市が<b>重視するもの</b>で点を取り、守れる約束を契約に書き、実行にかかる費用より安く入札してはいけません。', run: function (a) {
        tdBars(a, TD_NEW);
        TD_P.forEach(function (id, k) { if (k) a.css(id, 'left', (TD_X0 + Math.round(TD_B[k][1] * TD_PX)) + 'px'); });
        sideSet(a, 'smc4-td-side', '入札のチェックリスト', ['すべての基準を提案書の章に対応させる。', '実際の原価見積もりから価格を決める。', 'データの権利と出口計画をはっきり書く。']);
        paint(a, TD_ALL, TD_ROWS + ' smc4-td-rule smc4-td-win smc4-td-side smc4-td-moral');
      }, wait: 4000 }
    ]
  });

  /* ======================= 14. On-demand bus in a shrinking town ======================= */
  /* Kitase Town (fictional): fixed-route bus vs on-demand pilot, one year each. ¥ million, rides */
  var DB = { pop: 18000, fCost: 48, fRides: 30000, dCost: 42, dRides: 35000, phone: 60, vans: 5, runs: 36, empty: 40 };
  var DB_FPER = DB.fCost * 1e6 / DB.fRides, DB_DPER = DB.dCost * 1e6 / DB.dRides;
  /* rides a day by zone, fixed route vs on-demand */
  var DB_Z = [['駅', 40, 38], ['病院', 22, 30], ['北の丘陵', 6, 18], ['川沿い', 9, 14], ['旧市街', 18, 20], ['農村部', 3, 9]];
  var DB_FD = sum(DB_Z.map(function (r) { return r[1]; })), DB_DD = sum(DB_Z.map(function (r) { return r[2]; }));
  if (DB_FPER !== 1600 || DB_DPER !== 1200 || DB_FD !== 98 || DB_DD !== 129) throw new Error('sc-demand-bus: data');
  var db = notes('sc-demand-bus', [
    ['h1', f('# 北瀬町（架空）・人口{0}人', num(DB.pop))],
    ['p1', f('固定ルートのバス：1日{0}便、{1}%はほぼ空', DB.runs, DB.empty)],
    ['p2', '運転手が足りず、高齢の住民は運転できない'],
    ['b1', ''],
    ['h2', '# オンデマンドの実証'],
    ['d1', f('ワゴン{0}台、アプリか電話で予約、相乗り', DB.vans)],
    ['d2', f('予約の{0}%は電話', DB.phone)],
    ['b2', ''],
    ['h3', '# それぞれ1年間'],
    ['r1', f('固定：{0}百万円・{1}回・1回¥{2}', DB.fCost, num(DB.fRides), num(DB_FPER))],
    ['r2', f('オンデマンド：{0}百万円・{1}回・1回¥{2}', DB.dCost, num(DB.dRides), num(DB_DPER))],
    ['b3', ''],
    ['h4', '# 地域で合意する'],
    ['l1', '地域公共交通会議：タクシー、バス会社、住民'],
    ['b4', ''],
    ['h5', '# まとめ'],
    ['t1', '今いる利用者に合わせ、電話予約も含めて設計する']
  ]);
  var DB_ZB = ids('smc4-db-z', 6);
  var DB_ALL = DB_ZB.concat(['smc4-db-bus', 'smc4-db-van', 'smc4-db-ph', 'smc4-db-k0', 'smc4-db-k1', 'smc4-db-k2', 'smc4-db-cn', 'smc4-db-tot', 'smc4-db-side', 'smc4-db-moral']);
  var dbZones = function (a, mode) {   /* 0 fixed counts, 1 on-demand counts */
    DB_Z.forEach(function (r, k) {
      var v = mode ? r[2] : r[1];
      a.text('smc4-db-z' + k, bt(r[0], f('1日{0}回の乗車', v)));
      tone(a, 'smc4-db-z' + k, v < 10 ? 'red' : v < 20 ? 'amber' : 'green');
    });
    a.text('smc4-db-tot', mode ? f('オンデマンド：町全体で1日{0}回の乗車', DB_DD) : f('固定ルート：1日{0}回の乗車、大半は駅の近く', DB_FD));
  };
  var DB_MAP = DB_ZB.join(' ') + ' smc4-db-tot';
  var DB_KP = 'smc4-db-k0 smc4-db-k1 smc4-db-k2';
  S.push({
    level: 'pro', id: 'sc-demand-bus', title: '顧客プロジェクト：縮小する町のオンデマンドバス', pillar: '顧客事例', file: 'demand-bus.md',
    tag: '小さな町の空いた固定ルートのバスは、アプリや電話で予約する<b>相乗りのワゴン</b>に変えられます。',
    code: db.code,
    html:
      DB_Z.map(function (r, k) { return box('smc4-db-z' + k, 20 + (k % 3) * 158, 20 + Math.floor(k / 3) * 84, 150, 72, '', 'gray'); }).join('') +
      tag('smc4-db-tot', 20, 196, 470, '', 'gray') +
      box('smc4-db-bus', 20, 238, 225, 58, bt('固定ルートのバス', f('決まった3ルートで1日{0}便', DB.runs)), 'gray') +
      box('smc4-db-van', 265, 238, 225, 58, bt('オンデマンドのワゴン', f('ワゴン{0}台、予約ごとにルートを作成', DB.vans)), 'blue') +
      tag('smc4-db-ph', 20, 306, 470, f('予約の{0}%は電話：高齢の利用者の分はオペレーターが入力', DB.phone), 'purple') +
      I('smc4-db-k0', 20, 238, '<small>固定・1回あたり費用</small><b>' + f('¥{0}', num(DB_FPER)) + '</b><i>' + f('¥{0}M ÷ {1}', DB.fCost, num(DB.fRides)) + '</i>', { w: 150, cls: 'smc-kpi gray hidden' }) +
      I('smc4-db-k1', 180, 238, '<small>オンデマンド・1回あたり費用</small><b>' + f('¥{0}', num(DB_DPER)) + '</b><i>' + f('¥{0}M ÷ {1}', DB.dCost, num(DB.dRides)) + '</i>', { w: 150, cls: 'smc-kpi green hidden' }) +
      I('smc4-db-k2', 340, 238, '<small>1日の乗車数</small><b>' + f('{0} → {1}', DB_FD, DB_DD) + '</b><i>丘陵地と農村部への移動が増加</i>', { w: 150, cls: 'smc-kpi blue hidden' }) +
      I('smc4-db-cn', 20, 340, 'タクシー会社は運賃収入の減少を心配します。地域公共交通会議でゾーン、時間、運賃を一緒に合意します。', { w: 470, h: 50, cls: 'smc-alert hidden' }) +
      side('smc4-db-side') +
      moral('smc4-db-moral', '今いる利用者に合わせ、電話予約も含めて設計する'),
    steps: [
      { line: db.at('h1', 'p1'), say: f('北瀬町（架空）は人口{0}人で、固定ルートのバスがあります。便の<b>{1}%</b>はほとんど誰も乗せていません。', num(DB.pop), DB.empty), run: function (a) {
        dbZones(a, 0);
        sideSet(a, 'smc4-db-side', '顧客', ['町の企画課。', '予算：バスへの補助金、毎年増加。', '依頼：「交通は守り、支出は減らしたい」。']);
        paint(a, DB_ALL, 'smc4-db-bus smc4-db-side');
      }, wait: 3800 },
      { line: db.at('p2'), say: '2つの圧力があります。<b>運転手が足りない</b>こと（2024年4月からの時間外労働の上限規制でさらに難しくなりました）と、運転をやめた高齢の住民に移動手段が必要なことです。', run: function (a) {
        dbZones(a, 0);
        sideSet(a, 'smc4-db-side', 'なぜ今か', ['バスとタクシーの運転手が減っている。', '免許を返納する75歳以上の住民が増えている。', '病院と買い物の移動が最も大切。']);
        paint(a, DB_ALL, 'smc4-db-bus smc4-db-side');
      }, wait: 4000 },
      { line: db.at('p1'), say: f('ゾーン別の乗車データが問題を示します。駅の近くは混み、ルートがほとんど届かない丘陵地と農村部では<b>ほぼ乗車がありません</b>。合計で1日{0}回です。', DB_FD), run: function (a) {
        dbZones(a, 0);
        sideSet(a, 'smc4-db-side', 'データを読む', ['停留所ごとのICカードのタッチと運転手の計数。', '乗車が少ないのは、需要が少ないか、サービスがないか。', '赤いゾーンの住民に聞く。']);
        paint(a, DB_ALL, DB_MAP + ' smc4-db-side');
        a.flash('smc4-db-z2 smc4-db-z5');
      }, wait: 4200 },
      { line: db.at('h2', 'd1'), say: f('実証では一部のルートを<b>相乗りワゴン{0}台</b>に置き換えます。利用者が予約し、ソフトウェアが近い依頼を1つのルートにまとめます。', DB.vans), run: function (a) {
        dbZones(a, 0);
        sideSet(a, 'smc4-db-side', 'オンデマンドの仕組み', ['自宅近くの決まった地点で乗車。', '30分前まで予約できる。', '相乗りで1回あたりの費用を抑える。']);
        paint(a, DB_ALL, DB_MAP + ' smc4-db-bus smc4-db-van smc4-db-side');
        a.flash('smc4-db-van');
      }, wait: 4000 },
      { line: db.at('d2'), say: f('利用者の多くは高齢で、スマートフォンを持たない人も多く、予約の<b>{0}%</b>は電話です。オペレーターが同じシステムに入力します。', DB.phone), run: function (a) {
        dbZones(a, 0);
        sideSet(a, 'smc4-db-side', 'デジタルデバイド', ['アプリだけのサービスでは主な利用者を取りこぼす。', '日中の電話窓口に地元の人を配置。', '地域の集会所でボランティアを育てる。']);
        paint(a, DB_ALL, DB_MAP + ' smc4-db-bus smc4-db-van smc4-db-ph smc4-db-side');
      }, wait: 4200 },
      { line: db.at('h3', 'r1', 'r2'), say: f('1年後、1回あたりの費用は<b>¥{0}</b>から<b>¥{1}</b>に下がり、ワゴンが丘陵地に届くので乗車も増えました。', num(DB_FPER), num(DB_DPER)), run: function (a) {
        dbZones(a, 1);
        sideSet(a, 'smc4-db-side', '1回あたりの費用', ['総費用 ÷ 乗車回数、同じ1年間で。', '費用は下がり、乗車は増えた。', '運賃でまかなえるのは一部で、残りは町が払う。']);
        paint(a, DB_ALL, DB_MAP + ' ' + DB_KP + ' smc4-db-side');
        a.flash('smc4-db-k1');
      }, wait: 4200 },
      { line: db.at('r2'), say: f('1日の乗車は{0}回から<b>{1}</b>回に増えました。赤いゾーンが黄色に変わりました。需要はあったのに、サービスがなかったのです。', DB_FD, DB_DD), run: function (a) {
        dbZones(a, 1);
        sideSet(a, 'smc4-db-side', '費用だけでなく成果を', ['最も増えたのは病院への移動。', '待ち時間をKPIとして追う。', '利用者に聞く：外出が増えたか？']);
        paint(a, DB_ALL, DB_MAP + ' ' + DB_KP + ' smc4-db-side');
        a.flash('smc4-db-z1 smc4-db-z2 smc4-db-z5');
      }, wait: 4200 },
      { line: db.at('h4', 'l1'), say: 'タクシー会社は運賃収入の減少を心配します。日本では<b>地域公共交通会議</b>に事業者、住民、町が集まり、ゾーン、時間、運賃を合意します。', run: function (a) {
        dbZones(a, 1);
        sideSet(a, 'smc4-db-side', '関係者', ['タクシー・バス事業者：ワゴンの運行も担うことが多い。', '住民と病院。', '地方運輸局。']);
        paint(a, DB_ALL, DB_MAP + ' ' + DB_KP + ' smc4-db-cn smc4-db-side');
      }, wait: 4400 },
      { line: db.at('h5', 't1'), say: 'まとめ：乗車データと住民から始め、<b>電話予約</b>も前提に設計し、地元の事業者とサービスを合意しましょう。', run: function (a) {
        dbZones(a, 1);
        sideSet(a, 'smc4-db-side', '顧客に渡すもの', ['1回あたり費用とゾーン別の乗車数。', '待ち時間と利用者アンケート。', '判断：延長、変更、または中止。']);
        paint(a, DB_ALL, DB_MAP + ' ' + DB_KP + ' smc4-db-side smc4-db-moral');
      }, wait: 4000 }
    ]
  });

  /* ======================= 15. Incident: river data goes silent ======================= */
  /* typhoon night; minutes after 21:00 */
  var IC = { last: 40, seen: 85, fall: 95, power: 130, target: 10 };
  var IC_DET = IC.seen - IC.last, IC_GAP = IC.power - IC.last;
  var icT = function (m) { var h = 21 + Math.floor(m / 60), mm = m % 60; return h + ':' + (mm < 10 ? '0' : '') + mm; };
  if (IC_DET !== 45 || IC_GAP !== 90 || icT(IC.last) !== '21:40' || icT(IC.power) !== '23:10') throw new Error('sc-incident: data');
  var ic = notes('sc-incident', [
    ['h1', '# インシデント：河川センサーが沈黙'],
    ['e1', f('{0} 上流センサー3基から最後の測定値', icT(IC.last))],
    ['e2', 'ダッシュボードは古い水位を表示し続ける：落ち着いて見える'],
    ['e3', f('{0} 当直職員が気づく（{1}分後）', icT(IC.seen), IC_DET)],
    ['e4', f('{0} 公式の河川情報＋巡回に切り替え', icT(IC.fall))],
    ['e5', f('{0} 可搬バッテリーを設置、データ復旧', icT(IC.power))],
    ['b1', ''],
    ['h2', '# 原因'],
    ['c1', 'ゲートウェイの停電、予備電源なし'],
    ['b2', ''],
    ['h3', '# 責めない振り返り：対策'],
    ['a1', f('{0}分間データがなければアラート', IC.target)],
    ['a2', 'すべての測定値にデータの古さを表示'],
    ['a3', '重要なゲートウェイに予備バッテリー'],
    ['b3', ''],
    ['h4', '# まとめ'],
    ['t1', '沈黙はシグナル：データの欠落でアラートを']
  ]);
  var IC_EV = [['e0', IC.last, '最後のデータ', 'red'], ['e1', IC.seen, '気づいた', 'amber'], ['e2', IC.fall, '代替手段', 'blue'], ['e3', IC.power, 'データ復旧', 'green']];
  var IC_X0 = 40, IC_PX = 3;
  var icX = function (m) { return IC_X0 + (m - 20) * IC_PX; };
  var IC_E = IC_EV.map(function (r) { return 'smc4-ic-' + r[0]; });
  var IC_ALL = IC_E.concat(['smc4-ic-axis', 'smc4-ic-t0', 'smc4-ic-t1', 'smc4-ic-chart', 'smc4-ic-flat', 'smc4-ic-real', 'smc4-ic-gap', 'smc4-ic-det', 'smc4-ic-gw',
    'smc4-ic-a0', 'smc4-ic-a1', 'smc4-ic-a2', 'smc4-ic-side', 'smc4-ic-moral']);
  var IC_W = ['smc4-ic-wf', 'smc4-ic-wr'];
  var IC_TL = 'smc4-ic-axis smc4-ic-t0 smc4-ic-t1';
  S.push({
    level: 'pro', id: 'sc-incident', title: 'インシデントの振り返り：河川データが沈黙したとき', pillar: '運用', file: 'incident.md',
    tag: '台風の夜、河川センサーが止まり、ダッシュボードは<b>落ち着いて見えます</b>。データの欠落でアラームを鳴らさなければなりません。',
    code: ic.code,
    html: svg(wire('smc4-ic-wf', 'M 40 150 L 160 140 L 490 140', { cls: 'smc-blue', marker: 'none' }) +
      wire('smc4-ic-wr', 'M 160 140 L 260 110 L 360 72 L 450 56', { cls: 'smc-red dashed', marker: 'none' })) +
      I('smc4-ic-chart', 20, 20, '町の橋の河川水位', { w: 470, cls: 'smc-cap hidden' }) +
      tag('smc4-ic-flat', 300, 150, 190, 'ダッシュボード：横ばい（古い値）', 'blue') +
      tag('smc4-ic-real', 300, 90, 190, '実際の川：急上昇', 'red') +
      I('smc4-ic-axis', IC_X0 - 20, 240, '', { w: 470, h: 2, cls: 'smc-axis hidden' }) +
      I('smc4-ic-t0', IC_X0 - 30, 248, '21:20', { w: 60, cls: 'smc-cap smc-c hidden' }) +
      I('smc4-ic-t1', icX(140) - 30, 248, '23:20', { w: 60, cls: 'smc-cap smc-c hidden' }) +
      IC_EV.map(function (r, k) { return I('smc4-ic-' + r[0], icX(r[1]) - 40, k % 2 ? 268 : 196, bt(icT(r[1]), r[2]), { w: 80, cls: 'smc4-ev ' + r[3] + ' hidden' }); }).join('') +
      I('smc4-ic-gap', icX(IC.last), 236, '', { w: IC_GAP * IC_PX, h: 10, cls: 'smc4-gap hidden' }) +
      tag('smc4-ic-det', 20, 318, 470, f('気づくまで：{0}分・目標：{1}分未満', IC_DET, IC.target), 'amber') +
      I('smc4-ic-gw', 20, 318, '原因：停電が上流センサー3基を中継するゲートウェイに及んだ。電池がなかった。', { w: 470, h: 50, cls: 'smc-alert hidden' }) +
      tag('smc4-ic-a0', 20, 20, 470, f('1・センサーが{0}分沈黙したらアラート', IC.target), 'green') +
      tag('smc4-ic-a1', 20, 56, 470, '2・すべての測定値の古さを表示し、古ければグレーに', 'green') +
      tag('smc4-ic-a2', 20, 92, 470, '3・重要なゲートウェイに6時間の予備バッテリー', 'green') +
      side('smc4-ic-side') +
      moral('smc4-ic-moral', '沈黙はシグナル：データの欠落でアラートを'),
    steps: [
      { line: ic.at('h1', 'e1'), say: f('台風の夜。<b>{0}</b>、上流の河川センサー3基が最後の測定値を送ります。まだ誰も知りません。', icT(IC.last)), run: function (a) {
        sideSet(a, 'smc4-ic-side', '状況', ['大雨、強風、各地で停電。', '河川チームがダッシュボードを見ている。', '上流センサーで約1時間前に警戒できる。']);
        paint(a, IC_ALL, IC_TL + ' smc4-ic-e0 smc4-ic-side'); wires(a, IC_W, '');
        a.flash('smc4-ic-e0');
      }, wait: 3800 },
      { line: ic.at('e2'), say: 'ダッシュボードは<b>最後の値</b>を表示し続けます。線は平らで落ち着いて見えますが、実際の川は上昇しています。', run: function (a) {
        sideSet(a, 'smc4-ic-side', '古いデータは普通に見える', ['エラーは出ず、値が変わらなくなるだけ。', '嵐の中の平らな線は心配すべき。', 'グラフがデータの古さを隠している。']);
        paint(a, IC_ALL, 'smc4-ic-chart smc4-ic-flat smc4-ic-real smc4-ic-side'); wires(a, IC_W, IC_W.join(' '));
      }, wait: 4200 },
      { line: ic.at('e3'), say: f('{0}、当直職員がタイムスタンプに気づきます。データなしで<b>{1}分</b>。流れの速い川では、警戒時間の大半です。', icT(IC.seen), IC_DET), run: function (a) {
        sideSet(a, 'smc4-ic-side', '検知', [f('気づくまで{0}分。', IC_DET), '人が、偶然に見つけた。', 'データの欠落に対するアラートがなかった。']);
        paint(a, IC_ALL, IC_TL + ' smc4-ic-e0 smc4-ic-e1 smc4-ic-det smc4-ic-side'); wires(a, IC_W, '');
        a.flash('smc4-ic-det');
      }, wait: 4200 },
      { line: ic.at('e4'), say: f('{0}、チームは<b>公式の河川情報</b>に切り替え、橋に巡回を送ります。手順書にこの代替手段はありましたが、始まりが遅れました。', icT(IC.fall)), run: function (a) {
        sideSet(a, 'smc4-ic-side', '代替手段', ['国の河川情報は動いている。', '巡回が水位計を目で読む。', '警報の判断は職員が行う。']);
        paint(a, IC_ALL, IC_TL + ' smc4-ic-e0 smc4-ic-e1 smc4-ic-e2 smc4-ic-side'); wires(a, IC_W, '');
      }, wait: 4200 },
      { line: ic.at('e5'), say: f('{0}、作業班が可搬バッテリーを設置し、データが戻ります。1年で最悪の夜に<b>{1}分の空白</b>です。', icT(IC.power), IC_GAP), run: function (a) {
        sideSet(a, 'smc4-ic-side', '復旧', ['データ復旧。空白は記録に残す。', '今回はけが人はいなかった。', 'さあ、責めずに原因を探る。']);
        paint(a, IC_ALL, IC_TL + ' ' + IC_E.join(' ') + ' smc4-ic-gap smc4-ic-side'); wires(a, IC_W, '');
      }, wait: 4200 },
      { line: ic.at('h2', 'c1'), say: '原因：停電が、3基すべてのセンサーを中継する<b>ゲートウェイ</b>に及びました。センサーには電池がありましたが、ゲートウェイにはありませんでした。', run: function (a) {
        sideSet(a, 'smc4-ic-side', '単一障害点', ['センサー3基に、ゲートウェイ1台。', '平常時向けの設計で、嵐を想定していない。', '資産台帳で重要機器として扱われていなかった。']);
        paint(a, IC_ALL, IC_TL + ' ' + IC_E.join(' ') + ' smc4-ic-gap smc4-ic-gw smc4-ic-side'); wires(a, IC_W, '');
        a.flash('smc4-ic-gw');
      }, wait: 4200 },
      { line: ic.at('h3', 'a1'), say: f('<b>責めない振り返り</b>は、誰がではなく、何がそれを起こしたかを問います。最初の対策：重要なセンサーが{0}分沈黙したらアラートを出す。', IC.target), run: function (a) {
        sideSet(a, 'smc4-ic-side', '責めない振り返り', ['まず事実の時系列。', '原因は人ではなくシステムに。', '担当者と期日付きの対策。']);
        paint(a, IC_ALL, IC_TL + ' ' + IC_E.join(' ') + ' smc4-ic-a0 smc4-ic-side'); wires(a, IC_W, '');
      }, wait: 4200 },
      { line: ic.at('a2', 'a3'), say: 'さらに、すべての測定値の<b>古さ</b>を表示して古いものをグレーにし、重要なゲートウェイに予備バッテリーを加えます。', run: function (a) {
        sideSet(a, 'smc4-ic-side', '設計を直す', ['利用者がデータの古さを見られるように。', '故障の痛手が最も大きい場所に予備電源。', '試す：訓練で電源を抜く。']);
        paint(a, IC_ALL, IC_TL + ' ' + IC_E.join(' ') + ' smc4-ic-a0 smc4-ic-a1 smc4-ic-a2 smc4-ic-side'); wires(a, IC_W, '');
      }, wait: 4200 },
      { line: ic.at('h4', 't1'), say: 'まとめ：都市のシステムでは<b>沈黙はシグナル</b>です。データの欠落でアラートを出し、古さを表示し、単一障害点をなくしましょう。', run: function (a) {
        sideSet(a, 'smc4-ic-side', 'すべての重要なデータに', ['想定する送信間隔と沈黙アラート。', '画面にデータの古さ。', '手順書の代替手段を、練習しておく。']);
        paint(a, IC_ALL, 'smc4-ic-a0 smc4-ic-a1 smc4-ic-a2 smc4-ic-side smc4-ic-moral'); wires(a, IC_W, '');
      }, wait: 4000 }
    ]
  });

  /* ======================= 16. The Japan market ======================= */
  /* example sales funnel for a small smart-city product in one prefecture (fictional) */
  var JM_F = [['対象県の町', 30], ['セミナーに参加', 12], ['有償の実証を実施', 5], ['3年契約を締結', 2]];
  var JM_RATE = Math.round(100 * JM_F[3][1] / JM_F[0][1]);
  if (JM_RATE !== 7 || JM_F[2][1] !== 5) throw new Error('sc-japan-market: data');
  var jm = notes('sc-japan-market', [
    ['h1', '# なぜ日本にスマートシティが必要か'],
    ['n1', '高齢化と縮小する町、働き手の減少'],
    ['n2', '地震、台風、洪水'],
    ['b1', ''],
    ['h2', '# 政策（2026年時点）'],
    ['p1', 'Society 5.0：社会課題のための技術'],
    ['p2', '地域のデジタル事業への国の交付金'],
    ['p3', 'スーパーシティの特区：複数の規制をまとめて緩和'],
    ['b2', ''],
    ['h3', '# 買い手と事業者'],
    ['m1', '約1,700の市町村、その多くは小規模'],
    ['m2', 'SIer、通信会社、鉄道、電力・ガス、スタートアップ'],
    ['b3', ''],
    ['h4', '# 町への営業（ファネルの例）'],
    ['f1', f('{0}町 → {1}件の契約（{2}%）', JM_F[0][1], JM_F[3][1], JM_RATE)],
    ['b4', ''],
    ['h5', '# まとめ'],
    ['t1', '地域の課題を1つ解き、それを町どうしで共有する']
  ]);
  var JM_N = ids('smc4-jm-n', 4), JM_P = ids('smc4-jm-p', 3), JM_M = ids('smc4-jm-m', 5), JM_FB = ids('smc4-jm-f', 4);
  var JM_ALL = JM_N.concat(JM_P, JM_M, JM_FB, ['smc4-jm-share', 'smc4-jm-side', 'smc4-jm-moral']);
  var JM_NT = [['高齢化', 'ほぼ10人に3人が65歳以上'], ['縮小する町', 'バス、店、診療所が閉じる'], ['災害', '地震、台風、洪水'], ['働き手の減少', '運転手、介護職、点検員']];
  var JM_PT = [['Society 5.0', '国のビジョン'], ['地域向け交付金', '名称と規則は変わる'], ['スーパーシティ特区', '規制をまとめて緩和']];
  var JM_MT = [['SIer', '元請け'], ['通信会社', '通信網、データ'], ['鉄道会社', '駅周辺に町をつくる'], ['インフラ事業者', '電力、ガス、水道'], ['スタートアップ', 'アプリ、AI、移動']];
  S.push({
    level: 'pro', id: 'sc-japan-market', title: '日本のスマートシティ市場', pillar: '日本', file: 'japan-market.md',
    tag: '日本のスマートシティは<b>高齢化、縮小する町、災害</b>に動かされ、国の施策で資金を得て、多くの小さな町が買い手です。',
    code: jm.code,
    html:
      JM_NT.map(function (r, k) { return box('smc4-jm-n' + k, 20 + k * 119, 20, 112, 70, bt(r[0], r[1]), 'red'); }).join('') +
      JM_PT.map(function (r, k) { return box('smc4-jm-p' + k, 20 + k * 158, 104, 150, 62, bt(r[0], r[1]), 'purple'); }).join('') +
      JM_MT.map(function (r, k) { return box('smc4-jm-m' + k, 20 + k * 95, 180, 88, 66, bt(r[0], r[1]), 'blue'); }).join('') +
      JM_F.map(function (r, k) {
        var w = Math.round(470 * r[1] / JM_F[0][1]);
        return I('smc4-jm-f' + k, 20, 258 + k * 34, '<span>' + f('{0} · {1}', r[1], r[0]) + '</span>', { w: 470, h: 28, cls: 'smc4-fbar ' + ['gray', 'blue', 'amber', 'green'][k] + ' hidden', style: '--w:' + w + 'px' });
      }).join('') +
      tag('smc4-jm-share', 20, 258, 470, '共同利用：1つの基盤を近隣の複数の町で運用し、各町が分担金を払う', 'green') +
      side('smc4-jm-side') +
      moral('smc4-jm-moral', '地域の課題を1つ解き、それを町どうしで共有する'),
    steps: [
      { line: jm.at('h1', 'n1'), say: '日本のスマートシティの推進は、難しい課題から始まります。<b>高齢化</b>する人口、縮小する町、減る働き手です。', run: function (a) {
        sideSet(a, 'smc4-jm-side', 'まず社会課題', ['地方のバスや店が閉じる。', '介護、道路、点検の担い手が減る。', 'その穴を埋めることが技術に求められる。']);
        paint(a, JM_ALL, 'smc4-jm-n0 smc4-jm-n1 smc4-jm-n3 smc4-jm-side');
      }, wait: 3800 },
      { line: jm.at('n2'), say: 'そして<b>災害</b>です。地震、台風、大雨。警報、避難、復旧が、日本のスマートシティの中心的な用途です。', run: function (a) {
        sideSet(a, 'smc4-jm-side', '災害への備え', ['河川と斜面のセンサー。', '多言語の避難情報。', '停電しても動き続けるシステム。']);
        paint(a, JM_ALL, JM_N.join(' ') + ' smc4-jm-side');
        a.flash('smc4-jm-n2');
      }, wait: 3800 },
      { line: jm.at('h2', 'p1'), say: '国のビジョンは<b>Society 5.0</b>です。技術を見せびらかすためではなく、サイバー空間と現実空間を結び付けて社会課題を解決することです。', run: function (a) {
        sideSet(a, 'smc4-jm-side', 'Society 5.0', ['日本の科学技術の計画で示された。', 'スマートシティはその主な舞台の1つ。', '内閣府がスマートシティのリファレンスアーキテクチャを公表した。']);
        paint(a, JM_ALL, JM_N.join(' ') + ' smc4-jm-p0 smc4-jm-side');
      }, wait: 4000 },
      { line: jm.at('p2', 'p3'), say: '資金は多くの場合、地域のデジタル事業への<b>国の交付金</b>から来ますが、名称や規則は変わります。<b>スーパーシティ</b>の特区では、選ばれた地域が複数の規制をまとめて緩和できます。', run: function (a) {
        sideSet(a, 'smc4-jm-side', '現行の制度を読む', ['交付金の名称は政権ごとに変わる。', '最新の規則、負担割合、締め切りを確認する。', '交付金が終わった後の運営費を計画する。']);
        paint(a, JM_ALL, JM_N.join(' ') + ' ' + JM_P.join(' ') + ' smc4-jm-side');
      }, wait: 4400 },
      { line: jm.at('h3', 'm1'), say: '買い手は約<b>1,700の市町村</b>です。多くは小規模で、IT担当は数人、予算は単年度なので、案件は小さく、時間がかかります。', run: function (a) {
        sideSet(a, 'smc4-jm-side', '町への営業', ['判断は年度（4月〜翌3月）に沿う。', '入札、報告、会議は日本語。', '信頼できる地元のパートナーがとても大切。']);
        paint(a, JM_ALL, JM_N.join(' ') + ' ' + JM_P.join(' ') + ' smc4-jm-side');
      }, wait: 4200 },
      { line: jm.at('m2'), say: '事業者：元請けとなる大手<b>SIer</b>、通信会社、電力・ガス、スタートアップ、そして日本では駅を中心に町全体を開発することが多い<b>鉄道会社</b>です。', run: function (a) {
        sideSet(a, 'smc4-jm-side', '誰が誰と組むか', ['SIerが入札を率い、統合する。', '鉄道会社や開発事業者が地区を運営する。', 'スタートアップはアプリやAIを、多くはSIerの下で提供する。']);
        paint(a, JM_ALL, JM_P.join(' ') + ' ' + JM_M.join(' ') + ' smc4-jm-side');
        a.flash('smc4-jm-m2');
      }, wait: 4400 },
      { line: jm.at('h4', 'f1'), say: f('小さな会社のファネルの例：{0}町、セミナー参加{1}町、有償実証{2}町、<b>契約{3}件</b>。成約は約{4}%で、2年ほどかかります。', JM_F[0][1], JM_F[1][1], JM_F[2][1], JM_F[3][1], JM_RATE), run: function (a) {
        sideSet(a, 'smc4-jm-side', '時間のかかるファネル', ['実証には1年度かかる。', '契約は翌年度から。', '導入実績のある町が近隣の町への営業になる。']);
        paint(a, JM_ALL, JM_M.join(' ') + ' ' + JM_FB.join(' ') + ' smc4-jm-side');
      }, wait: 4400 },
      { line: jm.at('m1', 't1'), say: '小さな町がそれぞれ基盤を運営することはできません。近隣の町での<b>共同利用</b>で、運営費と人員を分け合います。', run: function (a) {
        sideSet(a, 'smc4-jm-side', '共有で規模を得る', ['1つの基盤、1つの運用チーム。', '各町が分担金を払う。', '共通データモデルが共有を可能にする。']);
        paint(a, JM_ALL, JM_N.join(' ') + ' ' + JM_P.join(' ') + ' ' + JM_M.join(' ') + ' smc4-jm-share smc4-jm-side');
        a.flash('smc4-jm-share');
      }, wait: 4200 },
      { line: jm.at('h5', 't1'), say: 'まとめ：日本では、地域の実際の課題を1つ選び、ある町で証明し、それを町どうしで<b>共有</b>しましょう。あなたのミニプロジェクトはまさにそれをします。', run: function (a) {
        sideSet(a, 'smc4-jm-side', 'ミニプロジェクト', ['町の課題を1つ選ぶ。', 'KPI、費用、プライバシーを含む1枚の計画を書く。', '「プロジェクト」タブを参照。']);
        paint(a, JM_ALL, JM_N.join(' ') + ' ' + JM_P.join(' ') + ' ' + JM_M.join(' ') + ' smc4-jm-share smc4-jm-side smc4-jm-moral');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'sc-tender': {
      facts: [['総合評価', '技術の質と価格を合わせて採点する入札方式'], ['価格点', '多くの場合、最低入札者が満点で、他は比例して点を得る'],
        ['質問期間', '入札者が発注者に入札について質問できる期間'], ['出口計画', '契約終了時にデータとサービスを新しい供給者へ移す方法']],
      pitfalls: ['評価基準を読む前に値下げすること。', 'チームが人員を確保できないサービス水準を約束すること。', '顧客を囲い込むため、データの権利をあいまいにしておくこと。'],
      uses: ['入札チームが各基準を提案書の章と担当者に対応させる。', '自治体がオープンAPIと出口の条項を調達仕様に書く。'],
      interview: [{ q: 'あなたの入札は合計点で2位です。最初に何を見ますか？', a: '評価基準と配点です。どこで技術点を失ったか、そして契約条件、運用計画、地元サポートなどで安く点を取り戻せるかを見ます。価格を考えるのはその後で、実際の実行原価を下回ることは決してしません。' }]
    },
    'sc-demand-bus': {
      facts: [['オンデマンド交通', '予約があったときに、依頼ごとに作ったルートで走る相乗りの車両'], ['1回あたりの費用', '年間総費用 ÷ 年間乗車回数'],
        ['地域公共交通会議', '町、事業者、住民が公共交通について合意する地域の会議体'], ['デジタルデバイド', 'デジタルサービスを使えるかどうかの格差。年齢によることが多い']],
      pitfalls: ['利用者の大半が高齢なのにアプリのみの予約。', '移動回数や待ち時間ではなく、費用だけで成功を判断すること。', 'タクシー・バス事業者を、反対されるまで無視すること。'],
      uses: ['利用の少ないバス路線を相乗りワゴンに置き換える地方の町。', '運転をやめた住民の病院と買い物の移動。'],
      interview: [{ q: 'ある町がバスをオンデマンドのワゴンに置き換えたいと考えています。何を確認しますか？', a: 'ゾーン・時間別の乗車データ、利用者が誰でどう予約できるか、前後の1回あたり費用、待ち時間、運転手の確保、そして地域公共交通会議を通じて地元の事業者がどう関わるか、です。' }]
    },
    'sc-incident': {
      facts: [['古いデータ', '現在のものとして表示され続ける古い値'], ['沈黙アラート', 'データが想定より長く届かないときのアラート'],
        ['単一障害点', 'それが壊れるとサービス全体が止まる1つの部分'], ['責めない振り返り', '誰かを責めるのではなく、システムの原因を探すインシデント後の振り返り']],
      pitfalls: ['データの古さを示さないダッシュボード。', '高い値だけでアラートし、欠落では決してアラートしないこと。', '一度も練習していない予備の計画。'],
      uses: ['嵐の間の河川、雨量、斜面の監視。', '安全の判断を支える都市のあらゆるデータ。'],
      interview: [{ q: '重要なセンサーのデータの監視をどう設計しますか？', a: '想定する送信間隔を把握してデータが止まったらアラートを出し、画面にデータの古さを表示し、重要なゲートウェイを特定して予備電源を設け、手順書に手動の代替手段を用意して、訓練で練習します。' }]
    },
    'sc-japan-market': {
      facts: [['Society 5.0', 'サイバーと現実のシステムを結び付けて社会課題を解決する社会という日本のビジョン'], ['スーパーシティ', '国家戦略特区の制度の下で、選ばれた地域の複数の規制をまとめて緩和する仕組み'],
        ['共同利用', '1つのシステムを複数の町で運用し、費用と人員を分け合うこと'], ['年度', '日本の公共機関では4月から翌3月']],
      pitfalls: ['大都市の計画を小さな町にそのまま当てはめること。', '運営予算のないまま1つの交付金に頼ること。', '営業資料が英語だけであること。'],
      uses: ['1つの県の近隣自治体で共有する基盤。', '地方での防災情報とオンデマンド交通。'],
      interview: [{ q: '小さな会社として日本のスマートシティ市場にどう参入しますか？', a: '担当とKPIがはっきりした地域の課題を1つ選び、信頼できる地元企業やSIerと組み、1年度のうちに1つの町で有償の実証を行い、結果を公開し、近隣の町に共同利用として提案します。' }]
    }
  });
})();
