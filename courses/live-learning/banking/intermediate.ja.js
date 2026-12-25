/* Banking track: Intermediate lessons (level 'mid').
 * Core processes, systems, data and KPIs: the loan lifecycle, core banking architecture (the track's sample
 * architecture diagram), payments and clearing, and a KPI dashboard.
 * Same conventions as core.js: notes lines found by key, every step paints its full end state, numbers from
 * fixed data with checks that throw, sentences with numbers built with f('text {0}', value).
 * People, companies and figures are fictional examples. General education, not financial advice.
 * CSS: kit classes bnk- in core.css; this level's ids and classes bnm- in intermediate.css. */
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
  var li = function (html, cls) { return '<div class="bnk-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };
  var moral = function (id, x, y, w, text) { return I(id, x, y, '<span>' + text + '</span>', { w: w, cls: 'moral bnk-moral hidden' }); };
  /* a Japanese term: kanji · reading · English */
  var jp = function (j, r, e) { return '<span class="bnk-jp">' + j + '</span> <span class="bnk-ro">' + r + '</span>' + (e ? ' <span class="bnk-en">· ' + e + '</span>' : ''); };
  /* notes panel: rows of [key, text]; N.code for the panel, N.at('k1', 'k2') -> [line indexes] */
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error('banking ' + name + ': notes key not found: ' + arguments[k]);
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

  /* ======================= 1. The loan lifecycle ======================= */
  var LN_P = 12000000, LN_BP = 240, LN_N = 60;             /* principal ¥, annual rate (bp), months */
  var LN_R = LN_BP / 10000 / 12;
  var LN_PMT = Math.round(LN_P * LN_R / (1 - Math.pow(1 + LN_R, -LN_N)));
  var LN_ROWS = (function () {
    var b = LN_P, out = [];
    for (var m = 1; m <= 3; m++) { var it = Math.round(b * LN_R), pr = LN_PMT - it; b -= pr; out.push([m, it, pr, b]); }
    return out;
  })();
  var LN_TINT = LN_PMT * LN_N - LN_P;
  /* scorecard: [factor, points, tone] */
  var LN_SC = [['業歴：8年', 25, 'blue'], ['債務償還カバー率：1.6倍', 30, 'green'], ['返済履歴に問題なし', 20, 'purple'], ['担保：設備', 10, 'amber']];
  var LN_SCORE = sum(LN_SC.map(function (r) { return r[1]; }));
  /* arrears buckets for Kaede Bank's whole loan book (¥ billion) */
  var LN_BK = [['正常', 600, 'green'], ['延滞1〜30日', 25, 'blue'], ['31〜60日', 10, 'amber'], ['61〜90日', 6, 'amber'], ['90日超', 9, 'red']];
  var LN_BOOK = sum(LN_BK.map(function (r) { return r[1]; }));
  var LN_NPL = (100 * LN_BK[4][1] / LN_BOOK).toFixed(1);
  if (LN_PMT !== 212440 || LN_ROWS[0][1] !== 24000 || LN_ROWS[0][3] !== 11811560 || LN_ROWS[2][3] !== 11433548 || LN_TINT !== 746400 ||
    LN_SCORE !== 85 || LN_BOOK !== 650 || LN_NPL !== '1.4') throw new Error('loan-lifecycle: data');
  var ln = notes('loan-lifecycle', [
    ['h1', '# 融資のライフサイクル'],
    ['flow', '申込 → 確認 → スコアリング → 承認 → 実行 → 返済'],
    ['b1', ''],
    ['h2', '# ひので製パン（架空）· 事業性融資'],
    ['ask', f('¥{0} · {1}か月 · 年{2}%', num(LN_P), LN_N, (LN_BP / 100).toFixed(1))],
    ['chk', '確認：本人確認、財務諸表、信用履歴'],
    ['sc', f('スコア {0} / 100 · 70以上 承認 · 50〜69 要審査 · 50未満 否決', LN_SCORE)],
    ['dis', '実行：借方 貸出金 / 貸方 顧客口座'],
    ['pmt', f('毎月の元利均等返済額 ¥{0}', num(LN_PMT))],
    ['b2', ''],
    ['h3', '# 返済が止まったら'],
    ['arr', '延滞区分：1〜30 · 31〜60 · 61〜90 · 90日超'],
    ['npl', f('90日超または返済見込みなし = 不良債権（{0}%）', LN_NPL)],
    ['col', '督促、条件変更、回収または償却'],
    ['b3', ''],
    ['jp', '# 融資 · 審査 · 延滞 · 不良債権']
  ]);
  var LN_ST = [['申込', 'gray'], ['確認', 'blue'], ['スコア', 'purple'], ['承認', 'green'], ['実行', 'green'], ['返済', 'blue'], ['延滞', 'red']];
  var LN_S = ids('bnm-ln-s', 7), LN_SW = ids('bnm-ln-sw', 6), LN_SL = ids('bnm-ln-sl', 4), LN_SB = ids('bnm-ln-sb', 4),
    LN_BL = ids('bnm-ln-bl', 5), LN_BB = ids('bnm-ln-bb', 5);
  var LN_ALL = LN_S.concat(LN_SL, LN_SB, LN_BL, LN_BB, ['bnm-ln-app', 'bnm-ln-tot', 'bnm-ln-bank', 'bnm-ln-cust', 'bnm-ln-tbl', 'bnm-ln-bh',
    'bnm-ln-npl', 'bnm-ln-nt', 'bnm-ln-moral']);
  var LN_PIPE = LN_S.join(' ') + ' bnm-ln-nt';
  var lnOn = function (a, k) { mark(a, LN_S, k < 0 ? [] : ['bnm-ln-s' + k], 'bnk-on'); };
  var lnTbl = function () {
    return hd(f('返済予定表 · 月額¥{0}', num(LN_PMT))) + '<div class="bnk-tbl"><table><tr><th>' + '月' + '</th><th class="n">' + '利息' +
      '</th><th class="n">' + '元金' + '</th><th class="n">' + '残高' + '</th></tr>' +
      LN_ROWS.map(function (r) { return '<tr><td>' + r[0] + '</td><td class="n">' + num(r[1]) + '</td><td class="n">' + num(r[2]) + '</td><td class="n">' + num(r[3]) + '</td></tr>'; }).join('') +
      '<tr><td>…</td><td class="n">…</td><td class="n">…</td><td class="n">…</td></tr><tr><td>' + LN_N + '</td><td></td><td></td><td class="n">0</td></tr></table></div>';
  };
  S.push({
    level: 'mid', id: 'loan-lifecycle', title: '融資のライフサイクル', pillar: '融資', file: 'loan-lifecycle.md',
    tag: '融資は<b>申込</b>から<b>審査判断</b>、返済へと進み、ときには<b>延滞</b>に陥ります。',
    code: ln.code,
    html: svg(range(6).map(function (k) { var x = 20 + k * 110 + 98; return wire('bnm-ln-sw' + k, 'M ' + x + ' 38 L ' + (x + 10) + ' 38', {}); }).join('')) +
      LN_ST.map(function (s, k) { return I('bnm-ln-s' + k, 20 + k * 110, 16, '<b>' + s[0] + '</b>', { w: 98, h: 44, cls: 'bnk-box ' + s[1] + ' hidden' }); }).join('') +
      I('bnm-ln-app', 20, 84, hd('申込') + li('<b>ひので製パン</b>、家族経営のパン屋、業歴8年') +
        li(f('新しいオーブンラインのため<b>¥{0}</b>を{1}か月で借りたいと申し込みます', num(LN_P), LN_N)), { w: 460, cls: 'card gray hidden' }) +
      LN_SC.map(function (r, k) {
        return I('bnm-ln-sl' + k, 0, 92 + k * 38, r[0], { w: 220, h: 30, cls: 'bnk-blab hidden' }) +
          I('bnm-ln-sb' + k, 230, 92 + k * 38, '<span>' + r[1] + '</span>', { w: r[1] * 7, h: 30, cls: 'bnk-bar ' + r[2] + ' hidden' });
      }).join('') +
      I('bnm-ln-tot', 20, 252, '', { w: 460, cls: 'bnk-tag green hidden' }) +
      I('bnm-ln-bank', 20, 100, '<b>かえで銀行</b><small>融資口座を開設</small>', { w: 150, h: 60, cls: 'bnk-box purple hidden' }) +
      I('bnm-ln-cust', 330, 100, '<b>ひので製パン</b><small>当座預金</small>', { w: 150, h: 60, cls: 'bnk-box blue hidden' }) +
      I('bnm-ln-tbl', 20, 84, '', { w: 460, cls: 'card blue hidden' }) +
      I('bnm-ln-bh', 20, 76, f('かえで銀行の貸出金 延滞日数別 · 合計{0}（10億円）', LN_BOOK), { w: 460, cls: 'bnk-cap hidden' }) +
      LN_BK.map(function (r, k) {
        return I('bnm-ln-bl' + k, 0, 104 + k * 40, r[0], { w: 130, h: 32, cls: 'bnk-blab hidden' }) +
          I('bnm-ln-bb' + k, 140, 104 + k * 40, '<span>' + r[1] + '</span>', { w: Math.max(40, Math.round(r[1] * 0.5)), h: 32, cls: 'bnk-bar ' + r[2] + ' hidden' });
      }).join('') +
      I('bnm-ln-npl', 20, 320, '<small>不良債権比率</small><b>' + LN_NPL + '%</b><i>' + f('{0} ÷ {1}', LN_BK[4][1], LN_BOOK) + '</i>', { w: 220, cls: 'bnk-kpi red hidden' }) +
      I('bnm-ln-nt', 506, 84, '', { w: 274, cls: 'card gray bnk-side hidden' }) +
      moral('bnm-ln-moral', 0, 404, 800, '慎重に貸し、すべての返済を見守り、延滞には早めに対処する'),
    steps: [
      { line: ln.at('h1', 'flow', 'h2', 'ask'), say: f('ひので製パンが<b>¥{0}</b>の融資を申し込みます。どの融資も同じライフサイクルをたどります。', num(LN_P)), run: function (a) {
        lnOn(a, 0);
        a.text('bnm-ln-nt', hd('申込') + li('支店、担当営業、またはオンラインで申し込みます。') + li('銀行は資金使途、金額、期間、書類を受け取ります。'));
        paint(a, LN_ALL, LN_PIPE + ' bnm-ln-app');
        wires(a, LN_SW, LN_SW.join(' '));
      }, wait: 3600 },
      { line: ln.at('chk'), say: '<b>確認</b>：顧客の本人確認（KYC）を行い、3年分の決算書を読み、過去の返済記録を確認します。', run: function (a) {
        lnOn(a, 1);
        a.text('bnm-ln-nt', hd('確認') + li('<b>KYC</b>：本人確認、所有者、事業目的。') + li('<b>財務</b>：売上、利益、既存の借入。') +
          li('日本では多くの中小企業向け融資に、公的な<b>信用保証協会</b>（信用保証協会）の保証も付きます。'));
        paint(a, LN_ALL, LN_PIPE + ' bnm-ln-app');
        wires(a, LN_SW, LN_SW.join(' '));
      }, wait: 4000 },
      { line: ln.at('sc'), say: f('<b>スコアカード</b>が事実を点数に変えます：100点中<b>{0}</b>点で、承認の範囲です。', LN_SCORE), run: function (a) {
        lnOn(a, 2);
        a.text('bnm-ln-tot', f('スコア {0} / 100 → 承認範囲（70以上）', LN_SCORE));
        a.text('bnm-ln-nt', hd('スコア') + li('各要素が点数を加え、基準点によって承認、担当者審査、否決が決まります。') +
          li('スコアカードにより、判断が一貫して説明可能になります。この重みは例示です。'));
        paint(a, LN_ALL, LN_PIPE + ' ' + LN_SL.concat(LN_SB).join(' ') + ' bnm-ln-tot');
        wires(a, LN_SW, LN_SW.join(' '));
      }, wait: 4000 },
      { line: ln.at('sc'), say: '十分な<b>決裁権限</b>を持つ人が、金利・期間・担保・報告義務などの条件付きで承認します。', run: function (a) {
        lnOn(a, 3);
        a.text('bnm-ln-tot', f('スコア {0} / 100 → 承認範囲（70以上）', LN_SCORE));
        a.text('bnm-ln-nt', hd('承認') + li('少額の融資は支店長、大口は本部の審査委員会が決裁します。') +
          li('判断とその理由は監査のために記録されます。'));
        paint(a, LN_ALL, LN_PIPE + ' ' + LN_SL.concat(LN_SB).join(' ') + ' bnm-ln-tot');
        wires(a, LN_SW, LN_SW.join(' '));
        a.flash('bnm-ln-s3');
      }, wait: 3800 },
      { line: ln.at('dis'), say: f('<b>実行</b>：勘定系システムが融資口座を開設し、¥{0}をパン屋の当座預金に入金します。', num(LN_P)), run: function (a) {
        lnOn(a, 4);
        a.text('bnm-ln-nt', hd('実行') + li('<b>貸出金</b>（銀行の資産）を借方に、顧客の<b>預金</b>（負債）を貸方に記帳します。') +
          li('お金は通常すぐに引き出され、オーブンの納入業者に支払われます。'));
        paint(a, LN_ALL, LN_PIPE + ' bnm-ln-bank bnm-ln-cust');
        wires(a, LN_SW, LN_SW.join(' '));
        a.send('bnm-ln-bank', 'bnm-ln-cust', f('¥{0}', num(LN_P)));
      }, wait: 3800 },
      { line: ln.at('pmt'), say: f('<b>返済</b>：毎月¥{0}。初めのうちはほとんどが利息で、元金の割合が毎月増えていきます。利息の総額：¥{1}。', num(LN_PMT), num(LN_TINT)), run: function (a) {
        lnOn(a, 5);
        a.text('bnm-ln-tbl', lnTbl());
        a.text('bnm-ln-nt', hd('返済') + li(f('1か月目の利息：¥{0} × {1}% ÷ 12 = ¥{2}', num(LN_P), (LN_BP / 100).toFixed(1), num(LN_ROWS[0][1]))) +
          li('勘定系システムが口座振替で毎月の返済を回収し、利息と元金に振り分けます。'));
        paint(a, LN_ALL, LN_PIPE + ' bnm-ln-tbl');
        wires(a, LN_SW, LN_SW.join(' '));
      }, wait: 4200 },
      { line: ln.at('h3', 'arr'), say: '貸出全体では、一部の返済が遅れます。貸出は<b>延滞日数</b>によって延滞区分に分けられます。', run: function (a) {
        lnOn(a, 6);
        a.text('bnm-ln-nt', hd('延滞') + li('返済が1回遅れると、貸出は<b>正常</b>から<b>1〜30日</b>に移ります。') +
          li('遅れた借り手の多くは追いつきますが、後の区分ほど損失に終わる可能性が高くなります。'));
        paint(a, LN_ALL, LN_PIPE + ' bnm-ln-bh ' + LN_BL.concat(LN_BB).join(' '));
        wires(a, LN_SW, LN_SW.join(' '));
      }, wait: 4000 },
      { line: ln.at('npl'), say: f('<b>90日超</b>延滞（または返済見込みなし）の貸出は<b>不良債権</b>です：{1}のうち{0}、不良債権比率は<b>{2}%</b>です。', LN_BK[4][1], LN_BOOK, LN_NPL), run: function (a) {
        lnOn(a, 6);
        a.text('bnm-ln-nt', hd('不良債権') + li('90日という線は、国際的に一般的な定義です。') +
          li('日本の開示区分では、90日延滞に至っていなくても返済見込みがないと判断された債務者も含めます。'));
        paint(a, LN_ALL, LN_PIPE + ' bnm-ln-bh ' + LN_BL.concat(LN_BB).join(' ') + ' bnm-ln-npl');
        wires(a, LN_SW, LN_SW.join(' '));
        a.flash('bnm-ln-bb4');
      }, wait: 4200 },
      { line: ln.at('col', 'jp'), say: '次に<b>回収</b>：督促、新しい返済計画、担保の売却、または償却。日本語では融資、審査、延滞、不良債権。', run: function (a) {
        lnOn(a, -1);
        a.text('bnm-ln-nt', hd('日本語では') + li(jp('融資', 'yuushi', 'lending')) + li(jp('審査', 'shinsa', 'credit review')) +
          li(jp('延滞', 'entai', 'arrears')) + li(jp('不良債権', 'furyou saiken', 'non-performing loan')));
        paint(a, LN_ALL, LN_PIPE + ' bnm-ln-bh ' + LN_BL.concat(LN_BB).join(' ') + ' bnm-ln-npl bnm-ln-moral');
        wires(a, LN_SW, LN_SW.join(' '));
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. Core banking systems (sample architecture) ======================= */
  var CB_CH = [['支店', 'gray'], ['ATM', 'gray'], ['インターネット・アプリ', 'blue'], ['パートナーAPI', 'purple']];
  var CB_CO = [['CIF', '顧客'], ['預金', '口座'], ['貸出金', '返済予定'], ['GL', '元帳']];
  var CB_SU = [['決済ハブ', 'purple'], ['カード', 'blue'], ['AMLモニタリング', 'red'], ['CRM', 'green']];
  var CB_DA = [['データウェアハウス', 'amber'], ['規制当局向け報告', 'amber']];
  var CB_EOD = ['利息の経過計上', '手数料・料金の記帳', 'GLの更新', '取引明細・帳票', '営業日の切替'];
  if (CB_CH.length !== 4 || CB_CO.length !== 4 || CB_SU.length !== 4 || CB_EOD.length !== 5) throw new Error('core-banking-architecture: data');
  var cb = notes('core-banking-architecture', [
    ['h1', '# 勘定系：記録の正本となるシステム'],
    ['ch', 'チャネル：支店、ATM、インターネット・アプリ、パートナーAPI'],
    ['int', '連携基盤：APIゲートウェイ、ESB、メッセージキュー'],
    ['core', '勘定系：CIF、預金、貸出、総勘定元帳'],
    ['sur', '周辺：決済ハブ、カード、AML、CRM'],
    ['dat', 'データ：データウェアハウス、規制当局向け報告'],
    ['b1', ''],
    ['h2', '# 2つのリズム'],
    ['on', 'オンライン（日中）：各取引をリアルタイムで記帳'],
    ['eod', '日末バッチ：利息、手数料、GL、取引明細'],
    ['b2', ''],
    ['h3', '# 日本でのシステム名'],
    ['jk', '勘定系 kanjoukei · 中核の勘定処理'],
    ['jt', '対外系 taigaikei · 外部接続（全銀、カード）'],
    ['jj', '情報系 jouhoukei · データと分析'],
    ['jc', 'チャネル系 · channels']
  ]);
  var CB_C = ids('bnm-cb-c', 4), CB_K = ids('bnm-cb-k', 4), CB_U = ids('bnm-cb-u', 4), CB_D = ids('bnm-cb-d', 2), CB_W = ids('bnm-cb-w', 6);
  var CB_ALL = CB_C.concat(CB_K, CB_U, CB_D, ['bnm-cb-gw', 'bnm-cb-core', 'bnm-cb-eod', 'bnm-cb-mode', 'bnm-cb-nt', 'bnm-cb-moral',
    'bnm-cb-l0', 'bnm-cb-l1', 'bnm-cb-l2', 'bnm-cb-l3']);
  var CB_LBL = 'bnm-cb-l0 bnm-cb-l1 bnm-cb-l2 bnm-cb-l3';
  var cbLabels = function (a, jpOn) {
    a.text('bnm-cb-l0', jpOn ? 'チャネル系' : 'チャネル');
    a.text('bnm-cb-l1', jpOn ? '勘定系' : '勘定系');
    a.text('bnm-cb-l2', jpOn ? '対外系 · 周辺系' : '周辺システム');
    a.text('bnm-cb-l3', jpOn ? '情報系' : 'データ');
  };
  S.push({
    level: 'mid', id: 'core-banking-architecture', title: '勘定系システム', pillar: 'システム', file: 'architecture.md',
    tag: '<b>勘定系システム</b>はすべての口座と残高を保持し、チャネルや他のシステムは<b>連携基盤</b>を通じてつながります。',
    code: cb.code,
    html: svg(
      wire('bnm-cb-w0', 'M 130 160 L 156 160', {}) + wire('bnm-cb-w1', 'M 256 160 L 286 160', {}) +
      wire('bnm-cb-w2', 'M 486 96 L 526 96', {}) + wire('bnm-cb-w3', 'M 486 150 L 526 150', {}) +
      wire('bnm-cb-w4', 'M 486 204 L 526 204', {}) + wire('bnm-cb-w5', 'M 386 256 L 386 284', { cls: 'dashed' })) +
      I('bnm-cb-l0', 16, 36, '', { w: 120, cls: 'bnk-cap bnk-c hidden' }) +
      CB_CH.map(function (c, k) { return I('bnm-cb-c' + k, 16, 64 + k * 50, '<b>' + c[0] + '</b>', { w: 114, h: 40, cls: 'bnk-box ' + c[1] + ' hidden' }); }).join('') +
      I('bnm-cb-gw', 158, 64, '<b>連携基盤</b><small>APIゲートウェイ · ESB · キュー</small>', { w: 96, h: 190, cls: 'bnk-box blue hidden' }) +
      I('bnm-cb-l1', 288, 36, '', { w: 198, cls: 'bnk-cap bnk-c hidden' }) +
      I('bnm-cb-core', 288, 64, '', { w: 198, h: 190, cls: 'bnm-region hidden' }) +
      CB_CO.map(function (c, k) {
        return I('bnm-cb-k' + k, 298 + (k % 2) * 92, 76 + Math.floor(k / 2) * 88, '<b>' + c[0] + '</b><small>' + c[1] + '</small>', { w: 86, h: 76, cls: 'bnk-box green hidden' });
      }).join('') +
      I('bnm-cb-l2', 528, 36, '', { w: 252, cls: 'bnk-cap bnk-c hidden' }) +
      CB_SU.map(function (c, k) {
        return I('bnm-cb-u' + k, 528 + (k % 2) * 128, 64 + Math.floor(k / 2) * 72, '<b>' + c[0] + '</b>', { w: 122, h: 62, cls: 'bnk-box ' + c[1] + ' hidden' });
      }).join('') +
      I('bnm-cb-l3', 288, 262, '', { w: 198, cls: 'bnk-cap bnk-c hidden' }) +
      CB_D.map(function (id, k) { return I(id, 288 + k * 102, 286, '<b>' + CB_DA[k][0] + '</b>', { w: 96, h: 46, cls: 'bnk-box amber hidden' }); }).join('') +
      I('bnm-cb-mode', 528, 210, '', { w: 252, cls: 'bnk-tag hidden' }) +
      I('bnm-cb-eod', 528, 104, '', { w: 252, cls: 'card amber hidden' }) +
      I('bnm-cb-nt', 16, 346, '', { w: 764, cls: 'card gray bnk-side bnm-wide hidden' }) +
      moral('bnm-cb-moral', 0, 404, 800, '記録の正本はひとつ、周りに多くのシステム'),
    steps: [
      { line: cb.at('h1', 'ch'), say: '顧客は<b>チャネル</b>を通じて銀行にアクセスします：支店、ATM、アプリ、パートナーAPI。', run: function (a) {
        cbLabels(a, false);
        a.text('bnm-cb-nt', li('チャネルは顧客から見える部分です。チャネル自体は<b>残高を持たず</b>、すべての要求は勘定系に届きます。'));
        paint(a, CB_ALL, CB_C.join(' ') + ' bnm-cb-l0 bnm-cb-nt');
        wires(a, CB_W, '');
      }, wait: 3400 },
      { line: cb.at('int'), say: '<b>連携基盤</b>（APIゲートウェイ、ESB、メッセージキュー）が、すべての要求をチェックし、振り分け、変換します。', run: function (a) {
        cbLabels(a, false);
        a.text('bnm-cb-nt', li('多くの新しいチャネルから古い勘定系を守ります：認証、流量制限、形式変換、ログ記録。'));
        paint(a, CB_ALL, CB_C.join(' ') + ' bnm-cb-l0 bnm-cb-gw bnm-cb-nt');
        wires(a, CB_W, 'bnm-cb-w0');
        a.send('bnm-cb-c2', 'bnm-cb-gw', '要求');
      }, wait: 3600 },
      { line: cb.at('core'), say: '<b>勘定系</b>は記録の正本です：顧客情報（CIF）、預金・融資口座、総勘定元帳。', run: function (a) {
        cbLabels(a, false);
        a.text('bnm-cb-nt', li('勘定系の多くは数十年前のメインフレームCOBOLシステムで、非常に信頼性が高い一方、変更は非常に困難です。'));
        paint(a, CB_ALL, CB_C.join(' ') + ' bnm-cb-l0 bnm-cb-gw bnm-cb-l1 bnm-cb-core ' + CB_K.join(' ') + ' bnm-cb-nt');
        wires(a, CB_W, 'bnm-cb-w0 bnm-cb-w1');
        a.send('bnm-cb-gw', 'bnm-cb-k1', '記帳');
        a.later(700, function () { a.send('bnm-cb-k1', 'bnm-cb-k3', 'GL'); });
      }, wait: 4000 },
      { line: cb.at('sur'), say: '勘定系の周りには専門システムがあります：清算ネットワークにつながる<b>決済ハブ</b>、カード、<b>AMLモニタリング</b>、CRM。', run: function (a) {
        cbLabels(a, false);
        a.text('bnm-cb-nt', li('それぞれがインターフェースでつながります。1件の振込が、アプリ、ゲートウェイ、勘定系、決済ハブ、AMLチェックを通ることもあります。'));
        paint(a, CB_ALL, CB_C.join(' ') + ' bnm-cb-l0 bnm-cb-gw bnm-cb-l1 bnm-cb-core ' + CB_K.join(' ') + ' bnm-cb-l2 ' + CB_U.join(' ') + ' bnm-cb-nt');
        wires(a, CB_W, 'bnm-cb-w0 bnm-cb-w1 bnm-cb-w2 bnm-cb-w3 bnm-cb-w4');
        a.send('bnm-cb-core', 'bnm-cb-u0', '振込');
      }, wait: 4000 },
      { line: cb.at('h2', 'on'), say: '日中、勘定系は<b>オンライン</b>で動きます：出金や振込は即座に記帳されるので、残高は常に最新です。', run: function (a) {
        cbLabels(a, false);
        a.text('bnm-cb-mode', '☀ オンライン · リアルタイム記帳');
        a.move('bnm-cb-mode', 528, 210);
        tone(a, 'bnm-cb-mode', 'blue');
        a.text('bnm-cb-nt', li('オンライン処理には極めて高い可用性が必要です。停止すればATM、振込、アプリが一斉に止まります。'));
        paint(a, CB_ALL, CB_C.join(' ') + ' bnm-cb-l0 bnm-cb-gw bnm-cb-l1 bnm-cb-core ' + CB_K.join(' ') + ' bnm-cb-l2 bnm-cb-u0 bnm-cb-u1 bnm-cb-mode bnm-cb-nt');
        wires(a, CB_W, 'bnm-cb-w0 bnm-cb-w1 bnm-cb-w2');
        a.send('bnm-cb-c1', 'bnm-cb-gw', '¥');
      }, wait: 3800 },
      { line: cb.at('eod'), say: '夜間には<b>日末バッチ</b>が動きます：利息、手数料、元帳の更新、取引明細、そして営業日の切替。', run: function (a) {
        cbLabels(a, false);
        a.text('bnm-cb-mode', '☾ 日末バッチ');
        a.move('bnm-cb-mode', 528, 64);
        tone(a, 'bnm-cb-mode', 'amber');
        a.text('bnm-cb-eod', CB_EOD.map(function (t, k) { return '<div class="bnm-eodl">' + (k + 1) + '. ' + t + '</div>'; }).join(''));
        a.text('bnm-cb-nt', li('バッチが延びると、翌朝のサービス開始が遅れることがあります。バッチウィンドウは厳しく監視されます。'));
        paint(a, CB_ALL, CB_C.join(' ') + ' bnm-cb-l0 bnm-cb-gw bnm-cb-l1 bnm-cb-core ' + CB_K.join(' ') + ' bnm-cb-mode bnm-cb-eod bnm-cb-nt');
        wires(a, CB_W, 'bnm-cb-w0 bnm-cb-w1');
      }, wait: 4200 },
      { line: cb.at('dat'), say: 'バッチの出力は<b>データウェアハウス</b>と<b>規制当局向け報告</b>に送られ、勘定系を遅くすることなく分析が行われます。', run: function (a) {
        cbLabels(a, false);
        a.text('bnm-cb-nt', li('規制当局への報告、リスクモデル、ダッシュボードはすべて、稼働中の勘定系ではなくこのデータのコピーを読みます。'));
        paint(a, CB_ALL, CB_C.join(' ') + ' bnm-cb-l0 bnm-cb-gw bnm-cb-l1 bnm-cb-core ' + CB_K.join(' ') + ' bnm-cb-l2 ' + CB_U.join(' ') + ' bnm-cb-l3 ' + CB_D.join(' ') + ' bnm-cb-nt');
        wires(a, CB_W, CB_W.join(' '));
        a.send('bnm-cb-core', 'bnm-cb-d0', '抽出');
      }, wait: 4000 },
      { line: cb.at('h3', 'jk', 'jt', 'jj', 'jc'), say: '日本の銀行はこれらの層に名前を付けています：中核は<b>勘定系</b>、外部接続は<b>対外系</b>、データは<b>情報系</b>、チャネルはチャネル系です。', run: function (a) {
        cbLabels(a, true);
        a.text('bnm-cb-nt', li('これらの用語は、提案書からテスト計画まで、日本の銀行ITプロジェクトのあらゆる場面で耳にします。'));
        paint(a, CB_ALL, CB_C.join(' ') + ' bnm-cb-l0 bnm-cb-gw bnm-cb-l1 bnm-cb-core ' + CB_K.join(' ') + ' bnm-cb-l2 ' + CB_U.join(' ') + ' bnm-cb-l3 ' + CB_D.join(' ') + ' bnm-cb-nt');
        wires(a, CB_W, CB_W.join(' '));
      }, wait: 4200 },
      { line: cb.at('h1', 'core'), say: '勘定系は唯一の<b>記録の正本</b>です。他のすべてはそこから読み取るか、そこへ記帳を送ります。', run: function (a) {
        cbLabels(a, false);
        paint(a, CB_ALL, CB_C.join(' ') + ' bnm-cb-l0 bnm-cb-gw bnm-cb-l1 bnm-cb-core ' + CB_K.join(' ') + ' bnm-cb-l2 ' + CB_U.join(' ') + ' bnm-cb-l3 ' + CB_D.join(' ') + ' bnm-cb-moral');
        wires(a, CB_W, CB_W.join(' '));
        a.flash('bnm-cb-core');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Payments and clearing ======================= */
  var PC_AMT = 80000;
  /* the day's interbank payments, ¥ million: [from, to, amount]; banks 0 Kaede, 1 Minato, 2 Hikari */
  var PC_BANKS = ['かえで銀行', 'みなと銀行', 'ひかり銀行'];
  var PC_FL = [[0, 1, 500], [1, 0, 300], [0, 2, 200], [2, 0, 350], [1, 2, 400], [2, 1, 150]];
  var PC_GROSS = sum(PC_FL.map(function (r) { return r[2]; }));
  var PC_NET = range(3).map(function (b) { return sum(PC_FL.map(function (r) { return (r[1] === b ? r[2] : 0) - (r[0] === b ? r[2] : 0); })); });
  var PC_IN0 = sum(PC_FL.map(function (r) { return r[1] === 0 ? r[2] : 0; })), PC_OUT0 = sum(PC_FL.map(function (r) { return r[0] === 0 ? r[2] : 0; }));
  var PC_MOVED = sum(PC_NET.filter(function (v) { return v > 0; }));
  var PC_SAVE = Math.round(100 * (1 - PC_MOVED / PC_GROSS));
  if (PC_GROSS !== 1900 || PC_NET[0] !== -50 || PC_NET[1] !== -50 || PC_NET[2] !== 100 || sum(PC_NET) !== 0 || PC_MOVED !== 100 || PC_IN0 !== 650 || PC_OUT0 !== 700 || PC_SAVE !== 95) throw new Error('payments-and-clearing: data');
  var pc = notes('payments-and-clearing', [
    ['h1', '# 国内振込'],
    ['s1', f('伊藤さん（かえで銀行）が山田さん（みなと銀行）に¥{0}を送金', num(PC_AMT))],
    ['s2', '1. かえで銀行が伊藤さんの口座から引き落とし'],
    ['s3', '2. 清算システムを通じて電文が送られる'],
    ['s4', '3. みなと銀行が山田さんに入金、通常は数秒以内'],
    ['s5', '4. 後で銀行同士が決済する'],
    ['b1', ''],
    ['h2', '# 清算と決済'],
    ['clr', '清算：支払電文を交換し照合する'],
    ['set', '決済：中央銀行の口座間で銀行同士の資金を動かす'],
    ['net', f('ネッティング：総額 {0} → 純額 {1}（百万円）、{2}%削減', num(PC_GROSS), PC_MOVED, PC_SAVE)],
    ['b2', ''],
    ['h3', '# 2つの決済方式'],
    ['dns', '時点ネット決済：流動性は少なくて済むが、決済までリスクが残る'],
    ['rtgs', 'RTGS：1件ずつ即時決済、より多くの資金が必要'],
    ['b3', ''],
    ['h4', '# 日本では'],
    ['zg', '全銀システム Zengin：国内の銀行間振込'],
    ['boj', '日銀ネット BOJ-NET：日銀当座預金での決済'],
    ['mt', 'モアタイム More Time（2018年）：参加行で24時間365日']
  ]);
  var PC_POS = [[20, 40], [330, 40], [175, 150]];
  var PC_B = ids('bnm-pc-b', 3), PC_NT = ids('bnm-pc-n', 3);
  var PC_ALL = PC_B.concat(PC_NT, ['bnm-pc-ito', 'bnm-pc-yam', 'bnm-pc-clr', 'bnm-pc-boj', 'bnm-pc-owe', 'bnm-pc-tbl', 'bnm-pc-side', 'bnm-pc-moral']);
  var PC_W = ['bnm-pc-w0', 'bnm-pc-w1', 'bnm-pc-w2', 'bnm-pc-w3', 'bnm-pc-w4'];
  var pcBank = function (a, k, sub, t) { a.text('bnm-pc-b' + k, '<b>' + PC_BANKS[k] + '</b><small>' + sub + '</small>'); tone(a, 'bnm-pc-b' + k, t); };
  var pcBanks2 = function (a, s0, s1) { pcBank(a, 0, s0, 'blue'); pcBank(a, 1, s1, 'green'); };
  var pcTbl = function () {
    return hd('本日の3行間の支払（百万円）') + '<div class="bnk-tbl"><table><tr><th>' + '送金元' + '</th><th>' + '送金先' + '</th><th class="n">' + '金額' + '</th></tr>' +
      PC_FL.map(function (r) { return '<tr><td>' + PC_BANKS[r[0]] + '</td><td>' + PC_BANKS[r[1]] + '</td><td class="n">' + r[2] + '</td></tr>'; }).join('') +
      '<tr class="bnk-hl"><td colspan="2">' + '総額' + '</td><td class="n">' + num(PC_GROSS) + '</td></tr></table></div>';
  };
  var pcNet = function (a) {
    PC_NET.forEach(function (v, k) {
      a.text('bnm-pc-n' + k, f('{0}: {1}', PC_BANKS[k], (v > 0 ? '+' : '') + v));
      tone(a, 'bnm-pc-n' + k, v > 0 ? 'green' : 'red');
    });
  };
  S.push({
    level: 'mid', id: 'payments-and-clearing', title: '決済と清算', pillar: '決済', file: 'payments.md',
    tag: '振込は数秒で届きますが、<b>銀行同士の決済</b>は後で、多くは1つの<b>純額</b>で行われます。',
    code: pc.code,
    html: svg(wire('bnm-pc-w0', 'M 170 100 L 222 150', {}) + wire('bnm-pc-w1', 'M 278 150 L 330 100', {}) +
      wire('bnm-pc-w2', 'M 250 210 L 250 262', { cls: 'dashed' }) + wire('bnm-pc-w3', 'M 95 104 L 95 286', { cls: 'dashed' }) +
      wire('bnm-pc-w4', 'M 405 104 L 405 286', { cls: 'dashed' })) +
      PC_B.map(function (id, k) { return I(id, PC_POS[k][0], PC_POS[k][1], '', { w: 150, h: 60, cls: 'bnk-box hidden' }); }).join('') +
      I('bnm-pc-ito', 20, 0, '👤 伊藤', { w: 150, cls: 'bnk-tag blue hidden' }) +
      I('bnm-pc-yam', 330, 0, '👤 山田', { w: 150, cls: 'bnk-tag green hidden' }) +
      I('bnm-pc-clr', 175, 150, '<b>清算</b><small>全銀システム</small>', { w: 150, h: 60, cls: 'bnk-box purple hidden' }) +
      I('bnm-pc-boj', 20, 290, '<b>日銀当座預金</b><small>日本銀行</small>', { w: 460, h: 56, cls: 'bnk-box amber hidden' }) +
      I('bnm-pc-owe', 120, 226, '', { w: 260, cls: 'bnk-tag red hidden' }) +
      I('bnm-pc-tbl', 20, 40, '', { w: 460, cls: 'card gray hidden' }) +
      PC_NT.map(function (id, k) { return I(id, 20 + k * 158, 360, '', { w: 146, cls: 'bnk-tag hidden' }); }).join('') +
      I('bnm-pc-side', 506, 40, '', { w: 274, cls: 'card gray bnk-side hidden' }) +
      moral('bnm-pc-moral', 0, 404, 800, '顧客には数秒、銀行は純額で決済'),
    steps: [
      { line: pc.at('h1', 's1', 's2'), say: f('伊藤さんがかえで銀行からみなと銀行の山田さんへ<b>¥{0}</b>を送金します。まずかえで銀行が残高を確認し、伊藤さんの口座から<b>引き落とし</b>ます。', num(PC_AMT)), run: function (a) {
        pcBanks2(a, f('伊藤 −¥{0}', num(PC_AMT)), '待機中');
        a.text('bnm-pc-side', hd('1 · 引き落とし') + li('かえで銀行は残高、限度額、不正検知ルールを確認し、勘定系で引き落としを記帳します。'));
        paint(a, PC_ALL, 'bnm-pc-b0 bnm-pc-b1 bnm-pc-ito bnm-pc-yam bnm-pc-side');
        wires(a, PC_W, '');
        a.send('bnm-pc-ito', 'bnm-pc-b0', f('¥{0}', num(PC_AMT)));
      }, wait: 3800 },
      { line: pc.at('s3', 'clr'), say: 'かえで銀行は<b>清算システム</b>に支払電文を送り、清算システムはそれをチェックしてみなと銀行に渡します。', run: function (a) {
        pcBanks2(a, f('伊藤 −¥{0}', num(PC_AMT)), '電文を受信');
        a.text('bnm-pc-side', hd('2 · 清算') + li('<b>清算</b> = 銀行間で支払電文を交換し照合すること。') +
          li('日本では、銀行間の国内振込は<b>全銀システム</b>（全銀システム）を通ります。'));
        paint(a, PC_ALL, 'bnm-pc-b0 bnm-pc-b1 bnm-pc-ito bnm-pc-yam bnm-pc-clr bnm-pc-side');
        wires(a, PC_W, 'bnm-pc-w0 bnm-pc-w1');
        a.send('bnm-pc-b0', 'bnm-pc-clr', '電文');
        a.later(700, function () { a.send('bnm-pc-clr', 'bnm-pc-b1', '電文'); });
      }, wait: 4000 },
      { line: pc.at('s4'), say: f('みなと銀行はすぐに山田さんの口座に<b>入金</b>します。銀行間ではまだお金が動いていませんが、山田さんは¥{0}をすぐに使えます。', num(PC_AMT)), run: function (a) {
        pcBanks2(a, f('伊藤 −¥{0}', num(PC_AMT)), f('山田 +¥{0}', num(PC_AMT)));
        a.text('bnm-pc-side', hd('3 · 入金') + li('顧客の体験はここで終わり：お金は数秒で届きます。') +
          li('みなと銀行は、かえで銀行が後で支払うことを信頼しています。'));
        paint(a, PC_ALL, 'bnm-pc-b0 bnm-pc-b1 bnm-pc-ito bnm-pc-yam bnm-pc-clr bnm-pc-side');
        wires(a, PC_W, 'bnm-pc-w0 bnm-pc-w1');
        a.send('bnm-pc-b1', 'bnm-pc-yam', f('¥{0}', num(PC_AMT)));
      }, wait: 3800 },
      { line: pc.at('s5', 'set'), say: '<b>決済</b>とは、かえで銀行が<b>中央銀行</b>にある両行の口座間で資金を動かし、実際にみなと銀行へ支払うことです。', run: function (a) {
        pcBanks2(a, f('伊藤 −¥{0}', num(PC_AMT)), f('山田 +¥{0}', num(PC_AMT)));
        a.text('bnm-pc-owe', f('かえで銀行はみなと銀行に¥{0}の支払義務', num(PC_AMT)));
        a.text('bnm-pc-side', hd('4 · 決済') + li('顧客が銀行に口座を持つように、銀行は中央銀行に<b>当座預金</b>を持っています。') +
          li('決済までの間、受取側の銀行は送金側に対して小さな信用リスクを負います。'));
        paint(a, PC_ALL, 'bnm-pc-b0 bnm-pc-b1 bnm-pc-ito bnm-pc-yam bnm-pc-clr bnm-pc-boj bnm-pc-owe bnm-pc-side');
        wires(a, PC_W, 'bnm-pc-w0 bnm-pc-w1 bnm-pc-w3 bnm-pc-w4');
      }, wait: 4000 },
      { line: pc.at('h2', 'clr'), say: f('1日のうちに数千件の支払が双方向に流れます。ここでの3行間では総額<b>{0}</b>（百万円）になります。', num(PC_GROSS)), run: function (a) {
        a.text('bnm-pc-tbl', pcTbl());
        a.text('bnm-pc-side', hd('総額のフロー') + li('1件ずつ支払うと、日中に中央銀行の口座に多額の資金が必要になります。'));
        paint(a, PC_ALL, 'bnm-pc-tbl bnm-pc-side');
        wires(a, PC_W, '');
      }, wait: 3800 },
      { line: pc.at('net'), say: f('<b>ネッティング</b>は各行の支払額と受取額を合算します。動くのは純額だけ：{1}ではなく<b>{0}</b>、{2}%削減です。', PC_MOVED, num(PC_GROSS), PC_SAVE), run: function (a) {
        a.text('bnm-pc-tbl', pcTbl());
        pcNet(a);
        a.text('bnm-pc-side', hd('純額のポジション') + li(f('{0}：受取{1}、支払{2}', PC_BANKS[0], PC_IN0, PC_OUT0)) +
          li('純額のポジションの合計は常にゼロです。'));
        paint(a, PC_ALL, 'bnm-pc-tbl bnm-pc-side ' + PC_NT.join(' '));
        wires(a, PC_W, '');
      }, wait: 4200 },
      { line: pc.at('set'), say: f('決済時には、かえで銀行とみなと銀行がそれぞれ<b>{0}</b>を支払い、ひかり銀行が中央銀行を通じて<b>{1}</b>を受け取ります。', -PC_NET[0], PC_NET[2]), run: function (a) {
        pcNet(a);
        PC_NET.forEach(function (v, k) { pcBank(a, k, f('純額 {0}', (v > 0 ? '+' : '') + v), v > 0 ? 'green' : 'red'); });
        a.text('bnm-pc-side', hd('時点ネット決済') + li('支払を一定期間まとめ、決められた時刻に純額で決済します。') +
          li('決済前に銀行が破綻した場合に備え、システムは担保と共同の保証を使います。'));
        paint(a, PC_ALL, PC_B.join(' ') + ' bnm-pc-clr bnm-pc-boj bnm-pc-side ' + PC_NT.join(' '));
        wires(a, PC_W, 'bnm-pc-w2 bnm-pc-w3 bnm-pc-w4');
        a.send('bnm-pc-b0', 'bnm-pc-boj', String(-PC_NET[0]));
        a.later(500, function () { a.send('bnm-pc-b1', 'bnm-pc-boj', String(-PC_NET[1])); });
        a.later(1000, function () { a.send('bnm-pc-boj', 'bnm-pc-b2', String(PC_NET[2])); });
      }, wait: 4400 },
      { line: pc.at('h3', 'dns', 'rtgs'), say: '<b>RTGS</b>（即時グロス決済）はすべての支払を1件ずつ決済します。決済リスクはありませんが、はるかに多くの流動性が必要です。', run: function (a) {
        PC_NET.forEach(function (v, k) { pcBank(a, k, f('純額 {0}', (v > 0 ? '+' : '') + v), v > 0 ? 'green' : 'red'); });
        pcNet(a);
        a.text('bnm-pc-side', hd('ネットかグロスか？') + li('<b>時点ネット</b>：流動性の負担は軽いが、決済までリスクが残る。小口の支払が多い場合に向いています。') +
          li('<b>RTGS</b>：その場で最終的に決済されます。大口・緊急の支払に使われ、日本では大口の全銀振込がこの方式で決済されます。'));
        paint(a, PC_ALL, PC_B.join(' ') + ' bnm-pc-clr bnm-pc-boj bnm-pc-side ' + PC_NT.join(' '));
        wires(a, PC_W, 'bnm-pc-w2 bnm-pc-w3 bnm-pc-w4');
      }, wait: 4400 },
      { line: pc.at('h4', 'zg', 'boj', 'mt'), say: '日本では、<b>全銀システム</b>が国内振込を清算し、<b>日銀ネット</b>で決済します。<b>モアタイム</b>により2018年から参加行で24時間365日の振込が可能です。', run: function (a) {
        pcBanks2(a, f('伊藤 −¥{0}', num(PC_AMT)), f('山田 +¥{0}', num(PC_AMT)));
        a.text('bnm-pc-side', hd('日本語では') + li(jp('全銀システム', 'zengin shisutemu', 'interbank transfers')) + li(jp('日銀ネット', 'nichigin netto', '日銀ネット')) +
          li(jp('振込', 'furikomi', 'credit transfer')) + li(jp('決済', 'kessai', 'settlement')));
        paint(a, PC_ALL, 'bnm-pc-b0 bnm-pc-b1 bnm-pc-ito bnm-pc-yam bnm-pc-clr bnm-pc-boj bnm-pc-side bnm-pc-moral');
        wires(a, PC_W, 'bnm-pc-w0 bnm-pc-w1 bnm-pc-w3 bnm-pc-w4');
      }, wait: 4400 }
    ]
  });

  /* ======================= 4. Banking KPIs ======================= */
  /* Kaede Bank (¥ billion, from the Foundations lessons) and a fictional peer, Minato Bank */
  var KP_D = { assets: 1000, loans: 650, deposits: 800, equity: 80, nii: 12.9, fees: 4.6, exp: 11.0, pretax: 5.0, tax: 0.30, npl: 9, capital: 10.5 };
  var KP_NET = Math.round(KP_D.pretax * (1 - KP_D.tax) * 100) / 100;
  /* [key, name, value, unit, formula, good, tone, peer value] */
  var KP = [
    ['nim', 'NIM', (100 * KP_D.nii / KP_D.assets).toFixed(2), '%', 'NII ÷ 運用資産', '高いほど良い · 1%は薄く、3%は厚い', 'blue', '1.10'],
    ['cir', 'OHR（経費率）', String(Math.round(100 * KP_D.exp / (KP_D.nii + KP_D.fees))), '%', '経費 ÷ 収益', '低いほど良い · 50%未満は効率的', 'amber', '72'],
    ['npl', '不良債権比率', (100 * KP_D.npl / KP_D.loans).toFixed(1), '%', '不良債権 ÷ 貸出金合計', '低いほど良い · 2%未満は健全', 'red', '2.1'],
    ['roe', 'ROE', (100 * KP_NET / KP_D.equity).toFixed(1), '%', '当期純利益 ÷ 自己資本', '高いほど良い · 資本コストを上回る', 'green', '3.0'],
    ['ldr', '預貸率', String(Math.round(100 * KP_D.loans / KP_D.deposits)), '%', '貸出金 ÷ 預金', 'バランスが大事 · 高すぎると調達リスク', 'purple', '68'],
    ['cap', '自己資本比率', KP_D.capital.toFixed(1), '%', '自己資本 ÷ リスク・アセット', '規制上の最低水準を余裕をもって上回る', 'gray', '9.0']
  ];
  if (KP_NET !== 3.5 || KP[0][2] !== '1.29' || KP[1][2] !== '63' || KP[2][2] !== '1.4' || KP[3][2] !== '4.4' || KP[4][2] !== '81' || KP[5][2] !== '10.5') throw new Error('banking-kpis: data');
  var kp = notes('banking-kpis', [
    ['h1', '# かえで銀行 · KPIダッシュボード'],
    ['nim', f('NIM = NII ÷ 運用資産 = {0}%', KP[0][2])],
    ['cir', f('OHR = 経費 ÷ 収益 = {0}%', KP[1][2])],
    ['npl', f('不良債権比率 = 不良債権 ÷ 貸出金 = {0}%', KP[2][2])],
    ['roe', f('ROE = 当期純利益 ÷ 自己資本 = {0}%', KP[3][2])],
    ['ldr', f('預貸率 = 貸出金 ÷ 預金 = {0}%', KP[4][2])],
    ['cap', f('自己資本比率 = 自己資本 ÷ リスク・アセット = {0}%', KP[5][2])],
    ['b1', ''],
    ['h2', '# まとめて読む'],
    ['r1', '収益性：NIM、OHR、ROE'],
    ['r2', '健全性：不良債権比率、自己資本比率、預貸率'],
    ['r3', '同業他行や前年と比べる'],
    ['b2', ''],
    ['jp', '# 不良債権比率 · 自己資本比率 · OHR · ROE']
  ]);
  var KP_T = KP.map(function (r) { return 'bnm-kp-' + r[0]; });
  var KP_ALL = KP_T.concat(['bnm-kp-side', 'bnm-kp-peer', 'bnm-kp-moral']);
  /* tile k shows its value when k < n; the others show a dash */
  var kpTiles = function (a, n, hl) {
    KP.forEach(function (r, k) {
      a.text(KP_T[k], '<small>' + r[1] + '</small><b>' + (k < n ? r[2] + r[3] : '–') + '</b><i>' + r[4] + '</i>');
      tone(a, KP_T[k], k < n ? r[6] : 'gray');
    });
    mark(a, KP_T, hl < 0 ? [] : [KP_T[hl]], 'bnm-hl');
  };
  var kpSide = function (a, k, extra) {
    var r = KP[k];
    a.text('bnm-kp-side', hd(r[1] + ' · ' + r[2] + r[3]) + li('<b>' + '計算式' + '</b>: ' + r[4]) + li('<b>' + '目安' + '</b>: ' + r[5]) + (extra ? li(extra) : ''));
  };
  var kpPeer = function () {
    return hd('かえで銀行とみなと銀行（架空の同業）の比較') + '<div class="bnk-tbl"><table><tr><th>' + 'KPI' + '</th><th class="n">' + 'かえで' + '</th><th class="n">' + 'みなと' + '</th></tr>' +
      KP.map(function (r) { return '<tr><td>' + r[1] + '</td><td class="n">' + r[2] + r[3] + '</td><td class="n">' + r[7] + r[3] + '</td></tr>'; }).join('') + '</table></div>';
  };
  var KP_STEP = [
    ['nim', 'NIM <b>{0}%</b>：バランスシート全体の利ざやです。長い低金利を経た多くの日本の銀行と同じく、薄い水準です。', '金利サイクルに直結するので、四半期ごとに確認します。'],
    ['cir', 'OHR <b>{0}%</b>：収益100円のうち63円が銀行の運営に使われています。', '店舗、人件費、古いITシステムがこの数字を押し上げます。'],
    ['npl', '不良債権比率 <b>{0}%</b>：90日以上延滞または返済の見込みが低い貸出の割合です。', '不良債権比率の上昇は、今後の与信関係費用の早期警報です。'],
    ['roe', 'ROE <b>{0}%</b>：自己資本80に対し、当期純利益3.5（税率30%と仮定）です。', '投資家はROEを資本コスト（8～10%程度とされることが多い）と比べます。'],
    ['ldr', '預貸率 <b>{0}%</b>：貸出金が安定した預金で十分まかなわれています。', '高すぎれば市場調達への依存、低すぎれば預金が眠っていることを意味します。'],
    ['cap', '自己資本比率 <b>{0}%</b>（規制当局向け報告より）：リスク・アセットに対する自己資本です。', 'リスク・ウェイトの仕組みは上級編で扱います。']
  ];
  var kpSteps = KP_STEP.map(function (s, k) {
    return { line: kp.at(s[0]), say: f(s[1], KP[k][2]), run: function (a) {
      kpTiles(a, k + 1, k);
      kpSide(a, k, s[2]);
      paint(a, KP_ALL, KP_T.join(' ') + ' bnm-kp-side');
      a.flash(KP_T[k]);
    }, wait: 3800 };
  });
  S.push({
    level: 'mid', id: 'banking-kpis', title: '銀行のKPI', pillar: 'KPIs', file: 'kpis.md',
    tag: '6つの数字で銀行の姿の大半がわかります。<b>収益性</b>と<b>健全性</b>をあわせて読みます。',
    code: kp.code,
    html: KP.map(function (r, k) {
      return I(KP_T[k], 20 + (k % 3) * 158, 40 + Math.floor(k / 3) * 128, '', { w: 148, h: 112, cls: 'bnk-kpi bnm-kpt hidden' });
    }).join('') +
      I('bnm-kp-side', 506, 40, '', { w: 274, cls: 'card gray bnk-side hidden' }) +
      I('bnm-kp-peer', 20, 40, '', { w: 460, cls: 'card gray hidden' }) +
      moral('bnm-kp-moral', 0, 404, 800, '収益性と健全性：KPIはひとつのストーリーとして読む'),
    steps: [
      { line: kp.at('h1'), say: '基礎編の数字から作った、かえで銀行の<b>KPIダッシュボード</b>です。', run: function (a) {
        kpTiles(a, 0, -1);
        a.text('bnm-kp-side', hd('6つのKPI') + li('<b>収益性</b>が3つ、<b>健全性</b>が3つです。') + li('次のステップの目安はおおまかな経験則で、目標値ではありません。'));
        paint(a, KP_ALL, KP_T.join(' ') + ' bnm-kp-side');
      }, wait: 3200 }
    ].concat(kpSteps, [
      { line: kp.at('h2', 'r1', 'r2', 'r3'), say: '<b>まとめて</b>、同業他行と比べて読みます。かえで銀行はみなと銀行より効率的で健全ですが、どちらも収益力は低めです。', run: function (a) {
        a.text('bnm-kp-peer', kpPeer());
        a.text('bnm-kp-side', hd('ストーリー') + li('かえで銀行：みなと銀行より利ざやが厚く、経費が低く、不良債権が少ない。') +
          li('どちらもROEが一般的な資本コストを下回っています。日本の地方銀行に典型的な課題です。'));
        paint(a, KP_ALL, 'bnm-kp-peer bnm-kp-side');
      }, wait: 4400 },
      { line: kp.at('jp'), say: '日本語では、NPL ratioは<b>不良債権比率</b>、capital ratioは<b>自己資本比率</b>です。OHRとROEはそのまま使います。', run: function (a) {
        kpTiles(a, 6, -1);
        a.text('bnm-kp-side', hd('日本語では') + li(jp('不良債権比率', 'furyou saiken hiritsu', '不良債権比率')) + li(jp('自己資本比率', 'jiko shihon hiritsu', 'capital ratio')) +
          li(jp('預貸率', 'yotairitsu', '預貸率')));
        paint(a, KP_ALL, KP_T.join(' ') + ' bnm-kp-side bnm-kp-moral');
      }, wait: 4200 }
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'loan-lifecycle': {
      facts: [
        ['オリジネーション（融資実行まで）', '申込、審査、スコアリング、承認：資金を出す前のすべての工程'],
        ['元利返済（償却）', '分割で返済すること。元利均等返済では、毎月利息の割合が減り、元本の割合が増えていきます'],
        ['延滞日数（DPD）', '支払が何日遅れているか。貸出は延滞日数で延滞区分に分けられます'],
        ['不良債権（NPL）', '通常は90日以上延滞、または返済の見込みが低いと判断されたもの'],
        ['信用保証', '日本では公的な信用保証協会が多くの中小企業向け融資を保証し、銀行とリスクを分け合います']
      ],
      pitfalls: [
        '担保だけで承認すること。最初に問うべきは、事業のキャッシュフローで返済できるかどうかです。',
        '90日まで動かないこと。1～30日の段階で早めに連絡すれば、回収額はずっと多くなります。',
        '延滞を隠すために条件をこっそり変更すること（「追い貸し」）。規制当局や監査人はまさにこれを探します。'
      ],
      uses: [
        '融資オリジネーションシステム（LOS）が申込から承認までのワークフローを回し、実行した貸出を勘定系に渡します。',
        '回収チームは延滞区分ごとの口座リストで毎日作業します。',
        'リスク部門はロールレート（毎月ある区分から次の区分に移る貸出の割合）を追跡します。'
      ],
      interview: [
        { q: '元利均等返済の初期の支払が、ほとんど利息なのはなぜですか？', a: '利息は残高にかかり、残高は最初が最も大きいからです。返済額が一定なら、残高が減るにつれて元本に回る分が増えます。' },
        { q: '不良債権とは何で、なぜ重要なのですか？', a: '90日以上延滞しているか返済の見込みが低い貸出です。利息を生まず、引当金と自己資本が必要になり、将来の損失の兆しにもなります。' }
      ]
    },
    'core-banking-architecture': {
      facts: [
        ['勘定系システム', '顧客、口座、残高、元帳を管理する正式な記録システム'],
        ['CIF', '顧客情報ファイル：顧客ごとに1件の記録で、その顧客のすべての口座とつながる'],
        ['連携基盤', 'チャネルや他システムを勘定系につなぐAPIゲートウェイ、ESB、メッセージキュー'],
        ['日次（EOD）バッチ', '利息、手数料、元帳記帳、取引明細、営業日の切替を行う夜間処理'],
        ['勘定系 / 情報系 / 対外系', '勘定系、データ・分析系、対外接続系を表す日本語の呼び名']
      ],
      pitfalls: [
        'すべてのチャネルに勘定系を直接呼ばせること。勘定系が過負荷になり、変更のたびに多くのシステムに影響します。',
        '重い帳票処理を、データウェアハウスのコピーではなく本番の勘定系で動かすこと。',
        'バッチ時間帯を軽視すること。夜間処理を増やす新商品で、バッチが朝までずれ込むことがあります。'
      ],
      uses: [
        '勘定系刷新の提案は、どれもこのようなアーキテクチャ図から始まります。',
        '日本の多くの地方銀行は、ITベンダーが運営する共同利用型の勘定系を使い、費用を分け合っています。',
        'オープンAPIは勘定系から直接ではなく、連携基盤を通じて公開されます。'
      ],
      interview: [
        { q: '勘定系のオンライン処理とバッチ処理の違いは何ですか？', a: 'オンライン処理は日中に各取引をリアルタイムで記帳します。バッチは夜間に利息計算、手数料、GL更新、明細作成などをまとめて行い、営業日を切り替えます。' },
        { q: 'メインフレームの勘定系の前に連携基盤を置くのはなぜですか？', a: 'チャネルと勘定系を切り離すためです。セキュリティ、ルーティング、形式変換、流量制御を1か所で行い、安定したインターフェースの裏で勘定系を変更・置き換えできます。' }
      ]
    },
    'payments-and-clearing': {
      facts: [
        ['清算', '銀行間で支払メッセージを交換・照合すること'],
        ['決済', '銀行間の最終的な資金移動。通常は中央銀行の当座預金で行う'],
        ['時点ネット決済（DNS）', '支払をネッティングし、決まった時刻に決済する：必要な流動性は少ないが、決済までリスクが残る'],
        ['RTGS', '即時グロス決済：支払を1件ずつ、その場で最終的に決済する'],
        ['全銀システム', '日本の国内振込のための銀行間ネットワーク。決済は日銀ネットで行う']
      ],
      pitfalls: [
        '顧客への入金（数秒）と銀行間決済（後で）を混同すること。その間、銀行はリスクを負っています。',
        '着金時期を約束するときに、締め時刻や休日を忘れること。',
        '支払メッセージを送りっぱなしにすること。重複や返却は毎日照合が必要です。'
      ],
      uses: [
        '決済ハブが各支払を適切なネットワーク（全銀、カードブランド、海外送金はSWIFT）に振り分けます。',
        '市場部門は日中流動性を管理し、銀行が決済義務を果たせるようにします。',
        '給料日や月末のピーク（日本では25日や五十日）が容量計画を左右します。'
      ],
      interview: [
        { q: '決済システムがネッティングを使うのはなぜですか？', a: '銀行間で動かすお金を減らせるからです。レッスンでは総額1,900の流れが差額100の支払になり、必要な流動性が大きく減りました。' },
        { q: '時点ネット決済ではなくRTGSを選ぶのはどんなときですか？', a: '大口や時間に厳しい支払で、決済リスクをすぐに取り除く必要があるときです。日中に多くの流動性が必要になることは受け入れます。' }
      ]
    },
    'banking-kpis': {
      facts: [
        ['NIM', '資金利益 ÷ 利息を生む運用資産'],
        ['経費率（OHR）', '営業経費 ÷ 収益'],
        ['不良債権比率', '不良債権 ÷ 貸出金合計'],
        ['ROE', '当期純利益 ÷ 自己資本。資本コストと比べる'],
        ['自己資本比率', '自己資本 ÷ リスク・アセット。規制上の最低水準とバッファーを上回る必要がある']
      ],
      pitfalls: [
        'ひとつのKPIだけを読むこと。高いROEは薄い資本から、低いOHRはIT投資不足から生まれることもあります。',
        'ビジネスモデルの違う銀行（リテールと法人、国内と国際）を調整せずに比べること。',
        '銀行間や年度間で、期末残高と平均残高を混ぜること。'
      ],
      uses: [
        '経営ダッシュボードや取締役会資料で毎月追跡します。',
        '規制当局や格付会社が銀行を比較し、外れ値を見つけるのに使います。',
        'データウェアハウスの案件では、KPIを一度だけ定義して、どの帳票でも同じ数字が出るようにします。'
      ],
      interview: [
        { q: '知らない銀行を見るとき、最初にどのKPIを確認しますか？', a: '収益性（NIM、OHR、ROE）と健全性（不良債権比率、自己資本比率、預貸率）を見て、それぞれを同業他行や過去の年と比べます。' },
        { q: 'NIMが良いのにROEが低い銀行があるのはなぜですか？', a: '高い経費、高い与信関係費用、大きな自己資本が利ざやを吸収してしまうからです。ROEは利益の流れ全体とレバレッジで決まります。' }
      ]
    }
  });
})();
