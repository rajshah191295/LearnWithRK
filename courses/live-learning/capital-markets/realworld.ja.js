/* Capital Markets & Trading track: Real-world lessons (level 'pro'): a fat-finger incident, a US T+1 client project, the Japan market map.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; every notes line has a fixed key and steps find
 * their lines by key with `N.at('key')` (throws if a key is missing), so the Japanese copy stays aligned.
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest; wires() draws
 * exactly the listed wires), so a deep link or a jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * Sentences with numbers use f('text {0}', value), so each sentence is one string to translate; yen() writes
 * money the way each language reads it (¥9.6 bn / 96億円).
 * People, companies and figures are fictional examples. Japan facts are structural, as of 2026.
 * General education, not investment or legal advice.
 * CSS: kit classes cmtk- in core.css; this level's ids and classes start with cmtp- (realworld.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  /* ---------- kit (the same block opens every level file) ---------- */
  var JA = !!(window.RK && RK.lang === 'ja');
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var f = function (s) { var v = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return v[+k + 1]; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var num = function (v, d) { var s = (d ? v.toFixed(d) : String(Math.round(v))); return s.replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var trim = function (v) { return String(parseFloat(v.toFixed(2))); };
  /* money in yen, written the way each language reads it: ¥9.6 bn / 96億円, ¥1.4 m / 140万円 */
  var yen = function (v) {
    var s = v < 0 ? '−' : '', x = Math.abs(v);
    if (JA) {
      if (x >= 1e8) return s + num(+trim(x / 1e8), (x / 1e8) % 1 ? 1 : 0) + '億円';
      if (x >= 1e4) return s + num(+trim(x / 1e4), (x / 1e4) % 1 ? 1 : 0) + '万円';
      return s + num(x) + '円';
    }
    if (x >= 1e9) return s + '¥' + trim(x / 1e9) + ' bn';
    if (x >= 1e6) return s + '¥' + trim(x / 1e6) + ' m';
    return s + '¥' + num(x);
  };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (html, cls) { return '<div class="cmtk-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };
  var moral = function (id, text) { return I(id, 0, 402, '<span>' + text + '</span>', { w: 800, cls: 'moral cmtk-moral hidden' }); };
  var box = function (id, x, y, w, h, title, sub, t) { return I(id, x, y, '<b>' + title + '</b>' + (sub ? '<small>' + sub + '</small>' : ''), { w: w, h: h, cls: 'cmtk-box ' + (t || 'gray') + ' hidden' }); };
  var tag = function (id, x, y, w, html, t) { return I(id, x, y, html, { w: w, cls: 'cmtk-tag ' + (t || 'gray') + ' hidden' }); };
  var cap = function (id, x, y, w, html) { return I(id, x, y, html, { w: w, cls: 'cmtk-cap hidden' }); };
  /* the explanation card on the right of the stage */
  var SIDE = function (id) { return I(id, 516, 20, '', { w: 268, cls: 'card gray cmtk-side hidden' }); };
  /* a Japanese term: kanji · reading · English */
  var jp = function (j, r, e) { return '<span class="cmtk-jp">' + j + '</span> <span class="cmtk-ro">' + r + '</span>' + (e ? ' <span class="cmtk-en">· ' + e + '</span>' : ''); };
  /* notes panel: rows of [key, text]; N.code for the panel, N.at('k1', 'k2') -> [line indexes] */
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error('capital-markets ' + name + ': notes key not found: ' + arguments[k]);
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
  /* add class c to exactly the ids in `on` (space separated) among `all` */
  var mark = function (a, all, on, c) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };

  var S = [];

  /* ======================= 1. Incident: the fat-finger order ======================= */
  /* Kitsune Securities (fictional): a dealer meant to sell 3,000 Hoshi Robotics shares and typed 300,000 */
  var FF_MEANT = 3000, FF_TYPED = 300000, FF_LIMSET = 1000000, FF_LIMOK = 50000, FF_FILLED = 123000, FF_SELLAVG = 1360, FF_BUYAVG = 1395;
  var FF_PX = [1400, 1400, 1396, 1388, 1376, 1364, 1358, 1356, 1360, 1372, 1384, 1392, 1396];      /* price every 5 s from 09:00:05 */
  var FF_CANC = FF_TYPED - FF_FILLED, FF_BACK = FF_FILLED - FF_MEANT, FF_LOSS = FF_BACK * (FF_BUYAVG - FF_SELLAVG);
  var FF_LOW = Math.min.apply(null, FF_PX), FF_DROP = (100 * (FF_PX[0] - FF_LOW) / FF_PX[0]).toFixed(1);
  if (FF_CANC !== 177000 || FF_BACK !== 120000 || FF_LOSS !== 4200000 || FF_LOW !== 1356 || FF_DROP !== '3.1' || FF_TYPED / FF_MEANT !== 100) throw new Error('fat-finger-incident: data');
  var ffX = function (k) { return 16 + k * 40; }, ffY = function (p) { return Math.round(175 - (p - 1350) * 2.5); };
  var ffPath = function (from, to) { var d = ''; for (var k = from; k <= to; k++) d += (k === from ? 'M ' : ' L ') + ffX(k) + ' ' + ffY(FF_PX[k]); return d; };
  var FF_K = ids('cmtp-ff-k', 3), FF_C = ids('cmtp-ff-c', 4), FF_Y = ids('cmtp-ff-y', 4), FF_FX = ids('cmtp-ff-x', 4), FF_E = ids('cmtp-ff-e', 3);
  var FF_W = ['cmtp-ff-wa', 'cmtp-ff-wb'];
  var FF_ALL = FF_K.concat(FF_C, FF_Y, FF_FX, FF_E, ['cmtp-ff-cap', 'cmtp-ff-ax', 'cmtp-ff-meant', 'cmtp-ff-typed', 'cmtp-ff-chk', 'cmtp-ff-should', 'cmtp-ff-loss', 'cmtp-ff-side', 'cmtp-ff-moral']);
  var FF_CHART = 'cmtp-ff-cap cmtp-ff-ax';
  var ff = notes('fat-finger-incident', [
    ['h1', '# 障害:誤発注(架空)'],
    ['t0', f('09:00:05 · 売り {0} のつもりが売り {1} を成行で入力', num(FF_MEANT), num(FF_TYPED))],
    ['t1', f('09:00:05 · 数量チェック通過:リミットが {1} ではなく {0}', num(FF_LIMSET), num(FF_LIMOK))],
    ['t2', f('09:00:20 · 価格が下落、監視アラート · 安値 {0}(−{1}%)', num(FF_LOW), FF_DROP)],
    ['t3', f('09:00:41 · キルスイッチ · {0} 約定、{1} 取消', num(FF_FILLED), num(FF_CANC))],
    ['t4', f('10:30 · {0} 株を買い戻し · 損失 {1}', num(FF_BACK), yen(FF_LOSS))],
    ['b1', ''],
    ['h2', '# 連絡'],
    ['c1', '障害対応の会議 · コンプライアンス · 取引所 · 規則で必要なら当局'],
    ['b2', ''],
    ['h3', '# なぜなぜ分析'],
    ['y1', '数量を誤入力 → 通常の 100 倍でも警告なし'],
    ['y2', '上限が高すぎる → システム移行で誤設定'],
    ['y3', '移行後にリミットの確認なし → リミットのデータに担当者がいない'],
    ['b3', ''],
    ['h4', '# 再発防止策'],
    ['x1', '通常の 10 倍超で警告 · 一日の出来高に基づく上限'],
    ['x2', 'リミット変更のダブルチェック · 日次のリミット報告 · キルスイッチ訓練']
  ]);
  var ffSide = function (a, html) { a.text('cmtp-ff-side', html); };
  var ffTiles = function (a, back) {
    a.text(FF_K[0], '<small>約定</small><b>' + num(FF_FILLED) + '</b><i>' + f('必要だったのは {0}', num(FF_MEANT)) + '</i>');
    a.text(FF_K[1], '<small>取消</small><b>' + num(FF_CANC) + '</b><i>キルスイッチで</i>');
    a.text(FF_K[2], back ? '<small>損失</small><b>' + yen(FF_LOSS) + '</b><i>' + f('{0} × ¥{1}', num(FF_BACK), FF_BUYAVG - FF_SELLAVG) + '</i>' : '<small>買い戻す数量</small><b>' + num(FF_BACK) + '</b><i>余分に売った株数</i>');
  };
  S.push({
    level: 'pro', id: 'fat-finger-incident', title: '障害:誤発注', pillar: '障害', file: 'incident-review.md',
    tag: '余分なゼロ二つ、誤ったリミット一つ、36 秒。障害に対応し、<b>根本原因</b>を見つけ、人ではなくシステムを直します。',
    code: ff.code,
    html: svg(wire(FF_W[0], ffPath(0, 8), { cls: 'cmtk-risk' }) + wire(FF_W[1], ffPath(8, 12), { cls: 'cmtk-cash' })) +
      cap('cmtp-ff-cap', 16, 14, 482, 'ホシ・ロボティクスの株価、最初の 60 秒(架空)') +
      I('cmtp-ff-ax', 16, ffY(FF_PX[0]), '', { w: 482, h: 0, cls: 'cmtp-dash hidden' }) +
      tag(FF_E[0], 16, 180, 150, '<b>09:00:05</b> 発注', 'amber') +
      tag(FF_E[1], 180, 50, 140, '<b>09:00:20</b> アラート', 'red') +
      tag(FF_E[2], 290, 180, 208, '<b>09:00:41</b> キルスイッチ', 'purple') +
      tag('cmtp-ff-meant', 16, 226, 482, f('意図:ホシ・ロボティクスを成行で <b>売り {0}</b>', num(FF_MEANT)), 'green') +
      tag('cmtp-ff-typed', 16, 266, 482, f('入力:ホシ・ロボティクスを成行で <b>売り {0}</b>', num(FF_TYPED)), 'red') +
      tag('cmtp-ff-chk', 16, 226, 482, f('数量チェック:{0} ≤ リミット {1} → <b>通過</b>', num(FF_TYPED), num(FF_LIMSET)), 'amber') +
      tag('cmtp-ff-should', 16, 266, 482, f('リミットは <b>{0}</b> であるべきだった', num(FF_LIMOK)), 'red') +
      I(FF_K[0], 16, 226, '', { w: 150, cls: 'cmtk-kpi amber hidden' }) +
      I(FF_K[1], 181, 226, '', { w: 150, cls: 'cmtk-kpi green hidden' }) +
      I(FF_K[2], 346, 226, '', { w: 150, cls: 'cmtk-kpi red hidden' }) +
      tag('cmtp-ff-loss', 16, 322, 482, f('{0} 株を平均 {1} 円で買い戻し、売りは平均 {2} 円 → 損失 <b>{3}</b>', num(FF_BACK), num(FF_BUYAVG), num(FF_SELLAVG), yen(FF_LOSS)), 'red') +
      [['09:02 · <b>障害対応の会議</b>を開始:デスク長、IT、リスク、コンプライアンス', 'amber'], ['09:10 · <b>取引所</b>に異常な注文を連絡', 'blue'],
        ['09:30 · <b>顧客</b>を確認:影響なし、損失は会社が負担', 'green'], ['同日 · 規則で必要な場合は<b>当局</b>に報告', 'purple']].map(function (r, k) {
        return I(FF_C[k], 16, 210 + k * 47, r[0], { w: 482, cls: 'cmtk-msg ' + r[1] + ' hidden' });
      }).join('') +
      [['なぜ 1 · 数量を誤入力した。<b>なぜ</b>警告が出なかったのか?', 'gray'], ['なぜ 2 · 通常の 100 倍の注文を確認する仕組みがない。<b>なぜ</b>上限で止まらなかったのか?', 'gray'],
        ['なぜ 3 · システム移行で上限が 1,000,000 に設定された。<b>なぜ</b>見逃されたのか?', 'amber'], ['根本原因 · 移行の後、誰もリミットのデータを管理・確認していなかった', 'red']].map(function (r, k) {
        return I(FF_Y[k], 16, 210 + k * 47, r[0], { w: 482, cls: 'cmtk-msg ' + r[1] + ' hidden' });
      }).join('') +
      [['通常の 10 倍を超える数量で<b>警告</b>:ディーラーが確認する', 'green'], ['銘柄ごとの一日の出来高から決める<b>上限</b>。リスク部門が管理', 'green'],
        ['リミット変更はすべて<b>ダブルチェック</b>、さらに日次のリミット報告', 'green'], ['四半期ごとの<b>キルスイッチ訓練</b>。目標は 10 秒以内', 'green']].map(function (r, k) {
        return I(FF_FX[k], 16, 210 + k * 47, r[0], { w: 482, cls: 'cmtk-msg ' + r[1] + ' hidden' });
      }).join('') +
      SIDE('cmtp-ff-side') +
      moral('cmtp-ff-moral', '人はミスをする。システムがそのミスを捕まえる。人ではなく統制を直す'),
    steps: [
      { line: ff.at('h1', 't0'), say: f('キツネ証券、09:00:05。ディーラーは顧客のためにホシ・ロボティクス株 <b>{0}</b> 株を売るつもりで、<b>{1}</b> と入力します。ゼロが二つ多いのです。', num(FF_MEANT), num(FF_TYPED)), run: function (a) {
        ffSide(a, hd('誤発注') + li('数量や値段の入力ミスです。どのトレーディングフロアでも起きます。') + li('大事なのは<b>統制</b>がそれを捕まえるかどうかです。'));
        paint(a, FF_ALL, 'cmtp-ff-meant cmtp-ff-typed cmtp-ff-side'); wires(a, FF_W, '');
        a.flash('cmtp-ff-typed');
      }, wait: 3800 },
      { line: ff.at('t1'), say: f('数量チェックを通過します。この銘柄の上限は <b>{0}</b> 株で、本来は {1} 株のはずでした。', num(FF_LIMSET), num(FF_LIMOK)), run: function (a) {
        ffSide(a, hd('網の穴') + li('統制はありましたが、その<b>データ</b>が間違っていました。') + li('統制の良し悪しは設定で決まります。', 'cmtk-bad'));
        paint(a, FF_ALL, 'cmtp-ff-chk cmtp-ff-should cmtp-ff-side ' + FF_E[0] + ' ' + FF_CHART); wires(a, FF_W, '');
      }, wait: 3800 },
      { line: ff.at('t2'), say: f('成行注文が買い注文を食べていきます。35 秒で株価は <b>{0}</b> まで {1}% 下がります。監視が 09:00:20 にアラートを出します。', num(FF_LOW), FF_DROP), run: function (a) {
        ffSide(a, hd('検知') + li('価格アラートとディーラー自身の約定画面の両方が問題を示しています。') + li('いまや 1 秒ごとにお金がかかっています。'));
        paint(a, FF_ALL, 'cmtp-ff-chk cmtp-ff-should cmtp-ff-side ' + FF_E[0] + ' ' + FF_E[1] + ' ' + FF_CHART); wires(a, FF_W, FF_W[0]);
      }, wait: 3800 },
      { line: ff.at('t3'), say: f('09:00:41、デスク長が<b>キルスイッチ</b>を押します。{0} 株が約定し、{1} 株が取り消されました。', num(FF_FILLED), num(FF_CANC)), run: function (a) {
        ffSide(a, hd('封じ込め') + li('まず被害を止めます。分析は後です。') + li(f('{0} − {1} = 誰も望んでいなかった売り <b>{2}</b> 株。', num(FF_FILLED), num(FF_MEANT), num(FF_BACK))));
        ffTiles(a, false);
        paint(a, FF_ALL, FF_K.join(' ') + ' cmtp-ff-side ' + FF_E.join(' ') + ' ' + FF_CHART); wires(a, FF_W, FF_W[0]);
        a.flash(FF_E[2]);
      }, wait: 4000 },
      { line: ff.at('t4'), say: f('株価は戻ります。会社は 10:30 までに {0} 株を平均 {1} 円で買い戻します。売りは {2} 円だったので、損失は <b>{3}</b> です。', num(FF_BACK), num(FF_BUYAVG), num(FF_SELLAVG), yen(FF_LOSS)), run: function (a) {
        ffSide(a, hd('回復') + li('ミスのポジションは顧客ではなく、会社の<b>エラー勘定</b>に置きます。') + li('落ち着いて買い戻します。急ぐと株価をまた押し上げてしまいます。'));
        ffTiles(a, true);
        paint(a, FF_ALL, FF_K.join(' ') + ' cmtp-ff-loss cmtp-ff-side ' + FF_E.join(' ') + ' ' + FF_CHART); wires(a, FF_W, FF_W.join(' '));
      }, wait: 4200 },
      { line: ff.at('h2', 'c1'), say: 'トレーダーがポジションを直す間、障害対応のリーダーが全員に状況を伝えます。経営陣、コンプライアンス、<b>取引所</b>、そして規則で必要なら<b>当局</b>です。', run: function (a) {
        ffSide(a, hd('連絡') + li('リーダーは一人、時系列は一つ、連絡経路は一つ。') + li('事実が先です。何が起きたか、影響、対応中のこと、次の報告時刻。'));
        paint(a, FF_ALL, FF_C.join(' ') + ' cmtp-ff-side ' + FF_E.join(' ') + ' ' + FF_CHART); wires(a, FF_W, FF_W.join(' '));
      }, wait: 4000 },
      { line: ff.at('h3', 'y1', 'y2', 'y3'), say: '翌日、<b>責めない振り返り</b>を行います。会社が直せるものに行き着くまで「なぜ」を繰り返します。移行の後、誰もリミットのデータを管理していませんでした。', run: function (a) {
        ffSide(a, hd('なぜなぜ分析') + li('「ディーラーが不注意だった」ではなく、組織が手を打てる原因で止めます。') + li('小さな穴がいくつも重なった、よくある形です。'));
        paint(a, FF_ALL, FF_Y.join(' ') + ' cmtp-ff-side ' + FF_E.join(' ') + ' ' + FF_CHART); wires(a, FF_W, FF_W.join(' '));
        a.flash(FF_Y[3]);
      }, wait: 4400 },
      { line: ff.at('h4', 'x1', 'x2'), say: 'どの対策も穴を一つふさぎます。人には<b>警告</b>、システムには正しい<b>上限</b>、データには<b>ダブルチェック</b>、キルスイッチには訓練です。', run: function (a) {
        ffSide(a, hd('担当者付きの再発防止策') + li('どの対策にも担当者と期日を付け、完了まで追跡します。') + li('失敗したのと同じ注文で新しいリミットをテストします。'));
        paint(a, FF_ALL, FF_FX.join(' ') + ' cmtp-ff-side ' + FF_E.join(' ') + ' ' + FF_CHART); wires(a, FF_W, FF_W.join(' '));
      }, wait: 4400 },
      { line: ff.at('h1'), say: f('一行でまとめると、誰にでも起こるミス、誤ったデータの統制、そして {0} の損失。直すべきはシステムです。', yen(FF_LOSS)), run: function (a) {
        ffSide(a, hd('日本語では') + li(jp('誤発注', 'gohacchuu', 'erroneous order')) + li(jp('再発防止策', 'saihatsu boushisaku', '再発防止策')) + li(jp('障害報告書', 'shougai houkokusho', 'incident report')));
        ffTiles(a, true);
        paint(a, FF_ALL, FF_K.join(' ') + ' cmtp-ff-side cmtp-ff-moral ' + FF_E.join(' ') + ' ' + FF_CHART); wires(a, FF_W, FF_W.join(' '));
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. Client project: getting ready for US T+1 ======================= */
  /* Kitsune Securities (fictional) buys US shares for Japanese clients. Breaks per month by cause, before and after */
  var T1_BR = [['SSI の不一致', 210, 21], ['配分の遅れ', 140, 28], ['値段や手数料の差', 80, 32], ['口座の誤り', 45, 45], ['その他', 25, 25]];
  var T1_B0 = sum(T1_BR.map(function (r) { return r[1]; })), T1_B1 = sum(T1_BR.map(function (r) { return r[2]; }));
  var T1_TOP2 = Math.round(100 * (T1_BR[0][1] + T1_BR[1][1]) / T1_B0), T1_CUT = Math.round(100 * (T1_B0 - T1_B1) / T1_B0);
  var T1_AFF = [62, 94], T1_FAIL = ['0.8', '0.3'];
  if (T1_B0 !== 500 || T1_B1 !== 151 || T1_TOP2 !== 70 || T1_CUT !== 70) throw new Error('us-t1-project: data');
  var T1_PXW = 290 / 210;
  var T1_L = ids('cmtp-t1-l', 5), T1_R = ids('cmtp-t1-r', 5), T1_G = ids('cmtp-t1-g', 5), T1_K = ids('cmtp-t1-k', 3);
  var T1_D2 = ids('cmtp-t1-a', 3), T1_D1 = ids('cmtp-t1-b', 2);
  var T1_ALL = T1_L.concat(T1_R, T1_G, T1_K, T1_D2, T1_D1, ['cmtp-t1-n2', 'cmtp-t1-n1', 'cmtp-t1-ny', 'cmtp-t1-tk', 'cmtp-t1-cum', 'cmtp-t1-side', 'cmtp-t1-moral']);
  var T1_LANES = T1_D2.concat(T1_D1, ['cmtp-t1-n2', 'cmtp-t1-n1']).join(' ');
  var T1_CLOCK = 'cmtp-t1-ny cmtp-t1-tk';
  var T1_PAR = T1_L.concat(T1_R, T1_G).join(' ');
  var t1 = notes('us-t1-project', [
    ['h1', '# プロジェクト:米国 T+1 への対応(キツネ証券、架空)'],
    ['ctx', '米国株は 2024 年 5 月に T+2 から T+1 決済に移行'],
    ['tz', 'ニューヨークの午後の取引は夜明け前の東京に届く'],
    ['b1', ''],
    ['h2', '# 現状'],
    ['k0', f('当日アファーメーション {0}% · 不履行 {1}% · 不一致 月 {2} 件', T1_AFF[0], T1_FAIL[0], T1_B0)],
    ['par', f('上位 2 原因 = 不一致の {0}%(パレート)', T1_TOP2)],
    ['b2', ''],
    ['h3', '# 再発防止策'],
    ['f1', f('SSI のゴールデンソース:{0} → {1}', T1_BR[0][1], T1_BR[0][2])],
    ['f2', f('夜間の自動配分:{0} → {1}', T1_BR[1][1], T1_BR[1][2])],
    ['f3', f('決めた許容範囲での自動照合:{0} → {1}', T1_BR[2][1], T1_BR[2][2])],
    ['b3', ''],
    ['h4', '# 結果'],
    ['k1', f('アファーメーション {0}% · 不履行 {1}% · 不一致 {2}(−{3}%)', T1_AFF[1], T1_FAIL[1], T1_B1, T1_CUT)]
  ]);
  var t1Bars = function (a, after) {
    T1_BR.forEach(function (r, k) {
      var v = after[k] ? r[2] : r[1];
      a.css(T1_R[k], 'width', Math.max(54, Math.round(v * T1_PXW)) + 'px');
      a.text(T1_R[k], '<span>' + v + '</span>');
      tone(a, T1_R[k], after[k] ? 'green' : k < 2 ? 'red' : 'gray');
    });
  };
  var t1Tiles = function (a, n) {
    a.text(T1_K[0], '<small>当日アファーメーション</small><b>' + T1_AFF[n] + '%</b><i>' + (n ? '実施後' : '実施前') + '</i>');
    a.text(T1_K[1], '<small>決済不履行</small><b>' + T1_FAIL[n] + '%</b><i>' + (n ? '実施後' : '実施前') + '</i>');
    a.text(T1_K[2], '<small>月間の不一致</small><b>' + (n ? T1_B1 : T1_B0) + '</b><i>' + (n ? '実施後' : '実施前') + '</i>');
    tone(a, T1_K.join(' '), n ? 'green' : 'amber');
  };
  var t1Side = function (a, html) { a.text('cmtp-t1-side', html); };
  S.push({
    level: 'pro', id: 'us-t1-project', title: '顧客プロジェクト:米国 T+1 への対応', pillar: 'プロジェクト', file: 'us-t1-project.md',
    tag: '米国が <b>T+1</b> に移行し、東京の証券会社は問題を直す 1 日を失いました。不一致を測り、最大の原因に取り組み、結果を証明します。',
    code: t1.code,
    html: cap('cmtp-t1-n2', 16, 50, 104, '以前:T+2') + cap('cmtp-t1-n1', 16, 120, 104, '現在:T+1') +
      [['T', '約定'], ['T+1', '照合、不一致の修正'], ['T+2', '決済']].map(function (r, k) { return box(T1_D2[k], 130 + k * 124, 34, 116, 50, r[0], r[1], k === 2 ? 'green' : 'gray'); }).join('') +
      [['T', '約定、照合、アファーム'], ['T+1', '決済']].map(function (r, k) { return box(T1_D1[k], 130 + k * 124, 104, 116, 50, r[0], r[1], k === 1 ? 'green' : 'amber'); }).join('') +
      box('cmtp-t1-ny', 16, 182, 220, 62, 'ニューヨーク · 月 15:00', '約定(夏時間)', 'blue') +
      box('cmtp-t1-tk', 278, 182, 220, 62, '東京 · 火 04:00', '同じ瞬間、13 時間先', 'purple') +
      T1_BR.map(function (r, k) {
        return I(T1_L[k], 16, 30 + k * 38, r[0], { w: 168, h: 30, cls: 'cmtk-blab hidden' }) +
          I(T1_G[k], 194, 30 + k * 38, '', { w: Math.round(r[1] * T1_PXW), h: 30, cls: 'cmtp-ghost hidden' }) +
          I(T1_R[k], 194, 30 + k * 38, '<span>' + r[1] + '</span>', { w: Math.round(r[1] * T1_PXW), h: 30, cls: 'cmtk-bar ' + (k < 2 ? 'red' : 'gray') + ' hidden' });
      }).join('') +
      tag('cmtp-t1-cum', 16, 228, 482, f('SSI + 配分の遅れ = 不一致 {1} 件の <b>{0}%</b>', T1_TOP2, T1_B0), 'red') +
      I(T1_K[0], 16, 290, '', { w: 150, cls: 'cmtk-kpi amber hidden' }) +
      I(T1_K[1], 181, 290, '', { w: 150, cls: 'cmtk-kpi amber hidden' }) +
      I(T1_K[2], 346, 290, '', { w: 150, cls: 'cmtk-kpi amber hidden' }) +
      SIDE('cmtp-t1-side') +
      moral('cmtp-t1-moral', '不一致を測り、最大の原因から直し、同じ数字で証明する'),
    steps: [
      { line: t1.at('h1', 'ctx'), say: 'キツネ証券は日本の顧客のために米国株を買っています。2024 年 5 月、米国は <b>T+2</b> から <b>T+1</b> に移行しました。各取引を合意して決済するまでの時間が 1 日減ったのです。', run: function (a) {
        t1Side(a, hd('顧客の課題') + li('照合、修正、アファーメーションは<b>約定日</b>のうちに済ませる必要があります。') + li('プロジェクト:20 人の夜勤を雇わずに不履行を低く保つこと。'));
        paint(a, T1_ALL, T1_LANES + ' cmtp-t1-side');
      }, wait: 4000 },
      { line: t1.at('tz'), say: '時差がさらに難しくします。ニューヨークの 15:00 の取引は東京では<b>翌日の 04:00</b>。アファーメーションの期限はそのニューヨークの夜で、東京の始業ごろにあたります。', run: function (a) {
        t1Side(a, hd('失われた時間') + li('T+2 では、東京のチームには不一致を直す丸一日がありました。') + li('T+1 では、ほとんどの問題を人が出社する<b>前</b>に直す必要があるので、作業は自動でなければなりません。'));
        paint(a, T1_ALL, T1_LANES + ' ' + T1_CLOCK + ' cmtp-t1-side');
      }, wait: 4400 },
      { line: t1.at('h2', 'k0'), say: f('まず測ります。当日にアファームされる取引は <b>{0}%</b> だけ、{1}% が期日に決済できず、不一致は月 <b>{2}</b> 件です。', T1_AFF[0], T1_FAIL[0], T1_B0), run: function (a) {
        t1Side(a, hd('現状') + li('<b>アファーメーション</b>:双方が取引の内容を確認すること。') + li('<b>不一致</b>:内容が合わず、人の手が必要な取引。'));
        t1Tiles(a, 0);
        paint(a, T1_ALL, T1_LANES + ' ' + T1_CLOCK + ' ' + T1_K.join(' ') + ' cmtp-t1-side');
      }, wait: 4000 },
      { line: t1.at('par'), say: f('不一致を原因別に並べます。誤った決済指図と配分の遅れ、二つの原因が <b>{0}%</b> を占めます。', T1_TOP2), run: function (a) {
        t1Side(a, hd('パレート') + li('少数の原因が問題の大半を生みます。') + li('<b>SSI</b>:標準決済指図。株と代金の受け渡し先の口座情報です。'));
        t1Bars(a, [0, 0, 0, 0, 0]); t1Tiles(a, 0);
        paint(a, T1_ALL, T1_PAR + ' cmtp-t1-cum ' + T1_K.join(' ') + ' cmtp-t1-side');
        a.flash('cmtp-t1-cum');
      }, wait: 4200 },
      { line: t1.at('h3', 'f1'), say: f('対策 1:決済指図の<b>ゴールデンソース</b>を一つにし、毎晩業界のデータベースと照合します。SSI の不一致は {0} から <b>{1}</b> に減ります。', T1_BR[0][1], T1_BR[0][2]), run: function (a) {
        t1Side(a, hd('ゴールデンソース') + li('顧客ごとの指図に、担当者は一人、写しは一つ。') + li('変更には二人目の承認が必要です。'));
        t1Bars(a, [1, 0, 0, 0, 0]); t1Tiles(a, 0);
        paint(a, T1_ALL, T1_PAR + ' ' + T1_K.join(' ') + ' cmtp-t1-side');
      }, wait: 4000 },
      { line: t1.at('f2'), say: f('対策 2:運用会社は配分をシステムで送り、システムが<b>夜間</b>に分割して送信します。メールは使いません。配分の遅れは {0} から <b>{1}</b> に減ります。', T1_BR[1][1], T1_BR[1][2]), run: function (a) {
        t1Side(a, hd('配分') + li('運用会社のブロック取引を、その会社が運用するファンドに分けます。') + li('遅れて送る顧客には日次の報告と電話をします。'));
        t1Bars(a, [1, 1, 0, 0, 0]); t1Tiles(a, 0);
        paint(a, T1_ALL, T1_PAR + ' ' + T1_K.join(' ') + ' cmtp-t1-side');
      }, wait: 4000 },
      { line: t1.at('f3'), say: f('対策 3:わずかな値段や手数料の差は、人を待たずに合意した許容範囲内で<b>自動照合</b>します。{0} から <b>{1}</b> に減ります。', T1_BR[2][1], T1_BR[2][2]), run: function (a) {
        t1Side(a, hd('許容範囲での照合') + li('許容範囲は顧客ごとに書面で合意します。') + li('監査が確認できるよう、自動照合はすべて記録します。'));
        t1Bars(a, [1, 1, 1, 0, 0]); t1Tiles(a, 0);
        paint(a, T1_ALL, T1_PAR + ' ' + T1_K.join(' ') + ' cmtp-t1-side');
      }, wait: 4000 },
      { line: t1.at('h4', 'k1'), say: f('3 か月後の結果:当日アファーメーション <b>{0}%</b>、不履行 {1}%、不一致は {2} から <b>{3}</b> へ、{4}% の削減です。', T1_AFF[1], T1_FAIL[1], T1_B0, T1_B1, T1_CUT), run: function (a) {
        t1Side(a, hd('証明する') + li('前後で同じ KPI、同じ定義。') + li('残り(口座の誤り、その他)は次の四半期の課題です。'));
        t1Bars(a, [1, 1, 1, 0, 0]); t1Tiles(a, 1);
        paint(a, T1_ALL, T1_PAR + ' ' + T1_K.join(' ') + ' cmtp-t1-side');
        a.flash(T1_K.join(' '));
      }, wait: 4200 },
      { line: t1.at('h1'), say: '成功の理由:意見よりデータ、最大の原因を狙った対策、そして顧客、業務部門、IT の全員が信頼する一つのダッシュボード。', run: function (a) {
        t1Side(a, hd('日本語では') + li(jp('決済', 'kessai', 'settlement')) + li(jp('約定', 'yakujou', 'trade execution')) + li(jp('照合', 'shougou', 'matching')) + li(jp('決済不履行', 'kessai furikou', 'settlement fail')));
        t1Bars(a, [1, 1, 1, 0, 0]); t1Tiles(a, 1);
        paint(a, T1_ALL, T1_PAR + ' ' + T1_K.join(' ') + ' cmtp-t1-side cmtp-t1-moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. The Japan market map ======================= */
  var JP_PX = 2000, JP_UNIT = 100, JP_CLOSE = 1800, JP_BAND = 400;     /* example stock and an example daily price band */
  var JP_COST = JP_PX * JP_UNIT, JP_LO = JP_CLOSE - JP_BAND, JP_HI = JP_CLOSE + JP_BAND;
  if (JP_COST !== 200000 || JP_LO !== 1400 || JP_HI !== 2200) throw new Error('japan-market-map: data');
  /* boxes: [id, x, y, w, title, sub, tone] */
  var JP_BX = [['cmtp-jp-inv', 16, 40, 112, '投資家', '個人、ファンド', 'blue'], ['cmtp-jp-sec', 146, 40, 112, '証券会社', '証券会社', 'amber'],
    ['cmtp-jp-tse', 290, 24, 100, '東証', '株式、ETF', 'green'], ['cmtp-jp-jpxr', 398, 24, 100, '自主規制法人', '自主規制', 'gray'],
    ['cmtp-jp-ose', 290, 96, 100, '大阪取引所', 'デリバティブ', 'green'], ['cmtp-jp-jscc', 398, 96, 100, 'JSCC', '清算', 'purple'],
    ['cmtp-jp-jas', 290, 196, 100, 'JASDEC', '株式の振替', 'purple'], ['cmtp-jp-boj', 146, 196, 112, '日銀ネット', '資金、国債', 'gray']];
  var JP_B = JP_BX.map(function (r) { return r[0]; });
  var JP_W = ids('cmtp-jp-w', 6);
  var JP_WP = ['M 128 72 L 146 72', 'M 258 56 L 290 52', 'M 258 88 L 290 124', 'M 390 70 L 410 96', 'M 448 152 L 448 224 L 390 224', 'M 448 152 L 448 266 L 202 266 L 202 252'];
  var JP_DAY = [['cmtp-jp-d0', 9, 11.5, '前場', 'green'], ['cmtp-jp-d1', 11.5, 12.5, '昼休み', 'gray'], ['cmtp-jp-d2', 12.5, 15.5, '後場', 'green']];
  var jpX = function (h) { return Math.round(16 + (h - 8) * 60); };
  var JP_D = JP_DAY.map(function (r) { return r[0]; }), JP_TK = ids('cmtp-jp-t', 4), JP_SG = ids('cmtp-jp-g', 3);
  var JP_ALL = JP_B.concat(JP_D, JP_TK, JP_SG, ['cmtp-jp-frame', 'cmtp-jp-fl', 'cmtp-jp-unit', 'cmtp-jp-band', 'cmtp-jp-bmk', 'cmtp-jp-bl', 'cmtp-jp-hh', 'cmtp-jp-nisa', 'cmtp-jp-reg', 'cmtp-jp-side', 'cmtp-jp-moral']);
  var JP_MAP = JP_B.concat(['cmtp-jp-frame', 'cmtp-jp-fl']).join(' ');
  var jpn = notes('japan-market-map', [
    ['h1', '# 日本の市場マップ'],
    ['jpx', 'JPX グループ:東証(株式)、大阪取引所(デリバティブ)、JSCC(清算)、自主規制法人'],
    ['post', 'JASDEC:株式の振替 · 日銀ネット:資金と国債'],
    ['b1', ''],
    ['h2', '# 東証の一日'],
    ['hrs', '前場 9:00–11:30 · 後場 12:30–15:30'],
    ['auc', '各立会の始まりと終わりは板寄せ、その間はザラバ'],
    ['unit', f('売買単位 {0} 株:{1} × {2} = {3}', JP_UNIT, num(JP_PX), JP_UNIT, yen(JP_COST))],
    ['band', f('値幅制限、例:終値 {0} ± {1} → {2}–{3}', num(JP_CLOSE), JP_BAND, num(JP_LO), num(JP_HI))],
    ['b2', ''],
    ['h3', '# 市場と人'],
    ['seg', '2022 年からの市場区分:プライム · スタンダード · グロース'],
    ['nisa', '家計の金融資産の約半分は現金・預金 · NISA は 2024 年に拡充'],
    ['reg', 'ルール:金融庁、証券取引等監視委員会 · 証券会社には日本証券業協会 · 取引所には自主規制法人'],
    ['b3', ''],
    ['h4', '# 日本のシステムで働く'],
    ['work', '日本の祝日カレンダー · バッチの締め時刻 · 日本語の文書']
  ]);
  var jpSide = function (a, html) { a.text('cmtp-jp-side', html); };
  S.push({
    level: 'pro', id: 'japan-market-map', title: '日本の市場マップ', pillar: '日本', file: 'japan-market.md',
    tag: '日本の証券市場で誰が何をしているか、<b>東証の一日</b>がどう動くか、プロジェクトチームが知るべき国内のルールを見ます。',
    code: jpn.code,
    html: svg(JP_W.map(function (id, k) { return wire(id, JP_WP[k], { cls: k === 5 ? 'cmtk-cash' : '' }); }).join('')) +
      I('cmtp-jp-frame', 282, 14, '', { w: 222, h: 146, cls: 'cmtp-frame hidden' }) +
      cap('cmtp-jp-fl', 282, 160, 222, 'JPX グループ') +
      JP_BX.map(function (r) { return box(r[0], r[1], r[2], r[3], 56, r[4], r[5], r[6]); }).join('') +
      JP_DAY.map(function (r) { return I(r[0], jpX(r[1]), 300, r[3], { w: jpX(r[2]) - jpX(r[1]) - 2, h: 34, cls: 'cmtp-seg ' + r[4] + ' hidden' }); }).join('') +
      [9, 11.5, 12.5, 15.5].map(function (h, k) { return cap(JP_TK[k], jpX(h) - 30, 340, 60, ['9:00', '11:30', '12:30', '15:30'][k]); }).join('') +
      tag('cmtp-jp-unit', 16, 300, 482, f('1 単位 = <b>{0} 株</b> · {1} × {2} = 1 単位の購入に <b>{3}</b>', JP_UNIT, yen(JP_PX), JP_UNIT, yen(JP_COST)), 'blue') +
      I('cmtp-jp-band', jpX(9), 300, '', { w: jpX(15.5) - jpX(9), h: 30, cls: 'cmtp-seg amber hidden' }) +
      I('cmtp-jp-bmk', Math.round((jpX(9) + jpX(15.5)) / 2) - 2, 294, '', { w: 4, h: 42, cls: 'cmtp-mark hidden' }) +
      cap('cmtp-jp-bl', 16, 342, 482, f('今日の許容範囲:{0} — 終値 {1} — {2}', num(JP_LO), num(JP_CLOSE), num(JP_HI))) +
      [['プライム', '大企業、海外投資家', 'blue'], ['スタンダード', '実績のある中堅企業', 'green'], ['グロース', '若い高成長企業', 'amber']].map(function (r, k) {
        return box(JP_SG[k], 16 + k * 164, 292, 154, 70, r[0], r[1], r[2]);
      }).join('') +
      tag('cmtp-jp-hh', 16, 292, 482, '家計:金融資産の約<b>半分</b>が現金・預金', 'gray') +
      tag('cmtp-jp-nisa', 16, 332, 482, '<b>NISA</b> 非課税口座は 2024 年に拡充:投資する人が増加', 'green') +
      tag('cmtp-jp-reg', 16, 300, 482, '<b>金融庁</b> · <b>監視委</b> · <b>日証協</b> · <b>自主規制法人</b> · 法律:金商法', 'purple') +
      SIDE('cmtp-jp-side') +
      moral('cmtp-jp-moral', '仕組みはどこも同じ。ただし国内の時間、単位、制限、ルールを守る'),
    steps: [
      { line: jpn.at('h1', 'jpx'), say: '日本の売買のほとんどは一つのグループ、<b>JPX</b> を通ります。株式は東京証券取引所、デリバティブは大阪取引所、清算は JSCC、自主規制は日本取引所自主規制法人です。', run: function (a) {
        jpSide(a, hd('JPX グループ') + li(jp('東京証券取引所', '東証', '株式、ETF、REIT')) + li(jp('大阪取引所', '大阪取引所', '日経 225 先物などの先物・オプション')) + li(jp('日本証券クリアリング機構', 'JSCC', 'central counterparty')));
        paint(a, JP_ALL, 'cmtp-jp-tse cmtp-jp-jpxr cmtp-jp-ose cmtp-jp-jscc cmtp-jp-frame cmtp-jp-fl cmtp-jp-side'); wires(a, JP_W, '');
      }, wait: 4400 },
      { line: jpn.at('post'), say: '注文は投資家から<b>証券会社</b>、そして取引所へ。JSCC が清算し、<b>JASDEC</b> が振替で株を動かし、代金は銀行と日本銀行を通じて動きます。', run: function (a) {
        jpSide(a, hd('取引のあと') + li(jp('証券保管振替機構', 'JASDEC', '株式の振替')) + li('日本の株券は 2009 年に電子的な振替に置き換わりました。') + li('日本国債は<b>日銀ネット</b>で決済されます。'));
        paint(a, JP_ALL, JP_MAP + ' cmtp-jp-side'); wires(a, JP_W, JP_W.join(' '));
      }, wait: 4400 },
      { line: jpn.at('h2', 'hrs', 'auc'), say: '東証は<b>9:00–11:30</b> と <b>12:30–15:30</b> の二つの立会で取引し、間に昼休みがあります。始値と終値は板寄せで決まり、その間は注文が連続して約定します。', run: function (a) {
        jpSide(a, hd('取引の一日') + li(jp('前場', 'zenba', 'morning session')) + li(jp('後場', 'goba', 'afternoon session')) + li(jp('板寄せ / ザラバ', 'itayose / zaraba', '板寄せ / 連続売買')) + li('大引けは 2024 年 11 月に 15:00 から 15:30 になりました。'));
        paint(a, JP_ALL, JP_MAP + ' ' + JP_D.join(' ') + ' ' + JP_TK.join(' ') + ' cmtp-jp-side'); wires(a, JP_W, JP_W.join(' '));
      }, wait: 4600 },
      { line: jpn.at('unit'), say: f('株は <b>{0}</b> 株単位で取引されます。{1} の株なら 1 単位で {2} かかるため、多くの会社がより小さな単元未満の取引を提供しています。', JP_UNIT, yen(JP_PX), yen(JP_COST)), run: function (a) {
        jpSide(a, hd('売買単位') + li(jp('売買単位', 'baibai tan\'i', 'trading unit')) + li('2018 年から、すべての上場株の単位は 100 株です。') + li('システムは単位の整数倍でない注文を拒否しなければなりません。'));
        paint(a, JP_ALL, JP_MAP + ' cmtp-jp-unit cmtp-jp-side'); wires(a, JP_W, JP_W.join(' '));
      }, wait: 4200 },
      { line: jpn.at('band'), say: f('各銘柄には前日終値を中心とした<b>値幅制限</b>もあり、値段ごとの表で決まります。値幅が {0} なら、{1} で引けた株は今日 {2} から {3} の間で取引できます。', JP_BAND, num(JP_CLOSE), num(JP_LO), num(JP_HI)), run: function (a) {
        jpSide(a, hd('値幅制限') + li(jp('値幅制限', 'nehaba seigen', 'daily price limit')) + li('上限に達するのが<b>ストップ高</b>、下限が<b>ストップ安</b>です。') + li('注文チェックは全銘柄の今日の値幅を知っている必要があります。'));
        paint(a, JP_ALL, JP_MAP + ' cmtp-jp-band cmtp-jp-bmk cmtp-jp-bl cmtp-jp-side'); wires(a, JP_W, JP_W.join(' '));
      }, wait: 4400 },
      { line: jpn.at('h3', 'seg'), say: '2022 年 4 月から、東証には<b>プライム</b>、<b>スタンダード</b>、<b>グロース</b>の三つの市場区分があり、それぞれ上場基準が違います。', run: function (a) {
        jpSide(a, hd('市場区分') + li('プライムは流通株式の多さと、より強いガバナンスを求めます。') + li('東証は上場会社に、株主にとっての企業価値を高めるよう働きかけてもいます。'));
        mark(a, JP_SG, '', 'cmtk-on');
        paint(a, JP_ALL, JP_MAP + ' ' + JP_SG.join(' ') + ' cmtp-jp-side'); wires(a, JP_W, JP_W.join(' '));
      }, wait: 4200 },
      { line: jpn.at('nisa'), say: '日本の家計は金融資産の約半分を<b>現金・預金</b>で持っています。2024 年に拡充された <b>NISA</b> 非課税口座は、その一部を投資に向けることを目指しています。', run: function (a) {
        jpSide(a, hd('個人投資家') + li('NISA 口座が増えると、小口の注文、アプリの利用者、毎月の積立が増えます。') + li('ネット証券は低い手数料やゼロ手数料で競っています。'));
        paint(a, JP_ALL, JP_MAP + ' cmtp-jp-hh cmtp-jp-nisa cmtp-jp-side'); wires(a, JP_W, JP_W.join(' '));
        a.flash('cmtp-jp-nisa');
      }, wait: 4200 },
      { line: jpn.at('reg'), say: '<b>金融庁</b>が金融商品取引法の下でルールを定め、<b>証券取引等監視委員会</b>が調査します。<b>日本証券業協会</b>は証券会社のルールを定め、<b>日本取引所自主規制法人</b>は上場と売買を監視します。', run: function (a) {
        jpSide(a, hd('ルールを定める機関') + li(jp('日本証券業協会', 'JSDA', 'securities dealers association')) + li(jp('日本取引所自主規制法人', '自主規制法人', 'exchange self-regulation')) + li('プロジェクトでは、機能ごとにどの機関のルールが当てはまるかを確認する必要があります。'));
        paint(a, JP_ALL, JP_MAP + ' cmtp-jp-reg cmtp-jp-side'); wires(a, JP_W, JP_W.join(' '));
        a.flash('cmtp-jp-jpxr');
      }, wait: 4200 },
      { line: jpn.at('h4', 'work'), say: '日本のプロジェクトでは細かいことが大事です。営業日のための<b>祝日カレンダー</b>、バッチの締め時刻、日本語で書かれた仕様書や報告書。', run: function (a) {
        jpSide(a, hd('プロジェクトのコツ') + li('T+2 は<b>日本の</b>営業日で数えます。海外の取引には相手国のカレンダーも必要です。') + li('詳細な仕様書と、各段階での正式な承認を想定しておきましょう。'));
        paint(a, JP_ALL, JP_MAP + ' ' + JP_D.join(' ') + ' ' + JP_TK.join(' ') + ' cmtp-jp-side cmtp-jp-moral'); wires(a, JP_W, JP_W.join(' '));
      }, wait: 4400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'fat-finger-incident': {
      facts: [['誤発注', '注文の数量や値段の入力ミス'], ['エラー勘定', '会社が自分のミスによるポジションを、顧客と分けて計上する場所'],
        ['キルスイッチ', '売買を止め、未約定の注文を一度に取り消す'], ['なぜなぜ分析', '直せる原因に行き着くまで「なぜ」を繰り返すこと'],
        ['責めない振り返り', '人を責めるのではなく、システムを直す障害後の振り返り'], ['ダブルチェック', '二人目が変更を確認して承認すること']],
      pitfalls: ['振り返りを「人的ミス」で止めること。人は必ずミスをする。なぜシステムがそれを通したかを問う。', '同じ移行で変わったすべてのリミットを確認せず、一つのリミットのような症状だけを直すこと。',
        '全体像がわかるまでコンプライアンスや取引所への連絡を待つこと。'],
      uses: ['トレーディング会社は障害記録を残し、一定以上の売買ミスはすべて振り返る。', 'システム移行のたびに、既知の正しい注文と誤った注文でリミット設定をテストする。'],
      interview: [{ q: '100 倍大きい注文が取引所に届きました。まず何をし、後で何をしますか?', a: 'まず封じ込めます。注文を止め、ポジションを把握し、必要な人に伝えます。次に落ち着いてポジションを回復します。後で責めない振り返りを根本原因まで行い、対策を担当者と期日付きで追跡します。' },
        { q: '「トレーダーがミスをした」がよくない根本原因なのはなぜですか?', a: 'システムの変更で直せないからです。役立つ問いは、人が必ずするミスをなぜ統制が捕まえられなかったかです。' }]
    },
    'us-t1-project': {
      facts: [['T+1', '約定の 1 営業日後に決済。米国株は 2024 年 5 月から'], ['アファーメーション', '決済を進められるよう、取引の内容を確認すること'],
        ['SSI', '標準決済指図:株と代金の受け渡し先'], ['配分', 'ブロック取引を、対象のファンドや口座に分けること'],
        ['不一致', '内容が合わず、手作業が必要な取引'], ['パレート分析', '原因を大きさ順に並べ、大事な少数を見つけること']],
      pitfalls: ['測る前にツールから始めること。基準がなければ、誰もプロジェクトの成果を証明できない。', '時差を忘れること。ニューヨークの約定日の期限は、東京では翌日の早朝。',
        '前後で KPI の定義を変えてしまい、結果が信頼できなくなること。'],
      uses: ['アジアの証券会社やカストディアンは、2023〜2024 年に米国取引の T+1 対応プロジェクトを行った。', '業務部門は毎月、原因別に不一致を追い、課題の優先順位を決める。'],
      interview: [{ q: '証券会社の決済不履行をどう減らしますか?', a: '原因別に不一致と不履行を測り、最大の原因(多くは決済指図と配分の遅れ)から直し、照合を自動化し、前後で同じ KPI を報告します。' },
        { q: '米国の T+1 は、なぜ米国の会社よりアジアの会社に大きな影響を与えたのですか?', a: '米国の約定日はアジアの早朝に終わるので、アジアのチームにとって照合と修正に使える時間は 1 営業日よりずっと大きく減ったからです。' }]
    },
    'japan-market-map': {
      facts: [['JPX', '日本取引所グループ:東証、大阪取引所、JSCC、自主規制法人'], ['JSCC', '日本証券クリアリング機構:清算機関'],
        ['JASDEC', '証券保管振替機構:株式の振替'], ['売買単位', 'すべての上場株で 100 株'],
        ['値幅制限', '前日終値を中心とした一日の値段の範囲。値段ごとの表で決まる'], ['プライム / スタンダード / グロース', '2022 年 4 月からの東証の市場区分']],
      pitfalls: ['日本の決済日に他国の営業日カレンダーを使うこと。', '注文チェックやテストデータで昼休みと値幅制限を忘れること。',
        '英語の要約をルールとして扱うこと。拘束力のあるルールはふつう日本語。'],
      uses: ['日本の証券会社の注文システムは、すべての注文で単位、値幅制限、取引時間を確認する。', '日本に参入する海外の会社は、各プロセスを対応する日本の機関とルールに対応付ける。'],
      interview: [{ q: '日本株の取引を注文から決済まで説明してください。', a: '投資家の注文は証券会社に届き、証券会社が東証に送ります。約定した取引は JSCC が清算機関として清算し、2 営業日後に JASDEC が振替で株を動かし、代金は決済銀行を通じて動きます。' },
        { q: '注文システムに日本特有のどんなチェックを加えますか?', a: '100 株単位、銘柄ごとの値幅制限、昼休みを含む取引時間、決済日のための日本の祝日です。' }]
    }
  });
})();
