/* Education & EdTech track: Intermediate lessons (level 'mid').
 * Core processes, systems, data and KPIs: the school systems map (the track's sample architecture diagram),
 * reading test results with item analysis, and the KPIs that show whether an EdTech product works.
 * Same conventions as core.js: notes lines found by key, every step paints its full end state, numbers from
 * fixed data with checks that throw, sentences with numbers built with f('text {0}', value).
 * People, companies and figures are fictional examples. Standards named (LTI, OneRoster, xAPI, Caliper) are real.
 * CSS: intermediate.css (ids tedtech-m*); shared kit classes come from core.css. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  /* ---------- kit (the same block opens every level file) ---------- */
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var f = function (s) { var v = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return v[+k + 1]; }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var num = function (v, d) { var s = (d ? v.toFixed(d) : String(Math.round(v))); return s.replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (html, cls) { return '<div class="tedtech-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };
  var moral = function (id, x, y, w, text) { return I(id, x, y, '<span>' + text + '</span>', { w: w, cls: 'moral tedtech-moral hidden' }); };
  var kpi = function (label, value, note) { return '<small>' + label + '</small><b>' + value + '</b>' + (note ? '<i>' + note + '</i>' : ''); };
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error('edtech ' + name + ': notes key not found: ' + arguments[k]);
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
  var mark = function (a, all, on, c) {
    var keep = {};
    on.forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };
  var bar = function (w, t, v) { return '<div class="tedtech-bar ' + t + '" style="position:relative;width:' + Math.max(46, w) + 'px;height:20px;margin-top:3px"><span>' + v + '</span></div>'; };

  var S = [];

  /* ======================= 1. The school systems map ======================= */
  var sm = notes('edu-systems-map', [
    ['h1', '# 学校のシステム地図'],
    ['s1', 'SIS:誰が在籍しているか、クラス、保護者'],
    ['s2', 'ID管理:1人1アカウント、シングルサインオン(SSO)'],
    ['s3', '名簿はSISからLMSへ流れる(OneRoster)'],
    ['s4', 'LMS:コース、課題、成績簿'],
    ['b1', ''],
    ['h2', '# ツールをつなぐ'],
    ['t1', 'LTI:LMSの中からツールを起動'],
    ['t2', '点数は成績簿に戻る'],
    ['b2', ''],
    ['h3', '# データ'],
    ['d1', '学習イベント:xAPIまたはCaliper'],
    ['d2', 'データウェアハウスは生徒IDで結合'],
    ['d3', '教員と管理職向けのダッシュボード'],
    ['b3', ''],
    ['h4', '# まとめ'],
    ['k1', '標準でつなぐ、'],
    ['k2', 'さもなければ教員が手でデータを写す']
  ]);
  /* [key, title, subtitle, x, y, w, h, tone] */
  var SM = [
    ['sis', 'SIS', '校務支援システム(SIS)', 20, 150, 170, 80, 'blue'],
    ['lms', 'LMS', '学習管理システム', 300, 150, 200, 80, 'purple'],
    ['idp', 'ID管理(SSO)', '1人1アカウント', 300, 26, 200, 66, 'gray'],
    ['tool', '練習ツール', 'LTIツールとして追加', 610, 150, 170, 80, 'amber'],
    ['dw', 'データウェアハウス', '生徒IDで結合', 300, 262, 200, 60, 'green'],
    ['dash', 'ダッシュボード', '教員、校長', 610, 262, 170, 60, 'green']
  ];
  if (SM.length !== 6) throw new Error('edu-systems-map: data');
  var SMB = {}; SM.forEach(function (r) { SMB[r[0]] = 'tedtech-m1-' + r[0]; });
  var SM_W = { ros: 'tedtech-m1-wros', sso: 'tedtech-m1-wsso', sso2: 'tedtech-m1-wsso2', sso3: 'tedtech-m1-wsso3', lti: 'tedtech-m1-wlti', ags: 'tedtech-m1-wags',
    ev: 'tedtech-m1-wev', sdw: 'tedtech-m1-wsdw', dash: 'tedtech-m1-wdash' };
  var SM_WALL = Object.keys(SM_W).map(function (k) { return SM_W[k]; });
  var SM_L = ['tedtech-m1-lros', 'tedtech-m1-lsso', 'tedtech-m1-llti', 'tedtech-m1-lags', 'tedtech-m1-lev'];
  var SM_BOX = SM.map(function (r) { return SMB[r[0]]; });
  var SM_ALL = SM_BOX.concat(SM_L, ['tedtech-m1-note', 'tedtech-m1-moral']);
  var smB = function (keys) { return keys.split(' ').map(function (k) { return SMB[k]; }).join(' '); };
  var smW = function (keys) { return keys ? keys.split(' ').map(function (k) { return SM_W[k]; }).join(' ') : ''; };
  var smStep = function (line, say, boxes, wk, labels, hot, h, t, extra) {
    return { line: line, say: say, run: function (a) {
      a.text('tedtech-m1-note', hd(h) + li(t));
      mark(a, SM_BOX, hot ? [SMB[hot]] : [], 'tedtech-on');
      paint(a, SM_ALL, smB(boxes) + ' ' + labels + ' tedtech-m1-note' + (extra ? ' ' + extra : ''));
      wires(a, SM_WALL, smW(wk));
    }, wait: 4000 };
  };
  S.push({
    level: 'mid', id: 'edu-systems-map', title: '学校のシステム地図', pillar: 'システム', file: 'systems-map.md',
    tag: '学校はいくつかのつながったシステムで動きます。オープンな<b>標準</b>が名簿、ログイン、点数、学習イベントをシステム間で運びます。',
    code: sm.code,
    html: svg(
        wire(SM_W.ros, 'M 190 190 L 298 190', {}) +
        wire(SM_W.sso, 'M 400 92 L 400 148', {}) +
        wire(SM_W.sso3, 'M 300 59 L 105 59 L 105 148', {}) +
        wire(SM_W.sso2, 'M 500 59 L 695 59 L 695 148', {}) +
        wire(SM_W.lti, 'M 500 176 L 608 176', {}) +
        wire(SM_W.ags, 'M 610 206 L 502 206', {}) +
        wire(SM_W.ev, 'M 400 230 L 400 260', {}) +
        wire(SM_W.sdw, 'M 105 230 L 105 292 L 298 292', {}) +
        wire(SM_W.dash, 'M 500 292 L 608 292', {})) +
      SM.map(function (r) {
        return I(SMB[r[0]], r[3], r[4], '<b>' + r[1] + '</b><small>' + r[2] + '</small>', { w: r[5], h: r[6], cls: 'tedtech-box ' + r[7] + ' hidden' });
      }).join('') +
      I('tedtech-m1-lros', 194, 160, '名簿', { w: 100, cls: 'tedtech-cap tedtech-c hidden' }) +
      I('tedtech-m1-lsso', 408, 106, 'サインオン', { w: 90, cls: 'tedtech-cap hidden' }) +
      I('tedtech-m1-llti', 504, 150, '起動', { w: 102, cls: 'tedtech-cap tedtech-c hidden' }) +
      I('tedtech-m1-lags', 504, 212, '点数', { w: 102, cls: 'tedtech-cap tedtech-c hidden' }) +
      I('tedtech-m1-lev', 408, 236, 'イベント', { w: 90, cls: 'tedtech-cap hidden' }) +
      I('tedtech-m1-note', 20, 328, '', { w: 760, cls: 'card gray tedtech-side hidden' }) +
      moral('tedtech-m1-moral', 0, 410, 800, '標準でつなぐ。さもなければ教員が手でデータを写す'),
    steps: [
      smStep(sm.at('h1', 's1'), 'まず<b>SIS</b>(生徒情報システム)から。誰が在籍し、どのクラスにいて、保護者は誰かという公式の記録です。',
        'sis', '', '', 'sis', '校務支援システム(SIS)', '在籍、クラス、時間割、出欠、保護者の連絡先。日本の学校では校務支援システムがこの役割を担います。'),
      smStep(sm.at('s4'), '<b>LMS</b>はオンラインで授業が行われる場所です。コースのページ、課題、提出物、成績簿です。',
        'sis lms', '', '', 'lms', '学習管理システム', '教員が課題を出し、生徒が提出し、成績が記録されます。ほかの多くの学習ツールがここにつながります。'),
      smStep(sm.at('s3'), 'クラスを二度入力すべきではありません。SISは<b>名簿</b>(クラス、生徒、教員)をLMSに送ります。多くは<b>OneRoster</b>標準を使います。',
        'sis lms', 'ros', 'tedtech-m1-lros', 'lms', '名簿連携', 'SISで生徒のクラスが変わると、LMSは自動で更新されます。連携の不具合は「クラスが見つからない」の最も多い原因です。'),
      smStep(sm.at('s2'), '<b>ID管理</b>サービスは1人に1つのアカウントを与えます。シングルサインオン(SSO)なら1回のログインですべてのシステムが開きます。',
        'sis lms idp', 'ros sso sso3', 'tedtech-m1-lros tedtech-m1-lsso', 'idp', 'シングルサインオン', '低学年の生徒のパスワードが減り、退学や異動のときも1か所でアカウントを止められます。SSOにはSAMLやOpenID Connectがよく使われます。'),
      smStep(sm.at('h2', 't1'), '教員は<b>LTI</b>(Learning Tools Interoperability)でLMSの中に<b>練習ツール</b>を追加します。生徒がリンクを押すと、ログイン済みでツールが開きます。',
        'sis lms idp tool', 'ros sso sso3 sso2 lti', 'tedtech-m1-lros tedtech-m1-lsso tedtech-m1-llti', 'tool', 'LTI起動', 'LMSはツールに、利用者が誰か、その役割とコースを伝えます。2つ目のアカウントも、名簿のアップロードも不要です。'),
      smStep(sm.at('t2'), '生徒が終えると、ツールはLMSの成績簿に<b>点数を戻す</b>ので、教員は1つの成績一覧を見られます。',
        'sis lms idp tool', 'ros sso sso3 sso2 lti ags', 'tedtech-m1-lros tedtech-m1-lsso tedtech-m1-llti tedtech-m1-lags', 'lms', '成績の返送', 'LTI Advantageにはそのための成績サービスがあります。なければ教員が点数を手で写します。'),
      smStep(sm.at('h3', 'd1'), 'クリック1つ1つが<b>学習イベント</b>(「葵が小テスト3を完了」)になりえます。<b>xAPI</b>や<b>Caliper</b>などの標準がイベントの形をそろえます。',
        'sis lms idp tool dw', 'ros sso sso3 sso2 lti ags ev sdw', 'tedtech-m1-lros tedtech-m1-lsso tedtech-m1-llti tedtech-m1-lags tedtech-m1-lev', 'dw', '学習イベント', 'イベントは、誰が、何を、どの問題に、いつ、どんな結果で行ったかを表します。ウェアハウスにはクラスや学年などSISのデータもコピーします。'),
      smStep(sm.at('d2', 'd3'), 'ウェアハウスはすべてを<b>生徒ID</b>で結合し、<b>ダッシュボード</b>に渡します。誰がつまずき、どのクラスに支援が必要で、どのツールが使われているかです。',
        'sis lms idp tool dw dash', 'ros sso sso3 sso2 lti ags ev sdw dash', 'tedtech-m1-lros tedtech-m1-lsso tedtech-m1-llti tedtech-m1-lags tedtech-m1-lev', 'dash', 'どこでも同じID', 'SIS、LMS、ツールが同じ生徒に別々のIDを使うと、何も結合できません。ダッシュボードを作る前にIDを決めましょう。'),
      smStep(sm.at('h4', 'k1', 'k2'), 'ここの矢印はどれも<b>標準</b>か手作業です。製品を選ぶときは、機能より先に、どの標準に対応しているかを聞きましょう。',
        'sis lms idp tool dw dash', 'ros sso sso3 sso2 lti ags ev sdw dash', 'tedtech-m1-lros tedtech-m1-lsso tedtech-m1-llti tedtech-m1-lags tedtech-m1-lev', '', '購入チェックリスト', 'SISから名簿? シングルサインオン? LTI起動と成績の返送? イベントの出力? 契約終了時のデータ削除?', 'tedtech-m1-moral')
    ]
  });

  /* ======================= 2. Item analysis ======================= */
  var ia = notes('item-analysis', [
    ['h1', '# テスト結果を読む:項目分析'],
    ['l1', '5問の小テスト、生徒40人'],
    ['b1', ''],
    ['h2', '# 難易度(p)'],
    ['p1', 'p = 正解した生徒 ÷ 生徒'],
    ['p2', '約0.3〜0.8の間が最も役立つ'],
    ['b2', ''],
    ['h3', '# 識別力(D)'],
    ['d1', '合計点で並べ、上位10人と下位10人を取る'],
    ['d2', 'D = 上位群の正答率 − 下位群の正答率'],
    ['d3', '目安:0.3以上は良い、0.2未満は見直し'],
    ['b3', ''],
    ['h4', '# 対応する'],
    ['f1', 'Dがマイナス:正解キーを確認'],
    ['f2', '上位の生徒がどの誤答を選んだかを見る'],
    ['f3', '弱い問題は書き直し、難しいが公正なら教え直す'],
    ['b4', ''],
    ['h5', '# まとめ'],
    ['k1', 'データはテストも採点する。生徒だけではない']
  ]);
  /* [item, correct of 40, correct in top 10, correct in bottom 10] */
  var IA_N = 40, IA_G = 10;
  var IA = [['Q1', 36, 10, 8], ['Q2', 26, 9, 3], ['Q3', 18, 8, 2], ['Q4', 8, 1, 3], ['Q5', 22, 6, 5]];
  var IA_P = IA.map(function (r) { return r[1] / IA_N; });
  var IA_D = IA.map(function (r) { return Math.round((r[2] - r[3]) / IA_G * 100) / 100; });
  /* Q4 options: key A; [option, all 40, top 10] */
  var IA_Q4 = [['A(正解)', 8, 1], ['B', 6, 0], ['C', 22, 8], ['D', 4, 1]];
  var q4all = IA_Q4.reduce(function (s, r) { return s + r[1]; }, 0), q4top = IA_Q4.reduce(function (s, r) { return s + r[2]; }, 0);
  if (IA_P.join() !== '0.9,0.65,0.45,0.2,0.55' || IA_D.join() !== '0.2,0.6,0.6,-0.2,0.1' || q4all !== IA_N || q4top !== IA_G ||
    IA_Q4[0][1] !== IA[3][1] || IA_Q4[0][2] !== IA[3][2]) throw new Error('item-analysis: data');
  IA.forEach(function (r) { if (r[2] > IA_G || r[3] > IA_G || r[2] + r[3] > r[1]) throw new Error('item-analysis: group data'); });
  var IA_Y = function (k) { return 66 + k * 50; };
  var IA_BW = 190;
  var IA_I = ids('tedtech-m2-i', 5), IA_PB = ids('tedtech-m2-p', 5), IA_T = ids('tedtech-m2-t', 5), IA_B = ids('tedtech-m2-b', 5), IA_DD = ids('tedtech-m2-d', 5);
  var IA_H = ids('tedtech-m2-h', 5);
  var IA_ALL = IA_I.concat(IA_PB, IA_T, IA_B, IA_DD, IA_H, ['tedtech-m2-band', 'tedtech-m2-rule', 'tedtech-m2-flag', 'tedtech-m2-side', 'tedtech-m2-moral']);
  var pTone = function (p) { return p >= 0.3 && p <= 0.8 ? 'green' : 'amber'; };
  var dTone = function (d) { return d < 0 ? 'red' : d < 0.2 ? 'amber' : d < 0.3 ? 'gray' : 'green'; };
  var fmt = function (v) { return (v < 0 ? '−' : '') + Math.abs(v).toFixed(2); };
  /* paints the table: cols = how many columns are visible (1 items, 2 +p, 3 +groups, 4 +D); tones on/off */
  var iaTable = function (a, cols, tones) {
    IA.forEach(function (r, k) {
      tone(a, IA_PB[k], tones ? pTone(IA_P[k]) : 'blue');
      tone(a, IA_DD[k], tones ? dTone(IA_D[k]) : 'gray');
    });
    var on = [IA_H[0]].concat(IA_I);
    if (cols >= 2) on = on.concat([IA_H[1]], IA_PB);
    if (cols >= 3) on = on.concat([IA_H[2], IA_H[3]], IA_T, IA_B);
    if (cols >= 4) on = on.concat([IA_H[4]], IA_DD);
    return on.join(' ');
  };
  var iaSide = function (a, html) { a.text('tedtech-m2-side', html); };
  var iaHot = function (a, rows) { mark(a, IA_I, rows.map(function (k) { return IA_I[k]; }), 'tedtech-on'); };
  S.push({
    level: 'mid', id: 'item-analysis', title: 'テスト結果を読む:項目分析', pillar: '評価データ', file: 'item-analysis.md',
    tag: '1問ごとに2つの簡単な数字、<b>難易度</b>と<b>識別力</b>で、どの問題が機能し、どれを直すべきかが分かります。',
    code: ia.code,
    html:
      ['問題', '正答率(p)', '上位10人', '下位10人', 'D'].map(function (t, c) {
        var x = [20, 90, 296, 372, 452][c], w = [60, 196, 70, 74, 70][c];
        return I(IA_H[c], x, 34, t, { w: w, cls: 'tedtech-hdr hidden' });
      }).join('') +
      I('tedtech-m2-band', 90 + Math.round(IA_BW * 0.3), 60, '', { w: Math.round(IA_BW * 0.5), h: 248, cls: 'tedtech-m2-band hidden' }) +
      IA.map(function (r, k) {
        var y = IA_Y(k), p = IA_P[k];
        return I(IA_I[k], 20, y, '<b>' + r[0] + '</b>', { w: 60, h: 40, cls: 'tedtech-cell blue hidden' }) +
          I(IA_PB[k], 90, y + 9, '<span>' + p.toFixed(2) + '</span>', { w: Math.round(IA_BW * p), h: 22, cls: 'tedtech-bar blue hidden' }) +
          I(IA_T[k], 296, y, r[2] + ' / ' + IA_G, { w: 70, h: 40, cls: 'tedtech-cell green hidden' }) +
          I(IA_B[k], 372, y, r[3] + ' / ' + IA_G, { w: 74, h: 40, cls: 'tedtech-cell amber hidden' }) +
          I(IA_DD[k], 452, y, '<b>' + fmt(IA_D[k]) + '</b>', { w: 70, h: 40, cls: 'tedtech-cell gray hidden' });
      }).join('') +
      I('tedtech-m2-rule', 20, 324, 'D:0.3以上 良い · 0.2〜0.3 普通 · 0.2未満 見直し · マイナス:確認', { w: 502, cls: 'tedtech-tag gray hidden' }) +
      I('tedtech-m2-flag', 20, 360, 'Q4:上位の生徒の方が下位の生徒より多く間違えた', { w: 502, cls: 'tedtech-alert hidden' }) +
      I('tedtech-m2-side', 540, 30, '', { w: 240, cls: 'card gray tedtech-side hidden' }) +
      moral('tedtech-m2-moral', 0, 404, 800, 'テストのデータは問題を採点する。生徒だけではない'),
    steps: [
      { line: ia.at('h1', 'l1'), say: f('教員が{0}問の小テストを<b>生徒{1}人</b>に行いました。採点の前に、各問題がどう働いたかを確認します。', IA.length, IA_N), run: function (a) {
        iaHot(a, []);
        iaSide(a, hd('項目分析') + li('<b>項目</b>とはテストの1問のことです。') + li('項目ごとに2つの数字:<b>p</b>(難易度)と<b>D</b>(識別力)。'));
        paint(a, IA_ALL, iaTable(a, 1, false) + ' tedtech-m2-side');
      }, wait: 3600 },
      { line: ia.at('h2', 'p1'), say: f('<b>p</b>は正解した生徒の割合です。Q1:{1}人中{0}人 = <b>{2}</b>、易しい問題です。Q4:わずか<b>{3}</b>。', IA[0][1], IA_N, IA_P[0].toFixed(2), IA_P[3].toFixed(2)), run: function (a) {
        iaHot(a, [0, 3]);
        iaSide(a, hd('難易度p') + li('pが高い = 易しい、低い = 難しい。') + li(f('Q1: {0} ÷ {1} = {2}', IA[0][1], IA_N, IA_P[0].toFixed(2))) + li(f('Q4: {0} ÷ {1} = {2}', IA[3][1], IA_N, IA_P[3].toFixed(2))));
        paint(a, IA_ALL, iaTable(a, 2, false) + ' tedtech-m2-side');
      }, wait: 4000 },
      { line: ia.at('p2'), say: 'ほぼ全員が正解する問題や、ほぼ誰も正解しない問題からは、教員はあまり学べません。クラスのテストで最も情報が多いのは、約<b>0.3〜0.8</b>の問題です。', run: function (a) {
        iaHot(a, [0, 3]);
        iaSide(a, hd('役立つ範囲') + li('網かけ:pが0.3〜0.8。') + li('易しい問題も<b>ウォームアップ</b>としては良く、とても難しい問題は教えていない内容を問うている可能性があります。'));
        paint(a, IA_ALL, iaTable(a, 2, true) + ' tedtech-m2-band tedtech-m2-side');
      }, wait: 4000 },
      { line: ia.at('h3', 'd1'), say: f('次に生徒を合計点で並べ、<b>上位{0}人</b>と<b>下位{0}人</b>を取ります。各グループで各問題に正解した人数を数えます。', IA_G), run: function (a) {
        iaHot(a, []);
        iaSide(a, hd('2つのグループ') + li(f('上位{0}人:小テスト全体で最も得点した生徒。', IA_G)) + li(f('下位{0}人:最も得点が低い生徒。', IA_G)) + li('良い問題は、上位群の方がよく正解します。'));
        paint(a, IA_ALL, iaTable(a, 3, true) + ' tedtech-m2-band tedtech-m2-side');
      }, wait: 4000 },
      { line: ia.at('d2', 'd3'), say: f('<b>D</b> = 上位群の正答率 − 下位群の正答率。Q2:{0}/{2} − {1}/{2} = <b>{3}</b>。Q2とQ3は得意な生徒と苦手な生徒をよく分けています。', IA[1][2], IA[1][3], IA_G, fmt(IA_D[1])), run: function (a) {
        iaHot(a, [1, 2]);
        iaSide(a, hd('識別力D') + li('範囲は−1から+1。') + li('<b>0.3以上</b>:問題は機能している。', 'tedtech-ok') + li('<b>0.2未満</b>:見直す。'));
        paint(a, IA_ALL, iaTable(a, 4, true) + ' tedtech-m2-band tedtech-m2-rule tedtech-m2-side');
      }, wait: 4200 },
      { line: ia.at('h4', 'f1'), say: f('Q4は<b>D = {0}</b>:下位群の方が上位群より良くできました。生徒ではなく、問題についての警告です。', fmt(IA_D[3])), run: function (a) {
        iaHot(a, [3]);
        iaSide(a, hd('Dがマイナス') + li('考えられる原因:<b>正解キーの誤り</b>、正しい選択肢が2つ、紛らわしい文言。', 'tedtech-bad'));
        paint(a, IA_ALL, iaTable(a, 4, true) + ' tedtech-m2-band tedtech-m2-rule tedtech-m2-flag tedtech-m2-side');
        a.flash(IA_DD[3]);
      }, wait: 4000 },
      { line: ia.at('f2'), say: f('選択肢を見ます。上位の<b>{1}人中{0}人</b>が正解キーのAではなく<b>C</b>を選びました。キーが間違っているか、Cも正しいと言えるかです。', IA_Q4[2][2], IA_G), run: function (a) {
        iaHot(a, [3]);
        var html = hd('Q4:誰が何を選んだか') + IA_Q4.map(function (r, k) {
          return '<div class="tedtech-cap" style="margin-top:4px">' + f('{0}:{2}人中{1}人 · 上位群 {3}人', r[0], r[1], IA_N, r[2]) + '</div>' + bar(Math.max(10, r[1] * 5), k === 2 ? 'red' : k === 0 ? 'green' : 'gray', String(r[1]));
        }).join('');
        iaSide(a, html);
        paint(a, IA_ALL, iaTable(a, 4, true) + ' tedtech-m2-rule tedtech-m2-flag tedtech-m2-side');
      }, wait: 4400 },
      { line: ia.at('f3'), say: f('Q5(<b>D = {0}</b>)はほとんど生徒を分けないので書き直します。Q3は難しい(p = {1})が公正(D = {2})なので残し、その単元を<b>教え直し</b>ます。', fmt(IA_D[4]), IA_P[2].toFixed(2), fmt(IA_D[2])), run: function (a) {
        iaHot(a, [2, 4]);
        iaSide(a, hd('判断') + li('<b>Q1</b>:易しいウォームアップ、残す。') + li('<b>Q2、Q3</b>:残す。Q3は教え直すべき穴を示す。', 'tedtech-ok') +
          li('<b>Q4</b>:採点前に正解キーを確認。', 'tedtech-bad') + li('<b>Q5</b>:選択肢を書き直す。'));
        paint(a, IA_ALL, iaTable(a, 4, true) + ' tedtech-m2-band tedtech-m2-rule tedtech-m2-side');
      }, wait: 4400 },
      { line: ia.at('h5', 'k1'), say: 'オンラインテストならpとDは自動で計算されます。誰かの成績が決まる前に<b>テストを直し</b>、何を教え直すかを選ぶのに使いましょう。', run: function (a) {
        iaHot(a, []);
        iaSide(a, hd('問題バンクでは') + li('すべての問題にpとDを保存する。') + li('失敗し続ける問題は引退させる。') + li('アダプティブテストにはよく測定された問題が必要(上級を参照)。'));
        paint(a, IA_ALL, iaTable(a, 4, true) + ' tedtech-m2-band tedtech-m2-rule tedtech-m2-side tedtech-m2-moral');
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. EdTech KPIs ======================= */
  var kp = notes('edtech-kpis', [
    ['h1', '# EdTechのKPI:利用から成果まで'],
    ['c1', '桜川市、Hikari Learn学校版'],
    ['b1', ''],
    ['h2', '# エンゲージメント'],
    ['e1', 'アクティベーション = 1回以上ログイン ÷ ライセンス数'],
    ['e2', '週次アクティブ = 今週アクティブ ÷ ライセンス数'],
    ['e3', '教員の活用 = 毎週課題を出す教員'],
    ['e4', '完了率 = 出された単元の完了'],
    ['b2', ''],
    ['h3', '# 成果'],
    ['o1', '比較群に対する学力の伸び'],
    ['o2', '売上継続率(NRR)'],
    ['b3', ''],
    ['h4', '# まとめ'],
    ['k1', 'ログインは学びではない。'],
    ['k2', '成果までのチェーンを測る']
  ]);
  var KP = { lic: 6000, act: 5100, wau: 3300, tlic: 240, tact: 150, units: 1200, done: 780, pre: 52, post: 64, cpre: 54, cpost: 61,
    arr0: 60, lost: 4.8, grow: 9 };
  var r1 = function (v) { return Math.round(v * 10) / 10; };
  var KP_ACT = r1(KP.act / KP.lic * 100), KP_WAU = r1(KP.wau / KP.lic * 100), KP_TEA = r1(KP.tact / KP.tlic * 100), KP_COMP = r1(KP.done / KP.units * 100);
  var KP_G = KP.post - KP.pre, KP_CG = KP.cpost - KP.cpre, KP_EFF = KP_G - KP_CG;
  var KP_ARR1 = Math.round((KP.arr0 - KP.lost + KP.grow) * 10) / 10, KP_NRR = Math.round(KP_ARR1 / KP.arr0 * 100);
  if (KP_ACT !== 85 || KP_WAU !== 55 || KP_TEA !== 62.5 || KP_COMP !== 65 || KP_G !== 12 || KP_CG !== 7 || KP_EFF !== 5 || KP_ARR1 !== 64.2 || KP_NRR !== 107)
    throw new Error('edtech-kpis: data');
  var KP_SC = 300 / KP.lic;
  var KP_F = [['ライセンス生徒数', KP.lic, 'gray'], ['ログイン済み', KP.act, 'blue'], ['週次アクティブ', KP.wau, 'purple']];
  var KP_FL = ids('tedtech-m3-fl', 3), KP_FB = ids('tedtech-m3-fb', 3);
  var KP_T = ['tedtech-m3-tact', 'tedtech-m3-twau', 'tedtech-m3-ttea', 'tedtech-m3-tcomp'];
  var KP_O = ['tedtech-m3-og', 'tedtech-m3-oc', 'tedtech-m3-oe'];
  var KP_ALL = KP_FL.concat(KP_FB, KP_T, KP_O, ['tedtech-m3-side', 'tedtech-m3-moral']);
  var kpFun = function (n) { var on = []; for (var k = 0; k < n; k++) on.push(KP_FL[k], KP_FB[k]); return on.join(' '); };
  var kpHot = function (a, list) { mark(a, KP_T.concat(KP_O), list, 'tedtech-on'); };
  var kpSide = function (a, html) { a.text('tedtech-m3-side', html); };
  var pct = function (v) { return (v % 1 ? v.toFixed(1) : String(v)) + '%'; };
  var KP_BASE = kpFun(3) + ' ' + KP_T.join(' ') + ' ' + KP_O.join(' ') + ' tedtech-m3-side';
  S.push({
    level: 'mid', id: 'edtech-kpis', title: 'EdTechのKPI:利用から成果まで', pillar: 'KPIs', file: 'kpis.md',
    tag: '学校の契約は、学習者が製品を使い、<b>しかも</b>より多く学んだときに更新されます。KPIはそのチェーンに沿います。',
    code: kp.code,
    html:
      KP_F.map(function (r, k) {
        var y = 34 + k * 38;
        return I(KP_FL[k], 20, y, r[0], { w: 150, h: 28, cls: 'tedtech-blab hidden' }) +
          I(KP_FB[k], 180, y, '<span>' + num(r[1]) + '</span>', { w: Math.round(r[1] * KP_SC), h: 28, cls: 'tedtech-bar ' + r[2] + ' hidden' });
      }).join('') +
      I(KP_T[0], 20, 158, kpi('アクティベーション', pct(KP_ACT), f('{0} ÷ {1}', num(KP.act), num(KP.lic))), { w: 118, cls: 'tedtech-kpi blue hidden' }) +
      I(KP_T[1], 146, 158, kpi('週次アクティブ', pct(KP_WAU), f('{0} ÷ {1}', num(KP.wau), num(KP.lic))), { w: 118, cls: 'tedtech-kpi purple hidden' }) +
      I(KP_T[2], 272, 158, kpi('教員の活用', pct(KP_TEA), f('{0} ÷ {1}人の教員', KP.tact, KP.tlic)), { w: 118, cls: 'tedtech-kpi amber hidden' }) +
      I(KP_T[3], 398, 158, kpi('完了率', pct(KP_COMP), f('{0} ÷ {1}単元', num(KP.done), num(KP.units))), { w: 118, cls: 'tedtech-kpi gray hidden' }) +
      I(KP_O[0], 20, 270, kpi('伸び、Hikariのクラス', '+' + KP_G, f('テスト {0} → {1}', KP.pre, KP.post)), { w: 160, cls: 'tedtech-kpi green hidden' }) +
      I(KP_O[1], 188, 270, kpi('伸び、比較群', '+' + KP_CG, f('テスト {0} → {1}', KP.cpre, KP.cpost)), { w: 160, cls: 'tedtech-kpi gray hidden' }) +
      I(KP_O[2], 356, 270, kpi('差', '+' + KP_EFF, 'points'), { w: 160, cls: 'tedtech-kpi green hidden' }) +
      I('tedtech-m3-side', 536, 30, '', { w: 244, cls: 'card gray tedtech-side hidden' }) +
      moral('tedtech-m3-moral', 0, 404, 800, 'ログインは学びではない:成果までのチェーン全体を測る'),
    steps: [
      { line: kp.at('h1', 'c1'), say: f('桜川市(架空)はHikari Learnを生徒<b>{0}</b>人分契約しています。市が更新するのは、製品が使われ、役に立った場合だけです。', num(KP.lic)), run: function (a) {
        kpHot(a, []);
        kpSide(a, hd('見栄えの数字か、価値か') + li('<b>見栄え</b>:ダウンロード数、作成アカウント数、ログイン総数。', 'tedtech-bad') + li('<b>価値</b>:継続的な利用、終えた課題、学力の伸び、更新。', 'tedtech-ok'));
        paint(a, KP_ALL, kpFun(1) + ' tedtech-m3-side');
      }, wait: 3800 },
      { line: kp.at('h2', 'e1'), say: f('<b>アクティベーション</b>:{0}人が1回以上ログインしたので、席の{1}が有効化されています。一度も使われない席は更新のリスクです。', num(KP.act), pct(KP_ACT)), run: function (a) {
        kpHot(a, [KP_T[0]]);
        kpSide(a, hd('アクティベーション') + li('アクティベーションが低いのは多くの場合、設定の問題です:名簿がない、ログインできない、端末を使う時間がない。'));
        paint(a, KP_ALL, kpFun(2) + ' ' + KP_T[0] + ' tedtech-m3-side');
      }, wait: 3800 },
      { line: kp.at('e2'), say: f('<b>週次アクティブ</b>学習者:{0}人、ライセンス生徒の{1}。「アクティブ」はアプリを開いただけでなく、本当の学習(レッスンや小テスト)と定義します。', num(KP.wau), pct(KP_WAU)), run: function (a) {
        kpHot(a, [KP_T[1]]);
        kpSide(a, hd('週次アクティブ') + li('学校のリズムには毎日より毎週が合います。') + li('クラスごとに追う:熱心な教員1人が、使われていない10クラスを隠すことがあります。'));
        paint(a, KP_ALL, kpFun(3) + ' ' + KP_T.slice(0, 2).join(' ') + ' tedtech-m3-side');
      }, wait: 4000 },
      { line: kp.at('e3'), say: f('学校では生徒は<b>教員が出した</b>ものを使います。{1}人中{0}人の教員が毎週課題を出しています。活用率は{2}です。', KP.tact, KP.tlic, pct(KP_TEA)), run: function (a) {
        kpHot(a, [KP_T[2]]);
        kpSide(a, hd('教員の活用') + li('学校向けEdTechで最も強い早期の兆候。') + li('活用が低いなら:研修、時間、カリキュラムとの合い方を見ます。'));
        paint(a, KP_ALL, kpFun(3) + ' ' + KP_T.slice(0, 3).join(' ') + ' tedtech-m3-side');
      }, wait: 4000 },
      { line: kp.at('e4'), say: f('<b>完了率</b>:出された{0}単元のうち{1}単元が終わり、{2}です。出された課題が本当に終わっているかが分かります。', num(KP.units), num(KP.done), pct(KP_COMP)), run: function (a) {
        kpHot(a, [KP_T[3]]);
        kpSide(a, hd('完了率') + li('自分のペースで進める大人向け講座では、完了率は教員がいるクラスよりずっと低いことが多いです。'));
        paint(a, KP_ALL, kpFun(3) + ' ' + KP_T.join(' ') + ' tedtech-m3-side');
      }, wait: 3800 },
      { line: kp.at('h3', 'o1'), say: f('成果:Hikariを使うクラスは市のテストで<b>{0}点</b>伸び、使わない似たクラスは{1}点伸びました。正直に言えるのはその差、<b>+{2}</b>です。', KP_G, KP_CG, KP_EFF), run: function (a) {
        kpHot(a, [KP_O[2]]);
        kpSide(a, hd('学力の伸び') + li('生徒は成長とともに点数が上がるので、<b>似たグループ</b>と比べます。') + li('それでも、熱心な教員ほどツールを選ぶかもしれません。因果を主張するときは慎重に。', 'tedtech-bad'));
        paint(a, KP_ALL, KP_BASE);
      }, wait: 4400 },
      { line: kp.at('o2'), say: f('事業としては<b>売上継続率</b>:ARR ¥{0}Mから始まり、離れた学校で¥{1}Mを失い、拡大した学校で¥{2}M増えました。NRR = <b>{3}%</b>。', KP.arr0, KP.lost, KP.grow, KP_NRR), run: function (a) {
        kpHot(a, []);
        var sc = 2.6;
        kpSide(a, hd('売上継続率') +
          '<div class="tedtech-cap" style="margin-top:4px">' + f('期首ARR ¥{0}M', KP.arr0) + '</div>' + bar(Math.round(KP.arr0 * sc), 'blue', '¥' + KP.arr0 + 'M') +
          '<div class="tedtech-cap" style="margin-top:4px">' + f('減少 −¥{0}M', KP.lost) + '</div>' + bar(Math.round(KP.lost * sc * 2), 'red', '−' + KP.lost) +
          '<div class="tedtech-cap" style="margin-top:4px">' + f('拡大 +¥{0}M', KP.grow) + '</div>' + bar(Math.round(KP.grow * sc * 2), 'green', '+' + KP.grow) +
          '<div class="tedtech-cap" style="margin-top:4px">' + f('1年後 ¥{0}M · NRR {1}%', KP_ARR1, KP_NRR) + '</div>' + bar(Math.round(KP_ARR1 * sc), 'purple', '¥' + KP_ARR1 + 'M'));
        paint(a, KP_ALL, KP_BASE);
      }, wait: 4600 },
      { line: kp.at('h2', 'h3'), say: 'KPIは<b>チェーン</b>として読みます。教員が課題を出し、生徒が練習し、課題が終わり、学力が伸び、学校が更新する。チェーンの前の方で切れると、後で表れます。', run: function (a) {
        kpHot(a, [KP_T[2], KP_T[1], KP_T[3], KP_O[2]]);
        kpSide(a, hd('KPIのチェーン') + li('1. 教員の活用') + li('2. 週次アクティブ学習者') + li('3. 完了率') + li('4. 学力の伸び') + li('5. 更新とNRR', 'tedtech-ok'));
        paint(a, KP_ALL, KP_BASE);
      }, wait: 4200 },
      { line: kp.at('h4', 'k1', 'k2'), say: 'すべてを一緒に報告しましょう。学力の伸びが横ばいのままログインだけ増えたら、勝利ではなく警告です。', run: function (a) {
        kpHot(a, []);
        kpSide(a, hd('良いダッシュボード') + li('学校ごと、クラスごとにチェーンを示す。') + li('各KPIの定義を説明する。') + li('エンゲージメントの数字には必ず成果を組み合わせる。'));
        paint(a, KP_ALL, KP_BASE + ' tedtech-m3-moral');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'edu-systems-map': {
      facts: [['SIS', '生徒情報システム:在籍、クラス、出欠、保護者の記録'], ['LMS', '学習管理システム:コース、課題、提出物、成績簿'],
        ['OneRoster', 'SISと他のシステムの間で名簿(と成績)を送る1EdTechの標準'], ['LTI', 'Learning Tools Interoperability:利用者が識別された状態でLMSの中からツールを起動する1EdTechの標準'],
        ['xAPI / Caliper', '学習イベントの形(行為者、動詞、対象、結果)をそろえる標準']],
      pitfalls: ['名簿連携もSSOもないツールを買い、教員がクラスとパスワードを手で作る。', 'システムごとに生徒IDが違い、報告のために何も結合できない。',
        'オフボーディングを忘れる:生徒が去った後もアカウントとデータが残る。'],
      uses: ['学校のRFP(提案依頼書)の連携の章を書く。', '教育委員会向けのデータダッシュボードを計画する。'],
      interview: [{ q: '教員が「練習アプリのクラス名簿が間違っている」と言います。最初にどこを見ますか?', a: '名簿の流れです。SISでその生徒は正しいか、直近のOneRoster(またはCSV)連携は動いたか、そのレコードで失敗していないか、アプリは同じIDでクラスを対応付けているか。名簿のバグの多くはアプリそのものではなく、連携かIDの不一致です。' }]
    },
    'item-analysis': {
      facts: [['問題', 'テストの1問'], ['難易度(p)', '正解した受験者の割合。pが高いほど易しい問題'],
        ['識別力(D)', '上位群の正答率から下位群の正答率を引いたもの'], ['錯乱肢', '多肢選択問題の誤った選択肢']],
      pitfalls: ['問題を確認せずに採点し、正解キーの誤りで生徒が点を失う。', '難しい問題をすべて外す:Dが良い難問は役に立ちます。', 'ごく小さなグループでpとDを読む:10人なら1人の解答でpが0.1動きます。'],
      uses: ['成績を公表する前に学校のテストを見直す。', '問題バンクを健全に保つ:pとDを保存し、弱い問題を引退させる。'],
      interview: [{ q: 'ある問題がp = 0.2、D = −0.2です。どうしますか?', a: '採点の前に保留します。Dがマイナスなのは得意な生徒の方が苦手な生徒より悪かったということで、多くは正解キーの誤り、2つ目の正答、紛らわしい文言を示します。上位群がどの錯乱肢を選んだか確認し、キーを直すか問題を外してから採点し直します。' }]
    },
    'edtech-kpis': {
      facts: [['アクティベーション率', '1回以上ログインした学習者 ÷ ライセンス学習者'], ['週次アクティブ率', '今週本当に学習した学習者 ÷ ライセンス学習者'],
        ['教員の活用', '定期的に課題を出す教員 ÷ ライセンス教員'], ['売上継続率(NRR)', '(期首ARR − 減少 + 拡大) ÷ 期首ARR。100%を超えれば既存顧客が成長している']],
      pitfalls: ['ログインやダウンロードを成功として報告する。', '比較群なしに学力の伸びを主張する。', '誰も製品を使っていないクラスを平均が隠す。'],
      uses: ['更新前の学校顧客への四半期報告。', 'カスタマーサクセスチームが、先に支援すべき学校を選ぶ。'],
      interview: [{ q: '週次アクティブ学習者が20%増えたのにテスト結果は横ばいです。どうしますか?', a: '「アクティブ」が何を数えているか(アプリを開いただけか、練習を終えたか)、増えた活動がテストされる力を育てる種類か、どのクラスが増やしているかを確認します。そのうえで、効果を主張する前にクラスごとに利用と成果を組み合わせます。' }]
    }
  });
})();
