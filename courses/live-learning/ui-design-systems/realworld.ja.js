/* UI Design & Design Systems track: Real world lessons (level 'pro'):
 * a UI audit for a client, rolling a system out across teams and vendors in Japan, and UI for Japanese users.
 * Stage is 800 x 450 px. Notes panel lines are found by fixed keys (notes() rows are [key, text]).
 * Every step paints its full end state; every number on stage comes from the fixed data below, with checks.
 * People, companies and figures are fictional examples. Laws and standards are named for general education
 * only (check the official source). CSS: realworld.css (every class and id starts with uds4-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, id, t) { a.rm(id, TONES); if (t) a.add(id, t); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="uds4-li' + (c ? ' ' + c : '') + '">' + h + '</div>'; };
  var moral = function (id, t) { return I(id, 0, 396, '<span>' + t + '</span>', { w: 800, cls: 'moral hidden' }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error('ui-design-systems pro ' + name + ': no note ' + arguments[k]);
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
  var pct = function (a, b) { return Math.round(100 * a / b); };

  var S = [];

  /* ======================= 10. UI audit ======================= */
  var N10 = notes('audit', [
    ['h', '# 顧客：Hoshizora Travel · 予約アプリ'],
    ['pain', '6 年間、3 社のベンダー：画面の見た目がばらばらで、リリースが遅い'],
    ['', ''],
    ['inv', '# 1. 棚卸し（インベントリ）'],
    ['inv1', 'すべてのボタン、色、文字サイズ、間隔をスクリーンショットする'],
    ['group', '# 2. 実は同じものをまとめる'],
    ['group1', '23 個のボタン → 4 種類：primary、secondary、text、danger'],
    ['', ''],
    ['cut', '# 3. 統合する'],
    ['cut1', '93 スタイル → 31（67% 減）'],
    ['', ''],
    ['prio', '# 4. 利用頻度で優先順位を付ける'],
    ['prio1', 'Button ＋ input ＋ card ＝ コンポーネント利用の 85%'],
    ['', ''],
    ['plan', '# 5. 12 週間の計画'],
    ['plan1', '基盤 → 中核コンポーネント → 主要画面の移行'],
    ['', ''],
    ['take', '# まとめ'],
    ['take1', 'まず数え、次に減らし、最もよく使われるものから作る']
  ]);
  /* before / after per category: [label, before, after] */
  var AU = [['ボタンのスタイル', 23, 4], ['文字色', 41, 12], ['文字サイズ', 17, 7], ['余白の値', 12, 8]];
  var AU_B = sum(AU.map(function (x) { return x[1]; })), AU_A = sum(AU.map(function (x) { return x[2]; }));
  var AU_CUT = pct(AU_B - AU_A, AU_B);
  /* the 23 buttons fall into 4 groups */
  var AU_GROUPS = [['primary', 9, 'blue'], ['secondary', 7, 'gray'], ['text', 4, 'purple'], ['danger', 3, 'red']];
  /* component uses (screens) */
  var AU_USE = [['Button', 180], ['テキスト入力', 95], ['カード', 60], ['日付選択', 42], ['タブ', 18]];
  var AU_USES = sum(AU_USE.map(function (x) { return x[1]; })), AU_TOP3 = AU_USE[0][1] + AU_USE[1][1] + AU_USE[2][1];
  var AU_TOP3P = pct(AU_TOP3, AU_USES);
  if (AU_B !== 93 || AU_A !== 31 || AU_CUT !== 67 || sum(AU_GROUPS.map(function (g) { return g[1]; })) !== AU[0][1] ||
    AU_USES !== 395 || AU_TOP3 !== 335 || AU_TOP3P !== 85) throw new Error('audit: data');
  /* small deterministic variety for the 23 button chips: [radius, hex] */
  var AU_HEX = { blue: ['#2563EB', '#1D4ED8', '#3B5BDB', '#1E40AF', '#2B6CB0', '#1C64F2', '#2F54EB', '#1A56DB', '#2563C9'],
    gray: ['#475569', '#4B5563', '#52525B', '#57534E', '#44403C', '#374151', '#3F3F46'], purple: ['#7C3AED', '#6D28D9', '#7E22CE', '#6B21A8'], red: ['#DC2626', '#B91C1C', '#C53030'] };
  var AU_CHIPS = [];
  AU_GROUPS.forEach(function (g, gi) { range(g[1]).forEach(function (j) { AU_CHIPS.push([gi, j, AU_HEX[g[2]][j], [2, 4, 6, 8, 10, 14, 18, 0, 5][j]]); }); });
  /* shuffled grid order (fixed), so the inventory looks messy before grouping */
  var AU_ORDER = [5, 12, 20, 0, 17, 9, 14, 3, 22, 7, 18, 1, 11, 21, 6, 15, 2, 19, 10, 4, 16, 8, 13];
  if (AU_CHIPS.length !== 23 || AU_ORDER.length !== 23 || AU_ORDER.slice().sort(function (x, y) { return x - y; }).join() !== range(23).join()) throw new Error('audit: chips');
  var AU_C = ids('uds4-a-k', 23), AU_G = ids('uds4-a-g', 4), AU_BB = ids('uds4-a-b', 4), AU_BL = ids('uds4-a-l', 4), AU_U = ids('uds4-a-u', 5), AU_P = ids('uds4-a-p', 3);
  var AU_ALL = AU_C.concat(AU_G, AU_BB, AU_BL, AU_U, AU_P, ['uds4-a-brief', 'uds4-a-side', 'uds4-a-tot', 'uds4-a-uh', 'uds4-a-ph', 'uds4-a-pl0', 'uds4-a-pl1', 'uds4-a-pl2', 'uds4-a-moral']);
  var AU_PX = 7;
  var auGrid = function (a) {
    AU_ORDER.forEach(function (ci, pos) { a.move(AU_C[ci], 40 + (pos % 6) * 62, 70 + Math.floor(pos / 6) * 52); });
  };
  var auGroup = function (a) {
    var n = [0, 0, 0, 0];
    AU_CHIPS.forEach(function (c, k) {
      var g = c[0], j = n[g]++;
      a.move(AU_C[k], 52 + g * 182 + (j % 3) * 54, 106 + Math.floor(j / 3) * 40);
    });
  };
  var auBars = function (a, after) {
    AU.forEach(function (x, k) {
      var v = after ? x[2] : x[1];
      a.css(AU_BB[k], 'width', (v * AU_PX) + 'px');
      a.text(AU_BB[k], '<span>' + (after ? x[1] + ' → ' : '') + v + '</span>');
      tone(a, AU_BB[k], after ? 'green' : 'red');
    });
    a.text('uds4-a-tot', after ? '合計 ' + AU_B + ' → <b>' + AU_A + '</b> · ' + AU_CUT + '% のスタイル削減' : '合計 ' + AU_B + ' 種類のスタイル');
  };
  var AU_PLAN = [['基盤', 'トークン：色、文字、余白', 1, 3, 'purple'], ['中核コンポーネント', 'ボタン、入力欄、カード', 4, 8, 'blue'], ['移行', '上位 10 画面', 9, 12, 'green']];
  var AU_W0 = 220, AU_WK = 44;
  if (AU_PLAN[2][3] !== 12) throw new Error('audit: plan');
  S.push({
    level: 'pro', id: 'uids-audit', title: '事例：散らかったプロダクト UI を監査する', pillar: '監査', file: 'audit.md',
    tag: '長年ずれてきた顧客の UI。何かを作る前に、<b>数え、まとめ、減らし、優先順位を付けます</b>。',
    code: N10.code,
    html:
      I('uds4-a-brief', 40, 50, hd('顧客の依頼 · Hoshizora Travel') + li('国内旅行の予約アプリ。6 年かけて 3 社のベンダーが作った。') +
        li('ユーザーは画面が「別々のアプリのよう」だと言う。') + li('新しい画面 1 つに約 5 営業日かかる。') + li('目標：一貫した見た目と、より速い開発。'), { w: 380, cls: 'card blue uds4-side hidden' }) +
      I('uds4-a-side', 460, 50, '', { w: 310, cls: 'card gray uds4-side hidden' }) +
      AU_CHIPS.map(function (c, k) {
        return I(AU_C[k], 40, 70, '<span style="background:' + c[2] + ';border-radius:' + c[3] + 'px">' + '予約' + '</span>', { w: 50, h: 30, cls: 'uds4-chip uds4-g' + c[0] + ' hidden' });
      }).join('') +
      AU_GROUPS.map(function (g, k) {
        return I(AU_G[k], 40 + k * 182, 60, '<b>' + g[0] + '</b><span>' + g[1] + '</span>', { w: 170, h: 200, cls: 'uds4-grp ' + g[2] + ' hidden' });
      }).join('') +
      AU.map(function (x, k) {
        return I(AU_BL[k], 30, 76 + k * 56, x[0], { w: 150, h: 36, cls: 'uds4-blab hidden' }) +
          I(AU_BB[k], 190, 76 + k * 56, '', { w: x[1] * AU_PX, h: 36, cls: 'uds4-bar red hidden' });
      }).join('') +
      I('uds4-a-tot', 190, 312, '', { w: 420, cls: 'uds4-formula hidden' }) +
      I('uds4-a-uh', 40, 48, '各コンポーネントを使っている画面の数', { w: 500, cls: 'uds4-cap hidden' }) +
      AU_USE.map(function (u, k) {
        return I(AU_U[k], 40, 80 + k * 50, '<b>' + u[0] + '</b><i style="width:' + Math.round(u[1] * 1.4) + 'px"></i><span>' + u[1] + '</span>', { w: 440, h: 36, cls: 'uds4-use' + (k < 3 ? ' uds4-top' : '') + ' hidden' });
      }).join('') +
      I('uds4-a-ph', AU_W0, 70, '<span>1 週目</span><span>12 週目</span>', { w: 12 * AU_WK, cls: 'uds4-wk hidden' }) +
      AU_PLAN.map(function (p, k) {
        return I(AU_P[k], AU_W0 + (p[2] - 1) * AU_WK, 100 + k * 70, '<b>' + p[0] + '</b><small>' + p[1] + '</small>', { w: (p[3] - p[2] + 1) * AU_WK - 4, h: 54, cls: 'uds4-gantt ' + p[4] + ' hidden' }) +
          I('uds4-a-pl' + k, 30, 100 + k * 70, '週 ' + p[2] + '–' + p[3], { w: 170, h: 54, cls: 'uds4-blab hidden' });
      }).join('') +
      moral('uds4-a-moral', 'まず数え、次に減らし、最もよく使われるものから作る'),
    steps: [
      { line: N10.at('h', 'pain'), say: '実際にありそうな顧客の依頼です。<b>Hoshizora Travel</b> の予約アプリは、6 年かけて 3 社のベンダーが作りました。画面はもうそろっておらず、毎回のリリースが遅れています。', run: function (a) {
        a.text('uds4-a-side', hd('最初に聞くこと') + li('いまの UI には実際に何が入っている？') + li('どの部品が最もよく使われている？') + li('顧客は何を測って成功とみなす？'));
        paint(a, AU_ALL, 'uds4-a-brief uds4-a-side');
      }, wait: 4000 },
      { line: N10.at('inv', 'inv1'), say: '手順 1、<b>棚卸し</b>：製品のすべてのボタンをスクリーンショットします。Hoshizora には <b>' + AU[0][1] + ' 種類のボタンスタイル</b>があります。', run: function (a) {
        auGrid(a);
        a.text('uds4-a-side', hd('棚卸し') + li('古いデザインファイルではなく、実際の画面を集める。') + li('すべての実例を 1 枚のボードに並べる。') + li('色、文字サイズ、間隔も同じようにする。'));
        paint(a, AU_ALL, AU_C.join(' ') + ' uds4-a-side');
      }, wait: 4000 },
      { line: N10.at('group', 'group1'), say: '手順 2、<b>グループ化</b>：違いのほとんどは偶然です。 ' + AU[0][1] + ' 個のボタンは、実は <b>4 種類</b>だけ：primary、secondary、text、danger。', run: function (a) {
        auGroup(a);
        paint(a, AU_ALL, AU_C.concat(AU_G).join(' '));
      }, wait: 4000 },
      { line: N10.at('cut'), say: 'ほかのスタイルも数えます：<b>' + AU[1][1] + ' 色の文字色</b>、 ' + AU[2][1] + ' 種類の文字サイズ、 ' + AU[3][1] + ' 種類の余白の値。合計 ' + AU_B + ' スタイルです。', run: function (a) {
        auBars(a, false);
        paint(a, AU_ALL, AU_BB.concat(AU_BL).join(' ') + ' uds4-a-tot');
      }, wait: 4000 },
      { line: N10.at('cut1'), say: '手順 3、<b>統合</b>：それぞれを最も近いトークンに対応付けます。 ' + AU_B + ' スタイルが <b>' + AU_A + '</b> に。つまり ' + AU_CUT + '% 減です。', run: function (a) {
        auBars(a, true);
        paint(a, AU_ALL, AU_BB.concat(AU_BL).join(' ') + ' uds4-a-tot');
        a.flash('uds4-a-tot');
      }, wait: 4000 },
      { line: N10.at('prio', 'prio1'), say: '手順 4、<b>優先順位付け</b>：Button、Text input、Card の登場回数は、コンポーネント利用全体のうち ' + AU_TOP3 + ' / ' + AU_USES + ' 回（' + AU_TOP3P + '%）。これらを先に作ります。', run: function (a) {
        a.text('uds4-a-side', hd('作る順番') + li('上位 3 つで利用の <b>' + AU_TOP3P + '%</b> をまかなう。', 'uds4-ok') + li('日付選択とタブは、基盤が安定してから。') + li('すばやく目に見える成果が、顧客の支持をつなぎ止める。'));
        paint(a, AU_ALL, AU_U.join(' ') + ' uds4-a-uh uds4-a-side');
      }, wait: 4000 },
      { line: N10.at('plan', 'plan1'), say: '手順 5、<b>12 週間の計画</b>：まず基盤（トークン）、次に中核コンポーネント、最後に利用の多い 10 画面を移行します。', run: function (a) {
        paint(a, AU_ALL, AU_P.join(' ') + ' uds4-a-ph uds4-a-pl0 uds4-a-pl1 uds4-a-pl2');
      }, wait: 4000 },
      { line: N10.at('plan1'), say: '始める前に、顧客と<b>成功の指標</b>を合意します：画面 1 つを作る日数、リリースあたりの UI のバグ数、システムを使う画面の割合。', run: function (a) {
        a.text('uds4-a-side', hd('リスクと指標') + li('リスク：ベンダーが古い CSS を足し続ける → lint ルールとレビューのチェックリストを加える。', 'uds4-warn') +
          li('指標：新しい画面 1 つあたりの日数（現在は約 5 日）。') + li('指標：リリースあたりの UI のバグ数、移行済み画面の割合。'));
        paint(a, AU_ALL, 'uds4-a-brief uds4-a-side');
      }, wait: 4200 },
      { line: N10.at('take', 'take1'), say: '<b>まず数え</b>、偶然のばらつきを減らし、よく使われる部品から作ります。その数字は、顧客への説明の根拠にもなります。', run: function (a) {
        auBars(a, true);
        paint(a, AU_ALL, AU_BB.concat(AU_BL).join(' ') + ' uds4-a-tot uds4-a-moral');
      }, wait: 4000 }
    ]
  });

  /* ======================= 11. Rollout across teams and vendors ======================= */
  var N11 = notes('rollout', [
    ['h', '# 顧客：Kawasemi Insurance · 1 つのシステム、3 つの開発チーム'],
    ['org', 'デザインシステムチーム 4 名 · 社内 Web · Vendor A（アプリ）· Vendor B（代理店ポータル）'],
    ['', ''],
    ['pilot', '# まずパイロット'],
    ['pilot1', '1 チーム、1 つのフロー。広げる前に痛いところを直す'],
    ['', ''],
    ['spec', '# 契約と仕様に書く'],
    ['spec1', '基本設計でコンポーネントとバージョンを指定する'],
    ['spec2', '検収にシステムのチェックリストを含める'],
    ['', ''],
    ['curve', '# 四半期ごとの採用率：20% → 45% → 65% → 80%'],
    ['support', '- オフィスアワー、チャットのチャンネル、チームごとのチャンピオン、日英のドキュメント'],
    ['', ''],
    ['inc', '# インシデント：メジャーリリースがベンダーのビルドを壊した'],
    ['inc1', 'バージョンを固定し、日英のリリースノートを書き、移行期間を設ける'],
    ['', ''],
    ['report', '# ステアリングコミッティへの報告'],
    ['report1', '画面あたりの日数 5 → 3 · リリースあたりの UI の不具合 31 → 12'],
    ['', ''],
    ['take', '# まとめ'],
    ['take1', '採用はデザインだけでなく、人と契約の問題でもある']
  ]);
  var RO_Q = [['Q1', 20], ['Q2', 45], ['Q3', 65], ['Q4', 80]];
  var RO_DAYS = [5, 3], RO_DEF = [31, 12];
  var RO_FAST = pct(RO_DAYS[0] - RO_DAYS[1], RO_DAYS[0]), RO_LESS = pct(RO_DEF[0] - RO_DEF[1], RO_DEF[0]);
  if (RO_FAST !== 40 || RO_LESS !== 61 || RO_Q[3][1] !== 80) throw new Error('rollout: data');
  /* org map: centre + three teams */
  var RO_N = [['デザインシステムチーム', '4 名 · Figma ライブラリ＋npm パッケージ', 300, 150, 'purple'], ['社内 Web', '見積もりと申し込み', 40, 60, 'blue'],
    ['Vendor A', '顧客向けアプリ（iOS / Android）', 560, 60, 'green'], ['Vendor B', '代理店ポータル、オフショアチーム', 300, 290, 'amber']];
  var RO_NI = ids('uds4-b-n', 4), RO_W = ids('uds4-b-w', 3), RO_QB = ids('uds4-b-q', 4), RO_T = ids('uds4-b-t', 4);
  var roMid = function (k) { var n = RO_N[k]; return [n[2] + 100, n[3] + 34]; };
  var RO_WD = [1, 2, 3].map(function (k) { var p = roMid(0), q = roMid(k); return 'M ' + p[0] + ' ' + p[1] + ' L ' + q[0] + ' ' + q[1]; });
  var RO_ALL = RO_NI.concat(RO_QB, RO_T, ids('uds4-b-ql', 4), ['uds4-b-pilot', 'uds4-b-side', 'uds4-b-spec', 'uds4-b-qh', 'uds4-b-k0', 'uds4-b-k1', 'uds4-b-k2', 'uds4-b-moral']);
  var RO_ORG = RO_NI.join(' ');
  var RO_INC = [['金 18:00', 'v4.0.0 をリリース', 'blue'], ['月 09:30', 'Vendor B のビルドが失敗：「latest」を使っていた', 'red'], ['月 11:00', '3.9 に戻す。緊急対応ガイド', 'amber'], ['翌週', '新しいリリース方針', 'green']];
  S.push({
    level: 'pro', id: 'uids-rollout', title: '事例：チームとベンダーへの展開', pillar: '採用率', file: 'rollout.md',
    tag: 'システムが役立つのはチームが使うときだけ：<b>パイロット、契約、サポート、安全なリリース</b>。',
    code: N11.code,
    html: svg(RO_WD.map(function (d, k) { return wire(RO_W[k], d, { marker: 'none' }); }).join('')) +
      RO_N.map(function (n, k) {
        return I(RO_NI[k], n[2], n[3], '<b>' + n[0] + '</b><small>' + n[1] + '</small>', { w: 200, h: 68, cls: 'uds4-node ' + n[4] + ' hidden' });
      }).join('') +
      I('uds4-b-pilot', 60, 140, 'パイロット · チェックアウトのフロー', { w: 160, cls: 'uds4-badge hidden' }) +
      I('uds4-b-side', 470, 50, '', { w: 300, cls: 'card blue uds4-side hidden' }) +
      I('uds4-b-spec', 30, 50, hd('画面仕様 · 基本設計書（抜粋）') +
        '<div class="uds4-spec"><span>コンポーネント</span><b>デザインシステム v3.x：Button、TextField、Card</b></div>' +
        '<div class="uds4-spec"><span>例外</span><b>新しいコンポーネントはデザインシステムチームの承認が必要</b></div>' +
        '<div class="uds4-spec"><span>検収</span><b>システムのチェックリストに合格、色のハードコードなし</b></div>', { w: 410, cls: 'card gray hidden' }) +
      I('uds4-b-qh', 60, 50, 'システムを使う画面の割合', { w: 360, cls: 'uds4-cap hidden' }) +
      RO_Q.map(function (q, k) {
        var h = q[1] * 2.6;
        return I(RO_QB[k], 70 + k * 90, 320 - h, '<span>' + q[1] + '%</span>', { w: 64, h: h, cls: 'uds4-col hidden' }) +
          I('uds4-b-ql' + k, 70 + k * 90, 326, q[0], { w: 64, cls: 'uds4-cap uds4-c hidden' });
      }).join('') +
      RO_INC.map(function (t, k) {
        return I(RO_T[k], 40, 60 + k * 76, '<b>' + t[0] + '</b><span>' + t[1] + '</span>', { w: 400, h: 60, cls: 'uds4-tl ' + t[2] + ' hidden' });
      }).join('') +
      [['画面 1 つを作る日数', RO_DAYS[0] + ' → ' + RO_DAYS[1], RO_FAST + '% 速く'], ['リリースあたりの UI の不具合', RO_DEF[0] + ' → ' + RO_DEF[1], RO_LESS + '% 減'],
        ['システムを使う画面', RO_Q[0][1] + '% → ' + RO_Q[3][1] + '%', '目標達成']].map(function (k3, k) {
        return I('uds4-b-k' + k, 40 + k * 250, 110, '<small>' + k3[0] + '</small><b>' + k3[1] + '</b><span>' + k3[2] + '</span>', { w: 220, h: 140, cls: 'uds4-kpi hidden' });
      }).join('') +
      moral('uds4-b-moral', '採用はデザインだけでなく、人と契約の問題でもある'),
    steps: [
      { line: N11.at('h', 'org'), say: '<b>Kawasemi Insurance</b> には 4 名のデザインシステムチームと 3 つの開発チームがあり、そのうち 2 つは外部ベンダーです。チームごとに習慣も締め切りも違います。', run: function (a) {
        paint(a, RO_ALL, RO_ORG);
        wires(a, RO_W, RO_W.join(' '));
      }, wait: 4000 },
      { line: N11.at('pilot', 'pilot1'), say: 'まず<b>パイロット</b>から：社内 Web チームが 1 つのフロー（チェックアウト）をシステムで作り直します。彼らの困りごとが最初の修正点になります。', run: function (a) {
        a.text('uds4-b-side', hd('なぜパイロットか') + li('3 チームが頼る前に、本物のフィードバックが得られる。') + li('ベンダーに見せられる成功例になる。') + li('足りない部品が早く見つかる：日付入力、エラーの要約。'));
        paint(a, RO_ALL, 'uds4-b-n0 uds4-b-n1 uds4-b-pilot uds4-b-side');
        wires(a, RO_W, RO_W[0]);
        a.send('uds4-b-n1', 'uds4-b-n0', 'フィードバック');
      }, wait: 4000 },
      { line: N11.at('spec', 'spec1', 'spec2'), say: 'ベンダーとは文書にします：<b>基本設計書</b>でコンポーネントとバージョンを指定し、<b>検収</b>にシステムのチェックリストを含めます。', run: function (a) {
        a.text('uds4-b-side', hd('日本の契約') + li('請負契約では、仕様にないことを後から求めるのは難しい。') +
          li('だから仕様と検収の基準に、システム、バージョン、チェックリストを明記する。') + li('一般的な説明です：自社の契約条件を確認してください。'));
        paint(a, RO_ALL, 'uds4-b-spec uds4-b-side');
        wires(a, RO_W, '');
      }, wait: 4400 },
      { line: N11.at('curve'), say: '採用率は一歩ずつ伸びます：4 四半期で、システムを使う画面は <b>' + RO_Q.map(function (q) { return q[1] + '%'; }).join(' → ') + '</b> に。', run: function (a) {
        a.text('uds4-b-side', hd('曲線を動かしたもの') + li('Q1：パイロットだけ。') + li('Q2：Vendor A が新しい画面をシステムで作り始める。') + li('Q3〜Q4：計画していた機能開発に合わせて古い画面を移行。'));
        paint(a, RO_ALL, RO_QB.join(' ') + ' uds4-b-ql0 uds4-b-ql1 uds4-b-ql2 uds4-b-ql3 uds4-b-qh uds4-b-side');
        wires(a, RO_W, '');
      }, wait: 4000 },
      { line: N11.at('support'), say: '<b>サポート</b>がチームを前に進めます：週 1 回のオフィスアワー、チャットのチャンネル、チームごとのチャンピオン、そしてオフショアチームのための<b>日本語と英語</b>のドキュメント。', run: function (a) {
        a.text('uds4-b-side', hd('サポートの形') + li('毎週水曜日にオフィスアワー。') + li('チャットのチャンネルでは 1 営業日以内に回答。') + li('各チームのチャンピオンが新しい画面をレビューする。') + li('ドキュメントとリリースノートは日本語と英語で。'));
        paint(a, RO_ALL, RO_ORG + ' uds4-b-side');
        wires(a, RO_W, RO_W.join(' '));
        [1, 2, 3].forEach(function (k) { a.later(k * 300, function () { a.send('uds4-b-n0', RO_NI[k], 'サポート'); }); });
      }, wait: 4000 },
      { line: N11.at('inc', 'inc1'), say: '<b>インシデント</b>：v4.0.0 が金曜日の夕方に出ました。Vendor B のビルドは「latest」を取り込み、月曜日の朝に失敗しました。', run: function (a) {
        a.text('uds4-b-side', hd('新しいリリース方針') + li('チームはバージョン範囲（例：^3.9.0）で固定し、メジャーが不意に届かないようにする。', 'uds4-ok') +
          li('メジャーは週の前半に、日英のリリースノートと移行期間を付けて出す。', 'uds4-ok') + li('責めない振り返り：失敗したのは人ではなくプロセス。'));
        paint(a, RO_ALL, RO_T.join(' ') + ' uds4-b-side');
        wires(a, RO_W, '');
      }, wait: 4400 },
      { line: N11.at('report', 'report1'), say: '<b>ステアリングコミッティ</b>にはビジネスの成果を示します：画面づくりは ' + RO_FAST + '% 速く（' + RO_DAYS[0] + ' → ' + RO_DAYS[1] + ' 日）、リリースあたりの UI の不具合は ' + RO_LESS + '% 減りました。', run: function (a) {
        paint(a, RO_ALL, 'uds4-b-k0 uds4-b-k1 uds4-b-k2');
        wires(a, RO_W, '');
      }, wait: 4000 },
      { line: N11.at('report1'), say: 'システムを、本番稼働で終わるプロジェクトではなく、<b>続いていくプロダクト</b>（チームとロードマップ）として予算化するよう求めます。', run: function (a) {
        a.text('uds4-b-side', hd('来年') + li('4 名のチームをプロダクトチームとして残す。') + li('ロードマップ：データ表、日付選択、ダークモード。') + li('各ベンダーと四半期ごとのレビュー。'));
        paint(a, RO_ALL, RO_ORG + ' uds4-b-side');
        wires(a, RO_W, RO_W.join(' '));
      }, wait: 4000 },
      { line: N11.at('take', 'take1'), say: 'システムの展開は、コンポーネントと同じくらい<b>人、契約、安全なリリース</b>の問題です。', run: function (a) {
        paint(a, RO_ALL, 'uds4-b-k0 uds4-b-k1 uds4-b-k2 uds4-b-moral');
        wires(a, RO_W, '');
      }, wait: 4000 }
    ]
  });

  /* ======================= 12. UI for Japanese users ======================= */
  var N12 = notes('japan-ui', [
    ['h', '# 日本のユーザーのための UI デザイン'],
    ['len', '英語と日本語では、ラベルの長さと幅が変わる'],
    ['', ''],
    ['type', '# 文字'],
    ['font', '- システムフォント：ヒラギノ（Apple）、游ゴシック／メイリオ（Windows）、Noto Sans JP'],
    ['lh', '- 本文の行の高さは 1.7〜1.8 程度。疑似的な斜体は避ける'],
    ['break', '- 改行：行頭に 、。」 を置かない（禁則処理）'],
    ['', ''],
    ['form', '# フォーム'],
    ['name', '- 姓が先：姓 · 名。必要ならフリガナ（読み）も'],
    ['addr', '- 〒 7 桁の郵便番号 → 都道府県と市区町村を入力'],
    ['width', '- 全角と半角の数字を受け付け、正規化する'],
    ['', ''],
    ['date', '# 日付と価格'],
    ['date1', '2026年12月25日（金） · 一部の公的な書式では令和8年'],
    ['yen', '価格は円で小数なし。税込の総額を表示する'],
    ['', ''],
    ['law', '# 日本のアクセシビリティ'],
    ['law1', 'JIS X 8341-3:2016 · 2024 年 4 月から合理的配慮が義務に'],
    ['', ''],
    ['take', '# まとめ'],
    ['take1', '言葉だけでなく、レイアウトとフォームもローカライズする']
  ]);
  var JP_D = new Date(Date.UTC(2026, 11, 25));
  var JP_WD = '日月火水木金土'.charAt(JP_D.getUTCDay());
  var JP_REIWA = 2026 - 2018;
  if (JP_WD !== '金' || JP_REIWA !== 8) throw new Error('japan-ui: date');
  var JP_ALL = ['uds4-c-en', 'uds4-c-ja', 'uds4-c-side', 'uds4-c-font', 'uds4-c-p15', 'uds4-c-p18', 'uds4-c-kb', 'uds4-c-ko', 'uds4-c-form', 'uds4-c-zip', 'uds4-c-date', 'uds4-c-law', 'uds4-c-moral'];
  /* Japanese sample text is shown as-is in both languages (it is the subject of the lesson) */
  var JP_PARA = '新しい予約画面では、日付と人数を選ぶだけで空室を確認できます。お支払いは最後の画面でまとめて行います。';
  S.push({
    level: 'pro', id: 'uids-japan-ui', title: '日本のユーザーのための UI デザイン', pillar: '日本', file: 'japan-ui.md',
    tag: '日本語の UI には、ラベルの翻訳だけでなく、専用の<b>フォント、行の高さ、改行、フォーム、書式</b>が必要です。',
    code: N12.code,
    html:
      I('uds4-c-en', 40, 56, '<div class="uds4-pc"><b>Ryokan Hanabi</b><small>2 nights · 2 guests</small><em>¥48,000</em><span class="uds4-pb">Book now</span></div><small class="uds4-lb">English</small>', { w: 300, cls: 'uds4-pcw hidden' }) +
      I('uds4-c-ja', 40, 216, '<div class="uds4-pc"><b>旅館はなび</b><small>2泊・大人2名</small><em>¥48,000（税込）</em><span class="uds4-pb">予約する</span></div><small class="uds4-lb">日本語</small>', { w: 300, cls: 'uds4-pcw hidden' }) +
      I('uds4-c-side', 410, 56, '', { w: 360, cls: 'card blue uds4-side hidden' }) +
      I('uds4-c-font', 40, 56, hd('フォントスタック（CSS）') + '<code>font-family: "Hiragino Sans", "Hiragino Kaku Gothic ProN", "Noto Sans JP", "Yu Gothic", Meiryo, sans-serif;</code>' +
        li('日本語フォントには数千の文字が入っているため、Web フォントのファイルは大きい：サブセット化するか、システムフォントに任せる。'), { w: 340, cls: 'card gray uds4-side hidden' }) +
      I('uds4-c-p15', 40, 60, '<small>line-height: 1.4</small><p lang="ja" style="line-height:1.4">' + JP_PARA + '</p>', { w: 340, cls: 'uds4-para uds4-bad hidden' }) +
      I('uds4-c-p18', 40, 210, '<small>line-height: 1.8</small><p lang="ja" style="line-height:1.8">' + JP_PARA + '</p>', { w: 340, cls: 'uds4-para uds4-good hidden' }) +
      I('uds4-c-kb', 40, 70, '<small>✗ 行頭に「。」が来ている</small><p lang="ja">お支払いは最後の画面で行います<br>。確認メールが届きます。</p>', { w: 340, cls: 'uds4-para uds4-bad hidden' }) +
      I('uds4-c-ko', 40, 210, '<small>✓ line-break: strict</small><p lang="ja">お支払いは最後の画面で行いま<br>す。確認メールが届きます。</p>', { w: 340, cls: 'uds4-para uds4-good hidden' }) +
      I('uds4-c-form', 40, 50, '<div class="uds4-frow"><label>姓 <i>苗字</i></label><label>名 <i>名前</i></label></div>' +
        '<div class="uds4-frow"><span>山田</span><span>花子</span></div>' +
        '<div class="uds4-frow"><label>セイ <i>読み</i></label><label>メイ <i>読み</i></label></div>' +
        '<div class="uds4-frow"><span>ヤマダ</span><span>ハナコ</span></div>', { w: 340, cls: 'uds4-form hidden' }) +
      I('uds4-c-zip', 40, 50, '<div class="uds4-frow"><label>郵便番号 <i>7 桁</i></label></div><div class="uds4-frow"><span>〒 １５０−０００１ → 150-0001</span></div>' +
        '<div class="uds4-frow"><label>都道府県 · 市区町村 <i>自動入力</i></label></div><div class="uds4-frow"><span class="uds4-auto">東京都 渋谷区 神宮前</span></div>' +
        '<div class="uds4-frow"><label>番地 · 建物名 <i>ユーザーが入力</i></label></div><div class="uds4-frow"><span>1-2-3 はなびビル 4F</span></div>', { w: 340, cls: 'uds4-form hidden' }) +
      I('uds4-c-date', 40, 60, '<div class="uds4-fmt"><small>西暦</small><b>2026年12月25日（' + JP_WD + '）</b></div>' +
        '<div class="uds4-fmt"><small>和暦（一部の公的な書式）</small><b>令和' + JP_REIWA + '年12月25日</b></div>' +
        '<div class="uds4-fmt"><small>価格（税込）</small><b>¥12,800（税込）</b></div>', { w: 340, cls: 'uds4-fmts hidden' }) +
      I('uds4-c-law', 40, 60, hd('日本のアクセシビリティのルール（2026 年時点）') +
        li('<b>JIS X 8341-3:2016</b>：日本の Web アクセシビリティの規格。WCAG 2.0 と整合している。') +
        li('改正障害者差別解消法により、2024 年 4 月から民間事業者にも<b>合理的配慮</b>の提供が義務付けられた。') +
        li('一般的な説明です：自分のケースは公式の情報源で確認してください。', 'uds4-warn'), { w: 380, cls: 'card purple uds4-side hidden' }) +
      moral('uds4-c-moral', '言葉だけでなく、レイアウトとフォームもローカライズする'),
    steps: [
      { line: N12.at('h', 'len'), say: '同じ予約カードの英語版と日本語版です。ラベルの<b>長さと幅</b>が変わり、日本の価格には「税込」が付くことがよくあります。', run: function (a) {
        a.text('uds4-c-side', hd('両方に合わせてデザインする') + li('“Book now” → 「予約する」：文字数は少ないが、1 文字ずつが全角。') + li('ボタンの幅を固定しない。ラベルに合わせて伸びるようにする。') +
          li('ダミーテキストではなく、本物の日本語で早めにテストする。'));
        paint(a, JP_ALL, 'uds4-c-en uds4-c-ja uds4-c-side');
      }, wait: 4000 },
      { line: N12.at('type', 'font'), say: '<b>日本語のフォントスタック</b>を使います：Apple 端末ではヒラギノ、Windows では游ゴシックかメイリオ、Web フォントなら Noto Sans JP。', run: function (a) {
        a.text('uds4-c-side', hd('フォント') + li('日本語フォントをスタックに入れないと、かなと漢字が意図しないフォントで表示されることがある。') + li('ページに <code>lang="ja"</code> を設定し、ブラウザが日本語の字形を選べるようにする。'));
        paint(a, JP_ALL, 'uds4-c-font uds4-c-side');
      }, wait: 4000 },
      { line: N12.at('lh'), say: '漢字の多い文章には、英語より<b>大きな行の高さ</b>が必要です。本文は 1.4 より 1.7〜1.8 程度のほうがずっと読みやすくなります。', run: function (a) {
        a.text('uds4-c-side', hd('行の高さと強調') + li('本文：1.7〜1.8 程度。') + li('日本語フォントには本物の斜体がほとんどない。強調には太字か色を使う。') + li('字間は 0 か、わずかに広めに。'));
        paint(a, JP_ALL, 'uds4-c-p15 uds4-c-p18 uds4-c-side');
      }, wait: 4000 },
      { line: N12.at('break'), say: '<b>禁則処理</b>（改行のルール）：行頭に 。、」 などの記号を置かないこと。CSS の <code>line-break: strict</code> で、より厳しいルールが適用されます。', run: function (a) {
        a.text('uds4-c-side', hd('改行') + li('日本語は単語の間にスペースがないので、どこでも改行されうる。') + li('文節で改行できるブラウザもある（例：Chromium の <code>word-break: auto-phrase</code>）。') +
          li('見出しとボタンは、どの幅でも目で確認する。'));
        paint(a, JP_ALL, 'uds4-c-kb uds4-c-ko uds4-c-side');
      }, wait: 4200 },
      { line: N12.at('form', 'name'), say: '名前は<b>姓が先</b>（姓、次に名）。漢字の名前は読み方が一通りではないため、<b>フリガナ</b>の欄がよく付きます。', run: function (a) {
        a.text('uds4-c-side', hd('名前の欄') + li('2 つの欄：姓と名。') + li('カタカナの読みがあれば、スタッフが電話したり並べ替えたりしやすい。') + li('外国の利用者のために、ローマ字と長い名前を受け付ける。'));
        paint(a, JP_ALL, 'uds4-c-form uds4-c-side');
      }, wait: 4000 },
      { line: N12.at('addr', 'width'), say: '住所は<b>7 桁の郵便番号</b>から始め、都道府県と市区町村を自動で入れられます。「１５０」のような全角数字も受け付けて変換します。', run: function (a) {
        a.text('uds4-c-side', hd('住所のフォーム') + li('順序：郵便番号 → 都道府県 → 市区町村 → 番地 → 建物名。') + li('エラーを出すのではなく、全角の数字を半角に正規化する。', 'uds4-ok') +
          li('全角の入力を拒むのは、フォームの離脱のよくある原因。', 'uds4-warn'));
        paint(a, JP_ALL, 'uds4-c-zip uds4-c-side');
      }, wait: 4200 },
      { line: N12.at('date', 'date1', 'yen'), say: '日付は年 → 月 → 日の順に、年月日と曜日を付けて書きます。一部の公的な書式では和暦を使います（令和' + JP_REIWA + '年 = 2026).', run: function (a) {
        a.text('uds4-c-side', hd('書式') + li('日常の価格では、円に小数はない。') + li('消費者向けの価格は税込で表示する（総額表示）。最新のルールを確認すること。') + li('書式は画面ごとではなく、共有の 1 つのフォーマッターにまとめる。'));
        paint(a, JP_ALL, 'uds4-c-date uds4-c-side');
      }, wait: 4200 },
      { line: N12.at('law', 'law1'), say: '日本では <b>JIS X 8341-3</b> が Web アクセシビリティの規格で、2024 年 4 月からは民間事業者にも合理的配慮の提供が義務付けられています。', run: function (a) {
        paint(a, JP_ALL, 'uds4-c-law');
      }, wait: 4200 },
      { line: N12.at('take', 'take1'), say: '日本のユーザーは、製品が翻訳されただけかどうかに気づきます。<b>レイアウトとフォームもローカライズし</b>、日本のユーザーとテストしましょう。', run: function (a) {
        a.text('uds4-c-side', hd('まとめ') + li('日本語のフォントスタックと lang="ja"。') + li('行の高さ 1.7〜1.8 程度、厳しい改行ルール。') + li('姓 · 名、フリガナ、郵便番号、全角の入力。') + li('年月日、小数なしの円、税込の価格。'));
        paint(a, JP_ALL, 'uds4-c-en uds4-c-ja uds4-c-side uds4-c-moral');
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'uids-audit': {
      facts: [['UI の棚卸し（インベントリ）', '稼働中の画面から集めた、UI 要素のすべての実例を並べたボード'],
        ['統合', 'ほぼ同じものを 1 つのトークンやコンポーネントにまとめること'],
        ['利用頻度による優先順位', '最も多くの画面に登場するコンポーネントから作る'],
        ['成功の指標', '作業前に合意する：画面あたりの日数、リリースあたりの UI のバグ数、移行済みの割合']],
      pitfalls: ['実際に稼働しているものではなく、古いデザインファイルから始める。',
        '1 画面も移行しないうちに大きなライブラリを作り、顧客が何か月も価値を感じられない。',
        '本当の理由があったばらつき（例：法的な警告のスタイル）まで消してしまう。'],
      uses: ['デザインシステムのプロジェクトの前に行う、固定価格の調査フェーズ。',
        '93 のスタイルが 31 になる様子を顧客に見せる、変更前後のスライド。'],
      interview: [{ q: 'すでにある製品のデザインシステムを、どう始めますか？', a: '稼働中の製品を棚卸しし、ほぼ同じものをまとめ、利用回数を数え、関係者と成功の指標を合意する。そのうえでトークンと最もよく使われるコンポーネントから作り、画面を一歩ずつ移行する。' },
        { q: '利用頻度で優先順位を付けるのはなぜ？', a: '少数のコンポーネントがほとんどの画面をまかなうから。それらを先に作れば目に見える成果が早く出て、手間に対して不統一を最も減らせる。' }]
    },
    'uids-rollout': {
      facts: [['パイロット', '1 つのチームと 1 つのフローが先にシステムを使い、問題を早く見つける'],
        ['基本設計書（きほんせっけいしょ）', '日本の SI プロジェクトの基本設計の文書。システムとバージョンを明記するのに適した場所'],
        ['検収（けんしゅう）', '納品物の受け入れ検査。デザインシステムのチェックリストを加える'],
        ['バージョン範囲', '^3.9.0 のような依存関係のルール。マイナーとパッチの更新は受け入れ、新しいメジャーは受け入れない']],
      pitfalls: ['システムをメールで告知するだけで、ベンダーが自分から採用すると期待する。',
        '移行期間なしで、週末の前にメジャーリリースを出す。',
        '経営層にビジネスの成果ではなくコンポーネントの数を報告する。'],
      uses: ['ベンダーへの RFP と検収の基準に、デザインシステムへの準拠を加える。',
        'プロダクトチームごとに 1 人のデザイナーか開発者を置く、チャンピオンのネットワーク。'],
      interview: [{ q: '外部のベンダーにデザインシステムを使ってもらうには？', a: '対価が支払われる作業の一部にする：仕様と検収の基準に明記し、アクセス権、相手の言語のドキュメント、すばやいサポートを提供し、最初の画面を一緒にレビューする。' },
        { q: 'メジャーリリースがあるチームのビルドを壊しました。何を変えますか？', a: '責めない振り返りを行い、ロールバックを手伝う。そのうえでバージョン範囲での固定を必須にし、メジャーは移行ガイドと期間を付けて週の前半に出し、各チームの言語で告知する。' }]
    },
    'uids-japan-ui': {
      facts: [['禁則処理（きんそくしょり）', '改行のルール：特定の記号（。、」など）を行頭に置かない'],
        ['フリガナ', '名前のかなでの読み。別の欄で尋ねることが多い'],
        ['全角／半角（ぜんかく／はんかく）', '全角文字と半角文字。数字はどちらも受け付けるべき'],
        ['JIS X 8341-3:2016', '日本の Web コンテンツのアクセシビリティ規格。WCAG 2.0 と整合している']],
      pitfalls: ['言語が変わると崩れる、幅を固定したボタンやタブ。',
        '電話番号や郵便番号の欄で全角数字を拒む。',
        '欧文の Web フォントだけを使い、日本語が意図しないシステムフォントで表示される。'],
      uses: ['日本の顧客が使う予約・銀行・行政のフォーム。',
        '同じ UI を英語と日本語で提供する製品。'],
      interview: [{ q: '日本向けのフォームをデザインするとき、何が変わる？', a: '姓と名を別の欄にして姓を先に、多くの場合フリガナの読み、住所を自動入力する郵便番号、大きい単位から小さい単位への住所の順序、そして半角だけでなく全角も受け付ける入力。' },
        { q: '日本語のページで行の高さを大きめにすることが多いのはなぜ？', a: '漢字は密度が高く大きさがそろっているため、英語並みの行の高さでは本文の行どうしがくっついて見える。1.7〜1.8 程度にすると、目が各行を追う余裕ができる。' }]
    }
  });
})();
