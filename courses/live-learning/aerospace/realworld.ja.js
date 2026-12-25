/* Aerospace & Defence Basics track: Real-world lessons (level 'pro').
 * A client project case (paperless task cards at an MRO), the Japan market, and an incident: an aircraft on
 * ground and the fastest, cheapest safe fix.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their lines by key with N.at('key').
 * Every step paints its full end state (paint/wires/mark below), so a deep link or a jump looks like playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * Kitakaze Aero Engineering, Hoshizora Air and every figure are fictional. Facts about the Japan market are
 * kept general and were true at the time of writing.
 * CSS: core.css (shared kit classes aes-) and realworld.css (this level's ids and classes aer-). */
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
  var li = function (html, cls) { return '<div class="aes-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };
  var moral = function (id, x, y, w, text) { return I(id, x, y, '<span>' + text + '</span>', { w: w, cls: 'moral aes-moral hidden' }); };
  var box = function (id, x, y, w, h, title, sub, t) {
    return I(id, x, y, '<b>' + title + '</b>' + (sub ? '<small>' + sub + '</small>' : ''), { w: w, h: h, cls: 'aes-box ' + (t || 'gray') + ' hidden' });
  };
  var side = function (id, x, y, w) { return I(id, x, y, '', { w: w, cls: 'card gray aes-side hidden' }); };
  /* a Japanese term: kanji · reading · English */
  var jp = function (j, r, e) { return '<span class="aes-jp">' + j + '</span> <span class="aes-ro">' + r + '</span>' + (e ? ' <span class="aes-en">· ' + e + '</span>' : ''); };
  /* notes panel: rows of [key, text]; N.code for the panel, N.at('k1', 'k2') -> [line indexes] */
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error('aerospace ' + name + ': notes key not found: ' + arguments[k]);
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
    on.forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };

  var S = [];

  /* ======================= 1. Client case: paperless task cards ======================= */
  var EC_PH = [['調査', 2, 'purple'], ['パイロット', 3, 'blue'], ['展開', 6, 'green']];
  var EC_MON = sum(EC_PH.map(function (r) { return r[1]; }));
  /* KPI before / after: [label, before, after, unit] */
  var EC_K = [['点検1回あたりの記録の誤り', 40, 6, ''], ['C整備のTAT（日）', 26, 23, ''], ['1作業あたりの書類作業（分）', 12, 5, '']];
  var ecPct = function (r) { return Math.round(100 * (r[1] - r[2]) / r[1]); };
  var EC_TASKS = 1800, EC_SAVEM = (EC_K[2][1] - EC_K[2][2]) * EC_TASKS, EC_SAVEH = EC_SAVEM / 60;
  if (EC_MON !== 11 || ecPct(EC_K[0]) !== 85 || ecPct(EC_K[1]) !== 12 || ecPct(EC_K[2]) !== 58 || EC_SAVEM !== 12600 || EC_SAVEH !== 210) throw new Error('aero-etaskcard-case: data');
  var ec = notes('aero-etaskcard-case', [
    ['h1', '# 顧客：北風エアロエンジニアリング（架空）'],
    ['cl', '航空会社向けの重整備 · 紙の作業カード'],
    ['pb', f('課題：C整備1回あたり記録の誤り{0}件', EC_K[0][1])],
    ['b1', ''],
    ['h2', f('# 計画：{0}か月', EC_MON)],
    ['dis', f('調査（{0}）：整備士に同行し、プロセスを図にする', EC_PH[0][1])],
    ['cmp', 'コンプライアンスが先：当局が新しい手順を認める'],
    ['pil', f('パイロット（{0}）：格納庫1ライン、オフラインのタブレット', EC_PH[1][1])],
    ['rol', f('展開（{0}）：段階的に、紙を代替手段として残す', EC_PH[2][1])],
    ['b2', ''],
    ['h3', '# パイロットの結果'],
    ['r1', f('記録の誤り {0} → {1}（−{2}%）', EC_K[0][1], EC_K[0][2], ecPct(EC_K[0]))],
    ['r2', f('TAT {0} → {1}日（−{2}%）', EC_K[1][1], EC_K[1][2], ecPct(EC_K[1]))],
    ['r3', f('書類作業 {0} → {1}分 × {2}作業 = 点検1回あたり{3}時間の節約', EC_K[2][1], EC_K[2][2], num(EC_TASKS), EC_SAVEH)],
    ['b3', ''],
    ['jp', '# 作業指示書 sagyō shijisho · task card']
  ]);
  var EC_P = ids('aer-ec-p', 3), EC_L = ids('aer-ec-l', 3), EC_B = ids('aer-ec-b', 3), EC_A = ids('aer-ec-a', 3), EC_R = ids('aer-ec-r', 3);
  var EC_PX = 40, EC_BMAX = 260;
  var ecPhases = function () {
    var x = 20;
    return EC_PH.map(function (r, k) { var w = r[1] * EC_PX, h = I('aer-ec-p' + k, x, 28, '<span>' + r[0] + '</span><b>' + r[1] + '</b>', { w: w, h: 40, cls: 'aes-seg ' + r[2] + ' hidden' }); x += w; return h; }).join('');
  };
  var ecRows = function () {
    return EC_K.map(function (r, k) {
      var y = 112 + k * 56, wa = Math.round(EC_BMAX * r[2] / r[1]);
      return I('aer-ec-l' + k, 20, y, r[0], { w: 150, h: 44, cls: 'aes-blab hidden' }) +
        I('aer-ec-b' + k, 180, y, String(r[1]), { w: EC_BMAX, h: 20, cls: 'aes-hbar gray hidden' }) +
        I('aer-ec-a' + k, 180, y + 24, String(r[2]), { w: Math.max(wa, 30), h: 20, cls: 'aes-hbar green hidden' });
    }).join('');
  };
  var EC_RK = [['航空当局', '電子署名を認める', 'red'], ['格納庫のWi-Fi', 'オフラインモード', 'amber'], ['整備士', 'スーパーユーザー', 'blue']];
  var EC_ALL = EC_P.concat(EC_L, EC_B, EC_A, EC_R, ['aer-ec-cap', 'aer-ec-side', 'aer-ec-moral']);
  var ecRow = function (k, both) { return 'aer-ec-l' + k + ' aer-ec-b' + k + (both ? ' aer-ec-a' + k : ''); };
  S.push({
    level: 'pro', id: 'aero-etaskcard-case', title: '顧客事例：MROでの作業カードのペーパーレス化', pillar: '顧客プロジェクト', file: 'etaskcard-case.md',
    tag: '規制のある格納庫では、<b>コンプライアンスと整備士</b>を先に考え、タブレットは後にすると、デジタル化が成功します。',
    code: ec.code,
    html: ecPhases() +
      I('aer-ec-cap', 20, 72, f('プロジェクト計画、月（合計{0}か月）', EC_MON), { w: 440, cls: 'aes-cap hidden' }) +
      ecRows() +
      EC_RK.map(function (r, k) { return box('aer-ec-r' + k, 20 + k * 150, 292, 140, 64, r[0], r[1], r[2]); }).join('') +
      side('aer-ec-side', 480, 24, 300) +
      moral('aer-ec-moral', 0, 404, 800, 'ルールと人を整えれば、タブレットは成果を出す'),
    steps: [
      { line: ec.at('h1', 'cl', 'pb'), say: f('<b>北風エアロエンジニアリング</b>は紙の作業カードで重整備をしています。C整備のたびに、直すべき<b>記録の誤りが約{0}件</b>残ります。', EC_K[0][1]), run: function (a) {
        a.text('aer-ec-side', hd('顧客') + li('名古屋近郊のMROで、複数の航空会社を担当しています。') +
          li('誤りとは、押印漏れ、読めない記入、部品番号の間違いです。どれも機体の引き渡しを遅らせます。'));
        paint(a, EC_ALL, ecRow(0, false) + ' aer-ec-side');
      }, wait: 4000 },
      { line: ec.at('h2', 'dis'), say: f('プロジェクトは{0}か月の<b>調査</b>から始まります。チームは整備士の隣で働き、作業カードが実際にどう動くかを図にします。', EC_PH[0][1]), run: function (a) {
        a.text('aer-ec-side', hd('調査') + li(f('C整備では約<b>{0}</b>枚の作業カードを使います。', num(EC_TASKS))) +
          li(f('1枚ごとに約{0}分の書類作業があります。探す、押印する、写す。', EC_K[2][1])));
        paint(a, EC_ALL, 'aer-ec-p0 aer-ec-cap ' + ecRow(0, false) + ' aer-ec-side');
      }, wait: 4000 },
      { line: ec.at('cmp'), say: '<b>コンプライアンスが先です。</b>実際に使う前に、電子署名と電子記録の新しい手順を当局に認めてもらう必要があります。', run: function (a) {
        a.text('aer-ec-side', hd('コンプライアンス') + li('誰が何に署名できるか、署名をどう証明するか、記録をどう保管し監査するか。') +
          li('承認された手順書を最初に改訂します。'));
        paint(a, EC_ALL, 'aer-ec-p0 aer-ec-cap ' + ecRow(0, false) + ' aer-ec-r0 aer-ec-side');
        mark(a, EC_R, ['aer-ec-r0'], 'aes-on');
      }, wait: 4200 },
      { line: ec.at('pil'), say: f('次に、格納庫の1ラインで{0}か月の<b>パイロット</b>です。タブレットは<b>オフライン</b>で動く必要があり、信頼される整備士がスーパーユーザーになります。', EC_PH[1][1]), run: function (a) {
        a.text('aer-ec-side', hd('パイロットのリスク') + li('格納庫は大きな金属の箱です。Wi-Fiが切れるので、カードはオンラインに戻ったときに同期します。') +
          li('現場のスーパーユーザーが同僚を助け、問題をフィードバックします。'));
        paint(a, EC_ALL, 'aer-ec-p0 aer-ec-p1 aer-ec-cap ' + ecRow(0, false) + ' ' + EC_R.join(' ') + ' aer-ec-side');
        mark(a, EC_R, ['aer-ec-r1', 'aer-ec-r2'], 'aes-on');
      }, wait: 4200 },
      { line: ec.at('h3', 'r1'), say: f('記録の誤りは点検1回あたり{0}件から<b>{1}件</b>に減りました。−{2}%です。必須項目とチェックで、作業中に誤りを捕まえます。', EC_K[0][1], EC_K[0][2], ecPct(EC_K[0])), run: function (a) {
        a.text('aer-ec-side', hd(f('誤り −{0}%', ecPct(EC_K[0]))) + li('必須の値を入力するまで、手順に署名できません。'));
        paint(a, EC_ALL, 'aer-ec-p0 aer-ec-p1 aer-ec-cap ' + ecRow(0, true) + ' ' + EC_R.join(' ') + ' aer-ec-side');
        mark(a, EC_R, [], 'aes-on');
      }, wait: 4000 },
      { line: ec.at('r2'), say: f('C整備は{1}日ではなく{0}日で終わります。<b>−{2}%</b>で、航空会社は機体を早く取り戻せます。', EC_K[1][2], EC_K[1][1], ecPct(EC_K[1])), run: function (a) {
        a.text('aer-ec-side', hd(f('−{0}日', EC_K[1][1] - EC_K[1][2])) + li('最後の誤りが少ないほど、運航への復帰が早くなります。'));
        paint(a, EC_ALL, 'aer-ec-p0 aer-ec-p1 aer-ec-cap ' + ecRow(0, true) + ' ' + ecRow(1, true) + ' ' + EC_R.join(' ') + ' aer-ec-side');
        mark(a, EC_R, [], 'aes-on');
      }, wait: 4000 },
      { line: ec.at('r3'), say: f('書類作業は1作業あたり{0}分から{1}分に減ります。{2}作業で、点検1回あたり<b>{3}時間</b>の節約です。', EC_K[2][1], EC_K[2][2], num(EC_TASKS), EC_SAVEH), run: function (a) {
        a.text('aer-ec-side', hd(f('点検1回あたり{0}時間', EC_SAVEH)) + li(f('({0} − {1}) × {2} = {3}分 = {4}時間', EC_K[2][1], EC_K[2][2], num(EC_TASKS), num(EC_SAVEM), EC_SAVEH)) +
          li('浮いた時間は書類上の利益ではなく、実際の作業に戻ります。'));
        paint(a, EC_ALL, 'aer-ec-p0 aer-ec-p1 aer-ec-cap ' + ecRow(0, true) + ' ' + ecRow(1, true) + ' ' + ecRow(2, true) + ' ' + EC_R.join(' ') + ' aer-ec-side');
        mark(a, EC_R, [], 'aes-on');
      }, wait: 4200 },
      { line: ec.at('rol'), say: f('<b>展開</b>には{0}か月かかります。1ラインずつ進め、システムが止まったときのために紙を代替手段として残します。', EC_PH[2][1]), run: function (a) {
        a.text('aer-ec-side', hd('展開') + li('1回の展開で格納庫1ライン、繁忙期は避けます。') +
          li('研修は現場で、日本語で、スーパーユーザーが行います。'));
        paint(a, EC_ALL, EC_P.join(' ') + ' aer-ec-cap ' + ecRow(0, true) + ' ' + ecRow(1, true) + ' ' + ecRow(2, true) + ' ' + EC_R.join(' ') + ' aer-ec-side');
        mark(a, EC_R, [], 'aes-on');
      }, wait: 4000 },
      { line: ec.at('jp'), say: 'まとめ：規制のある格納庫で難しいのはアプリではありません。<b>承認、記録、そして人</b>です。', run: function (a) {
        a.text('aer-ec-side', hd('日本語では') + li(jp('作業指示書', 'sagyō shijisho', '作業カード')) + li(jp('電子署名', 'denshi shomei', '電子署名')));
        paint(a, EC_ALL, EC_P.join(' ') + ' aer-ec-cap ' + ecRow(0, true) + ' ' + ecRow(1, true) + ' ' + ecRow(2, true) + ' ' + EC_R.join(' ') + ' aer-ec-side aer-ec-moral');
        mark(a, EC_R, [], 'aes-on');
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. The Japan market ======================= */
  var JP_SJ = 2023;   /* year the regional jet programme was stopped */
  if (JP_SJ !== 2023) throw new Error('aero-japan-market: data');
  var jm = notes('aero-japan-market', [
    ['h1', '# 日本の航空宇宙'],
    ['role', '主にパートナーとサプライヤーで、機体全体のメーカーではない'],
    ['str', '構造：ボーイングのワイドボディ機の大型部位、例：787の主翼'],
    ['eng', 'エンジン：JAECがV2500とPW1100G-JMに参画'],
    ['rj', f('リージョナルジェット：スペースジェットは{0}年に中止', JP_SJ)],
    ['def', '防衛：防衛省とATLA · 英国・イタリアとのGCAP戦闘機'],
    ['spc', '宇宙：JAXA、H3ロケット · MRO：航空会社系の大きな整備会社'],
    ['b1', ''],
    ['h2', '# 品質と仕事の進め方'],
    ['q', 'JIS Q 9100 · 特殊工程のNadcap · 品質保証'],
    ['w', '稟議 ringi · 根回し nemawashi · 報連相 hōrensō'],
    ['b2', ''],
    ['jp', '# 航空機産業 kōkūki sangyō · aircraft industry']
  ]);
  /* segments: [id suffix, x, y, title, sub, tone] */
  var JM_BX = [['str', 20, 24, '構造', 'ワイドボディ機のTier 1', 'blue'], ['eng', 200, 24, 'エンジン', 'プログラムへの参画', 'red'],
    ['def', 380, 24, '防衛', '防衛省 · ATLA · GCAP', 'green'], ['spc', 20, 112, '宇宙', 'JAXA · H3ロケット', 'purple'],
    ['mro', 200, 112, 'MROと航空会社', '自社グループの整備', 'amber'], ['rj', 380, 112, 'リージョナルジェット', f('{0}年に中止', JP_SJ), 'gray']];
  var JM_B = JM_BX.map(function (r) { return 'aer-jm-' + r[0]; });
  var JM_Q = ids('aer-jm-q', 3), JM_W = ids('aer-jm-w', 3);
  var JM_QT = ['JIS Q 9100', 'Nadcap', '品質保証'];
  var JM_WT = ['稟議 · 書面での承認', '根回し · 会議前に合意', '報連相 · こまめに報告'];
  var JM_ALL = JM_B.concat(JM_Q, JM_W, ['aer-jm-qcap', 'aer-jm-wcap', 'aer-jm-side', 'aer-jm-moral']);
  var jmB = function (n) { return n.split(' ').map(function (k) { return 'aer-jm-' + k; }).join(' '); };
  var JM_SEG = JM_B.join(' ');
  S.push({
    level: 'pro', id: 'aero-japan-market', title: '日本の航空宇宙市場', pillar: '日本市場', file: 'japan-market.md',
    tag: '日本は一流の<b>パートナー兼サプライヤー</b>で、品質に厳しい文化と、慎重な合意による意思決定があります。',
    code: jm.code,
    html:
      JM_BX.map(function (r) { return box('aer-jm-' + r[0], r[1], r[2], 170, 74, r[3], r[4], r[5]); }).join('') +
      I('aer-jm-qcap', 20, 200, '品質', { w: 200, cls: 'aes-cap hidden' }) +
      JM_QT.map(function (t, k) { return I('aer-jm-q' + k, 20 + k * 180, 222, t, { w: 170, cls: 'aes-tag green hidden' }); }).join('') +
      I('aer-jm-wcap', 20, 272, '仕事の進め方', { w: 200, cls: 'aes-cap hidden' }) +
      JM_WT.map(function (t, k) { return I('aer-jm-w' + k, 20 + k * 180, 294, t, { w: 170, cls: 'aes-tag amber hidden' }); }).join('') +
      side('aer-jm-side', 570, 24, 214) +
      moral('aer-jm-moral', 0, 404, 800, '信頼はゆっくり築く：品質第一、合意で決め、何十年も続くパートナーに'),
    steps: [
      { line: jm.at('h1', 'role'), say: '日本の航空宇宙産業は、大手重工業グループを中心に、大手機体メーカーとエンジンメーカーの<b>パートナー兼サプライヤー</b>が主な役割です。', run: function (a) {
        a.text('aer-jm-side', hd('全体像') + li('工場の多くは名古屋を中心とする<b>中部</b>地方にあり、専門のサプライヤーも多く集まっています。'));
        paint(a, JM_ALL, 'aer-jm-side');
        mark(a, JM_B, [], 'aes-on');
      }, wait: 3800 },
      { line: jm.at('str'), say: '日本企業は、787の主翼など、ボーイングのワイドボディ機の<b>大型構造</b>をリスク分担パートナーとして作っています。', run: function (a) {
        a.text('aer-jm-side', hd('構造') + li('炭素繊維複合材は、素材から完成部品まで日本の強みです。'));
        paint(a, JM_ALL, jmB('str') + ' aer-jm-side');
        mark(a, JM_B, ['aer-jm-str'], 'aes-on');
      }, wait: 4000 },
      { line: jm.at('eng'), say: 'エンジンでは、<b>日本航空機エンジン協会</b>（JAEC）が、ナローボディ機向けのV2500とPW1100G-JMに参画しています。', run: function (a) {
        a.text('aer-jm-side', hd('エンジン') + li('プログラムへの参画とは、設計と生産の作業、そして長く続く<b>アフターマーケット</b>収入の分け前を持つことです。'));
        paint(a, JM_ALL, jmB('str eng') + ' aer-jm-side');
        mark(a, JM_B, ['aer-jm-eng'], 'aes-on');
      }, wait: 4000 },
      { line: jm.at('rj'), say: f('日本は自前のリージョナルジェットに挑みましたが、<b>スペースジェット</b>計画は何年もの型式証明の遅れの末、{0}年に中止されました。', JP_SJ), run: function (a) {
        a.text('aer-jm-side', hd('厳しい教訓') + li('部品を作ることと、機体全体の<b>型式証明</b>を取ることは、まったく別の能力です。'));
        paint(a, JM_ALL, jmB('str eng rj') + ' aer-jm-side');
        mark(a, JM_B, ['aer-jm-rj'], 'aes-on');
      }, wait: 4000 },
      { line: jm.at('def'), say: '防衛では、防衛省とその調達機関である<b>ATLA</b>（防衛装備庁）が購入し、日本は英国・イタリアと新しい戦闘機（GCAP）を開発しています。', run: function (a) {
        a.text('aer-jm-side', hd('防衛') + li('日本は防衛費を大きく増やす計画です。') +
          li('防衛の仕事には、厳しい保全と輸出の規則が伴います。'));
        paint(a, JM_ALL, jmB('str eng rj def') + ' aer-jm-side');
        mark(a, JM_B, ['aer-jm-def'], 'aes-on');
      }, wait: 4200 },
      { line: jm.at('spc'), say: '宇宙は<b>JAXA</b>がH3ロケットで主導しています。MROでは、大手航空会社グループが大きな自社グループの整備会社を持っています。', run: function (a) {
        a.text('aer-jm-side', hd('宇宙とMRO') + li('アジアの機材が増えているため、MROは競争の激しい地域市場です。'));
        paint(a, JM_ALL, JM_SEG + ' aer-jm-side');
        mark(a, JM_B, ['aer-jm-spc', 'aer-jm-mro'], 'aes-on');
      }, wait: 4000 },
      { line: jm.at('h2', 'q'), say: '品質が第一です。サプライヤーは<b>JIS Q 9100</b>（AS9100の日本版）に従い、特殊工程では<b>Nadcap</b>の認定を持っています。', run: function (a) {
        a.text('aer-jm-side', hd('品質') + li('特殊工程：熱処理、めっき、溶接、試験。') +
          li('新しいサプライヤーの認定には<b>何年も</b>かかることがあります。'));
        paint(a, JM_ALL, JM_SEG + ' aer-jm-qcap ' + JM_Q.join(' ') + ' aer-jm-side');
        mark(a, JM_B, [], 'aes-on');
      }, wait: 4200 },
      { line: jm.at('w'), say: '意思決定は慎重です。<b>稟議</b>書で承認を集め、<b>根回し</b>で会議の前に合意を作ります。', run: function (a) {
        a.text('aer-jm-side', hd('日本の顧客と仕事をするには') + li('資料と会議は日本語、契約の前には長い試行期間があると考えておきましょう。') +
          li('こまめに報告（報連相）：驚かせないこと。'));
        paint(a, JM_ALL, JM_SEG + ' aer-jm-qcap ' + JM_Q.join(' ') + ' aer-jm-wcap ' + JM_W.join(' ') + ' aer-jm-side');
        mark(a, JM_B, [], 'aes-on');
      }, wait: 4200 },
      { line: jm.at('jp'), say: 'まとめ：日本では、航空宇宙のビジネスは<b>長い関係</b>、実証された品質、忍耐強い合意の上に成り立っています。', run: function (a) {
        a.text('aer-jm-side', hd('日本語では') + li(jp('航空機産業', 'kōkūki sangyō', '航空機産業')) + li(jp('防衛装備', 'bōei sōbi', '防衛装備')));
        paint(a, JM_ALL, JM_SEG + ' aer-jm-qcap ' + JM_Q.join(' ') + ' aer-jm-wcap ' + JM_W.join(' ') + ' aer-jm-side aer-jm-moral');
        mark(a, JM_B, [], 'aes-on');
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. Incident: aircraft on ground ======================= */
  var AG_HR = 15, AG_PAX = 160;   /* cost of the aircraft standing, $k per hour; passengers on the first flight */
  /* options: [title, hours until fixed, direct cost $k, hidden cost $k, tone] */
  var AG_OPT = [['基地から部品を空輸', 8, 8, 0, 'blue'], ['プールから借りる', 3, 25, 0, 'green'], ['格納庫の機体から外す', 1.5, 4, 60, 'amber']];
  var AG_TOT = AG_OPT.map(function (r) { return r[2] + r[1] * AG_HR + r[3]; });
  var AG_BEST = AG_TOT.indexOf(Math.min.apply(null, AG_TOT));
  var AG_SPARE = 30, AG_EV = 2, AG_EVC = AG_EV * AG_TOT[AG_BEST];
  if (AG_PAX !== 160 || AG_TOT.join() !== '128,70,86.5' || AG_BEST !== 1 || AG_EVC !== 140) throw new Error('aero-aog-decision: data');
  var ag = notes('aero-aog-decision', [
    ['h1', '# 06:00 · 地方空港 · ほしぞら航空（架空）'],
    ['fault', '出発前点検：アビオニクス機器が故障'],
    ['mel', 'MELに載っていない → 機体は飛べない（AOG）'],
    ['cost', f('地上待機コスト：1時間あたり${0}k', AG_HR)],
    ['b1', ''],
    ['h2', '# 選択肢（合計 = 部品 + 時間 × 単価 + 隠れたコスト）'],
    ['oa', f('A {0}：{1}時間 → ${2}k', AG_OPT[0][0], AG_OPT[0][1], AG_TOT[0])],
    ['ob', f('B {0}：{1}時間 → ${2}k', AG_OPT[1][0], AG_OPT[1][1], AG_TOT[1])],
    ['oc', f('C {0}：{1}時間 + 部品を外された機体の遅れ → ${2}k', AG_OPT[2][0], AG_OPT[2][1], AG_TOT[2])],
    ['b2', ''],
    ['h3', '# 事後'],
    ['sp', f('地方空港の予備品：年${0}k 対 {1} × ${2}k = ${3}k', AG_SPARE, AG_EV, AG_TOT[AG_BEST], AG_EVC)],
    ['b3', ''],
    ['jp', '# 機材不具合 kizai fuguai · 欠航 kekkō']
  ]);
  var AG_O = ids('aer-ag-o', 3), AG_L = ids('aer-ag-l', 3), AG_B = ids('aer-ag-b', 3);
  var AG_PX = 2;
  var AG_ALL = AG_O.concat(AG_L, AG_B, ['aer-ag-st', 'aer-ag-mel', 'aer-ag-rate', 'aer-ag-cap', 'aer-ag-side', 'aer-ag-moral']);
  var agSub = function (r) { return f('{0}時間 · 部品${1}k', r[1], r[2]) + (r[3] ? f(' · 隠れたコスト${0}k', r[3]) : ''); };
  var AG_BARS = AG_L.concat(AG_B).join(' ');
  var AG_TOP = 'aer-ag-st aer-ag-mel aer-ag-rate';
  S.push({
    level: 'pro', id: 'aero-aog-decision', title: 'インシデント：飛べない機体（AOG）', pillar: 'オペレーション', file: 'aog-decision.md',
    tag: '機体が飛べないとき、正しい対処は<b>合計</b>コストが最も低いものです。安全の手抜きは決して選択肢になりません。',
    code: ag.code,
    html:
      I('aer-ag-st', 20, 20, f('<b>06:00</b> · 始発07:00 · 乗客{0}人', AG_PAX), { w: 500, cls: 'aes-tag blue hidden' }) +
      I('aer-ag-mel', 20, 60, 'MELで持ち越せない：AOG', { w: 330, h: 34, cls: 'aes-alert hidden' }) +
      I('aer-ag-rate', 362, 60, f('地上で1時間${0}k', AG_HR), { w: 160, cls: 'aes-tag red hidden' }) +
      AG_OPT.map(function (r, k) { return box('aer-ag-o' + k, 20 + k * 172, 112, 162, 96, String.fromCharCode(65 + k) + '. ' + r[0], agSub(r), r[4]); }).join('') +
      I('aer-ag-cap', 20, 226, '合計コスト、$k', { w: 300, cls: 'aes-cap hidden' }) +
      AG_OPT.map(function (r, k) {
        var y = 252 + k * 46;
        return I('aer-ag-l' + k, 20, y, String.fromCharCode(65 + k), { w: 24, h: 36, cls: 'aes-blab hidden' }) +
          I('aer-ag-b' + k, 54, y, String(AG_TOT[k]), { w: AG_TOT[k] * AG_PX, h: 36, cls: 'aes-hbar ' + r[4] + ' hidden' });
      }).join('') +
      side('aer-ag-side', 540, 20, 244) +
      moral('aer-ag-moral', 0, 404, 800, '隠れたものも含めてすべてのコストを数え、安全の手順は決して省かない'),
    steps: [
      { line: ag.at('h1', 'fault'), say: '地方空港で<b>06:00</b>です。出発前点検で、技術者がアビオニクス機器の故障を見つけました。始発は07:00に出発します。', run: function (a) {
        a.text('aer-ag-side', hd('状況') + li('地方空港（アウトステーション）とは、航空会社の本拠地から離れた空港で、予備品も人も少ない場所です。'));
        paint(a, AG_ALL, 'aer-ag-st aer-ag-side');
      }, wait: 3800 },
      { line: ag.at('mel'), say: '最初の問い：壊れたまま飛べるか。<b>MEL</b>の答えはノーなので、機体は<b>AOG</b>（飛べない状態）です。', run: function (a) {
        a.text('aer-ag-side', hd('MEL') + li('最低装備品目録（MEL）は、どの装備品が、限られた期間、どんな条件で不作動でもよいかを定めています。') +
          li('この機器は載っていません。'));
        paint(a, AG_ALL, 'aer-ag-st aer-ag-mel aer-ag-side');
        a.flash('aer-ag-mel');
      }, wait: 4000 },
      { line: ag.at('cost'), say: f('地上にいる1時間ごとに約<b>${0}k</b>かかります。欠航、乗客の振替、乗務員の勤務時間、後続便への遅れの波及です。', AG_HR), run: function (a) {
        a.text('aer-ag-side', hd('地上待機コスト') + li('遅れがその日の後の便に広がると、急速に増えます。'));
        paint(a, AG_ALL, AG_TOP + ' aer-ag-side');
      }, wait: 3800 },
      { line: ag.at('h2', 'oa'), say: f('案A：本拠地から次の便で予備品を送る。安い（${0}k）が、<b>{1}時間</b>かかります。', AG_OPT[0][2], AG_OPT[0][1]), run: function (a) {
        a.text('aer-ag-side', hd('A. 基地から') + li(f('{0} + {1} × {2} = ${3}k', AG_OPT[0][2], AG_OPT[0][1], AG_HR, AG_TOT[0])));
        paint(a, AG_ALL, AG_TOP + ' aer-ag-o0 aer-ag-side');
        mark(a, AG_O, ['aer-ag-o0'], 'aes-on');
      }, wait: 4000 },
      { line: ag.at('ob'), say: f('案B：この空港の<b>部品プール</b>の相手から機器を借りる。料金は${0}kですが、{1}時間で直ります。', AG_OPT[1][2], AG_OPT[1][1]), run: function (a) {
        a.text('aer-ag-side', hd('B. プールから借用') + li(f('{0} + {1} × {2} = ${3}k', AG_OPT[1][2], AG_OPT[1][1], AG_HR, AG_TOT[1])) +
          li('借りた機器には出荷証明書が付いていなければなりません。'));
        paint(a, AG_ALL, AG_TOP + ' aer-ag-o0 aer-ag-o1 aer-ag-side');
        mark(a, AG_O, ['aer-ag-o1'], 'aes-on');
      }, wait: 4000 },
      { line: ag.at('oc'), say: f('案C：格納庫の機体から機器を外す。最速（{0}時間）ですが、その機体は明日出発予定です。<b>隠れた${1}k</b>の遅れが出ます。', AG_OPT[2][1], AG_OPT[2][3]), run: function (a) {
        a.text('aer-ag-side', hd('C. 部品の流用') + li(f('{0} + {1} × {2} + {3} = ${4}k', AG_OPT[2][2], AG_OPT[2][1], AG_HR, AG_OPT[2][3], AG_TOT[2])) +
          li('2機に作業と記録が必要になり、部品を外された機体は新しい部品を待つことになります。'));
        paint(a, AG_ALL, AG_TOP + ' ' + AG_O.join(' ') + ' aer-ag-side');
        mark(a, AG_O, ['aer-ag-o2'], 'aes-on');
      }, wait: 4400 },
      { line: ag.at('ob'), say: f('合計を比べます。<b>Bは${0}k</b>で、C（${1}k）とA（${2}k）より安いのです。チームはプールからの借用を選びます。', AG_TOT[1], AG_TOT[2], AG_TOT[0]), run: function (a) {
        a.text('aer-ag-side', hd('決定：B') + li('隠れたコストを数えると、部品がいちばん安いC が、いちばん安い選択ではありませんでした。'));
        paint(a, AG_ALL, AG_TOP + ' ' + AG_O.join(' ') + ' aer-ag-cap ' + AG_BARS + ' aer-ag-side');
        mark(a, AG_O, ['aer-ag-o1'], 'aes-on');
        mark(a, AG_B, ['aer-ag-b0', 'aer-ag-b2'], 'aes-dim');
      }, wait: 4200 },
      { line: ag.at('h3', 'sp'), say: f('その後：この機器はここで年に約{0}回故障します。予備品の保有は年${1}k、AOGは<b>${2}k</b>なので、1つ置くことにします。', AG_EV, AG_SPARE, AG_EVC), run: function (a) {
        a.text('aer-ag-side', hd('教訓を生かす') + li('信頼性エンジニアは、なぜこの機器がこれほど故障するのかも調べます。') +
          li('航空会社は地方空港の予備品を見直します。'));
        paint(a, AG_ALL, AG_TOP + ' ' + AG_O.join(' ') + ' aer-ag-cap ' + AG_BARS + ' aer-ag-side');
        mark(a, AG_O, [], 'aes-on');
        mark(a, AG_B, [], 'aes-dim');
      }, wait: 4400 },
      { line: ag.at('jp'), say: 'まとめ：<b>合計コスト</b>を考えてすばやく決め、1時間を節約するために安全の手順や記録を決して省かないこと。', run: function (a) {
        a.text('aer-ag-side', hd('日本語では') + li(jp('機材不具合', 'kizai fuguai', '機材の技術的な不具合')) + li(jp('欠航', 'kekkō', '欠航')));
        paint(a, AG_ALL, AG_TOP + ' ' + AG_O.join(' ') + ' aer-ag-cap ' + AG_BARS + ' aer-ag-side aer-ag-moral');
        mark(a, AG_O, [], 'aes-on');
        mark(a, AG_B, [], 'aes-dim');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'aero-etaskcard-case': {
      facts: [['作業カード', '1つの整備作業の手順書。整備士と検査員が署名する。'],
        ['C整備', '格納庫で数週間かけて行う重整備。'],
        ['手順書', '整備組織の業務のやり方を定めた承認済みの文書。変更には当局の受け入れが必要。'],
        ['スーパーユーザー', '研修を受けた現場の同僚で、ほかの人を助け、問題を報告する。'],
        ['代替手段', 'システムが止まったときに作業を続ける方法（ここでは紙）。']],
      pitfalls: ['当局が新しい署名と記録の手順を認める前に実運用を始めること。',
        '整備士の作業を見ずに、事務所で画面を設計すること。',
        '代替手段なしに、繁忙期に展開すること。'],
      uses: ['MROや航空会社でのペーパーレス整備のプロジェクト。', '規制と監査のある職場でのあらゆるデジタル化。'],
      interview: [{ q: 'MROのペーパーレス化プロジェクトで、最初に何をしますか。', a: '実際の作業を観察してプロセスを図にし、電子署名と電子記録をどう認めてもらうかを品質部門や当局と合意します。' },
        { q: 'プロジェクトがうまくいったことをどう示しますか。', a: '同じKPI（記録の誤り、点検のTAT、書類作業の時間）で前後を比べます。まずはパイロットラインで。' }]
    },
    'aero-japan-market': {
      facts: [['JCAB', '国土交通省航空局：日本の航空当局。'],
        ['ATLA', '防衛装備庁：日本の防衛装備品の調達機関。'],
        ['JIS Q 9100', '航空宇宙の品質マネジメントの日本規格。AS9100 / EN 9100に対応。'],
        ['Nadcap', '熱処理などの特殊工程を対象とした業界の認定プログラム。'],
        ['稟議', '経営の各階層の承認を得るために回覧される書面の提案。']],
      pitfalls: ['すぐにイエスが出ると期待すること。決定には合意と稟議が必要です。',
        '日本の工場チームに英語だけで提案を送ること。',
        'サプライヤー認定にかかる時間を甘く見ること。'],
      uses: ['外国のサプライヤーとして日本のサプライチェーンに参入すること。', 'プログラムやMROで日本企業と提携すること。'],
      interview: [{ q: '民間航空宇宙で日本はどんな役割を果たしていますか。', a: '主にリスク分担パートナー兼サプライヤーです。ワイドボディ機の大型構造とエンジンプログラムへの参画を担い、複合材の強い基盤があります。' },
        { q: '根回しとは何ですか。', a: '正式な会議の前に1対1で合意を作っておくことです。会議は議論ではなく、決定の確認の場になります。' }]
    },
    'aero-aog-decision': {
      facts: [['AOG', '機体が地上にあり飛べない状態：故障が直るまで飛べない。'],
        ['MEL', '最低装備品目録：限られた期間、決められた条件で不作動でもよい装備品。'],
        ['地方空港（アウトステーション）', '本拠地から離れ、予備品も人も限られた空港。'],
        ['部品プール', '多くの空港で航空会社が予備部品を共同で使える取り決め。'],
        ['部品の流用（カニバリゼーション）', 'ある機体から部品を外して別の機体に取り付けること。']],
      pitfalls: ['地上にいる時間を無視して、部品代だけで選ぶこと。',
        '部品流用の隠れたコストを忘れること。2機目の機体と二重の記録が生じます。',
        '機体が再び飛び始めたら根本原因の調査をやめること。'],
      uses: ['AOGからの復旧を判断する整備管理センター。', '地方空港の予備品計画。'],
      interview: [{ q: 'AOGからの復旧策をどう選びますか。', a: '安全と記録は守ったうえで、合計コストを比べます。部品代、地上にいる時間 × 1時間あたりのコスト、そして別の機体を遅らせるなどの隠れたコストです。' },
        { q: 'MELは何のために使いますか。', a: '一部の装備品が不作動でも、限られた期間、条件付きで飛べるようにするためです。故障のたびにAOGになるわけではありません。' }]
    }
  });
})();
