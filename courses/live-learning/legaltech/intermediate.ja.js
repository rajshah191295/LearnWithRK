/* Legal & LegalTech track: Intermediate lessons (level 'mid'): contract lifecycle management in practice,
 * a sample legal systems architecture, and the KPIs and spend data a legal operations team runs on.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; each note line has a fixed key and steps find
 * their lines by key (at() throws if a key is missing), so translations never break the lookup.
 * Every step paints its full end state (paint() shows exactly the listed items), so a deep link or a jump
 * lands on the same picture as playback. Every number on stage comes from the fixed data below, with checks
 * that throw if it drifts. Every class and id starts with lgt2- (CSS: intermediate.css); shared track
 * classes lgt1-node / lgt1-li / lgt1-side come from core.css, which every page of the track loads.
 * People, companies and figures are fictional examples. General education, not legal advice. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  /* f('text {0} and {1}', x, y): one translatable string with numbers filled in */
  var f = function (s) { var g = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return g[+k + 1]; }); };
  var num = function (n) { return n.toLocaleString('en-US'); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h) { return '<div class="lgt1-li">' + h + '</div>'; };
  var fld = function (k, v, t) { return '<div class="field' + (t ? ' ' + t : '') + '"><i>' + k + '</i><b>' + v + '</b></div>'; };
  var moral = function (id, x, y, w, text) { return I(id, x, y, '<span>' + text + '</span>', { w: w, cls: 'moral lgt1-moral hidden' }); };
  var notes = function (name, pairs) {
    var keys = pairs.map(function (p) { return p[0]; });
    return {
      code: pairs.map(function (p) { return p[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var hit = keys.indexOf(arguments[k]);
          if (hit < 0) throw new Error('legaltech mid ' + name + ': note key not found: ' + arguments[k]);
          out.push(hit);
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
  var mark = function (a, all, on, c) {
    var keep = {};
    on.forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };
  var side = function (a, id, title, items) { a.text(id, hd(title) + items.map(li).join('')); };
  var brow = function (label, w, val, t) {
    return '<div class="lgt2-brow ' + t + '"><span>' + label + '</span><i style="width:' + w + 'px"></i><b>' + val + '</b></div>';
  };

  var S = [];

  /* ======================= 1. CLM in practice ======================= */
  var cl = notes('clm-workflow', [
    ['h1', '# 契約ライフサイクル管理（CLM）'],
    ['l1', '- 依頼から更新まで 1 つのシステムで'],
    ['', ''],
    ['h2', '# 1 · 受付'],
    ['l2', '- 重要データをそろえた依頼フォーム 1 つ'],
    ['h3', '# 2 · 起案'],
    ['l3', '- 承認済みひな形。NDA はセルフサービス'],
    ['h4', '# 3 · 交渉'],
    ['l4', '- プレイブックがすべての逸脱を指摘'],
    ['h5', '# 4 · 承認'],
    ['l5', '- 金額とリスクで回付'],
    ['h6', '# 5 · 署名'],
    ['l6', '- 電子署名、封印されたファイル'],
    ['h7', '# 6 · 保管と追跡'],
    ['l7', '- メタデータ、義務、更新アラート'],
    ['', ''],
    ['h8', '# KPI：サイクルタイム'],
    ['l8', '- 依頼から署名・保管済みの契約までの日数'],
    ['', ''],
    ['h9', '# まとめ'],
    ['l9', '- 減らすのは待ち時間で、法務の仕事ではない']
  ]);
  /* [step, days before CLM, days with CLM] for one supply agreement at Kitsune Foods */
  var CL = [['受付', 3, 1], ['起案', 4, 1], ['交渉', 9, 5], ['承認', 5, 1], ['署名', 6, 1], ['保管', 3, 0]];
  var CL_B = sum(CL.map(function (r) { return r[1]; })), CL_A = sum(CL.map(function (r) { return r[2]; }));
  var CL_CUT = Math.round(100 * (CL_B - CL_A) / CL_B);
  var CL_NEG_CUT = Math.round(100 * (CL[2][1] - CL[2][2]) / CL[2][1]);
  var CL_WAIT_B = CL_B - CL[2][1], CL_WAIT_A = CL_A - CL[2][2];
  var CL_VALUE = 18, CL_LIMIT = 10, CL_NOTICE = 90;
  var CL_END = Date.UTC(2027, 2, 31), CL_ALERT = new Date(CL_END - CL_NOTICE * 864e5).toISOString().slice(0, 10);
  if (CL_B !== 30 || CL_A !== 9 || CL_CUT !== 70 || CL_NEG_CUT !== 44 || CL_WAIT_B !== 21 || CL_WAIT_A !== 4 || CL_ALERT !== '2026-12-31') throw new Error('clm-workflow: data');
  var CL_PX = 12, CL_X0 = 140, CL_Y0 = 52, CL_RH = 32;
  var offs = function (col) { var o = [], s = 0; CL.forEach(function (r) { o.push(s); s += r[col]; }); return o; };
  var CL_OB = offs(1), CL_OA = offs(2);
  var CL_L = ids('lgt2-a-l', 6), CL_BB = ids('lgt2-a-b', 6), CL_GB = ids('lgt2-a-g', 6);
  var CL_ALL = CL_L.concat(CL_BB, CL_GB, ['lgt2-a-hdr', 'lgt2-a-tot', 'lgt2-a-det', 'lgt2-a-side', 'lgt2-a-moral']);
  var clTot = function (a, after) {
    a.text('lgt2-a-tot', fld('CLM 導入前', f('{0} 日', CL_B)) + (after ? fld('CLM 導入後', f('{0} 日 · −{1}%', CL_A, CL_CUT), 'green') : ''));
  };
  var clDet = function (a, title, rows, t) { a.text('lgt2-a-det', hd(title) + rows.join('')); tone(a, 'lgt2-a-det', t); };
  /* show labels + all "before" bars + "after" bars 0..upto (upto = -1: none); highlight row `on` */
  var clRows = function (upto) {
    return CL_L.concat(CL_BB).join(' ') + ' ' + CL_GB.filter(function (g, k) { return k <= upto; }).join(' ');
  };
  var clOn = function (a, k) { mark(a, CL_L, k < 0 ? [] : ['lgt2-a-l' + k], 'lgt2-on'); };
  S.push({
    level: 'mid', id: 'clm-workflow', title: '契約ライフサイクル管理の実際', pillar: 'プロセス', file: 'clm.md',
    tag: '<b>CLM</b> システムは契約を依頼から更新まで運び、節約できる時間の大半は法務の仕事ではなく<b>待ち時間</b>です。',
    code: cl.code,
    html:
      I('lgt2-a-hdr', 20, 14, '<b>' + '供給契約 · 段階ごとの日数' + '</b><span class="lgt2-key lgt2-kb">' + '導入前' + '</span><span class="lgt2-key lgt2-kg">' + 'CLM 導入後' + '</span>', { w: 500, cls: 'lgt2-hdr hidden' }) +
      CL.map(function (r, k) {
        var y = CL_Y0 + k * CL_RH;
        return I('lgt2-a-l' + k, 20, y, r[0], { w: 112, h: 28, cls: 'lgt2-rl hidden' }) +
          I('lgt2-a-b' + k, CL_X0 + CL_OB[k] * CL_PX, y + 2, '', { w: r[1] * CL_PX, h: 11, cls: 'lgt2-bar gray hidden' }) +
          I('lgt2-a-g' + k, CL_X0 + CL_OA[k] * CL_PX, y + 15, '', { w: Math.max(r[2] * CL_PX, 4), h: 11, cls: 'lgt2-bar green hidden' });
      }).join('') +
      I('lgt2-a-tot', 20, 248, '', { w: 500, cls: 'lgt2-tot hidden' }) +
      I('lgt2-a-det', 20, 248, '', { w: 500, cls: 'card gray hidden' }) +
      I('lgt2-a-side', 540, 20, '', { w: 240, cls: 'card gray lgt1-side hidden' }) +
      moral('lgt2-a-moral', 0, 400, 800, '減らすのは待ち時間で、法務の仕事ではない'),
    steps: [
      { line: cl.at('h1', 'l1'), say: f('今、キツネ食品の供給契約には <b>{0} 日</b>かかります：メールで Word ファイル、印刷、社印、宅配便、スキャン。', CL_B), run: function (a) {
        clOn(a, -1); clTot(a, false);
        side(a, 'lgt2-a-side', '導入前：メールと紙', ['依頼はメールやチャットで届きます。', '案文は個人のフォルダにあります。', '契約がどこで止まっているか誰にもわかりません。']);
        paint(a, CL_ALL, 'lgt2-a-hdr ' + clRows(-1) + ' lgt2-a-tot lgt2-a-side');
      }, wait: 4000 },
      { line: cl.at('h2', 'l2'), say: f('<b>受付</b>：事業部門がフォームに 1 回入力します。法務は相手方、種類、金額を一度に受け取れます：{1} 日が {0} 日に。', CL[0][2], CL[0][1]), run: function (a) {
        clOn(a, 0);
        clDet(a, '1 · 受付フォーム', [fld('相手方', 'ひかり物流'), fld('種類', '供給契約'), fld('効果', f('年 ¥{0}M', CL_VALUE)), fld('希望期日', '4 月 1 日')], 'blue');
        side(a, 'lgt2-a-side', 'フォームにする理由', ['事実を集めるやり取りが要りません。', '依頼ごとに ID と担当者が付きます。', 'データが後の段階に引き継がれます。']);
        paint(a, CL_ALL, 'lgt2-a-hdr ' + clRows(0) + ' lgt2-a-det lgt2-a-side');
      }, wait: 4000 },
      { line: cl.at('h3', 'l3'), say: '<b>起案</b>：システムが受付データで承認済みのひな形を埋めます。簡単な NDA は事業部門が自分で作れます。', run: function (a) {
        clOn(a, 1);
        clDet(a, '2 · ひな形から起案', [li('ひな形 ＋ 承認済み文言の<b>条項ライブラリ</b>。'), li('受付の項目で名前、日付、価格が埋まります。'), li('<b>セルフサービス</b>：標準 NDA には弁護士が要りません。')], 'blue');
        side(a, 'lgt2-a-side', '知っておきたいこと', ['ひな形は法務が所有し、版を管理します。', 'メールからコピーした古い案文が、誤りの主な原因です。']);
        paint(a, CL_ALL, 'lgt2-a-hdr ' + clRows(1) + ' lgt2-a-det lgt2-a-side');
      }, wait: 3800 },
      { line: cl.at('h4', 'l4'), say: f('<b>交渉</b>：相手方の修正履歴を<b>プレイブック</b>と照合します。これは本当の法務の仕事なので、減り方は最小です：{0} → {1} 日。', CL[2][1], CL[2][2]), run: function (a) {
        clOn(a, 2);
        clDet(a, '3 · 修正履歴のプレイブック照合', [fld('責任の上限：12 か月分の報酬', '受け入れ', 'green'), fld('支払：60 日ではなく 90 日', '代替案', 'amber'), fld('遅延に対する無制限の責任', '譲れない一線', 'red')], 'purple');
        side(a, 'lgt2-a-side', 'プレイブック', ['条項ごとに望ましい立場、代替案、譲れない一線。', '若手は代替案の範囲内で交渉できます。', '譲れない一線はベテラン弁護士へ。']);
        paint(a, CL_ALL, 'lgt2-a-hdr ' + clRows(2) + ' lgt2-a-det lgt2-a-side');
      }, wait: 4200 },
      { line: cl.at('h5', 'l5'), say: f('<b>承認</b>：ルールが契約を回付します。¥{0}M は ¥{1}M の基準を超えるので、自動的に法務部長へ回ります。', CL_VALUE, CL_LIMIT), run: function (a) {
        clOn(a, 3);
        clDet(a, '4 · 承認マトリクス', [fld(f('¥{0}M 未満、プレイブックどおり', CL_LIMIT), '法務マネージャー'), fld(f('¥{0}M 以上', CL_LIMIT), '法務部長', 'amber'), fld('譲れない一線に触れる条項', '＋ 財務担当役員')], 'amber');
        side(a, 'lgt2-a-side', '導入前と導入後', [f('導入前：紙の書類で押印を追いかけて {0} 日。', CL[3][1]), f('導入後：リマインダー付きで {0} 日。', CL[3][2]), '日本ではこれが稟議の承認ルートと重なることがよくあります。']);
        paint(a, CL_ALL, 'lgt2-a-hdr ' + clRows(3) + ' lgt2-a-det lgt2-a-side');
      }, wait: 4200 },
      { line: cl.at('h6', 'l6'), say: f('<b>署名</b>：電子署名が印刷、押印、宅配便に代わります：{0} 日が {1} 日に。', CL[4][1], CL[4][2]), run: function (a) {
        clOn(a, 4);
        clDet(a, '5 · 電子署名', [li('契約に必要な順番で、双方がオンラインで署名します。'), li('最終 PDF は封印され、変更すると封印が壊れます。'), li('監査証跡が、誰がいつどこから署名したかを記録します。')], 'green');
        side(a, 'lgt2-a-side', '注意', ['紙を求める相手方もまだいます。', '紙のルートは残しつつ、デジタルを標準にします。']);
        paint(a, CL_ALL, 'lgt2-a-hdr ' + clRows(4) + ' lgt2-a-det lgt2-a-side');
      }, wait: 3800 },
      { line: cl.at('h7', 'l7'), say: f('<b>保管と追跡</b>：署名済みファイルは日付とともに保管されます。{0} 日前までに解約しなければ自動更新されるので、<b>{1}</b> にアラートが出ます。', CL_NOTICE, CL_ALERT), run: function (a) {
        clOn(a, 5);
        clDet(a, '6 · リポジトリの記録', [fld('期間', '2026-04-01 → 2027-03-31'), fld('自動更新', f('あり · {0} 日前通知', CL_NOTICE)), fld('更新アラート', CL_ALERT, 'amber'), fld('義務', '毎月の納品報告')], 'amber');
        side(a, 'lgt2-a-side', '保管は自動に', ['0 日：記録は署名時に作られます。', '義務には担当者と期日が付きます。', '当事者、日付、条項で検索できます。']);
        paint(a, CL_ALL, 'lgt2-a-hdr ' + clRows(5) + ' lgt2-a-det lgt2-a-side');
      }, wait: 4200 },
      { line: cl.at('h8', 'l8'), say: f('CLM の主要 KPI である<b>サイクルタイム</b>は {0} 日から <b>{1} 日</b>へ、{2}% 短縮されます。', CL_B, CL_A, CL_CUT), run: function (a) {
        clOn(a, -1); clTot(a, true);
        side(a, 'lgt2-a-side', '測り方', ['時計は初稿ではなく依頼の時点で始めます。', '中央値と、最も遅い 10% を追います。', '契約の種類ごとに示します。']);
        paint(a, CL_ALL, 'lgt2-a-hdr ' + clRows(5) + ' lgt2-a-tot lgt2-a-side');
      }, wait: 4000 },
      { line: cl.at('h9', 'l9'), say: f('待ち時間は {0} 日から {1} 日に、交渉は {2}% 減っただけ。<b>CLM が減らすのは待ち時間で、法務の仕事ではありません。</b>', CL_WAIT_B, CL_WAIT_A, CL_NEG_CUT), run: function (a) {
        clOn(a, 2); clTot(a, true);
        side(a, 'lgt2-a-side', '覚えておこう', ['受付 → 起案 → 交渉 → 承認 → 署名 → 保管。', '失われる日数の大半は受け渡しと紙です。', '弁護士は難しい条項に時間を使えます。']);
        paint(a, CL_ALL, 'lgt2-a-hdr ' + clRows(5) + ' lgt2-a-tot lgt2-a-side lgt2-a-moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. A sample legal systems architecture ======================= */
  var ar = notes('legal-systems-map', [
    ['h1', '# 法務部のシステム'],
    ['l1', '- 少数のシステムを共通 ID でつなぐ'],
    ['', ''],
    ['h2', '# 玄関口'],
    ['l2', '- 受付ポータル：すべての依頼を 1 か所で'],
    ['h3', '# 契約'],
    ['l3', '- CLM ＋ リポジトリ、電子署名'],
    ['l4', '- 取引先データは CRM と ERP から'],
    ['h4', '# 案件と支出'],
    ['l5', '- 紛争と相談のための案件管理'],
    ['l6', '- 電子請求で法律事務所の請求書を確認'],
    ['', ''],
    ['h5', '# 中核データ'],
    ['l7', '- 契約、案件、請求書、取引先'],
    ['l8', '- 案件単位のアクセス（情報遮断）'],
    ['', ''],
    ['h6', '# レポート'],
    ['l9', '- KPI のためのデータウェアハウス ＋ ダッシュボード'],
    ['', ''],
    ['h7', '# まとめ'],
    ['l10', '- まずデータのキーを設計し、それからツール']
  ]);
  /* records held by Kitsune Foods' legal systems */
  var AR_DATA = [['契約', 4200, 'CLM'], ['案件', 310, '案件管理'], ['請求書', 1150, '電子請求'], ['相手方', 2600, 'CRM / ERP']];
  var AR_TOTAL = sum(AR_DATA.map(function (d) { return d[1]; }));
  if (AR_TOTAL !== 8260) throw new Error('legal-systems-map: data');
  /* node grid: columns x 20/190/360, rows y 24/134/244, 150 x 64 */
  var AR_N = [
    ['users', 20, 24, '事業部門の利用者', '営業 · 購買 · 人事', 'gray'],
    ['intake', 190, 24, '受付ポータル', '1 つの玄関口', 'blue'],
    ['clm', 360, 24, 'CLM ＋ リポジトリ', '案文 · 署名済みファイル', 'blue'],
    ['crm', 20, 134, 'CRM / ERP', '顧客 · 仕入先', 'gray'],
    ['matter', 190, 134, '案件管理', '紛争 · 相談', 'red'],
    ['esign', 360, 134, '電子署名', '署名 · 封印 · 監査証跡', 'green'],
    ['erp', 20, 244, '経理', '請求書を支払う', 'gray'],
    ['ebill', 190, 244, '電子請求', '請求書を確認', 'amber'],
    ['firms', 360, 244, '法律事務所', '請求書を送る', 'purple']
  ];
  var AR_ID = function (k) { return 'lgt2-b-' + k; };
  var AR_W = [
    ['w0', 'M 170 56 L 188 56'], ['w1', 'M 340 56 L 358 56'], ['w2', 'M 265 88 L 265 132'], ['w3', 'M 435 88 L 435 132'],
    ['w4', 'M 170 140 L 200 90'], ['w5', 'M 265 198 L 265 242'], ['w6', 'M 360 276 L 342 276'], ['w7', 'M 190 276 L 172 276'],
    ['w8', 'M 95 308 L 95 334'], ['w9', 'M 265 308 L 265 334'], ['w10', 'M 510 66 L 526 66 L 526 360 L 512 360']
  ];
  var AR_WI = AR_W.map(function (w) { return 'lgt2-b-' + w[0]; });
  var AR_NI = AR_N.map(function (n) { return AR_ID(n[0]); });
  var AR_ALL = AR_NI.concat(['lgt2-b-bi', 'lgt2-b-data', 'lgt2-b-side', 'lgt2-b-moral']);
  var arNodes = function (list) { return list.split(' ').map(AR_ID).join(' '); };
  var arWires = function (list) { return list ? list.split(' ').map(function (w) { return 'lgt2-b-' + w; }).join(' ') : ''; };
  var arOn = function (a, list) { mark(a, AR_NI, list ? list.split(' ').map(AR_ID) : [], 'lgt1-on'); };
  var AR_FULL = 'users intake clm crm matter esign erp ebill firms';
  var AR_FULLW = 'w0 w1 w2 w3 w4 w5 w6 w7 w8 w9 w10';
  var arData = function () {
    return hd(f('中核データ · {0} 件', num(AR_TOTAL))) + AR_DATA.map(function (d) {
      return fld('<b>' + d[0] + '</b> · ' + d[2], num(d[1]));
    }).join('') + li('共通キー：<b>取引先 ID</b> と<b>案件 ID</b> がすべての記録をつなぎます。');
  };
  S.push({
    level: 'mid', id: 'legal-systems-map', title: '法務のシステムとデータ：アーキテクチャの例', pillar: 'システム', file: 'systems.md',
    tag: '法務部は、共通データでつながった少数のシステムで動きます：<b>受付</b>、<b>CLM</b>、<b>電子署名</b>、<b>案件</b>、<b>電子請求</b>です。',
    code: ar.code,
    html: svg(AR_W.map(function (w) { return wire('lgt2-b-' + w[0], w[1], {}); }).join('')) +
      AR_N.map(function (n) { return I(AR_ID(n[0]), n[1], n[2], '<b>' + n[3] + '</b><small>' + n[4] + '</small>', { w: 150, h: 64, cls: 'lgt1-node ' + n[5] + ' hidden' }); }).join('') +
      I('lgt2-b-bi', 20, 336, '<b>' + 'データウェアハウス ＋ KPI ダッシュボード' + '</b>', { w: 490, h: 46, cls: 'lgt1-node purple hidden' }) +
      I('lgt2-b-data', 20, 24, '', { w: 490, cls: 'card blue hidden' }) +
      I('lgt2-b-side', 540, 20, '', { w: 240, cls: 'card gray lgt1-side hidden' }) +
      moral('lgt2-b-moral', 0, 400, 800, 'まずデータのキーを設計し、それからツール'),
    steps: [
      { line: ar.at('h1', 'l1'), say: '依頼は<b>事業部門</b>から始まります。システムがないと、メール、チャット、廊下での質問で届き、誰も数えられません。', run: function (a) {
        arOn(a, 'users');
        side(a, 'lgt2-b-side', '出発点', ['キツネ食品には弁護士 6 人、依頼は年 1,200 件。', '今の「システム」はメールの受信箱です。', '目標：すべての依頼を追跡し、すべての契約を見つけられること。']);
        paint(a, AR_ALL, arNodes('users') + ' lgt2-b-side'); wires(a, AR_WI, '');
      }, wait: 3800 },
      { line: ar.at('h2', 'l2'), say: '<b>受付ポータル</b>は玄関口です：フォーム 1 つで受けて振り分けます。契約の依頼は CLM へ、紛争と相談は<b>案件</b>になります。', run: function (a) {
        arOn(a, 'intake');
        side(a, 'lgt2-b-side', '受付ポータル', ['社員がすでに使うツールの中のフォームやチャットボット。', '種類、金額、緊急度で振り分けます。', '事業部門に進捗ページを見せます。']);
        paint(a, AR_ALL, arNodes('users intake clm matter') + ' lgt2-b-side'); wires(a, AR_WI, arWires('w0 w1 w2'));
        a.send('lgt2-b-users', 'lgt2-b-intake', '依頼');
      }, wait: 4000 },
      { line: ar.at('h3', 'l3'), say: '<b>CLM</b> は案文、版、署名済みのリポジトリを持ちます。最終版を<b>電子署名</b>に送り、封印されたファイルが戻ってきます。', run: function (a) {
        arOn(a, 'clm esign');
        side(a, 'lgt2-b-side', '契約のシステム', ['CLM は契約の基幹記録システムです。', '電子署名は別サービスで、API でつなぐことが多いです。', '署名済み PDF と監査証跡は一緒に保存します。']);
        paint(a, AR_ALL, arNodes('users intake clm matter esign') + ' lgt2-b-side'); wires(a, AR_WI, arWires('w0 w1 w2 w3'));
        a.send('lgt2-b-clm', 'lgt2-b-esign', '最終 PDF');
      }, wait: 4000 },
      { line: ar.at('l4'), say: '取引先の名称、住所、取引金額は <b>CRM</b>（顧客）と <b>ERP</b>（仕入先）から取るので、二度入力する人はいません。', run: function (a) {
        arOn(a, 'crm intake');
        side(a, 'lgt2-b-side', 'マスターデータ', ['営業、購買、法務で共通の取引先 ID。', '契約書の当事者名の誤りはよくあるミスです。', '連携はコピー＆ペーストに勝ります。']);
        paint(a, AR_ALL, arNodes('users intake clm matter esign crm') + ' lgt2-b-side'); wires(a, AR_WI, arWires('w0 w1 w2 w3 w4'));
        a.send('lgt2-b-crm', 'lgt2-b-intake', '取引先データ');
      }, wait: 4000 },
      { line: ar.at('h4', 'l5'), say: '<b>案件管理</b>は紛争や相談ごとに、当事者、期限、文書、法律事務所、予算を追跡します。', run: function (a) {
        arOn(a, 'matter');
        side(a, 'lgt2-b-side', '案件管理', ['案件ごとに ID、担当者、予算があります。', '裁判の期限にはリマインダーが付きます。', '文書は人ではなく案件ごとに保存します。']);
        paint(a, AR_ALL, arNodes('users intake clm matter esign crm') + ' lgt2-b-side'); wires(a, AR_WI, arWires('w0 w1 w2 w3 w4'));
      }, wait: 3800 },
      { line: ar.at('l6'), say: '<b>電子請求</b>：法律事務所は請求書を電子で送ります。形式は LEDES が多いです。各行を案件予算と請求ルールで確認してから支払います。', run: function (a) {
        arOn(a, 'ebill firms');
        side(a, 'lgt2-b-side', '電子請求', ['LEDES：法務の請求書の標準ファイル形式。', 'タスクコードで各時間の用途がわかります。', '承認された請求書は経理に回り、支払われます。']);
        paint(a, AR_ALL, arNodes(AR_FULL) + ' lgt2-b-side'); wires(a, AR_WI, arWires('w0 w1 w2 w3 w4 w5 w6 w7'));
        a.send('lgt2-b-firms', 'lgt2-b-ebill', '請求書');
      }, wait: 4200 },
      { line: ar.at('h5', 'l7', 'l8'), say: f('箱の下には 4 つのデータがあり、合計 <b>{0} 件</b>。取引先 ID と案件 ID がそれらを結びます。', num(AR_TOTAL)), run: function (a) {
        a.text('lgt2-b-data', arData());
        side(a, 'lgt2-b-side', 'アクセス制御', ['法務データは機密で、秘匿特権があることも多いです。', '<b>情報遮断（エシカルウォール）</b>：機微な案件は担当チームだけが見られます。', 'すべてのシステムにシングルサインオンと監査ログ。']);
        paint(a, AR_ALL, 'lgt2-b-data lgt2-b-side'); wires(a, AR_WI, '');
      }, wait: 4400 },
      { line: ar.at('h6', 'l9'), say: '<b>データウェアハウス</b>が CLM、電子請求、経理から記録を集め、ダッシュボードでサイクルタイム、件数、支出を示します。', run: function (a) {
        arOn(a, 'clm ebill erp');
        side(a, 'lgt2-b-side', 'レポート', ['法務の KPI の多くは夜間の取り込みで十分です。', 'きれいな ID があって初めて結合できます。', '次のレッスンでこのダッシュボードを読みます。']);
        paint(a, AR_ALL, arNodes(AR_FULL) + ' lgt2-b-bi lgt2-b-side'); wires(a, AR_WI, arWires(AR_FULLW));
      }, wait: 4000 },
      { line: ar.at('h7', 'l10'), say: 'ツールは数年ごとに変わっても、データモデルは残ります。<b>まず共通キーを設計し</b>、それからツールを選びます。', run: function (a) {
        arOn(a, '');
        side(a, 'lgt2-b-side', '覚えておこう', ['玄関口 → CLM / 案件 → 署名 / 請求 → レポート。', '取引先 ID 1 つ、案件 ID 1 つ。', '機密保持は後付けではなく設計ルールです。']);
        paint(a, AR_ALL, arNodes(AR_FULL) + ' lgt2-b-bi lgt2-b-side lgt2-b-moral'); wires(a, AR_WI, arWires(AR_FULLW));
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. Legal KPIs and spend data ======================= */
  var kp = notes('legal-kpis', [
    ['h1', '# リーガルオペレーションのダッシュボード'],
    ['l1', '- 件数、スピード、コスト、品質'],
    ['', ''],
    ['h2', '# 件数'],
    ['l2', '- 種類別の依頼'],
    ['h3', '# スピード'],
    ['l3', '- サイクルタイム：中央値を使う'],
    ['h4', '# セルフサービス'],
    ['l4', '- 弁護士なしで済んだ NDA の割合'],
    ['', ''],
    ['h5', '# 支出'],
    ['l5', '- 外部弁護士費用と予算'],
    ['l6', '- 法律事務所別の支出'],
    ['l7', '- 請求書レビュー：削った行'],
    ['', ''],
    ['h6', '# 良い KPI'],
    ['l8', '- 定義され、担当者がいて、目標と推移がある'],
    ['', ''],
    ['h7', '# まとめ'],
    ['l9', '- 数字は少なく、それぞれ意思決定に結びつける']
  ]);
  /* Kitsune Foods legal, one quarter */
  var KP_REQ = [['契約', 180, 'blue'], ['相談', 75, 'purple'], ['コンプライアンス', 30, 'amber'], ['紛争', 15, 'red']];
  var KP_RT = sum(KP_REQ.map(function (r) { return r[1]; }));
  var KP_CT = [['0〜5 日', 120], ['6〜10 日', 90], ['11〜20 日', 60], ['21 日以上', 30]];
  var KP_CTT = sum(KP_CT.map(function (r) { return r[1]; }));
  var KP_MED_BUCKET = (function () { var c = 0; for (var k = 0; k < KP_CT.length; k++) { c += KP_CT[k][1]; if (c >= KP_CTT / 2) return k; } return -1; })();
  var KP_NDA = 120, KP_SELF = 72, KP_SELFPCT = Math.round(100 * KP_SELF / KP_NDA);
  var KP_BUD = 40, KP_FIRMS = [['青葉法律事務所', 24, 'amber'], ['みなとパートナーズ', 14, 'blue'], ['川法律事務所', 8, 'purple']];
  var KP_ACT = sum(KP_FIRMS.map(function (r) { return r[1]; })), KP_ACTPCT = Math.round(100 * KP_ACT / KP_BUD);
  var KP_LINES = 400, KP_FLAG = 32, KP_FLAGPCT = Math.round(100 * KP_FLAG / KP_LINES), KP_CUT = 2.3, KP_CUTPCT = Math.round(100 * KP_CUT / KP_ACT);
  var KP_CTMED = 9, KP_CTTARGET = 10;
  if (KP_RT !== 300 || KP_CTT !== KP_RT || KP_MED_BUCKET !== 1 || KP_SELFPCT !== 60 || KP_ACT !== 46 || KP_ACTPCT !== 115 || KP_FLAGPCT !== 8 || KP_CUTPCT !== 5) throw new Error('legal-kpis: data');
  var KP_T = ids('lgt2-c-t', 4);
  var KP_ALL = KP_T.concat(['lgt2-c-ch', 'lgt2-c-rules', 'lgt2-c-side', 'lgt2-c-moral']);
  var KP_TX = [20, 146, 272, 398];
  var kpTile = function (a, k, label, val, t) { a.text('lgt2-c-t' + k, '<small>' + label + '</small><b>' + val + '</b>'); tone(a, 'lgt2-c-t' + k, t); };
  var kpTiles = function (a, n) {
    kpTile(a, 0, '依頼', n > 0 ? num(KP_RT) : '–', n > 0 ? 'blue' : 'gray');
    kpTile(a, 1, 'サイクルタイム中央値', n > 1 ? f('{0} 日', KP_CTMED) : '–', n > 1 ? 'green' : 'gray');
    kpTile(a, 2, 'NDA セルフサービス', n > 2 ? KP_SELFPCT + '%' : '–', n > 2 ? 'green' : 'gray');
    kpTile(a, 3, '予算比の支出', n > 3 ? KP_ACTPCT + '%' : '–', n > 3 ? 'red' : 'gray');
  };
  var kpChart = function (a, title, rows, t) { a.text('lgt2-c-ch', hd(title) + rows.join('')); tone(a, 'lgt2-c-ch', t); };
  S.push({
    level: 'mid', id: 'legal-kpis', title: '法務の KPI と支出データ', pillar: 'KPI', file: 'kpis.md',
    tag: 'リーガルオペレーションのダッシュボードは<b>件数、スピード、セルフサービス、支出</b>を追い、それぞれの数字が意思決定につながるべきです。',
    code: kp.code,
    html: KP_T.map(function (t, k) { return I(t, KP_TX[k], 20, '', { w: 116, h: 78, cls: 'lgt2-tile gray hidden' }); }).join('') +
      I('lgt2-c-ch', 20, 116, '', { w: 494, cls: 'card gray hidden' }) +
      I('lgt2-c-rules', 20, 116, hd('良い法務 KPI の条件') +
        li('<b>定義がある</b>：「サイクルタイム ＝ 依頼から署名・保管まで」と書いておく。') +
        li('<b>担当者がいる</b>：毎月 1 人が説明する。') +
        li('<b>目標と推移</b>：数字 1 つだけではほとんど何もわからない。') +
        li('<b>意思決定に結びつく</b>：例 予算超過 → 依頼先事務所の見直し。'), { w: 494, cls: 'card purple hidden' }) +
      I('lgt2-c-side', 540, 20, '', { w: 240, cls: 'card gray lgt1-side hidden' }) +
      moral('lgt2-c-moral', 0, 400, 800, '数字は少なく、それぞれ意思決定に結びつける'),
    steps: [
      { line: kp.at('h1', 'l1'), say: '法務は数字のないコストと見られがちです。<b>リーガルオペレーション</b>のダッシュボードは 4 つの問いに答えます：どれだけ、どれだけ速く、どれだけ安く、どれだけ良く。', run: function (a) {
        kpTiles(a, 0);
        side(a, 'lgt2-c-side', 'リーガルオペレーション', ['法務を事業として運営：予算、ベンダー、ツール、データ。', 'データは受付、CLM、電子請求から。', 'キツネ食品のある四半期。']);
        paint(a, KP_ALL, KP_T.join(' ') + ' lgt2-c-side');
      }, wait: 3800 },
      { line: kp.at('h2', 'l2'), say: f('<b>件数</b>：この四半期の依頼は {0} 件、うち契約が {1} 件。件数で人とツールが必要な所がわかります。', KP_RT, KP_REQ[0][1]), run: function (a) {
        kpTiles(a, 1);
        kpChart(a, f('種類別の依頼 · {0} 件', KP_RT), KP_REQ.map(function (r) { return brow(r[0], Math.round(r[1] * 1.5), r[1], r[2]); }), 'blue');
        side(a, 'lgt2-c-side', '読み方', [f('契約：全業務の {0}%。', Math.round(100 * KP_REQ[0][1] / KP_RT)), '相談が増えるのは、新商品や新しい法律のサインかもしれません。', '記憶ではなく受付データから数えます。']);
        paint(a, KP_ALL, KP_T.join(' ') + ' lgt2-c-ch lgt2-c-side');
      }, wait: 4000 },
      { line: kp.at('h3', 'l3'), say: f('<b>スピード</b>：ほとんどの契約は 10 日以内に完了。中央値は <b>{0} 日</b>で、目標の {1} 日以内です。20 日を超えたのは {2} 件。', KP_CTMED, KP_CTTARGET, KP_CT[3][1]), run: function (a) {
        kpTiles(a, 2);
        kpChart(a, 'サイクルタイム · 帯別の依頼件数', KP_CT.map(function (r, k) { return brow(r[0], Math.round(r[1] * 2.2), r[1], k === KP_MED_BUCKET ? 'green' : 'gray'); }), 'green');
        side(a, 'lgt2-c-side', '中央値を使う理由', ['少数の巨大案件が平均を押し上げます。', '中央値は典型的な依頼を表します。', '遅いものも見る：そこに苦情があります。']);
        paint(a, KP_ALL, KP_T.join(' ') + ' lgt2-c-ch lgt2-c-side');
      }, wait: 4200 },
      { line: kp.at('h4', 'l4'), say: f('<b>セルフサービス</b>：NDA {1} 件のうち {0} 件、<b>{2}%</b> は事業部門がひな形から作り、弁護士の時間はゼロでした。', KP_SELF, KP_NDA, KP_SELFPCT), run: function (a) {
        kpTiles(a, 3);
        kpChart(a, f('この四半期の NDA · {0} 件', KP_NDA), [brow('セルフサービス', Math.round(KP_SELF * 3), KP_SELF, 'green'), brow('弁護士が対応', Math.round((KP_NDA - KP_SELF) * 3), KP_NDA - KP_SELF, 'gray')], 'green');
        side(a, 'lgt2-c-side', 'なぜ重要か', ['セルフサービスの NDA 1 件で約 1 時間が浮きます。', '弁護士は判断が必要な仕事に移れます。', '抜き取りレビューで品質を確認します。']);
        paint(a, KP_ALL, KP_T.join(' ') + ' lgt2-c-ch lgt2-c-side');
      }, wait: 4000 },
      { line: kp.at('h5', 'l5'), say: f('<b>支出</b>：外部弁護士費用は予算 ¥{1}M に対して ¥{0}M、<b>{2}%</b>。タイルは赤になります。', KP_ACT, KP_BUD, KP_ACTPCT), run: function (a) {
        kpTiles(a, 4);
        kpChart(a, '外部弁護士費用 · 百万円', [brow('予算', KP_BUD * 6, '¥' + KP_BUD + 'M', 'gray'), brow('実績', KP_ACT * 6, '¥' + KP_ACT + 'M', 'red')], 'red');
        side(a, 'lgt2-c-side', '理由を問う', ['新しい紛争？見積もりを超えた事務所？', '案件別の予算で行き先がわかります。', '合計だけでは原因が見えません。']);
        paint(a, KP_ALL, KP_T.join(' ') + ' lgt2-c-ch lgt2-c-side');
      }, wait: 4000 },
      { line: kp.at('l6'), say: f('事務所別：<b>青葉法律事務所</b>が ¥{1}M のうち ¥{0}M を占め、その大半は見積もりを超えた仕入先との紛争 1 件でした。', KP_FIRMS[0][1], KP_ACT), run: function (a) {
        kpTiles(a, 4);
        kpChart(a, '法律事務所別の支出 · 百万円', KP_FIRMS.map(function (r) { return brow(r[0], r[1] * 12, '¥' + r[1] + 'M', r[2]); }), 'amber');
        side(a, 'lgt2-c-side', 'つながる意思決定', ['事務所に新しい見積もりを求める。', '定型業務を安い事務所に移す。', '来年は固定報酬か上限付き報酬で合意する。']);
        paint(a, KP_ALL, KP_T.join(' ') + ' lgt2-c-ch lgt2-c-side');
      }, wait: 4000 },
      { line: kp.at('l7'), say: f('<b>請求書レビュー</b>：請求書 {1} 行のうち {0} 行（{2}%）が請求ルールに反して削られ、¥{3}M、支出の {4}% を節約しました。', KP_FLAG, KP_LINES, KP_FLAGPCT, KP_CUT, KP_CUTPCT), run: function (a) {
        kpTiles(a, 4);
        kpChart(a, f('電子請求のレビュー · {0} 行', KP_LINES), [fld('通過した行', num(KP_LINES - KP_FLAG), 'green'), fld('削った行', KP_FLAG, 'red'), fld('よくある理由', 'まとめ請求 · 若手の研修時間'), fld('節約額', '¥' + KP_CUT + 'M', 'green')], 'amber');
        side(a, 'lgt2-c-side', '請求ガイドライン', ['事務所が事前に同意するルール。', '<b>まとめ請求（ブロックビリング）</b>：複数の作業を 1 つの時間記録にまとめたもので、確認しにくい。', 'ソフトウェアが行を指摘し、人が判断します。']);
        paint(a, KP_ALL, KP_T.join(' ') + ' lgt2-c-ch lgt2-c-side');
      }, wait: 4400 },
      { line: kp.at('h6', 'l8'), say: 'KPI が役に立つのは、<b>定義と担当者</b>があり、<b>目標と推移</b>があり、意思決定に結びつくときだけです。', run: function (a) {
        kpTiles(a, 4);
        side(a, 'lgt2-c-side', '避けること', ['労働時間を数える：遅さを評価してしまう。', '誰も読まない 20 個の KPI。', '毎月定義が変わる数字。']);
        paint(a, KP_ALL, KP_T.join(' ') + ' lgt2-c-rules lgt2-c-side');
      }, wait: 4000 },
      { line: kp.at('h7', 'l9'), say: '<b>4 つのタイル、4 つの決定</b>：件数の多い所に人を配置し、遅いものを直し、セルフサービスを広げ、事務所を管理します。', run: function (a) {
        kpTiles(a, 4);
        kpChart(a, 'この四半期のアクション', [fld('件数', '物流向けの契約ひな形を追加'), fld('スピード', '最も遅い 30 件の依頼を見直す'), fld('セルフサービス', '営業用 NDA を追加'), fld('支出', '青葉法律事務所から新しい見積もり', 'red')], 'gray');
        side(a, 'lgt2-c-side', '覚えておこう', ['件数、スピード、セルフサービス、支出。', 'サイクルタイムは平均ではなく中央値。', '赤いタイルには必ず担当者とアクションを。']);
        paint(a, KP_ALL, KP_T.join(' ') + ' lgt2-c-ch lgt2-c-side lgt2-c-moral');
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'clm-workflow': {
      facts: [
        ['CLM', '契約ライフサイクル管理：受付、起案、交渉、承認、署名、保管、義務を 1 つのシステムで'],
        ['条項ライブラリ', '法務が管理する、代替案付きの承認済み条項文言'],
        ['承認マトリクス', '金額、種類、リスクで契約を適切な承認者に回すルール'],
        ['サイクルタイム', '依頼から署名・保管済みの契約までの時間。通常は中央値で報告'],
        ['自動更新と通知期間', '終了日の一定日数前までに解約しなければ更新される契約']
      ],
      pitfalls: [
        'リポジトリから始めて受付を直さない：混乱が新しいシステムに移るだけです。',
        'すべての契約に同じ重いワークフローを通す：低リスクの NDA はセルフサービスにすべきです。',
        '依頼からではなく初稿から測り、待ち時間を隠してしまう。'
      ],
      uses: [
        '営業チーム向けにセルフサービスの NDA を導入する。',
        '更新アラートを作り、解約するつもりだったサービスへの支払いを止める。',
        '日本企業の既存の稟議ルートに承認ルールを当てはめる。'
      ],
      interview: [
        { q: 'CLM が最も時間を節約するのはどこで、なぜですか？', a: '受け渡しの部分です：受付、承認、署名、保管。交渉は本当の法務の仕事なので減り方は小さめです。例では待ち時間が 21 日から 4 日に減り、交渉は 9 日から 5 日でした。' },
        { q: '署名後の契約記録には何を持たせるべきですか？', a: '当事者、契約の種類、金額、開始日と終了日、更新と通知の条件、担当者と期日付きの主な義務、署名済みファイルと監査証跡へのリンクです。' }
      ]
    },
    'legal-systems-map': {
      facts: [
        ['受付ポータル', '法務への依頼の玄関口。種類、金額、緊急度で振り分ける'],
        ['案件管理', '紛争と相談のシステム：当事者、期限、文書、外部弁護士、予算'],
        ['電子請求', '予算と請求ガイドラインに照らした請求書の電子レビュー。LEDES がよく使われる形式'],
        ['情報遮断（エシカルウォール）', '機微な案件を担当チームだけに見せるアクセスルール'],
        ['マスターデータ', '取引先ごとに 1 つの ID など、多くのシステムで使う共通の参照データ']
      ],
      pitfalls: [
        '共通 ID なしに問題ごとにツールを買い、契約、案件、支出を結合したレポートが作れない。',
        '取引先名を手で写し、署名済み契約に誤った法人名が入る。',
        '機密保持を後回しにする：法務システムには初日から案件単位のアクセスと監査ログが必要です。'
      ],
      uses: [
        '法務部の 3 か年ツール計画のための目標アーキテクチャを描く。',
        '電子署名を CLM と連携し、署名済みファイルが自動で保管されるようにする。',
        '電子請求と CLM のデータをウェアハウスに送り、法務 KPI ダッシュボードを作る。'
      ],
      interview: [
        { q: '社内法務チームの中核システムを描いてください。', a: '玄関口としての受付ポータル、契約のためのリポジトリ付き CLM と電子署名、紛争と外部弁護士のための案件管理と電子請求、取引先データのための CRM/ERP 連携と支払のための経理連携、そしてレポート用のウェアハウスです。' },
        { q: '法務システムに、多くの業務システムより細かいアクセス制御が必要なのはなぜ？', a: '紛争の戦略や取引条件など、秘匿特権のある機密情報を扱うからです。案件単位のアクセス、情報遮断、シングルサインオン、監査ログで、必要な人だけに限ります。' }
      ]
    },
    'legal-kpis': {
      facts: [
        ['リーガルオペレーション', '法務を事業として運営する機能：予算、ベンダー、ツール、データ'],
        ['サイクルタイム中央値', '依頼から署名までの時間の真ん中の値。少数の巨大案件に左右されにくい'],
        ['セルフサービス率', '弁護士の時間なしに事業部門が作成した標準文書の割合'],
        ['予算比の支出', '外部弁護士費用の実績 ÷ 予算。100% 超えには説明が必要'],
        ['請求ガイドライン', '法律事務所の請求のルール。例：まとめ請求禁止、若手の研修時間は請求しない']
      ],
      pitfalls: [
        '大型案件 1 件でゆがむ平均サイクルタイムを報告する。',
        '担当者のいない KPI をたくさん追い、どれも何も変えない。',
        '案件別・事務所別に分けずに支出の合計だけを見る。'
      ],
      uses: [
        '法務部長から CFO への四半期報告。',
        '来年どの事務所を依頼先に残すかを決める。',
        'CLM やセルフサービス導入の価値を、導入前後の数字で示す。'
      ],
      interview: [
        { q: '法務ダッシュボードに最初に載せる KPI を 4 つ挙げてください。', a: '種類別の依頼件数、契約サイクルタイムの中央値、標準文書のセルフサービス率、予算に対する外部弁護士費用です。それぞれに目標、担当者、推移を付けます。' },
        { q: '外部弁護士費用が予算の 115% です。どうしますか？', a: '案件別・事務所別に分けて原因を探し、事務所に新しい見積もりを求め、請求書を請求ガイドラインと照合します。来年は固定報酬や上限付き報酬と、定型業務の内製化を検討します。' }
      ]
    }
  });
})();
