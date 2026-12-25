/* Media & Entertainment track: Intermediate lessons (level 'mid').
 * Core processes, systems, data and KPIs: release windows and the rights system, a sample streaming
 * architecture, and subscriber KPIs (adds, churn, CAC, payback, LTV).
 * The right-hand panel is a NOTES panel; steps find their lines by fixed key with N.at('key').
 * Every step paints its full end state; every number on stage comes from the fixed data below, with checks
 * that throw if it drifts. People, companies and figures are fictional examples.
 * CSS: core.css (shared kit classes mde-) and intermediate.css (this level's ids mdi-). */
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
  var li = function (html) { return '<div class="mde-li">' + html + '</div>'; };
  var moral = function (id, text) { return I(id, 0, 404, '<span>' + text + '</span>', { w: 800, cls: 'moral mde-moral hidden' }); };
  var side = function (id) { return I(id, 506, 30, '', { w: 274, cls: 'card gray mde-side hidden' }); };
  /* notes panel: rows of [key, text]; N.code for the panel, N.at('k1', 'k2') -> [line indexes] */
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error('media-entertainment ' + name + ': notes key not found: ' + arguments[k]);
          out.push(i);
        }
        return out;
      }
    };
  };
  /* show exactly the ids in `on` (space separated) among `all` */
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  /* draw exactly the wires in `on` among `all` */
  var wires = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };
  /* add class c to exactly the ids in `on` among `all` */
  var mark = function (a, all, on, c) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };
  /* one step: o = { k: [notes keys], say, h: side heading, li: [side lines], on: 'ids', w: 'wire ids', pre(a), fx(a), wait } */
  var scene = function (N, ALL, WALL, sid) {
    return function (o) {
      return {
        line: N.at.apply(null, o.k), say: o.say, wait: o.wait || 3800,
        run: function (a) {
          if (o.pre) o.pre(a);
          a.text(sid, hd(o.h) + o.li.map(li).join(''));
          paint(a, ALL, sid + ' ' + (o.on || ''));
          if (WALL.length) wires(a, WALL, o.w || '');
          if (o.fx) o.fx(a);
        }
      };
    };
  };

  var S = [];

  /* ======================= 1. Release windows and rights avails ======================= */
  /* Kumo Pictures (fictional) film "Harbor Lights". [window, start week, length weeks, ¥ million to the rights owner, tone] */
  var WN = [['映画館', 0, 10, 600, 'red'], ['レンタル・購入（TVOD）', 12, 40, 240, 'amber'], ['サブスクリプション（SVOD）', 26, 52, 500, 'blue'],
    ['無料テレビ', 78, 52, 150, 'green'], ['ライブラリー契約', 130, 26, 60, 'gray']];
  var WN_BOX = 1200, WN_SHARE = 50;                 /* box office ¥m, share that returns to the distributor % */
  var WN_TOT = sum(WN.map(function (r) { return r[3]; }));
  if (WN_BOX * WN_SHARE / 100 !== WN[0][3] || WN_TOT !== 1550 || WN[2][1] + WN[2][2] !== WN[3][1]) throw new Error('me-windows: data');
  /* avails grid: territories × media; code s = sold, o = open, h = holdback */
  var AV_T = ['日本', 'アジア', '北米', '欧州'];
  var AV_M = ['映画館', 'TVOD', 'SVOD', '無料テレビ'];
  var AV = [['s', 's', 's', 'o'], ['s', 'o', 's', 'h'], ['o', 'o', 'o', 'o'], ['s', 'o', 'o', 'o']];
  var AV_LAB = { s: '販売済み', o: '空き', h: 'ホールドバック', x: '競合', n: '新規契約' };
  var AV_CLS = { s: 'mde-mid', o: 'mde-ok', h: 'mde-no', x: 'mde-no', n: 'mde-ok' };
  var avOpen = function () { var n = 0; AV.forEach(function (r) { r.forEach(function (c) { if (c === 'o') n++; }); }); return n; };
  if (avOpen() !== 9 || AV[1][2] !== 's' || AV[2][2] !== 'o') throw new Error('me-windows: avails');
  var wn = notes('me-windows', [
    ['h1', '# Harbor Lights・公開ウィンドウ'],
    ['w1', f('映画館：興行収入 ¥{0}m × {1}% = ¥{2}m', num(WN_BOX), WN_SHARE, WN[0][3])],
    ['w2', f('第{0}週からレンタル・購入：¥{1}m', WN[1][1], WN[1][3])],
    ['w3', f('SVOD独占、第{0}–{1}週：¥{2}m', WN[2][1], WN[2][1] + WN[2][2], WN[2][3])],
    ['w4', f('無料テレビ ¥{0}m・ライブラリー ¥{1}m', WN[3][3], WN[4][3])],
    ['tot', f('権利者の受け取り合計：¥{0}m', num(WN_TOT))],
    ['b1', ''],
    ['h2', '# 権利の空き状況（アベイル）'],
    ['r1', '契約 ＝ 作品 × 地域 × メディア × 期間 × 独占かどうか'],
    ['r2', 'ホールドバック：まだ開始できない権利'],
    ['r3', 'すべての依頼を締結済みの契約と照合する'],
    ['b2', ''],
    ['take', '→ ウィンドウは各視聴者層から順に最大の収益を得る']
  ]);
  var WN_X = 112, WN_PX = 300 / 156;               /* timeline: 3 years = 156 weeks */
  var WN_L = ids('mdi-wn-l', 5), WN_B = ids('mdi-wn-b', 5), WN_V = ids('mdi-wn-v', 5), WN_TK = ids('mdi-wn-t', 4);
  var WN_TICK = ['公開', '1年', '2年', '3年'];
  var avTable = function (req) {
    var rows = AV.map(function (r, t) {
      return '<tr><td>' + AV_T[t] + '</td>' + r.map(function (c, m) {
        var code = req && req[0] === t && req[1] === m ? req[2] : c;
        return '<td class="' + AV_CLS[code] + '">' + AV_LAB[code] + '</td>';
      }).join('') + '</tr>';
    }).join('');
    return '<table><tr><th>地域</th>' + AV_M.map(function (m) { return '<th>' + m + '</th>'; }).join('') + '</tr>' + rows + '</table>';
  };
  var WN_ALL = WN_L.concat(WN_B, WN_V, WN_TK, ['mdi-wn-ax', 'mdi-wn-tot', 'mdi-wn-av', 'mdi-wn-req', 'mdi-wn-side', 'mdi-wn-moral']);
  var wnRows = function (n) { return WN_L.slice(0, n).concat(WN_B.slice(0, n), WN_V.slice(0, n)).join(' '); };
  var WN_AXIS = 'mdi-wn-ax ' + WN_TK.join(' ');
  var wnStep = scene(wn, WN_ALL, [], 'mdi-wn-side');
  S.push({
    level: 'mid', id: 'me-windows', title: '公開ウィンドウと権利の空き状況', pillar: '権利', file: 'windows.md',
    tag: '映画は視聴者層ごとに<b>順番に</b>売られます。映画館、レンタル、サブスク、無料テレビです。権利システムは<b>誰が何をどこでいつ見せてよいか</b>を管理します。',
    code: wn.code,
    html:
      I('mdi-wn-ax', WN_X, 196, '', { w: 300, h: 2, cls: 'mde-axis hidden' }) +
      WN_TICK.map(function (t, k) { return I('mdi-wn-t' + k, WN_X + k * 100 - 30, 200, t, { w: 60, cls: 'mde-tick hidden' }); }).join('') +
      WN.map(function (r, k) {
        var y = 14 + k * 36;
        return I('mdi-wn-l' + k, 0, y, r[0], { w: WN_X - 6, h: 28, cls: 'mde-blab hidden' }) +
          I('mdi-wn-b' + k, WN_X + Math.round(r[1] * WN_PX), y, '', { w: Math.max(14, Math.round(r[2] * WN_PX)), h: 28, cls: 'mde-blk ' + r[4] + ' hidden' }) +
          I('mdi-wn-v' + k, 420, y + 4, '¥' + r[3] + 'm', { w: 70, cls: 'mde-tick hidden' });
      }).join('') +
      I('mdi-wn-tot', 0, 222, f('1本の映画で合計¥{0}m、5つのウィンドウで販売', num(WN_TOT)), { w: 490, cls: 'mde-tag purple hidden' }) +
      I('mdi-wn-av', 0, 262, '', { w: 490, cls: 'mde-tbl hidden' }) +
      I('mdi-wn-req', 0, 222, '', { w: 490, cls: 'mde-tag amber hidden' }) +
      side('mdi-wn-side') +
      moral('mdi-wn-moral', '視聴者層ごとに順に売り、同じ権利を二度売らない'),
    steps: [
      wnStep({ k: ['h1', 'w1'], say: f('Kumo Picturesは<b>Harbor Lights</b>をまず映画館で公開します。興行収入は¥{0}m、その約{1}%が配給会社に戻ります：<b>¥{2}m</b>。', num(WN_BOX), WN_SHARE, WN[0][3]),
        h: 'ウィンドウ1：映画館', li: ['<b>ウィンドウ</b>とは、ある視聴方法が利用できる期間のことです。', '映画館はチケットの一部を受け取り、残りはチェーンをさかのぼります。'],
        on: WN_AXIS + ' ' + wnRows(1), fx: function (a) { a.flash('mdi-wn-b0'); }, wait: 3800 }),
      wnStep({ k: ['w2'], say: f('第{0}週から、視聴者はプレミアム価格で映画をオンラインで<b>レンタル・購入</b>できます：¥{1}m。', WN[1][1], WN[1][3]),
        h: 'ウィンドウ2：レンタル・購入', li: ['映画館で見逃したファンが作品ごとに支払います。', '映画館の後に間を空けることで、チケット販売を守ります。'],
        on: WN_AXIS + ' ' + wnRows(2), fx: function (a) { a.flash('mdi-wn-b1'); } }),
      wnStep({ k: ['w3'], say: f('第{0}週に、配信サービスが<b>独占</b>の1年間に<b>¥{1}m</b>を払います。その地域では他の誰も配信できません。', WN[2][1], WN[2][3]),
        h: 'ウィンドウ3：SVODライセンス', li: ['独占にすると価格が上がります。プラットフォームにとって会員を集める理由になるからです。', 'ライセンスには地域、開始日、終了日が書かれます。'],
        on: WN_AXIS + ' ' + wnRows(3), fx: function (a) { a.flash('mdi-wn-b2'); } }),
      wnStep({ k: ['w4', 'tot'], say: f('独占期間が終わると、<b>無料テレビ</b>（¥{0}m）、その後<b>ライブラリー契約</b>（¥{1}m）が続きます。合計：<b>¥{2}m</b>。', WN[3][3], WN[4][3], num(WN_TOT)),
        h: 'ウィンドウ4と5', li: ['無料テレビは、視聴者1人あたり最も低い価格で最も広い層に届きます。', 'ライブラリー契約は非独占のことが多く、何年も続きます。'],
        on: WN_AXIS + ' ' + wnRows(5) + ' mdi-wn-tot', fx: function (a) { a.flash('mdi-wn-tot'); } }),
      wnStep({ k: ['tot', 'take'], say: 'なぜこの順番なのでしょう。各ウィンドウは<b>最も多く払う人から先に</b>課金し、その後より安く広い層へ移るからです。',
        h: 'ウィンドウがある理由', li: ['経済学では、時間を使った<b>価格差別</b>と呼びます。', '配信の普及でウィンドウは短くなり、映画館を飛ばす映画もあります。'],
        on: WN_AXIS + ' ' + wnRows(5) + ' mdi-wn-tot', wait: 4000 }),
      wnStep({ k: ['h2', 'r1'], say: 'どのウィンドウも契約です。<b>権利システム</b>は契約ごとに記録し、<b>アベイル</b>、つまりまだ売れる権利を示します。',
        h: 'アベイル表', li: [f('Harbor Lights：16マスのうち{0}マスがまだ空いています。', avOpen()), '契約1件の記録：<b>作品 × 地域 × メディア × 期間 × 独占かどうか</b>。'],
        on: WN_AXIS + ' ' + wnRows(5) + ' mdi-wn-tot mdi-wn-av', pre: function (a) { a.text('mdi-wn-av', avTable(null)); }, wait: 4000 }),
      wnStep({ k: ['r2'], say: 'アジアでは無料テレビが<b>ホールドバック</b>中です。現地の配信契約が、独占期間が終わるまで禁じています。',
        h: 'ホールドバック', li: ['<b>ホールドバック</b>は、誰も買っていなくても、一定期間その権利を閉じておくものです。', '先の、より高いウィンドウの価値を守ります。'],
        on: WN_AXIS + ' ' + wnRows(5) + ' mdi-wn-tot mdi-wn-av', pre: function (a) { a.text('mdi-wn-av', avTable(null)); }, fx: function (a) { a.flash('mdi-wn-av'); } }),
      wnStep({ k: ['r3'], say: '新しい買い手が<b>アジア・SVOD・独占</b>を求めます。権利システムは<b>競合</b>を警告します。その権利はすでに売れています。',
        h: '競合チェック', li: ['同じ独占権を二度売ると契約違反になります。', 'スプレッドシートでは見落としますが、権利システムはすべての依頼をチェックします。'],
        on: WN_AXIS + ' ' + wnRows(5) + ' mdi-wn-av mdi-wn-req', pre: function (a) { a.text('mdi-wn-av', avTable([1, 2, 'x'])); a.text('mdi-wn-req', '依頼：アジア・SVOD・第26–78週・独占 → <b>競合</b>'); }, fx: function (a) { a.flash('mdi-wn-req'); } }),
      wnStep({ k: ['r3', 'take'], say: '営業は代わりに空いている<b>北米・SVOD</b>を提案します。契約が結ばれ、表が更新されます。',
        h: 'まとめ', li: ['ウィンドウは各視聴者層が<b>いつ</b>払うかを決めます。', 'アベイルは<b>まだ何を売れるか</b>を示し、二重販売を防ぎます。'],
        on: WN_AXIS + ' ' + wnRows(5) + ' mdi-wn-av mdi-wn-req mdi-wn-moral', pre: function (a) { a.text('mdi-wn-av', avTable([2, 2, 'n'])); a.text('mdi-wn-req', '提案：北米・SVOD・第26–78週 → <b>締結</b>'); }, wait: 4000 })
    ]
  });

  /* ======================= 2. The streaming stack ======================= */
  /* boxes: [id suffix, title, small, x, y, tone] */
  var SS = [['cms', 'カタログと権利', 'メタデータ、アベイル', 0, 10, 'purple'], ['ing', '取り込みとQC', 'マスター素材', 124, 10, 'gray'],
    ['enc', 'トランスコード', 'ABRラダー', 248, 10, 'blue'], ['drm', 'パッケージとDRM', 'HLS / DASH、鍵', 372, 10, 'blue'],
    ['ply', 'プレーヤーアプリ', 'テレビ、スマホ、ウェブ', 0, 102, 'green'], ['cdn', 'CDN', 'エッジキャッシュ', 124, 102, 'green'],
    ['org', 'オリジン', 'セグメントを保存', 248, 102, 'blue'], ['bil', '課金', 'プラン、視聴権', 372, 102, 'amber'],
    ['evt', 'イベントストリーム', '再生、一時停止、停止', 0, 194, 'gray'], ['dwh', 'データウェアハウス', 'すべての視聴', 124, 194, 'purple'],
    ['rec', 'レコメンド', '個人向けの列', 248, 194, 'red'], ['kpi', 'KPIダッシュボード', '解約率、視聴時間', 372, 194, 'amber']];
  var SS_W = 112, SS_H = 62;
  /* wires: [id suffix, from x, from y, to x, to y] centre-edge coordinates */
  var ssB = function (k) { return SS[k]; };
  var SS_WIRE = [['w0', 112, 41, 124, 41], ['w1', 236, 41, 248, 41], ['w2', 360, 41, 372, 41], ['w3', 428, 72, 304, 102],
    ['w4', 248, 133, 236, 133], ['w5', 124, 133, 112, 133], ['w6', 372, 133, 360, 133], ['w7', 56, 164, 56, 194],
    ['w8', 112, 225, 124, 225], ['w9', 236, 225, 248, 225], ['w10', 360, 225, 372, 225]];
  /* ABR ladder: [rendition, kbps] */
  var LAD = [['1080p', 6000], ['720p', 3500], ['540p', 2000], ['360p', 1000], ['240p', 400]];
  var LAD_KBPS = sum(LAD.map(function (r) { return r[1]; }));
  var LAD_MB = LAD_KBPS * 3600 / 8 / 1000;          /* MB stored per hour of content */
  var SS_VIEW = 200000, SS_AVG = 4, SS_HIT = 95, SS_BEAT = 10;   /* peak viewers, average Mbps, cache hit %, heartbeat every s */
  var SS_EDGE = SS_VIEW * SS_AVG / 1000, SS_ORG = SS_EDGE * (100 - SS_HIT) / 100, SS_EPS = SS_VIEW / SS_BEAT;
  if (LAD_KBPS !== 12900 || LAD_MB !== 5805 || SS_EDGE !== 800 || SS_ORG !== 40 || SS_EPS !== 20000 || ssB(0)[0] !== 'cms') throw new Error('me-streaming-stack: data');
  var ss = notes('me-streaming-stack', [
    ['h1', '# 配信サービスの内側'],
    ['c1', 'カタログ：作品、アートワーク、国ごとのアベイル'],
    ['c2', '取り込み：スタジオがマスターを納品し、QCで確認'],
    ['c3', f('トランスコード：{0}種類のレンディション、1時間あたり{1} MB', LAD.length, num(LAD_MB))],
    ['c4', 'セグメントに分けてパッケージ化し、DRMで暗号化'],
    ['b1', ''],
    ['h2', '# 配信'],
    ['d1', f('ピーク {0}人 × {1} Mbps ＝ {2} Gbps', num(SS_VIEW), SS_AVG, SS_EDGE)],
    ['d2', f('CDNキャッシュヒット{0}% → オリジンは{1} Gbps', SS_HIT, SS_ORG)],
    ['d3', 'プレーヤーはネットワークに応じてビットレートを切り替える'],
    ['d4', '課金が視聴権を与え、DRMがそれを確認する'],
    ['b2', ''],
    ['h3', '# データ'],
    ['e1', f('{0}秒ごとのハートビート → 毎秒{1}イベント', SS_BEAT, num(SS_EPS))],
    ['e2', 'ウェアハウス → レコメンドとKPI']
  ]);
  var SS_ID = SS.map(function (r) { return 'mdi-ss-' + r[0]; });
  var SS_WID = SS_WIRE.map(function (r) { return 'mdi-ss-' + r[0]; });
  var SS_ALL = SS_ID.concat(['mdi-ss-info', 'mdi-ss-side', 'mdi-ss-moral']);
  var ladTable = function () {
    return '<table><tr><th>レンディション</th><th class="n">kbps</th><th class="n">1時間あたりMB</th></tr>' +
      LAD.map(function (r) { return '<tr><td>' + r[0] + '</td><td class="n">' + num(r[1]) + '</td><td class="n">' + num(r[1] * 3600 / 8 / 1000) + '</td></tr>'; }).join('') +
      '<tr class="mde-hl"><td>合計</td><td class="n">' + num(LAD_KBPS) + '</td><td class="n">' + num(LAD_MB) + '</td></tr></table>';
  };
  /* show boxes up to n (by index list) and mark the active one */
  var ssOn = function (list) { return list.map(function (k) { return SS_ID[k]; }).join(' '); };
  var ssW = function (list) { return list.map(function (k) { return SS_WID[k]; }).join(' '); };
  var ssStep = scene(ss, SS_ALL, SS_WID, 'mdi-ss-side');
  var ssAct = function (a, k) { mark(a, SS_ID, k < 0 ? '' : SS_ID[k], 'mde-on'); };
  var ssInfo = function (a, html, t) { a.text('mdi-ss-info', html); tone(a, 'mdi-ss-info', t || 'blue'); };
  var SS_SUP = [0, 1, 2, 3], SS_DEL = [0, 1, 2, 3, 4, 5, 6], SS_BIZ = [0, 1, 2, 3, 4, 5, 6, 7], SS_EV = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], SS_FULL = range(12);
  S.push({
    level: 'mid', id: 'me-streaming-stack', title: '配信サービスの内側：システム構成', pillar: 'システム', file: 'streaming-stack.md',
    tag: 'アーキテクチャの例です。コンテンツは<b>マスターファイルからプレーヤーへ</b>流れ、視聴データは<b>レコメンドとKPIへ戻ります</b>。',
    code: ss.code,
    html:
      svg(SS_WIRE.map(function (r) { return wire('mdi-ss-' + r[0], 'M ' + r[1] + ' ' + r[2] + ' L ' + r[3] + ' ' + r[4], {}); }).join('')) +
      SS.map(function (r) { return I('mdi-ss-' + r[0], r[3], r[4], '<b>' + r[1] + '</b><small>' + r[2] + '</small>', { w: SS_W, h: SS_H, cls: 'mde-box ' + r[5] + ' hidden' }); }).join('') +
      I('mdi-ss-info', 0, 276, '', { w: 484, cls: 'mde-tbl mdi-ss-info blue hidden' }) +
      side('mdi-ss-side') +
      moral('mdi-ss-moral', 'コンテンツは画面へ、データは意思決定へ戻る'),
    steps: [
      ssStep({ k: ['h1', 'c1'], say: 'まず<b>カタログ</b>から。各作品のメタデータとアートワーク、そして権利システムから来る、見せてよい国の情報です。',
        h: 'カタログ（CMS）', li: ['アベイルにない作品は、その国で表示してはいけません。', '良いメタデータ（ジャンル、出演者、雰囲気）が検索とレコメンドを支えます。'],
        on: ssOn([0]), pre: function (a) { ssAct(a, 0); }, wait: 3800 }),
      ssStep({ k: ['c2'], say: 'スタジオは音声トラックと字幕付きの高品質な<b>マスター</b>を納品します。何よりも先に<b>QC</b>（品質管理）で確認します。',
        h: '取り込みとQC', li: ['確認項目：映像の不具合、音ずれ、字幕の欠落、尺の違い。', '不合格のマスターは納品元に戻されます。'],
        on: ssOn([0, 1]), w: ssW([0]), pre: function (a) { ssAct(a, 1); } }),
      ssStep({ k: ['c3'], say: f('<b>トランスコード</b>で画質の異なる{0}種類のコピー、<b>ABRラダー</b>を作ります。コンテンツ1時間で合計{1} MBが必要です。', LAD.length, num(LAD_MB)),
        h: 'ABRラダー', li: ['<b>ABR</b>＝アダプティブ・ビットレート：プレーヤーはネットワークが運べるコピーを選びます。', '段が多いほど再生はなめらかになりますが、保存容量と処理が増えます。'],
        on: ssOn([0, 1, 2]) + ' mdi-ss-info', w: ssW([0, 1]), pre: function (a) { ssAct(a, 2); ssInfo(a, ladTable(), 'blue'); } }),
      ssStep({ k: ['c4', 'd4'], say: '各コピーは短い<b>セグメント</b>（HLSまたはDASH形式）に分けられ、<b>DRM</b>で暗号化されます。鍵を受け取れるのは視聴権のあるプレーヤーだけです。',
        h: 'パッケージとDRM', li: ['代表的なDRM：Widevine、FairPlay、PlayReady。', 'ライセンスサーバーは課金システムに、このアカウントが適切なプランかを問い合わせます。'],
        on: ssOn(SS_SUP), w: ssW([0, 1, 2]), pre: function (a) { ssAct(a, 3); } }),
      ssStep({ k: ['h2', 'd1', 'd2'], say: f('ピーク時、{0}人 × {1} Mbps = <b>{2} Gbps</b>。<b>CDN</b>は視聴者の近くにセグメントをキャッシュし、ヒット率{3}%ならオリジンは{4} Gbpsだけです。', num(SS_VIEW), SS_AVG, SS_EDGE, SS_HIT, SS_ORG),
        h: 'オリジンとCDN', li: ['<b>CDN</b>＝コンテンツ配信ネットワーク：視聴者の近くにあるサーバー群。', '<b>キャッシュヒット率</b>は重要なコストKPIです。ミスするとオリジンまで戻ります。'],
        on: ssOn(SS_DEL) + ' mdi-ss-info', w: ssW([0, 1, 2, 3, 4]), pre: function (a) { ssAct(a, 5); ssInfo(a, f('エッジの通信量<b>{0} Gbps</b>・キャッシュヒット{1}%・オリジン<b>{2} Gbps</b>', SS_EDGE, SS_HIT, SS_ORG), 'green'); } }),
      ssStep({ k: ['d3'], say: '<b>プレーヤー</b>は数秒ごとにネットワークを測って段を切り替えます。電車がトンネルに入れば下げ、出れば戻します。',
        h: 'プレーヤー', li: ['視聴者は、少しの画質低下より<b>再バッファリング</b>にずっと気づきます。', '起動時間と再バッファリング率は品質のKPIです。'],
        on: ssOn(SS_DEL), w: ssW([0, 1, 2, 3, 4, 5]), pre: function (a) { ssAct(a, 4); }, fx: function (a) { a.send('mdi-ss-cdn', 'mdi-ss-ply', '720p'); } }),
      ssStep({ k: ['d4'], say: '<b>課金</b>（サブスクリプション管理）はプラン、支払い、無料体験を持ち、各アカウントが何を見られるかをDRMライセンスサーバーに伝えます。',
        h: '課金と視聴権', li: ['カード決済が失敗しても、エピソードの途中で視聴を止めてはいけません。猶予期間があります。', 'プラン、価格、無料体験は国によって違います。'],
        on: ssOn(SS_BIZ), w: ssW([0, 1, 2, 3, 4, 5, 6]), pre: function (a) { ssAct(a, 7); } }),
      ssStep({ k: ['h3', 'e1'], say: f('各プレーヤーは<b>イベント</b>を送ります。再生、一時停止、シーク、停止、さらに{0}秒ごとのハートビートです。ピーク時は<b>毎秒{1}イベント</b>です。', SS_BEAT, num(SS_EPS)),
        h: 'イベントストリーム', li: ['イベントは作品、端末、アカウントとともに<b>データウェアハウス</b>に入ります。', '視聴時間や完走率はこれらのイベントから計算します。'],
        on: ssOn(SS_EV), w: ssW([0, 1, 2, 3, 4, 5, 6, 7, 8]), pre: function (a) { ssAct(a, 9); }, fx: function (a) { a.send('mdi-ss-evt', 'mdi-ss-dwh', 'play'); } }),
      ssStep({ k: ['e2'], say: 'ウェアハウスは<b>レコメンド</b>（各視聴者に何を見せるか）と<b>KPIダッシュボード</b>（解約率、視聴時間、1再生あたりのコスト）に使われます。',
        h: 'まとめ', li: ['供給の流れ：カタログ → 取り込み → トランスコード → パッケージ → CDN → プレーヤー。', 'データの循環：イベント → ウェアハウス → レコメンドとKPI。'],
        on: ssOn(SS_FULL) + ' mdi-ss-moral', w: SS_WID.join(' '), pre: function (a) { ssAct(a, -1); }, wait: 4000 })
    ]
  });

  /* ======================= 3. Subscriber KPIs ======================= */
  /* Lumen Stream (fictional), one month */
  var KP_START = 500000, KP_ADDS = 60000, KP_CHURN = 30000, KP_ARPU = 1200, KP_MKT = 540, KP_MARGIN = 50;   /* marketing ¥m, contribution % */
  var KP_END = KP_START + KP_ADDS - KP_CHURN, KP_NET = KP_ADDS - KP_CHURN;
  var KP_RATE = KP_CHURN * 100 / KP_START;                          /* % */
  var KP_REV = (KP_START + KP_END) / 2 * KP_ARPU / 1e6;            /* ¥m */
  var KP_CAC = KP_MKT * 1e6 / KP_ADDS;
  var KP_CONTRIB = KP_ARPU * KP_MARGIN / 100;
  var KP_PAY = KP_CAC / KP_CONTRIB;
  var kpLtv = function (rate) { return Math.round(KP_CONTRIB * 100 / rate); };
  var KP_LOW = [15, 3], KP_BETTER = 4;                             /* churn % of light and regular viewers; target churn % */
  if (KP_END !== 530000 || KP_NET !== 30000 || KP_RATE !== 6 || KP_REV !== 618 || KP_CAC !== 9000 || KP_PAY !== 15 ||
    kpLtv(KP_RATE) !== 10000 || kpLtv(KP_BETTER) !== 15000) throw new Error('me-kpi-funnel: data');
  var kp = notes('me-kpi-funnel', [
    ['h1', '# Lumen Stream・1か月'],
    ['s1', f('期首 {0} ＋ 新規加入 {1} − 解約 {2}', num(KP_START), num(KP_ADDS), num(KP_CHURN))],
    ['s2', f('期末 {0}・純増 {1}', num(KP_END), num(KP_NET))],
    ['s3', f('解約率 ＝ 解約数 ÷ 期首 ＝ {0}%', KP_RATE)],
    ['s4', f('収益 ＝ 平均会員数 × ARPU ＝ ¥{0}m', KP_REV)],
    ['b1', ''],
    ['h2', '# ユニットエコノミクス'],
    ['u1', f('CAC ＝ マーケティング費 ÷ 新規加入 ＝ ¥{0}', num(KP_CAC))],
    ['u2', f('貢献利益 ＝ ARPU × {0}% ＝ 月¥{1}', KP_MARGIN, KP_CONTRIB)],
    ['u3', f('回収期間 ＝ CAC ÷ 貢献利益 ＝ {0}か月', KP_PAY)],
    ['u4', f('LTV ＝ 貢献利益 ÷ 解約率 ＝ ¥{0}', num(kpLtv(KP_RATE)))],
    ['b2', ''],
    ['h3', '# エンゲージメント'],
    ['e1', f('ライト層の解約率 {0}%・定期視聴層 {1}%', KP_LOW[0], KP_LOW[1])],
    ['take', '→ 純増は解約を隠す：すべてのKPIをセットで読む']
  ]);
  var KP_X = 120, KP_PX = 340 / 560000;
  var kpX = function (v) { return KP_X + Math.round(v * KP_PX); };
  var KP_ROWS = [['期首', 0, KP_START, 'blue'], ['新規加入', KP_START, KP_START + KP_ADDS, 'green'], ['解約', KP_END, KP_START + KP_ADDS, 'red'], ['期末', 0, KP_END, 'blue']];
  var KP_L = ids('mdi-kp-l', 4), KP_B = ids('mdi-kp-b', 4), KP_T = ids('mdi-kp-k', 4);
  var KP_ALL = KP_L.concat(KP_B, KP_T, ['mdi-kp-rev', 'mdi-kp-seg', 'mdi-kp-side', 'mdi-kp-moral']);
  var KP_VAL = [num(KP_START), '+' + num(KP_ADDS), '−' + num(KP_CHURN), num(KP_END)];
  var kpRows = function (n) { return KP_L.slice(0, n).concat(KP_B.slice(0, n)).join(' '); };
  /* tiles: [label, value, note]; st 0..3 how many are known; churn value can be the target */
  var kpTiles = function (a, st, target) {
    var r = target ? KP_BETTER : KP_RATE;
    var T = [['解約率', r + '%', target ? '目標' : '月次'], ['CAC', '¥' + num(KP_CAC), '新規1人あたり'],
      ['回収期間', KP_PAY + 'か月', 'CAC ÷ 貢献利益'], ['LTV ÷ CAC', (kpLtv(r) / KP_CAC).toFixed(1) + '×', '¥' + num(kpLtv(r)) + ' LTV']];
    T.forEach(function (t, k) { a.text('mdi-kp-k' + k, '<small>' + t[0] + '</small><b>' + (k < st ? t[1] : '?') + '</b><i>' + (k < st ? t[2] : '') + '</i>'); });
    tone(a, 'mdi-kp-k3', st > 3 ? (target ? 'amber' : 'red') : 'gray');
  };
  var KP_TILES = KP_T.join(' ');
  var kpStep = scene(kp, KP_ALL, [], 'mdi-kp-side');
  S.push({
    level: 'mid', id: 'me-kpi-funnel', title: '会員KPI：加入・解約・回収期間', pillar: 'KPI', file: 'kpis.md',
    tag: '会員ビジネスは<b>穴の開いたバケツ</b>です。新規加入が注ぎ込まれ、解約で流れ出ます。<b>CAC、回収期間、LTV</b>で成長が採算に合うかがわかります。',
    code: kp.code,
    html:
      KP_ROWS.map(function (r, k) {
        var y = 12 + k * 38;
        return I('mdi-kp-l' + k, 0, y, r[0], { w: KP_X - 8, h: 30, cls: 'mde-blab hidden' }) +
          I('mdi-kp-b' + k, kpX(r[1]), y, '<span>' + KP_VAL[k] + '</span>', { w: kpX(r[2]) - kpX(r[1]), h: 30, cls: 'mde-bar ' + r[3] + ' hidden' });
      }).join('') +
      I('mdi-kp-rev', 0, 170, f('収益 ≈ ({0} + {1}) ÷ 2 × ¥{2} = <b>¥{3}m</b>', num(KP_START), num(KP_END), num(KP_ARPU), KP_REV), { w: 486, cls: 'mde-tag blue hidden' }) +
      KP_T.map(function (id, k) { return I(id, k * 122, 218, '', { w: 114, cls: 'mde-kpi gray hidden' }); }).join('') +
      I('mdi-kp-seg', 0, 330, '', { w: 486, cls: 'mde-tag amber hidden' }) +
      side('mdi-kp-side') +
      moral('mdi-kp-moral', 'ユーザーが回収期間より長く続いてはじめて、成長は採算に合う'),
    steps: [
      kpStep({ k: ['h1', 's1'], say: f('Lumen Streamは<b>{0}</b>人の会員で月をスタートします。', num(KP_START)),
        h: '会員基盤', li: ['有料会員を数え、無料体験は別に報告します。', 'ここでのKPIはすべて月次で測ります。'],
        on: kpRows(1), pre: function (a) { kpTiles(a, 0); }, wait: 3400 }),
      kpStep({ k: ['s1', 's2'], say: f('<b>{0}</b>人が加入（新規加入）し、<b>{1}</b>人が解約します。月末は{2}人：<b>純増{3}</b>人です。', num(KP_ADDS), num(KP_CHURN), num(KP_END), num(KP_NET)),
        h: '新規加入と純増', li: ['純増 ＝ 新規加入 − 解約。', '大型作品の公開が広がる穴を隠すことがあります。必ず両方を示しましょう。'],
        on: kpRows(4), pre: function (a) { kpTiles(a, 0); }, fx: function (a) { a.flash('mdi-kp-b2'); } }),
      kpStep({ k: ['s3'], say: f('<b>解約率</b> ＝ 解約数 ÷ 期首 ＝ {0} ÷ {1} ＝ 月<b>{2}%</b>。この率だと、平均的な会員は約17か月続きます。', num(KP_CHURN), num(KP_START), KP_RATE),
        h: '解約率', li: ['平均継続期間 ≈ 1 ÷ 解約率 ＝ 1 ÷ 6% ≈ 16.7か月。', '<b>自発的</b>な解約（退会）と<b>非自発的</b>な解約（決済失敗）は区別します。'],
        on: kpRows(4) + ' ' + KP_TILES, pre: function (a) { kpTiles(a, 1); } }),
      kpStep({ k: ['s4'], say: f('収益には<b>平均</b>会員数を使います：({0} + {1}) ÷ 2 × ARPU ¥{2} = <b>¥{3}m</b>。', num(KP_START), num(KP_END), num(KP_ARPU), KP_REV),
        h: '収益', li: ['ARPUは値上げ、プランの構成、割引で動きます。', '前払いの年間プランは、月ごとに収益計上します。'],
        on: kpRows(4) + ' mdi-kp-rev ' + KP_TILES, pre: function (a) { kpTiles(a, 1); } }),
      kpStep({ k: ['h2', 'u1'], say: f('マーケティング費¥{0}mで{1}人の加入を獲得：<b>CAC</b>（顧客獲得コスト）は1人<b>¥{2}</b>です。', KP_MKT, num(KP_ADDS), num(KP_CAC)),
        h: 'CAC', li: ['広告、無料体験の費用、パートナー手数料を含めます。', '獲得しにくい視聴者を追うほどCACは上がります。'],
        on: kpRows(4) + ' mdi-kp-rev ' + KP_TILES, pre: function (a) { kpTiles(a, 2); } }),
      kpStep({ k: ['u2', 'u3'], say: f('コンテンツと配信の費用を引くと、会員1人は月¥{0}を残します。<b>回収期間</b> ＝ ¥{1} ÷ ¥{0} ＝ <b>{2}か月</b>。', KP_CONTRIB, num(KP_CAC), KP_PAY),
        h: '回収期間', li: [f('貢献利益 ＝ ARPU × {0}% ＝ ¥{1}。', KP_MARGIN, KP_CONTRIB), '15か月目より前にやめた会員は赤字です。'],
        on: kpRows(4) + ' mdi-kp-rev ' + KP_TILES, pre: function (a) { kpTiles(a, 3); } }),
      kpStep({ k: ['u4'], say: f('<b>LTV</b> ＝ ¥{0} ÷ {1}% ＝ ¥{2}、CACの<b>{3}倍</b>しかありません。ここでの成長はかろうじて元が取れる程度です。', KP_CONTRIB, KP_RATE, num(kpLtv(KP_RATE)), (kpLtv(KP_RATE) / KP_CAC).toFixed(1)),
        h: 'LTVとCAC', li: ['LTV＝顧客生涯価値：平均継続期間を通じた貢献利益。', '多くのチームはLTVをCACの約3倍以上にすることを目指します。'],
        on: kpRows(4) + ' mdi-kp-rev ' + KP_TILES, pre: function (a) { kpTiles(a, 4); }, fx: function (a) { a.flash('mdi-kp-k3'); } }),
      kpStep({ k: ['h3', 'e1'], say: f('データが打ち手を示します。<b>ライト層</b>の解約率は月{0}%、定期視聴層はわずか{1}%です。エンゲージメントが解約を予測します。', KP_LOW[0], KP_LOW[1]),
        h: 'エンゲージメント', li: [f('解約率を{0}%に下げるとLTVは¥{1}、CACの{2}倍になります。', KP_BETTER, num(kpLtv(KP_BETTER)), (kpLtv(KP_BETTER) / KP_CAC).toFixed(1)), '打ち手：より良いレコメンド、毎週の新エピソード、年間プラン。'],
        on: kpRows(4) + ' mdi-kp-rev mdi-kp-seg ' + KP_TILES, pre: function (a) { kpTiles(a, 4, true); a.text('mdi-kp-seg', f('ライト層の解約率<b>{0}%</b>・定期視聴層<b>{1}%</b>', KP_LOW[0], KP_LOW[1])); } }),
      kpStep({ k: ['take'], say: 'KPIは<b>セットで</b>読みます：純増、解約率、ARPU、CAC、回収期間、LTV。どれか1つだけでは誤解を招きます。',
        h: 'まとめ', li: ['バケツ：新規加入が入り、解約で出ていく。', 'ユニットエコノミクス：ユーザーがやめる前に、CACを貢献利益で回収する。'],
        on: kpRows(4) + ' mdi-kp-rev mdi-kp-seg mdi-kp-moral ' + KP_TILES, pre: function (a) { kpTiles(a, 4, true); a.text('mdi-kp-seg', f('ライト層の解約率<b>{0}%</b>・定期視聴層<b>{1}%</b>', KP_LOW[0], KP_LOW[1])); }, wait: 4000 })
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'me-windows': {
      facts: [['ウィンドウ', '作品がある方法で利用できる期間（映画館、レンタル、サブスク、無料テレビ）'], ['独占', 'その地域と期間で、その権利を使えるライセンシーは1社だけ'],
        ['ホールドバック', '別のウィンドウを守るため、一定期間閉じておかなければならない権利'], ['アベイル', '地域、メディア、期間ごとの、まだ売れる権利'],
        ['権利管理システム', 'すべての契約を記録し、新しい依頼の競合をチェックする']],
      pitfalls: ['契約をスプレッドシートで管理し、同じ独占権を二度売る。',
        'ホールドバックを忘れ、有料ウィンドウの期間中に無料テレビで放送する。',
        '別にライセンスされることがある言語や字幕の権利を無視する。'],
      uses: ['複数の国にまたがる映画やシリーズの公開を計画する。', '「来月この作品を台湾で配信できる？」に、数日ではなく数分で答える。'],
      interview: [{ q: '公開ウィンドウはなぜ短くなったのですか？', a: '配信サービスは新作をすぐに求め、ウィンドウが近いほどマーケティングが安く済み、作品が長く手に入らないと海賊版が増えるからです。代わりに、先のプレミアムなウィンドウからの収益は減ります。' }]
    },
    'me-streaming-stack': {
      facts: [['メザニン / マスター', 'スタジオが納品する高品質な元ファイル'], ['ABRラダー', 'ビットレートの異なるレンディションの組み合わせ'],
        ['HLS / DASH', 'アダプティブ配信のために映像を短いセグメントに分ける代表的な形式'], ['DRM', 'デジタル著作権管理：暗号化とライセンスサーバー'],
        ['キャッシュヒット率', 'CDNがオリジンに戻らずに応答したリクエストの割合']],
      pitfalls: ['すべてのコンテンツに同じラダーを使う。アニメとスポーツ中継では必要なビットレートが違います。',
        'アベイル外の作品をカタログに表示してしまう。',
        '登録数だけを追い、解約につながる再生品質を無視する。'],
      uses: ['新しい配信サービスの目標アーキテクチャを描く。', '配信コストがどこから来るか（CDNの通信量、保存容量、トランスコード）を突き止める。'],
      interview: [{ q: '視聴者から番組が何度も止まると苦情が来ました。どこを見ますか？', a: 'まずプレーヤーの指標（起動時間、再バッファリング、選ばれたビットレート）、次にCDN（キャッシュヒット率、その地域のエラー）、それからオリジンとラダーです。同じネットワークと端末の他の視聴者と比べて絞り込みます。' }]
    },
    'me-kpi-funnel': {
      facts: [['新規加入', '期間中の新規会員'], ['純増', '新規加入から解約した会員を引いたもの'],
        ['CAC', '顧客獲得コスト：マーケティング費 ÷ 新規加入'], ['回収期間', 'CACを回収するのに必要な貢献利益の月数'],
        ['LTV', '顧客生涯価値：貢献利益 ÷ 解約率']],
      pitfalls: ['純増だけを報告し、大型作品の陰で解約の増加が隠れる。',
        '無料体験を有料会員として数える。',
        'LTVとCACを、貢献利益ではなく収益で比べる。'],
      uses: ['配信やアプリ事業の月次の経営ダッシュボード。', '安全に使えるマーケティング予算を決める。'],
      interview: [{ q: '純増は増えたのに収益が横ばいです。何が考えられますか？', a: 'ARPUが下がっている可能性があります。安いプランや広告付きプランのユーザー増加、割引、価格の低い国での成長などです。会員数だけでなく、プランの構成、キャンペーン、プラン別の解約率を確認します。' }]
    }
  });
})();
