/* History of Computing & AI track: Real-world lessons (level 'pro'):
 * modernising legacy systems (Japan's "2025 digital cliff"), date bugs (Y2K, 2038, the Reiwa era change),
 * and using AI history to judge a real AI pilot.
 * Stage is 800 x 450 px. NOTES panel; steps find their note lines by fixed keys (notes() below).
 * Every step paints its full end state, so a jump or deep link lands on the same picture as playback.
 * Every number on stage is computed from the fixed data at the top of each lesson and checked (throws on drift).
 * Every class and id starts with hcx (shared CSS in core.css, extras in realworld.css).
 * Companies, people and figures are fictional; public facts (METI report, dates) are stated with care. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var f = function (s) { var v = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return v[+k + 1]; }); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hcx-moral hidden' }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var words = function (s) { return s.split(/\s+/).filter(Boolean); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var fmt = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var pct = function (n, d) { return Math.round(n / d * 100); };
  var notes = function (name, pairs) {
    var keys = pairs.map(function (p) { return p[0]; });
    return {
      code: pairs.map(function (p) { return p[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var j = keys.indexOf(arguments[k]);
          if (j < 0) throw new Error(name + ': note key not found: ' + arguments[k]);
          out.push(j);
        }
        return out;
      }
    };
  };
  var paint = function (a, all, shown) {
    var keep = {};
    words(shown).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (shown.trim()) a.show(words(shown));
  };
  var mark = function (a, all, shown, c) {
    var keep = {};
    words(shown).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };

  var S = [];

  /* ======================= 10. Legacy Systems and Japan's 2025 Cliff ======================= */
  var gN = notes('legacy-modernization', [
    ['t', '# 古いコードは今も世界を動かす'],
    ['a1', '- COBOL (1959年) は今も多くの銀行、保険、行政のシステムを動かす'],
    ['a2', '- 機械は信頼できる。リスクは知識が失われること'],
    ['b0', ''],
    ['h1', '# 日本:「2025年の崖」'],
    ['m1', '- 経済産業省の2018年 DX レポートは、古いシステムが変化を妨げると警告した'],
    ['m2', '- その推計: 2025年以降、年間最大12兆円の損失'],
    ['b1', ''],
    ['h2', '# 事例 (架空): みなと信用金庫'],
    ['c1', '- 1986年からの基幹システム: 6モジュール、COBOL 1,440k 行'],
    ['c2', '- 中身を知る5人のうち4人が60歳以上'],
    ['b2', ''],
    ['h3', '# 安全な計画'],
    ['p1', '- 棚卸し: 規模、他モジュールとのつながり、利用者'],
    ['p2', '- つながりの最も少ない部分から移す (ストラングラーパターン)'],
    ['p3', '- 新旧を並行稼働し、すべての結果を比べる'],
    ['b3', ''],
    ['h4', '# まとめ'],
    ['k1', '- 知識を残してから、1部分ずつ刷新する']
  ]);
  /* [name, kLOC, links to other modules] */
  var G_MOD = [['勘定', 420, 5], ['融資', 310, 4], ['決済', 280, 4], ['バッチ帳票', 190, 2], ['顧客データ', 150, 3], ['支店画面', 90, 1]];
  var G_TOTAL = sum(G_MOD.map(function (m) { return m[1]; }));
  var G_ORDER = G_MOD.map(function (m, k) { return k; }).sort(function (x, y) { return G_MOD[x][2] - G_MOD[y][2] || G_MOD[x][1] - G_MOD[y][1]; });
  var G_DONE = [0, 1, 2, 3].map(function (n) { return sum(G_ORDER.slice(0, n).map(function (k) { return G_MOD[k][1]; })); });
  var G_PCT = G_DONE.map(function (d) { return pct(d, G_TOTAL); });
  var G_PEOPLE = [['佐藤', 63], ['伊藤', 61], ['加藤', 64], ['森', 60], ['阿部', 38]];
  var G_OVER = G_PEOPLE.filter(function (p) { return p[1] >= 60; }).length;
  var G_TX = 10000, G_MISS = 3;
  if (G_TOTAL !== 1440 || G_ORDER.join('') !== '534210' || G_PCT.join(',') !== '0,6,19,30' || G_OVER !== 4) throw new Error('legacy-modernization: data drifted');
  var G_MID = ids('hcx-j-m', 6);
  var gHome = function (k) { return [32, 96 + k * 38]; };
  var gCloud = function (slot) { return [492, 96 + slot * 38]; };
  var G_ALL = ['hcx-j-mf', 'hcx-j-tot', 'hcx-j-ppl', 'hcx-j-meti', 'hcx-j-inv', 'hcx-j-fac', 'hcx-j-cl', 'hcx-j-bar', 'hcx-j-par', 'hcx-j-next', 'hcx-j-moral'].concat(G_MID);
  /* moved = number of modules already in the cloud, in plan order */
  var gPaint = function (a, shown, moved, hot) {
    paint(a, G_ALL, shown);
    G_MOD.forEach(function (m, k) {
      var slot = G_ORDER.indexOf(k), p = slot < moved ? gCloud(slot) : gHome(k);
      a.move('hcx-j-m' + k, p[0], p[1]);
      tone(a, 'hcx-j-m' + k, slot < moved ? 'green' : 'gray');
    });
    mark(a, G_MID, hot >= 0 ? 'hcx-j-m' + hot : '', 'hcx-on');
    a.css('hcx-j-fill', 'width', G_PCT[moved] + '%');
    a.text('hcx-j-bt', f('移行済み: {1}k 行中 {0}k 行 ({2}%)', fmt(G_DONE[moved]), fmt(G_TOTAL), G_PCT[moved]));
  };
  var G_BASE = 'hcx-j-mf hcx-j-tot ' + G_MID.join(' ');
  S.push({
    level: 'pro', id: 'legacy-modernization', title: 'レガシーシステムと日本の2025年の崖', pillar: 'レガシー', file: 'legacy.md',
    tag: '何十年も前のシステムが今も銀行を動かしています。人の知識を残してから、<b>1部分ずつ</b>刷新しましょう。',
    code: gN.code,
    html:
      I('hcx-j-mf', 20, 60, '<div class="hd">メインフレーム · COBOL · 1986年から</div>', { w: 300, h: 290, cls: 'hcx-box gray hidden' }) +
      G_MOD.map(function (m, k) {
        var p = gHome(k);
        return I('hcx-j-m' + k, p[0], p[1], '<span>' + m[0] + '</span><b>' + f('{0}k 行', m[1]) + '</b>', { w: 276, cls: 'hcx-mod gray hidden' });
      }).join('') +
      I('hcx-j-tot', 20, 14, f('みなと信用金庫 (架空) · 合計 {0}k 行', fmt(G_TOTAL)), { w: 300, cls: 'hcx-tag gray hidden' }) +
      I('hcx-j-ppl', 340, 14, '<div class="hd">今も中身を知っているのは?</div><div class="hcx-ppl">' + G_PEOPLE.map(function (p, k) {
        return '<span id="hcx-j-pp' + k + '" class="hcx-person ' + (p[1] >= 60 ? 'red' : 'green') + '"><i></i><b>' + p[0] + '</b><small>' + f('{0}歳', p[1]) + '</small></span>';
      }).join('') + '</div><small>' + f('{1}人中 {0}人が60歳以上。設計書は古いまま', G_OVER, G_PEOPLE.length) + '</small>', { w: 440, cls: 'hcx-box red hidden' }) +
      I('hcx-j-meti', 340, 200, '<div class="hd">経済産業省 DX レポート (2018年)</div><small>複雑で文書の乏しい古いシステムがデジタル化を妨げると警告し、何もしなければ2025年以降、年間最大12兆円の損失が出ると推計した:「2025年の崖」</small>', { w: 440, cls: 'hcx-box amber hidden' }) +
      I('hcx-j-inv', 340, 14, '<div class="hd">棚卸し: つながりの少ないものから</div>' + G_ORDER.map(function (k, j) {
        return '<div class="hcx-row"><span>' + (j + 1) + '. ' + G_MOD[k][0] + '</span><b>' + f('つながり {0} · {1}k', G_MOD[k][2], G_MOD[k][1]) + '</b></div>';
      }).join(''), { w: 440, cls: 'hcx-box blue hidden' }) +
      I('hcx-j-fac', 330, 60, '<b>ルーター</b><small>各リクエストを新旧どちらかへ送る</small>', { w: 140, h: 290, cls: 'hcx-box purple hcx-c hcx-fac hidden' }) +
      I('hcx-j-cl', 480, 60, '<div class="hd">新しい基盤 (クラウド)</div>', { w: 300, h: 290, cls: 'hcx-box green hidden' }) +
      I('hcx-j-bar', 20, 358, '<div class="hcx-track"><i id="hcx-j-fill"></i></div><span id="hcx-j-bt"></span>', { w: 760, cls: 'hcx-prog hidden' }) +
      I('hcx-j-par', 480, 250, f('並行稼働: {0} 件の取引で <b>{1} 件の不一致</b>。誰も書き残していなかった丸めのルール', fmt(G_TX), G_MISS), { w: 300, cls: 'hcx-tag red hidden' }) +
      I('hcx-j-next', 480, 250, '勘定系の中核は最後。専門家の知識を文書にし、テストしてから', { w: 300, cls: 'hcx-tag amber hidden' }) +
      moral('hcx-j-moral', '知識を残してから、1部分ずつ刷新する'),
    steps: [
      { line: gN.at('t', 'a1', 'c1'), say: f('多くの銀行は今も1959年生まれの言語 <b>COBOL</b> で動いています。架空の信用金庫を見てみましょう。1986年からの基幹システム1つ、6モジュール、{0}k 行です。', fmt(G_TOTAL)), run: function (a) {
        gPaint(a, G_BASE, 0, -1);
      }, wait: 4200 },
      { line: gN.at('a2', 'c2'), say: f('リスクは機械ではなく<b>人</b>です。中身を理解している技術者 {1}人のうち {0}人が60歳以上で、文書は古いままです。', G_OVER, G_PEOPLE.length), run: function (a) {
        gPaint(a, G_BASE + ' hcx-j-ppl', 0, -1);
      }, wait: 4200 },
      { line: gN.at('h1', 'm1', 'm2'), say: '日本政府もこのリスクを指摘しました。経済産業省の2018年の <b>DX レポート</b>は「2025年の崖」を警告し、年間最大12兆円の損失を推計しました。(推計です。詳しくは公式のレポートを確認してください。)', run: function (a) {
        gPaint(a, G_BASE + ' hcx-j-ppl hcx-j-meti', 0, -1);
      }, wait: 4800 },
      { line: gN.at('h3', 'p1'), say: 'すべてを一気に作り直す「ビッグバン」こそ、有名な失敗の原因です。まず<b>棚卸し</b>: 規模と、各モジュールが他といくつつながっているかを調べます。', run: function (a) {
        gPaint(a, G_BASE + ' hcx-j-inv', 0, -1);
      }, wait: 4200 },
      { line: gN.at('p2'), say: f('前に<b>ルーター</b>を置き、つながりの最も少ない支店画面から移します。利用者は何も気づきません。進捗: {0}%。', G_PCT[1]), run: function (a) {
        gPaint(a, G_BASE + ' hcx-j-fac hcx-j-cl hcx-j-bar', 1, G_ORDER[0]);
      }, wait: 4200 },
      { line: gN.at('p2'), say: f('次はバッチ帳票。木に巻きつくつるのように、新しいシステムが古いシステムを少しずつ<b>締めつけて</b>置き換えます。進捗: {0}%。', G_PCT[2]), run: function (a) {
        gPaint(a, G_BASE + ' hcx-j-fac hcx-j-cl hcx-j-bar', 2, G_ORDER[1]);
      }, wait: 4000 },
      { line: gN.at('p3'), say: f('顧客データを切り替える前に、新旧を<b>並行稼働</b>させます。{0} 件の取引で {1} 件の不一致: 古いコードの中だけにあった丸めのルールです。', fmt(G_TX), G_MISS), run: function (a) {
        gPaint(a, G_BASE + ' hcx-j-fac hcx-j-cl hcx-j-bar hcx-j-par', 2, G_ORDER[2]);
        a.flash('hcx-j-par');
      }, wait: 4600 },
      { line: gN.at('p3', 'k1'), say: f('ルールを直して再び比べ、それから切り替えます。停止なしで {0}% が移行しました。つながりの多い中核は、知識が文書になるまで待ちます。', G_PCT[3]), run: function (a) {
        gPaint(a, G_BASE + ' hcx-j-fac hcx-j-cl hcx-j-bar hcx-j-next', 3, G_ORDER[2]);
      }, wait: 4400 },
      { line: gN.at('h4', 'k1'), say: 'IT の歴史はくり返します。どのシステムもいずれレガシーになります。<b>知識を書き残し</b>、小さくテストした部分ずつ移るチームは崖を避けられます。', run: function (a) {
        gPaint(a, G_BASE + ' hcx-j-fac hcx-j-cl hcx-j-bar hcx-j-next hcx-j-moral', 3, -1);
      }, wait: 4000 }
    ]
  });

  /* ======================= 11. Y2K, 2038 and the Reiwa Era Change ======================= */
  var yN = notes('date-bugs', [
    ['t', '# Y2K: 2桁の年'],
    ['a1', '- メモリが高価だったので、古いシステムは1975年を 75 と保存した'],
    ['a2', '- 2000年、「00 − 75」は −75 年になった'],
    ['b0', ''],
    ['h1', '# 対策'],
    ['f1', '- 4桁に広げる (本当の対策)'],
    ['f2', '- またはピボット方式: 00〜49 → 2000年代、50〜99 → 1900年代'],
    ['f3', '- 何年ものテスト。ほとんどのシステムは間に合った'],
    ['b1', ''],
    ['h2', '# 次: 2038年'],
    ['y1', '- 多くのシステムは1970年からの秒数を符号付き32ビットで数える'],
    ['y2', '- 2038年1月19日 03:14:07 UTC に限界が来る'],
    ['b2', ''],
    ['h3', '# 日本: 元号 (和暦)'],
    ['e1', '- 帳票やシステムは元号の年をよく使う: 平成31年 → 令和元年'],
    ['e2', '- 令和は2019年5月1日に始まり、元号は4月1日に発表された'],
    ['b3', ''],
    ['h4', '# まとめ'],
    ['k1', '- どの日付形式にも終わりがある。来る前に見つけよう']
  ]);
  var Y_BORN = 75, Y_NOW1 = 99, Y_NOW2 = 0;
  var Y_AGE1 = Y_NOW1 - Y_BORN, Y_AGE2 = Y_NOW2 - Y_BORN, Y_AGE3 = 2000 - (1900 + Y_BORN);
  var Y_PIVOT = 50, Y_WIN = [7, 49, 50, 99];
  var yWin = function (yy) { return yy < Y_PIVOT ? 2000 + yy : 1900 + yy; };
  var Y_MAX = Math.pow(2, 31) - 1, Y_MIN = -Math.pow(2, 31);
  var Y_D1 = new Date(Y_MAX * 1000).toISOString(), Y_D2 = new Date(Y_MIN * 1000).toISOString();
  var yIso = function (s) { return s.slice(0, 10) + ' ' + s.slice(11, 19) + ' UTC'; };
  /* Japanese era for a date: Reiwa from 2019-05-01, Heisei from 1989-01-08 */
  var toEra = function (y, m, d) {
    var key = y * 10000 + m * 100 + d;
    var era = key >= 20190501 ? ['令和', 2018] : key >= 19890108 ? ['平成', 1988] : ['昭和', 1925];
    var n = y - era[1];
    return era[0] + (n === 1 ? '元' : n) + '年' + m + '月' + d + '日';
  };
  var Y_ERA = [[2019, 4, 30], [2019, 5, 1], [2026, 12, 25]];
  var Y_ERA_S = Y_ERA.map(function (d) { return toEra(d[0], d[1], d[2]); });
  if (Y_AGE1 !== 24 || Y_AGE2 !== -75 || Y_AGE3 !== 25 || Y_WIN.map(yWin).join(',') !== '2007,2049,1950,1999' ||
      Y_D1 !== '2038-01-19T03:14:07.000Z' || Y_D2 !== '1901-12-13T20:45:52.000Z' ||
      Y_ERA_S.join('|') !== '平成31年4月30日|令和元年5月1日|令和8年12月25日') throw new Error('date-bugs: data drifted');
  var Y_BITS = function (neg) { return range(32).map(function (k) { return neg ? (k === 0 ? 1 : 0) : (k === 0 ? 0 : 1); }); };
  var Y_WC = ids('hcx-k-w', 4), Y_EC = ids('hcx-k-e', 3);
  var Y_ALL = ['hcx-k-rec', 'hcx-k-broke', 'hcx-k-fix', 'hcx-k-wt', 'hcx-k-cnt', 'hcx-k-eras', 'hcx-k-et', 'hcx-k-note', 'hcx-k-moral'].concat(Y_WC, Y_EC);
  var yRec = function (a, born, now, age, bad) {
    a.text('hcx-k-born', born); a.text('hcx-k-now', now); a.text('hcx-k-age', age);
    mark(a, ['hcx-k-ra'], bad ? 'hcx-k-ra' : '', 'hcx-bad');
    mark(a, ['hcx-k-ra'], !bad && now.length > 2 ? 'hcx-k-ra' : '', 'hcx-new');
  };
  var yCnt = function (a, neg) {
    Y_BITS(neg).forEach(function (b, k) { a.text('hcx-k-b' + k, String(b)); });
    mark(a, ['hcx-k-b0'], neg ? 'hcx-k-b0' : '', 'hcx-flip');
    a.text('hcx-k-cv', neg ? fmt(Y_MIN) : fmt(Y_MAX));
    a.text('hcx-k-cd', neg ? yIso(Y_D2) : yIso(Y_D1));
    tone(a, 'hcx-k-cnt', neg ? 'red' : 'blue');
  };
  var yPaint = function (a, shown, rec, neg) {
    paint(a, Y_ALL, shown);
    yRec.apply(null, [a].concat(rec));
    yCnt(a, neg);
  };
  var R_BAD = [String(Y_BORN), '00', String(Y_AGE2), true], R_OK = [String(Y_BORN), String(Y_NOW1), String(Y_AGE1), false], R_FIX = [String(1900 + Y_BORN), '2000', String(Y_AGE3), false];
  S.push({
    level: 'pro', id: 'date-bugs', title: 'Y2K、2038年、令和への改元', pillar: '日付', file: 'date-bugs.md',
    tag: '日付の保存方法はどれも、いつか<b>尽きます</b>。良いチームはその日が来る前に見つけます。',
    code: yN.code,
    html:
      I('hcx-k-rec', 20, 20, '<div class="hd">顧客レコード (1990年代のシステム)</div>' +
        '<div class="hcx-row"><span>生まれ年</span><b id="hcx-k-born">75</b></div>' +
        '<div class="hcx-row"><span>今年</span><b id="hcx-k-now">99</b></div>' +
        '<div class="hcx-row" id="hcx-k-ra"><span>年齢 = 今年 − 生まれ年</span><b id="hcx-k-age">24</b></div>', { w: 330, cls: 'hcx-box blue hidden' }) +
      I('hcx-k-broke', 370, 20, '<div class="hd">2000年1月1日に壊れたもの</div><small>年齢やローン期間がマイナスに · 2000 が 1999 より前に並ぶ · 有効期限が1900年と読まれる · だから銀行、航空会社、政府は何年も前からテストした</small>', { w: 410, cls: 'hcx-box red hidden' }) +
      I('hcx-k-fix', 370, 20, '<div class="hd">対策1: 4桁で保存する</div><small>年を持つすべてのファイル、画面、帳票を変える: 本当の対策で、費用もかかる</small>', { w: 410, cls: 'hcx-box green hidden' }) +
      I('hcx-k-wt', 20, 150, f('対策2: ピボット {0} のウィンドウ方式 (安いが、問題を先送りするだけ)', Y_PIVOT), { w: 760, cls: 'hcx-cap hidden' }) +
      Y_WIN.map(function (yy, k) {
        return I('hcx-k-w' + k, 20 + k * 192, 174, (yy < 10 ? '0' : '') + yy + ' → <b>' + yWin(yy) + '</b>', { w: 176, cls: 'hcx-tag ' + (yy < Y_PIVOT ? 'green' : 'amber') + ' hidden' });
      }).join('') +
      I('hcx-k-cnt', 20, 226, '<div class="hd">1970年からの秒数を符号付き32ビットで</div><div class="hcx-bits">' + range(32).map(function (k) {
        return '<i id="hcx-k-b' + k + '">0</i>';
      }).join('') + '</div><div class="hcx-row"><span>値</span><b id="hcx-k-cv"></b></div><div class="hcx-row"><span>日時</span><b id="hcx-k-cd"></b></div>', { w: 760, cls: 'hcx-box blue hidden' }) +
      I('hcx-k-et', 20, 20, '和暦の日付: 同じ日、新しい元号', { w: 760, cls: 'hcx-cap hidden' }) +
      I('hcx-k-eras', 20, 46, '<div class="hcx-era"><span class="hcx-era0">平成 · 1989〜2019年</span><span class="hcx-era1">令和 · 2019年5月1日から</span></div>', { w: 760, cls: 'hidden' }) +
      Y_ERA.map(function (d, k) {
        return I('hcx-k-e' + k, 20 + k * 256, 110, '<div class="hd">' + d[0] + '-' + (d[1] < 10 ? '0' : '') + d[1] + '-' + (d[2] < 10 ? '0' : '') + d[2] + '</div><b class="hcx-jp">' + Y_ERA_S[k] + '</b>', { w: 240, cls: 'hcx-box ' + (k === 0 ? 'gray' : 'purple') + ' hidden' });
      }).join('') +
      I('hcx-k-note', 20, 200, '元年 = 1年目のこと。新しい元号は1か月前の2019年4月1日に発表されたので、印刷する帳票、カレンダー、コードには時間がほとんどありませんでした。', { w: 760, cls: 'hcx-tag amber hidden' }) +
      moral('hcx-k-moral', 'どの日付形式にも終わりがある。来る前に見つけよう'),
    steps: [
      { line: yN.at('t', 'a1'), say: '1960〜80年代はメモリが高価だったので、プログラムは年を2桁で保存しました。1975年なら <b>75</b>。1999年なら計算はまだ合います: 99 − 75 = 24。', run: function (a) {
        yPaint(a, 'hcx-k-rec', R_OK, false);
      }, wait: 4200 },
      { line: yN.at('a2'), say: f('2000年1月1日、年は 00 になり、同じ顧客が突然 <b>{0}</b> 歳になります。利息、年齢、有効期限など、この引き算に頼るものはすべて壊れます。', Y_AGE2), run: function (a) {
        yPaint(a, 'hcx-k-rec hcx-k-broke', R_BAD, false);
        a.flash('hcx-k-ra', 'shake');
      }, wait: 4400 },
      { line: yN.at('h1', 'f1'), say: f('本当の対策は<b>4桁</b>です: 2000 − 1975 = {0}。年を持つすべてのファイル、画面、帳票を変えることになります。', Y_AGE3), run: function (a) {
        yPaint(a, 'hcx-k-rec hcx-k-fix', R_FIX, false);
      }, wait: 4200 },
      { line: yN.at('f2', 'f3'), say: f('安上がりな応急処置: <b>ピボット方式</b>。{0} 未満は2000年代、{0} 以上は1900年代とします。動きますが、そのウィンドウ自体が尽きるまでです。', Y_PIVOT), run: function (a) {
        yPaint(a, 'hcx-k-rec hcx-k-fix hcx-k-wt ' + Y_WC.join(' '), R_FIX, false);
      }, wait: 4400 },
      { line: yN.at('h2', 'y1'), say: f('次の崖はもう日程が決まっています。多くのシステムは<b>1970年からの秒数</b>を符号付き32ビットで数えます。その最大値 {0} は {1} です。', fmt(Y_MAX), yIso(Y_D1)), run: function (a) {
        yPaint(a, 'hcx-k-rec hcx-k-fix hcx-k-wt hcx-k-cnt ' + Y_WC.join(' '), R_FIX, false);
      }, wait: 4600 },
      { line: yN.at('y2'), say: f('その1秒後、最上位ビットが反転して数は<b>負</b>になり、時計は {0} に戻ります。古い組み込み機器やファイル形式には今もこの問題があります。', yIso(Y_D2)), run: function (a) {
        yPaint(a, 'hcx-k-rec hcx-k-fix hcx-k-wt hcx-k-cnt ' + Y_WC.join(' '), R_FIX, true);
        a.flash('hcx-k-b0');
      }, wait: 4600 },
      { line: yN.at('h3', 'e1', 'e2'), say: '日本には独自の日付の出来事がありました。多くの帳票やシステムは<b>元号</b>の年を使います。2019年5月1日に平成が終わり令和が始まったので、31年が一晩で元年になりました。', run: function (a) {
        yPaint(a, 'hcx-k-et hcx-k-eras', R_FIX, true);
      }, wait: 4400 },
      { line: yN.at('e1', 'e2'), say: '暦は同じで、ラベルが違うだけです。平成がずっと続くと決めつけたコードは誤った日付を印刷しました。元号の発表は1か月前だけでしたが、<b>テスト済みの元号表</b>を持つチームは問題ありませんでした。', run: function (a) {
        yPaint(a, 'hcx-k-et hcx-k-eras hcx-k-note ' + Y_EC.join(' '), R_FIX, true);
      }, wait: 4600 },
      { line: yN.at('h4', 'k1'), say: '2桁の年、32ビットの秒、元号: どの形式にも終わりが組み込まれています。今のうちに、システムのリスク一覧に<b>日付の限界</b>を入れましょう。', run: function (a) {
        yPaint(a, 'hcx-k-et hcx-k-eras hcx-k-note hcx-k-moral ' + Y_EC.join(' '), R_FIX, true);
      }, wait: 4000 }
    ]
  });

  /* ======================= 12. Using History to Judge an AI Project ======================= */
  var hN = notes('ai-hype-check', [
    ['t', '# 依頼'],
    ['a1', '- 北斗パーツ (架空):「LLM で問い合わせに答えられる?」'],
    ['a2', '- ベンダーは90%の自動化を約束する'],
    ['b0', ''],
    ['h1', '# 歴史からの3つの警告'],
    ['w1', '- 過剰な約束 → 冬: 測れる目標を合意する'],
    ['w2', '- もろいルール → 実際の雑多な入力でテストする'],
    ['w3', '- ベンチマーク ≠ 自分の仕事: 自分のデータで測る'],
    ['b1', ''],
    ['h2', '# 小さな試験運用'],
    ['p1', '- 過去の問い合わせ400件。今は1件に12分'],
    ['p2', '- モデルが丁寧な日本語で下書きし、担当者が全返信を確認'],
    ['b2', ''],
    ['h3', '# 数字を読む'],
    ['r1', '- そのまま送信、修正、不採用の下書きを数える'],
    ['r2', '- 間違った事実と、実際に減った時間を数える'],
    ['r3', '- 判断: 拡大、調整、または中止'],
    ['b3', ''],
    ['h4', '# まとめ'],
    ['k1', '- AI は自分の仕事で測った結果で判断する']
  ]);
  var H_N = 400, H_ACC = 212, H_EDIT = 128, H_REJ = 60, H_WRONG = 18;
  var H_MIN = { base: 12, acc: 3, edit: 7, rej: 13 };
  var H_BASE = H_N * H_MIN.base, H_PILOT = H_ACC * H_MIN.acc + H_EDIT * H_MIN.edit + H_REJ * H_MIN.rej;
  var H_SAVE = pct(H_BASE - H_PILOT, H_BASE), H_USE = pct(H_ACC + H_EDIT, H_N), H_WP = Math.round(H_WRONG / H_N * 1000) / 10;
  if (H_ACC + H_EDIT + H_REJ !== H_N || H_BASE !== 4800 || H_PILOT !== 2312 || H_SAVE !== 52 || H_USE !== 85 || H_WP !== 4.5 || pct(H_ACC, H_N) !== 53) throw new Error('ai-hype-check: data drifted');
  var H_W = 700;
  var hw = function (n) { return Math.round(n / H_N * H_W); };
  var H_ALL = ['hcx-l-req', 'hcx-l-hype', 'hcx-l-w0', 'hcx-l-w1', 'hcx-l-w2', 'hcx-l-pilot', 'hcx-l-ft', 'hcx-l-fun', 'hcx-l-wrong', 'hcx-l-tt', 'hcx-l-t0', 'hcx-l-t1',
    'hcx-l-dec', 'hcx-l-rep', 'hcx-l-moral'];
  var hPaint = function (a, shown) { paint(a, H_ALL, shown); };
  var H_WARN = [['過剰な約束 → 冬', 'AI の冬は大きな宣伝のあとに来ました。始める前に、測れる目標を合意しましょう。', 'blue'],
    ['もろいルール', 'エキスパートシステムは誰も予想しなかったケースで失敗しました。デモではなく、実際の雑多な問い合わせでテストしましょう。', 'amber'],
    ['ベンチマーク ≠ 自分の仕事', '公開テストの高得点は、自社の製品や顧客についてほとんど何も教えてくれません。', 'purple']];
  S.push({
    level: 'pro', id: 'ai-hype-check', title: '歴史を使って AI プロジェクトを判断する', pillar: '判断力', file: 'ai-pilot.md',
    tag: 'AI の歴史は<b>大きな宣伝</b>のパターンをくり返します。自分の仕事で測った試験運用こそが、何が本物かを教えてくれます。',
    code: hN.code,
    html:
      I('hcx-l-req', 20, 14, '<div class="hd">北斗パーツ、名古屋 (架空)</div><small>サポート責任者:「LLM でお客様の問い合わせに答えられる? ベンダーは90%自動化できると言っている」</small>', { w: 380, cls: 'hcx-box gray hidden' }) +
      I('hcx-l-hype', 420, 14, '<div class="hd">聞き覚えは?</div><small>1960年代: 一世代のうちに人間並みの AI と約束 · 1980年代: エキスパートシステムが専門家に代わると売り込み</small>', { w: 360, cls: 'hcx-box red hidden' }) +
      H_WARN.map(function (w, k) {
        return I('hcx-l-w' + k, 20 + k * 256, 120, '<div class="hd">' + w[0] + '</div><small>' + w[1] + '</small>', { w: 240, cls: 'hcx-box ' + w[2] + ' hidden' });
      }).join('') +
      I('hcx-l-pilot', 20, 14, '<div class="hd">試験運用の設計 (2週間)</div>' +
        '<div class="hcx-row"><span>過去の問い合わせ</span><b>' + H_N + '</b></div>' +
        '<div class="hcx-row"><span>今、1件あたり</span><b>' + f('{0}分', H_MIN.base) + '</b></div>' +
        '<div class="hcx-row"><span>モデル</span><b>下書きのみ</b></div>' +
        '<div class="hcx-row"><span>担当者</span><b>全返信と敬語を確認</b></div>', { w: 380, cls: 'hcx-box blue hidden' }) +
      I('hcx-l-ft', 20, 196, f('{0} 件の下書きの行方', H_N), { w: 760, cls: 'hcx-cap hidden' }) +
      I('hcx-l-fun', 20, 220, '<div class="hcx-stack">' +
        '<i class="green" style="width:' + hw(H_ACC) + 'px"><b>' + f('そのまま送信 {0}', H_ACC) + '</b></i>' +
        '<i class="amber" style="width:' + hw(H_EDIT) + 'px"><b>' + f('修正 {0}', H_EDIT) + '</b></i>' +
        '<i class="red" style="width:' + hw(H_REJ) + 'px"><b>' + f('不採用 {0}', H_REJ) + '</b></i></div>' +
        '<small>' + f('使えた (そのまま + 修正): {0}% · ベンダーの90%ではない', H_USE) + '</small>', { w: 760, cls: 'hcx-funnel hidden' }) +
      I('hcx-l-wrong', 420, 120, f('{0} 件 ({1}%) の下書きに、部品番号や納期などの間違った事実があった', H_WRONG, H_WP), { w: 360, cls: 'hcx-tag red hidden' }) +
      I('hcx-l-tt', 20, 290, '400件にかかった担当者の分数', { w: 760, cls: 'hcx-cap hidden' }) +
      I('hcx-l-t0', 20, 312, '<i class="hcx-hbar gray" style="width:' + Math.round(H_BASE / 8) + 'px"></i><span class="hcx-lbl">' + f('今: {0}分', fmt(H_BASE)) + '</span>', { w: 760, cls: 'hcx-bars3 hidden' }) +
      I('hcx-l-t1', 20, 342, '<i class="hcx-hbar green" style="width:' + Math.round(H_PILOT / 8) + 'px"></i><span class="hcx-lbl">' + f('下書きあり: {0}分 ({1}% 減)', fmt(H_PILOT), H_SAVE) + '</span>', { w: 760, cls: 'hcx-bars3 hidden' }) +
      I('hcx-l-dec', 420, 14, '<div class="hd">判断: 調整してから拡大</div><small>全返信に人のチェックを残す · モデルに製品マニュアルを検索させる (リトリーバル) · 目標: 次の試験運用で間違った事実を2%未満に</small>', { w: 360, cls: 'hcx-box green hidden' }) +
      I('hcx-l-rep', 20, 190, '<div class="hd">経営陣への3行</div><small>' + f('1. 実際の問い合わせで、下書きは担当者の時間を約 {0}% 減らす。', H_SAVE) + '<br>' +
        f('2. 下書きの {0}% に事実の誤りがあり、人の確認が必須。', H_WP) + '<br>3. 次: マニュアルをつなぎ、再テストしてから展開を決める。</small>', { w: 760, cls: 'hcx-box purple hidden' }) +
      moral('hcx-l-moral', 'AI は自分の仕事で測った結果で判断する'),
    steps: [
      { line: hN.at('t', 'a1', 'a2'), say: '名古屋の架空の部品メーカーが尋ねます。LLM で問い合わせに答えられるか? ベンダーは<b>90%の自動化</b>を約束しています。', run: function (a) {
        hPaint(a, 'hcx-l-req');
      }, wait: 3800 },
      { line: hN.at('a2', 'h1'), say: 'この曲には聞き覚えがあります。1960年代と1980年代、AI についての自信満々の主張のあとに<b>冬</b>が来ました。歴史は良い質問をするための最高の道具です。', run: function (a) {
        hPaint(a, 'hcx-l-req hcx-l-hype');
      }, wait: 4000 },
      { line: hN.at('w1', 'w2', 'w3'), say: '当てはまる教訓は3つ。<b>測れる目標</b>を合意すること、実際の雑多なケースでテストすること (エキスパートシステムは想定外で壊れました)、そして公開ベンチマークの点数で自分の仕事を予測しないことです。', run: function (a) {
        hPaint(a, 'hcx-l-req hcx-l-hype hcx-l-w0 hcx-l-w1 hcx-l-w2');
      }, wait: 4800 },
      { line: hN.at('h2', 'p1', 'p2'), say: f('そこで小さな試験運用をします。実際の過去の問い合わせ {0} 件。モデルは丁寧な日本語で返信を<b>下書き</b>するだけで、担当者が1件ずつ確認します。今は1件に {1} 分かかっています。', H_N, H_MIN.base), run: function (a) {
        hPaint(a, 'hcx-l-pilot');
      }, wait: 4400 },
      { line: hN.at('h3', 'r1'), say: f('結果: そのまま送信 {0} 件、修正 {1} 件、不採用 {2} 件。使えたのは <b>{3}%</b>。役に立ちますが、約束の90%自動化ではありません。', H_ACC, H_EDIT, H_REJ, H_USE), run: function (a) {
        hPaint(a, 'hcx-l-pilot hcx-l-ft hcx-l-fun');
      }, wait: 4400 },
      { line: hN.at('r2'), say: f('もっと悪い知らせが細部に隠れていました。<b>{0} 件</b> ({1}%) の下書きに、部品番号などの間違った事実がありました。人の確認がなければ、それがお客様に届きます。', H_WRONG, H_WP), run: function (a) {
        hPaint(a, 'hcx-l-pilot hcx-l-ft hcx-l-fun hcx-l-wrong');
        a.flash('hcx-l-wrong');
      }, wait: 4400 },
      { line: hN.at('r2'), say: f('チームにとって大事なのは時間です。下書きの確認と修正は {0} 分で、今の {1} 分と比べて約 <b>{2}% 少ない</b>仕事量です。', fmt(H_PILOT), fmt(H_BASE), H_SAVE), run: function (a) {
        hPaint(a, 'hcx-l-pilot hcx-l-ft hcx-l-fun hcx-l-wrong hcx-l-tt hcx-l-t0 hcx-l-t1');
      }, wait: 4400 },
      { line: hN.at('r3'), say: '判断は「中止」でも「すべて自動化」でもなく、<b>調整してから拡大</b>です。人のチェックを残し、モデルにマニュアルを調べさせ、間違いの目標値を決めます。', run: function (a) {
        hPaint(a, 'hcx-l-pilot hcx-l-dec hcx-l-ft hcx-l-fun hcx-l-tt hcx-l-t0 hcx-l-t1');
      }, wait: 4600 },
      { line: hN.at('h4', 'k1'), say: '経営陣への報告は、どれも数字に裏付けられた平易な3行です。こうすれば自社の中で、誇大宣伝も AI の冬も避けられます。', run: function (a) {
        hPaint(a, 'hcx-l-pilot hcx-l-dec hcx-l-rep hcx-l-tt hcx-l-t0 hcx-l-t1 hcx-l-moral');
      }, wait: 4400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'legacy-modernization': {
      facts: [['COBOL (1959年)', 'グレース・ホッパーの先行研究の影響を受けた事務処理言語。金融や行政で今も多い'],
        ['ストラングラー・フィグ・パターン', 'ファサードを通して処理を流し、古いシステムを少しずつ置き換える'],
        ['並行稼働', '新旧が同じ入力を処理し、切り替え前に差を調べる'],
        ['2025年の崖', '経済産業省 DX レポート (2018年) の「2025年の崖」']],
      pitfalls: ['日付を固定したビッグバン方式の作り直し: 隠れたルールが遅れて見つかり、切り替えが失敗する。',
        '業務ルールを理解せずに COBOL を1行ずつ翻訳すること。',
        '最後の専門家が退職するまで何も書き残さないこと。'],
      uses: ['日本の銀行、保険会社、自治体は、基幹システムを段階的に新しい基盤へ移しています。',
        '同じパターンは、メインフレームに限らず古いモノリスなら何にでも使えます。'],
      interview: [{ q: 'レガシーな基幹システムを置き換えるとき、リスクをどう減らしますか?', a: '棚卸しをして知識を残し、前にファサードを置き、つながりの少ない部分から移し、切り替えのたびに新旧を並行稼働して自動で比べます。' }]
    },
    'date-bugs': {
      facts: [['Y2K', '2000年に2桁の年が壊れる問題。世界中で何年もかけた修正で乗り切った'],
        ['2038年問題', '符号付き32ビットの Unix 時刻が 2038-01-19 03:14:07 UTC にあふれる'],
        ['ピボット (ウィンドウ方式)', '2桁の年を、決めた境目の年を基準に読む方法'],
        ['和暦', '日本の元号による年。令和元年は2019年5月1日に始まった']],
      pitfalls: ['Y2K をデマと呼ぶこと: ほとんど何も起きなかったのは、事前に大量の修正をしたから。',
        '元号の名前や開始日をあちこちに直書きし、テスト済みの表1つにまとめないこと。',
        '現地時刻をタイムゾーンなしで保存すること。'],
      uses: ['データには64ビットのタイムスタンプと ISO 8601 の日付 (2026-12-25) を使い、人向けの形式にするのは表示の直前だけにします。',
        '和暦の日付を印刷する日本のシステムは、コードのリリースなしで更新できる元号表を持っています。'],
      interview: [{ q: '2038年問題とは何で、どう直しますか?', a: '符号付き32ビット整数に保存した1970年からの秒数が、2038年1月にあふれる問題です。64ビットの時刻型を使い、まだ32ビットを使うデータベース、ファイル形式、組み込み機器を確認します。' }]
    },
    'ai-hype-check': {
      facts: [['試験運用', '比べる基準を持ち、実際の仕事で期間を区切って行う小さな試し'],
        ['基準 (ベースライン)', '今その仕事にどれだけ時間がかかり、どれだけうまくできているか。同じ方法で測る'],
        ['ヒューマン・イン・ザ・ループ', 'モデルの出力が効力を持つ前に、人が確認または承認する'],
        ['リトリーバル (RAG)', 'モデルが信頼できる文書を調べ、それをもとに答える']],
      pitfalls: ['実際の問い合わせではなく、デモ入力で測ること。',
        '減った時間や起きた間違いではなく、「作った下書きの数」を数えること。',
        '基準がなく、良くなったかどうか誰にも言えないこと。'],
      uses: ['顧客サポート、社内ヘルプデスク、報告書の下書き、コードレビュー支援。',
        '日本では、敬語や会社独自の言い回しの確認もレビューの一部です。'],
      interview: [{ q: 'ベンダーが90%の自動化をうたっています。どう確かめますか?', a: '測れる目標を合意し、基準を決めて自社の実データで短い試験運用をし、使える出力、間違い、実際に減った時間を数えてから、拡大、調整、中止を決めます。' }]
    }
  });
})();
