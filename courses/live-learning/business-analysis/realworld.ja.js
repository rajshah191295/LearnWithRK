/* Business Analysis & Requirements track: Real world lessons (level 'pro').
 * 10. Running a discovery workshop in Japan · 11. Requirements definition in Japanese SI projects ·
 * 12. UAT, a late change and the go/no-go call.
 * Stage is 800 x 450 px. Notes panel; steps find note lines by fixed keys. Every step paints its full end state.
 * Every number on stage comes from the fixed data below, with checks that throw if it drifts.
 * Contract and standards notes are general education, not legal advice: check the official source.
 * People, companies and figures are fictional examples. Every class and id starts with bza- (CSS: realworld.css). */
(function () {
  'use strict';
  /* ---------- helpers (the same block opens every level file) ---------- */
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var fmt = function (s) { var args = arguments; return String(s).replace(/\{(\d+)\}/g, function (m, k) { return args[+k + 1]; }); };
  var yen = function (n) { return '¥' + n.toLocaleString('en-US'); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var check = function (ok, name) { if (!ok) throw new Error('bza-data-' + name); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="bza-li' + (c ? ' ' + c : '') + '">' + h + '</div>'; };
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error('bza-note-' + name + '-' + arguments[k]);
          out.push(i);
        }
        return out;
      }
    };
  };
  var stage = function (pre) {
    var items = [], wl = [];
    var full = function (s) { return (s || '').split(/\s+/).filter(Boolean).map(function (k) { return pre + k; }); };
    return {
      id: function (k) { return pre + k; },
      I: function (k, x, y, html, o) { o = o || {}; var c = Object.assign({}, o); c.cls = (o.cls || '') + ' hidden'; items.push(pre + k); return I(pre + k, x, y, html, c); },
      W: function (k, d, o) { wl.push(pre + k); return wire(pre + k, d, o || {}); },
      paint: function (a, on, won) {
        var keep = {}, shown = full(on);
        shown.forEach(function (k) { keep[k] = 1; });
        var off = items.filter(function (k) { return !keep[k]; });
        if (off.length) a.hide(off);
        if (shown.length) a.show(shown);
        var wk = {};
        full(won).forEach(function (k) { wk[k] = 1; });
        wl.forEach(function (k) { if (wk[k]) a.draw(k); else a.rm(k, 'drawn'); });
      },
      tone: function (a, k, t) { var i = full(k); a.rm(i, TONES); if (t) a.add(i, t); },
      mark: function (a, all, on, c) {
        var keep = {};
        full(on).forEach(function (k) { keep[k] = 1; });
        full(all).forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
      }
    };
  };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var names = function (p, n) { return range(n).map(function (k) { return p + k; }).join(' '); };
  var moral = function (X, text) { return X.I('moral', 0, 396, '<span>' + text + '</span>', { w: 800, cls: 'moral bza-moral' }); };

  var S = [];
  var jp = function (j, r, e) { return '<span class="bza-jp">' + j + '</span> <span class="bza-ro">' + r + '</span>' + (e ? '<small>' + e + '</small>' : ''); };

  /* ======================= 10. Running a discovery workshop in Japan ======================= */
  (function () {
    var X = stage('bza-w-');
    var N = notes('discovery-workshop', [
      ['h1', '# 星野物流 · 配車計画（架空）'],
      ['n1', '事前：根回し。各課長と1対1で話す'],
      ['n2', '会議の場で誰も驚かないように'],
      ['b1', ''],
      ['h2', '# アジェンダ · 150分、タイムボックス付き'],
      ['a1', '目的15 · 現状40 · サイレント・ライティング20 · グループ化30'],
      ['a2', '休憩10 · ドット投票15 · 次のステップ20'],
      ['b2', ''],
      ['h3', '# サイレント・ライティング → アフィニティ'],
      ['s1', 'まず全員が書く：8人から36枚の付箋'],
      ['s2', '5グループ：11 · 9 · 7 · 5 · 4'],
      ['b3', ''],
      ['h4', '# ドット投票 · 8人 × 3票 = 24'],
      ['v1', 'トラック遅延時の再計画9 · 運転時間7'],
      ['v2', '上位2つ = 24票中16票（67%）'],
      ['b4', ''],
      ['h5', '# 事後'],
      ['f1', '議事録は当日中に'],
      ['f2', '予算は？ 稟議の時間を計画に入れる'],
      ['b5', ''],
      ['h6', '# まとめ'],
      ['m1', '事前に準備し、全員に書いてもらい、データで決める']
    ]);
    /* agenda: [block, minutes, tone] */
    var AG = [['目的とルール', 15, 'purple'], ['現状の説明', 40, 'blue'], ['各自で書く', 20, 'amber'], ['グループ化', 30, 'green'],
      ['休憩', 10, 'gray'], ['ドット投票', 15, 'red'], ['次のステップ', 20, 'purple']];
    var TOTAL = sum(AG.map(function (g) { return g[1]; })), PXM = 5;
    /* affinity groups: [theme, notes, dots] */
    var GR = [['遅延時の再計画', 11, 9, 'red'], ['運転時間を紙で管理', 9, 7, 'amber'], ['到着時刻の電話', 7, 4, 'blue'],
      ['表計算の版が乱立', 5, 3, 'green'], ['その他', 4, 1, 'gray']];
    var PEOPLE = 8, DOTS = 3, NOTES = sum(GR.map(function (g) { return g[1]; })), VOTES = sum(GR.map(function (g) { return g[2]; }));
    var TOP2 = GR[0][2] + GR[1][2], TOP_PCT = Math.round(100 * TOP2 / VOTES);
    check(TOTAL === 150 && NOTES === 36 && VOTES === PEOPLE * DOTS && TOP2 === 16 && TOP_PCT === 67, 'discovery-workshop');
    /* note positions: free grid (silent writing) and clustered (affinity) */
    var NOTE = [];
    GR.forEach(function (g, gi) { for (var i = 0; i < g[1]; i++) NOTE.push({ g: gi, i: i }); });
    var FREE = NOTE.map(function (n, k) { return { x: 70 + (k * 7 % 9) * 74, y: 130 + Math.floor(k / 9) * 46 }; });
    var CLU = NOTE.map(function (n) { return { x: 26 + n.g * 154 + (n.i % 4) * 34, y: 190 + Math.floor(n.i / 4) * 30 }; });
    var CHIEF = [['配車課長', 60, 120], ['運転課長', 580, 120], ['倉庫課長', 60, 280], ['営業課長', 580, 280]];
    var x0 = 20;
    var html =
      X.I('ba', 340, 190, '<i></i>ビジネスアナリスト', { w: 120, cls: 'bza-who blue' }) +
      CHIEF.map(function (c, k) { return X.I('ch' + k, c[1], c[2], '<i></i>' + c[0], { w: 160, cls: 'bza-who gray' }); }).join('') +
      X.I('nem', 220, 40, jp('根回し', 'nemawashi', '会議の前の静かな1対1の話し合い。懸念を早めに聞き、会議の場で誰も驚かないようにします。'), { w: 360, cls: 'bza-box purple' }) +
      AG.map(function (g, k) {
        var x = x0; x0 += g[1] * PXM;
        return X.I('ag' + k, x, 30, g[0] + fmt('<small>{0}分</small>', g[1]), { w: g[1] * PXM - 3, h: 58, cls: 'bza-seg ' + g[2] });
      }).join('') +
      X.I('agt', 20, 92, fmt('アジェンダ：<b>{0}分</b>、どのブロックもタイムボックス付き', TOTAL), { w: 760, cls: 'bza-cap' }) +
      NOTE.map(function (n, k) { return X.I('nt' + k, FREE[k].x, FREE[k].y, '', { w: 28, h: 22, cls: 'bza-note ' + GR[n.g][3] }); }).join('') +
      X.I('why', 70, 330, 'まず書くことで、上位者の声が場の空気を決める前に、若手もアイデアを出せます。', { w: 660, cls: 'bza-tag amber' }) +
      GR.map(function (g, k) { return X.I('gh' + k, 20 + k * 154, 122, g[0] + fmt('<small>付箋{0}枚</small>', g[1]), { w: 146, h: 60, cls: 'bza-box ' + g[3] }); }).join('') +
      GR.map(function (g, k) { return X.I('dv' + k, 20 + k * 154, 290, '<span class="bza-dots">' + '●'.repeat(g[2]) + '</span> <b>' + g[2] + '</b>', { w: 146, cls: 'bza-box bza-ctr ' + g[3] }); }).join('') +
      X.I('top', 20, 350, fmt('上位2テーマ：<b>{1}票中{0}票</b>（{2}%）。これがプロジェクトの最初のスコープになります。', TOP2, VOTES, TOP_PCT), { w: 760, cls: 'bza-tag green' }) +
      X.I('min', 20, 122, hd('当日中') + jp('議事録', 'gijiroku', '議事録：決定事項、未解決の質問、担当者と期日付きのアクション。'), { w: 370, cls: 'bza-box blue' }) +
      X.I('rin', 410, 122, hd('予算が必要なら') + jp('稟議', 'ringi', '書面の提案を回覧し、階層を上って承認を得る仕組み。スケジュールにその時間を入れます。'), { w: 370, cls: 'bza-box purple' }) +
      moral(X, '事前に準備し、全員に書いてもらい、データで決める');
    var AGS = names('ag', AG.length) + ' agt', NTS = names('nt', NOTE.length), GHS = names('gh', 5), DVS = names('dv', 5);
    var notesAt = function (a, mode) { NOTE.forEach(function (n, k) { var p = mode === 'free' ? FREE[k] : CLU[k]; a.move(X.id('nt' + k), p.x, p.y); }); };
    var hot = function (a, on) { X.mark(a, AG.map(function (g, k) { return 'ag' + k; }).join(' '), on, 'bza-on'); };
    S.push({
      level: 'pro', id: 'discovery-workshop', title: '日本でディスカバリー・ワークショップを進める', pillar: 'ファシリテーション', file: 'workshop.md',
      tag: '<b>根回し</b>で準備し、アジェンダにタイムボックスを設け、全員に書いてもらい、投票でスコープを決めます。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h1', 'n1', 'n2'), say: '星野物流は配車計画の仕組みを入れ替えたいと考えています。ワークショップの前に、アナリストは各課長と<b>1対1</b>で会います。', run: function (a) {
          X.paint(a, 'ba nem ' + names('ch', 4));
          [0, 1, 2, 3].forEach(function (k) { a.later(k * 350, function () { a.send(X.id('ba'), X.id('ch' + k), '懸念は？'); }); });
        }, wait: 4200 },
        { line: N.at('h2', 'a1', 'a2'), say: 'アジェンダは<b>150分</b>。どのブロックもタイムボックス付きで、準備できるよう事前に共有します。', run: function (a) {
          X.paint(a, AGS); hot(a, '');
        }, wait: 3800 },
        { line: N.at('h3', 's1'), say: '<b>サイレント・ライティング</b>では、全員が付箋1枚に1つのアイデアを書きます。20分で8人から36枚です。', run: function (a) {
          X.paint(a, AGS + ' ' + NTS + ' why'); hot(a, 'ag2'); notesAt(a, 'free');
        }, wait: 4000 },
        { line: N.at('s2'), say: '次に、全員で付箋を<b>アフィニティ</b>に分けます。似たアイデアをまとめ、グループに名前をつけます。', run: function (a) {
          X.paint(a, AGS + ' ' + NTS + ' ' + GHS); hot(a, 'ag3'); notesAt(a, 'clu');
        }, wait: 4000 },
        { line: N.at('h4', 'v1'), say: '<b>ドット投票</b>：8人が3票ずつ、計24票を最も困っているテーマに貼ります。', run: function (a) {
          X.paint(a, AGS + ' ' + NTS + ' ' + GHS + ' ' + DVS); hot(a, 'ag5'); notesAt(a, 'clu');
        }, wait: 4000 },
        { line: N.at('v2'), say: '上位2テーマが<b>24票中16票</b>、67%を集めます。声の大きい意見ではなく、はっきりした共通の選択です。', run: function (a) {
          X.paint(a, AGS + ' ' + NTS + ' ' + GHS + ' ' + DVS + ' top'); hot(a, 'ag5'); notesAt(a, 'clu');
          X.mark(a, GHS, 'gh0 gh1', 'bza-on');
        }, wait: 4000 },
        { line: N.at('h5', 'f1'), say: '<b>議事録</b>は当日中に送ります。決定事項、未解決の質問、担当者と期日付きのアクションです。', run: function (a) {
          X.paint(a, AGS + ' min'); hot(a, 'ag6'); X.mark(a, GHS, '', 'bza-on');
        }, wait: 4000 },
        { line: N.at('f2'), say: '次のステップにお金が必要なら、<b>稟議</b>による承認が続くかもしれません。その時間を計画に組み込みます。', run: function (a) {
          X.paint(a, AGS + ' min rin'); hot(a, 'ag6'); X.mark(a, GHS, '', 'bza-on');
        }, wait: 3800 },
        { line: N.at('h6', 'm1'), say: '<b>事前</b>に話し、<b>当日</b>は全員に書いてもらい、役職ではなく投票で決めます。', run: function (a) {
          X.paint(a, AGS + ' min rin moral'); hot(a, ''); X.mark(a, GHS, '', 'bza-on');
        }, wait: 3400 }
      ]
    });
  })();

  /* ======================= 11. Requirements definition in Japanese SI projects ======================= */
  (function () {
    var X = stage('bza-j-');
    var N = notes('japan-requirements', [
      ['h1', '# みどりフーズ（大阪）× 関西システムズ（架空）'],
      ['p1', '企画 → 要件定義 → 基本設計 → 詳細設計'],
      ['p2', '  → 製造 → テスト → 受入・検収'],
      ['b1', ''],
      ['h2', '# 要件定義'],
      ['y1', '顧客が決め、ベンダーは支援して文書を書く'],
      ['y2', '要件定義は準委任（作業）、製造は請負（成果）が多い'],
      ['y3', '一般的な教育情報：公式の情報源を確認すること'],
      ['b2', ''],
      ['h3', '# 要件定義書の内容'],
      ['d1', '業務フロー12 · 機能46 · 画面31'],
      ['d2', '非機能：IPAのグレード、6分類'],
      ['b3', ''],
      ['h4', '# 課題管理表 · 週ごとの未解決課題'],
      ['i1', '12 → 9 → 5 → 2 → 0'],
      ['b4', ''],
      ['h5', '# 承認'],
      ['s1', 'レビュー3回 → 承認 → ベースライン v1.0'],
      ['s2', 'その後：変更要求には費用と日程を添える'],
      ['s3', 'オフショア向け用語集：締め日 · 検収 · 帳票'],
      ['b5', ''],
      ['h6', '# まとめ'],
      ['m1', '書面で合意し、凍結し、変更は要求で管理する']
    ]);
    /* phases: [kanji, reading, English, tone] */
    var PH = [['企画', 'kikaku', '企画', 'gray'], ['要件定義', 'youken teigi', '要求', 'blue'], ['基本設計', 'kihon sekkei', '基本設計', 'purple'],
      ['詳細設計', 'shousai sekkei', '詳細設計', 'purple'], ['製造', 'seizou', '製造', 'green'], ['テスト', 'tesuto', 'テスト', 'amber'], ['受入・検収', 'ukeire, kenshu', '受入・検収', 'red']];
    /* document contents: [kanji, reading, English, count or ''] */
    var DOC = [['業務フロー', 'gyoumu furoo', '業務フロー', 12], ['機能一覧', 'kinou ichiran', '機能一覧', 46], ['画面・帳票一覧', 'gamen, chouhyou ichiran', '画面・帳票一覧', 31], ['非機能要件', 'hi-kinou youken', '非機能', 6]];
    /* IPA non-functional requirements grade: six groups */
    var NF = [['可用性', '可用性'], ['性能・拡張性', '性能・拡張性'], ['運用・保守性', '運用・保守性'], ['移行性', '移行性'], ['セキュリティ', 'セキュリティ'], ['システム環境・エコロジー', 'システム環境・エコロジー']];
    var ISS = [12, 9, 5, 2, 0];
    var GL = [['締め日', 'shimebi', '請求の締めの日'], ['検収', 'kenshu', '検査後の受け入れ'], ['帳票', 'chouhyou', '業務の帳票やレポート']];
    check(PH.length === 7 && NF.length === DOC[3][3] && ISS[0] === 12 && ISS[ISS.length - 1] === 0 && ISS.every(function (v, k) { return !k || v < ISS[k - 1]; }), 'japan-requirements');
    var html =
      PH.map(function (p, k) { return X.I('ph' + k, 20 + k * 109, 26, '<span class="bza-jp">' + p[0] + '</span><small>' + p[2] + '</small>', { w: 103, h: 52, cls: 'bza-box bza-ctr bza-phase ' + p[3] }); }).join('') +
      X.I('own', 20, 110, hd('役割分担') + li('<b>顧客</b>（みどりフーズ）：すべての要件を判断し、承認する') + li('<b>ベンダー</b>（関西システムズ）：セッションを進め、文書を書き、実現性を確かめる'), { w: 440, cls: 'bza-box blue' }) +
      X.I('k1', 20, 110, hd('準委任') + '行った作業（工数）に対して支払う。完成は約束しない。要件定義でよく使われる。', { w: 370, cls: 'bza-box blue' }) +
      X.I('k2', 410, 110, hd('請負') + '合意した仕様を満たす完成した成果に対して支払う。スコープが固まった後の製造でよく使われる。', { w: 370, cls: 'bza-box green' }) +
      X.I('law', 20, 250, '一般的な教育情報で、法的助言ではありません。経済産業省やIPAのモデル契約など、公式の情報源を確認してください。', { w: 760, cls: 'bza-tag amber' }) +
      DOC.map(function (d, k) { return X.I('dc' + k, 20 + k * 192, 110, jp(d[0], d[1], d[2]) + '<div class="bza-big">' + d[3] + '</div>', { w: 184, h: 120, cls: 'bza-box ' + ['blue', 'green', 'purple', 'amber'][k] }); }).join('') +
      X.I('nfh', 20, 246, 'IPAの非機能要求グレード：6つの分類', { w: 760, cls: 'bza-cap' }) +
      NF.map(function (n, k) { return X.I('nf' + k, 20 + (k % 3) * 256, 272 + Math.floor(k / 3) * 54, '<span class="bza-jp">' + n[0] + '</span><small>' + n[1] + '</small>', { w: 248, cls: 'bza-box amber' }); }).join('') +
      X.I('ih', 20, 110, hd('課題管理表 · 未解決の課題') + '未解決の質問ごとに担当者と期日を決め、毎週レビューします。', { w: 300, cls: 'bza-box gray' }) +
      ISS.map(function (v, k) { return X.I('ib' + k, 360 + k * 84, 330 - Math.max(v * 16, 4), '<span>' + v + '</span>', { w: 60, h: Math.max(v * 16, 4), cls: 'bza-vbar ' + (v ? 'red' : 'green') }); }).join('') +
      ISS.map(function (v, k) { return X.I('il' + k, 360 + k * 84, 336, fmt('{0}週目', k + 1), { w: 60, cls: 'bza-axl bza-ctrt' }); }).join('') +
      X.I('rev', 20, 110, hd('承認') + li('レビュー会議3回、指摘を記録してクローズ') + li('<b>承認</b>：顧客が承認し、<b>v1.0</b>をベースラインにする') +
        li('その後、すべての変更は費用と日程を添えた<b>変更要求</b>にする'), { w: 440, cls: 'bza-box green' }) +
      X.I('gl', 480, 110, hd('オフショアチーム向け用語集') + GL.map(function (g) { return li(jp(g[0], g[1]) + ' · ' + g[2]); }).join(''), { w: 300, cls: 'bza-box purple' }) +
      moral(X, '書面で合意し、凍結し、変更は要求で管理する');
    var PHS = names('ph', 7), DCS = names('dc', 4), NFS = names('nf', 6), IBS = names('ib', 5) + ' ' + names('il', 5);
    var ph = function (a, on) { X.mark(a, PHS, on, 'bza-on'); X.mark(a, PHS, on ? PHS.split(' ').filter(function (p) { return on.split(' ').indexOf(p) < 0; }).join(' ') : '', 'bza-dim'); };
    var weeks = function (a, n) { ISS.forEach(function (v, k) { X.mark(a, 'ib' + k, k < n ? 'ib' + k : '', 'bza-on'); }); };
    S.push({
      level: 'pro', id: 'japan-requirements', title: '日本のSIプロジェクトにおける要件定義', pillar: '日本', file: 'youken-teigi.md',
      tag: '日本のSIプロジェクトでは、<b>要件定義</b>は承認された文書で終わり、後の工程はそれを土台にします。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h1', 'p1', 'p2'), say: 'みどりフーズが受注システムを関西システムズに依頼します。プロジェクトは日本のシステムインテグレーションの一般的な<b>工程の流れ</b>に沿って進みます。', run: function (a) {
          X.paint(a, PHS); ph(a, '');
        }, wait: 4000 },
        { line: N.at('h2', 'y1'), say: '<b>要件定義</b>は企画のすぐ後に来ます。判断するのは顧客で、ベンダーはセッションを進め、文書を書きます。', run: function (a) {
          X.paint(a, PHS + ' own'); ph(a, 'ph1');
        }, wait: 4000 },
        { line: N.at('y2', 'y3'), say: '契約は工程ごとに異なることがよくあります。<b>準委任</b>は作業に、<b>請負</b>は完成した成果に対して支払います。詳しくは公式の情報源で確認してください。', run: function (a) {
          X.paint(a, PHS + ' k1 k2 law'); ph(a, 'ph1 ph4');
        }, wait: 4600 },
        { line: N.at('h3', 'd1'), say: '<b>要件定義書</b>には、業務フロー、機能一覧、画面・帳票、非機能要件が入ります。', run: function (a) {
          X.paint(a, PHS + ' ' + DCS); ph(a, 'ph1');
        }, wait: 4000 },
        { line: N.at('d2'), say: '非機能のニーズには、多くのチームがIPAの<b>非機能要求グレード</b>を使います。6つの分野に分けて整理します。', run: function (a) {
          X.paint(a, PHS + ' ' + DCS + ' nfh ' + NFS); ph(a, 'ph1'); X.mark(a, DCS, 'dc3', 'bza-on');
        }, wait: 4200 },
        { line: N.at('h4', 'i1'), say: '未解決の質問は<b>課題管理表</b>で管理します。毎週のレビューで、承認前に12件をゼロにします。', run: function (a) {
          X.paint(a, PHS + ' ih ' + IBS); ph(a, 'ph1'); weeks(a, 5);
        }, wait: 4000 },
        { line: N.at('h5', 's1', 's2'), say: '3回のレビューの後、顧客が<b>承認</b>します。v1.0がベースラインとなり、以後の変更には変更要求が必要です。', run: function (a) {
          X.paint(a, PHS + ' rev'); ph(a, 'ph1 ph2');
        }, wait: 4200 },
        { line: N.at('s3'), say: 'オフショアチームと働くなら、共通の<b>用語集</b>で、締め日や検収のような用語が3通りに訳されるのを防ぎます。', run: function (a) {
          X.paint(a, PHS + ' rev gl'); ph(a, 'ph1 ph2');
        }, wait: 4200 },
        { line: N.at('h6', 'm1'), say: '要件は<b>書面で</b>合意し、ベースラインを凍結して、変更はすべて要求で管理します。', run: function (a) {
          X.paint(a, PHS + ' rev gl moral'); ph(a, '');
        }, wait: 3400 }
      ]
    });
  })();

  /* ======================= 12. UAT, a late change and the go/no-go call ======================= */
  (function () {
    var X = stage('bza-v-');
    var N = notes('uat-go-live', [
      ['h1', '# あおぞら経費アプリ · 本番稼働まで2週間'],
      ['u1', 'UAT：実際の利用者が業務シナリオ50件を実行'],
      ['u2', '1回目：合格44 · 失敗4 · ブロック2 = 88%'],
      ['b1', ''],
      ['h2', '# 終了基準（UAT前に合意）'],
      ['e1', '合格 ≥ 95% · 未解決sev-1は0 · sev-2は回避策がある場合のみ'],
      ['e2', '不具合：sev-1 1件 · sev-2 2件 · sev-3 3件'],
      ['b2', ''],
      ['h3', '# 直前の変更：多通貨対応'],
      ['c1', '影響：開発6日 · 再テスト12シナリオ · +1週間'],
      ['c2', 'A 今すぐ追加 · B リリース1.1 · C 手作業の回避策'],
      ['c3', '選択：B + C（海外の申請は3%）'],
      ['b3', ''],
      ['h4', '# 2回目とGo/No-Goの判断'],
      ['r1', '6件を再実行 → 5件合格 → 50中49 = 98%'],
      ['r2', 'すべての基準を達成 → GO · ビジネスオーナーが署名'],
      ['b4', ''],
      ['h5', '# まとめ'],
      ['m1', '雰囲気ではなく、事前に合意した基準で決める']
    ]);
    var TOTAL = 50, R1 = { pass: 44, fail: 4, block: 2 }, RERUN = R1.fail + R1.block, FIXED = 5;
    var R2PASS = R1.pass + FIXED, P1 = Math.round(100 * R1.pass / TOTAL), P2 = Math.round(100 * R2PASS / TOTAL), TARGET = 95;
    /* defects by severity: [label, round 1, still open after fixes, tone] */
    var DEF = [['Sev-1 · 会計出力の金額誤り', 1, 0, 'red'], ['Sev-2 · 承認リマインダーが送られない', 2, 0, 'amber'], ['Sev-3 · レイアウトと文言', 3, 1, 'blue']];
    check(R1.pass + R1.fail + R1.block === TOTAL && P1 === 88 && P2 === 98 && P2 >= TARGET && P1 < TARGET && RERUN === 6 &&
      sum(DEF.map(function (d) { return d[1]; })) === 6 && DEF[0][2] === 0, 'uat-go-live');
    var state1 = function (k) { return k < R1.pass ? 'green' : k < R1.pass + R1.fail ? 'red' : 'amber'; };
    /* round 2: of the 6 reruns, the first 5 pass and the last one still fails (a sev-3) */
    var state2 = function (k) { return k < R1.pass + FIXED ? 'green' : 'red'; };
    var SQ = 30, GX = 20, GY = 60;
    var html =
      X.I('uh', 20, 26, fmt('UAT · 業務シナリオ{0}件、経理スタッフと上長が実行', TOTAL), { w: 420, cls: 'bza-cap' }) +
      Array.apply(null, Array(TOTAL)).map(function (z, k) { return X.I('s' + k, GX + (k % 10) * (SQ + 12), GY + Math.floor(k / 10) * (SQ + 10), '', { w: SQ, h: SQ, cls: 'bza-sq gray' }); }).join('') +
      X.I('res', 20, 266, '', { w: 410, cls: 'bza-box gray' }) +
      X.I('ex', 450, 26, '', { w: 330, cls: 'bza-box purple' }) +
      DEF.map(function (d, k) { return X.I('df' + k, 450, 200 + k * 46, '', { w: 330, cls: 'bza-box ' + d[3] }); }).join('') +
      X.I('cr', 450, 26, hd('直前の要望 · 営業部長') + '「本番稼働前に多通貨の申請が必要だ。」' +
        li('影響：開発6日、再テスト12シナリオ、本番稼働が1週間遅れる'), { w: 330, cls: 'bza-box red' }) +
      [['A · 今すぐ追加', '稼働が1週間遅れる。再テストのリスク'], ['B · リリース1.1', '円で予定どおり稼働。4週間後に追加'], ['C · 回避策', 'スタッフが手作業で円に換算し、領収書を添付']].map(function (o, k) {
        return X.I('op' + k, 450, 146 + k * 58, '<b>' + o[0] + '</b><small>' + o[1] + '</small>', { w: 330, cls: 'bza-box gray' });
      }).join('') +
      X.I('pick', 450, 334, '選択：B + C。海外の申請はわずか3%。', { w: 330, cls: 'bza-tag green' }) +
      X.I('go', 450, 200, '<div class="bza-big">GO<small>ビジネスオーナーが署名</small></div>', { w: 330, cls: 'bza-box bza-ctr green' }) +
      moral(X, '雰囲気ではなく、事前に合意した基準で決める');
    var SQS = names('s', TOTAL), DFS = names('df', 3), OPS = names('op', 3);
    var squares = function (a, mode) {
      for (var k = 0; k < TOTAL; k++) X.tone(a, 's' + k, mode === 0 ? 'gray' : mode === 1 ? state1(k) : state2(k));
    };
    var res = function (a, round) {
      if (round === 1) a.text(X.id('res'), fmt('1回目：合格<b>{0}</b> · 失敗<b>{1}</b> · ブロック<b>{2}</b> → <b>{3}%</b>', R1.pass, R1.fail, R1.block, P1));
      else a.text(X.id('res'), fmt('2回目：再実行{0}件、合格{1}件 → <b>{3}中{2} = {4}%</b>', RERUN, FIXED, R2PASS, TOTAL, P2));
      X.tone(a, 'res', round === 1 ? 'red' : 'green');
    };
    var ex = function (a, round) {
      var ok = round === 2;
      a.text(X.id('ex'), hd('終了基準') +
        li(fmt('合格率 ≥ {0}%：{1}%', TARGET, ok ? P2 : P1), ok ? 'bza-ok' : 'bza-bad') +
        li(fmt('未解決のsev-1：{0}件（目標0）', ok ? 0 : DEF[0][1]), ok ? 'bza-ok' : 'bza-bad') +
        li('sev-2は回避策がある場合のみ', ok ? 'bza-ok' : ''));
    };
    var defs = function (a, round) {
      DEF.forEach(function (d, k) {
        a.text(X.id('df' + k), fmt('{0}：未解決<b>{1}</b>件', d[0], round === 1 ? d[1] : d[2]));
        X.tone(a, 'df' + k, round === 1 ? d[3] : d[2] ? 'blue' : 'green');
      });
    };
    S.push({
      level: 'pro', id: 'uat-go-live', title: 'UAT、直前の変更、そしてGo/No-Goの判断', pillar: 'デリバリー', file: 'uat.md',
      tag: '本番稼働の2週間前：<b>UAT</b>を実施し、直前の変更に落ち着いて対応し、事前に合意した基準で判断します。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h1', 'u1'), say: '<b>ユーザー受け入れテスト</b>：実際の利用者が業務シナリオ50件を実行し、システムが仕事を支えられるか確かめます。', run: function (a) {
          X.paint(a, 'uh ' + SQS); squares(a, 0);
        }, wait: 3800 },
        { line: N.at('u2'), say: '1回目：合格44、失敗4、ブロック2。<b>88%</b>です。', run: function (a) {
          X.paint(a, 'uh res ' + SQS); squares(a, 1); res(a, 1);
        }, wait: 3600 },
        { line: N.at('h2', 'e1'), say: '<b>終了基準</b>はUATの開始前に合意済みです。1回目は2つの基準を満たしていません。', run: function (a) {
          X.paint(a, 'uh res ex ' + SQS); squares(a, 1); res(a, 1); ex(a, 1);
        }, wait: 3800 },
        { line: N.at('e2'), say: '不具合6件を<b>重大度</b>で分けます。sev-1は会計に誤った金額を送るので、本番稼働前に必ず直します。', run: function (a) {
          X.paint(a, 'uh res ex ' + SQS + ' ' + DFS); squares(a, 1); res(a, 1); ex(a, 1); defs(a, 1);
        }, wait: 4000 },
        { line: N.at('h3', 'c1'), say: 'そこへ<b>直前の要望</b>：多通貨の申請です。アナリストはイエスかノーではなく、影響で答えます。', run: function (a) {
          X.paint(a, 'uh res cr ' + SQS); squares(a, 1); res(a, 1);
        }, wait: 4000 },
        { line: N.at('c2', 'c3'), say: '3つの<b>選択肢</b>をオーナーに示します。海外の申請は3%だけなので、Bと手作業の回避策で期日を守れます。', run: function (a) {
          X.paint(a, 'uh res cr pick ' + OPS + ' ' + SQS); squares(a, 1); res(a, 1);
          X.mark(a, OPS, 'op1 op2', 'bza-on'); X.tone(a, 'op1 op2', 'green'); X.tone(a, 'op0', 'gray');
        }, wait: 4400 },
        { line: N.at('h4', 'r1'), say: '修正後、失敗またはブロックされた6シナリオを再実行し、5件が合格。これで<b>50中49</b>、98%です。', run: function (a) {
          X.paint(a, 'uh res ex ' + SQS + ' ' + DFS); squares(a, 2); res(a, 2); ex(a, 2); defs(a, 2);
        }, wait: 4000 },
        { line: N.at('r2'), say: 'すべての基準を達成し、見た目のsev-3を1件だけ後回しとして受け入れます。ビジネスオーナーが署名：<b>GO</b>。', run: function (a) {
          X.paint(a, 'uh res ex go ' + SQS); squares(a, 2); res(a, 2); ex(a, 2);
        }, wait: 3800 },
        { line: N.at('h5', 'm1'), say: '<b>事前に</b>合意した基準があれば、緊張した会議も事実の確認になります。', run: function (a) {
          X.paint(a, 'uh res ex go moral ' + SQS); squares(a, 2); res(a, 2); ex(a, 2);
        }, wait: 3400 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'discovery-workshop': {
      facts: [
        ['根回し', '会議や決定の前に行う、非公式な1対1の地ならし'],
        ['サイレント・ブレインストーミング', 'まず各自が1人でアイデアを書き、その後グループで共有する'],
        ['親和図（アフィニティ図）', '付箋を似たもの同士でまとめ、グループに名前をつける'],
        ['稟議', '書面の提案を回覧し、階層を通して承認を得る仕組み']
      ],
      pitfalls: ['主要な人と話さずにワークショップに臨む。', '自由討論だけにして、ほかの人が話す前に上位者の声で決まる。', '議事録がない、または担当者や期日のない議事録。'],
      uses: ['複数部署でのキックオフや調査（ディスカバリー）。', 'システム入れ替えの最初のスコープ選び。', '振り返りや業務改善のセッション。'],
      interview: [
        { q: '役職の大きく違う人がいる場で、率直な意見をどう集めますか？', a: '事前に1対1で話し、サイレント・ライティングと匿名投票を使い、最初にルールを示して、どのアイデアにも同じ時間を与えます。' },
        { q: '議事録には何を入れるべきですか？', a: '決定事項、未解決の質問、そして担当者1人と期日付きのアクション。修正してもらえるよう当日中に送ります。' }
      ]
    },
    'japan-requirements': {
      facts: [
        ['要件定義', '要件定義。要件定義書という文書で終わる'],
        ['基本設計 / 詳細設計', '基本設計（外部設計）/ 詳細設計（内部設計）'],
        ['準委任 / 請負', '作業に対する契約（準委任）/ 完成した成果に対する契約'],
        ['非機能要求グレード', 'IPAの非機能要件の枠組み。6つの分類がある']
      ],
      pitfalls: ['ベンダーが1人で要件を書き、顧客が読まずに承認する。', '「適宜」や「等」のようなあいまいな言葉が、固定価格のスコープに残る。', '用語集がなく、オフショアチームが主要な用語をばらばらに訳す。'],
      uses: ['固定価格のシステムインテグレーション案件。', '機能一覧に基づく入札と見積もり。', 'バイリンガル用語集によるオフショアチームの立ち上げ。'],
      interview: [
        { q: 'なぜ要件定義は工数ベースで契約されることが多いのですか？', a: '結果が事前にわからないからです。判断するのは顧客なので、ベンダーは決まった成果物ではなく作業を約束します。実際の契約と公式のガイダンスを確認してください。' },
        { q: '要件が承認された後はどうなりますか？', a: '設計・見積もり・受け入れの基準になります。以後の変更はすべて、費用と日程への影響を添えた変更要求を通します。' }
      ]
    },
    'uat-go-live': {
      facts: [
        ['UAT', 'ユーザー受け入れテスト：実際の利用者がシステムが仕事を支えられるか確かめる'],
        ['終了基準', 'テスト工程を終えるための測れる条件。開始前に合意する'],
        ['重大度と優先度', '影響がどれだけ大きいか と どれだけ早く直すか'],
        ['Go/no-go', '基準を確認し、判断と責任者を記録する意思決定の会議']
      ],
      pitfalls: ['実際の利用者ではなくIT部門がテストする。', '期日に間に合わせるため、会議中に終了基準を変える。', '影響分析もオーナーの判断もなく直前の変更を受け入れる。'],
      uses: ['業務システムのリリース判断。', 'SIプロジェクト終盤の契約上の検収。', '期限間際のスコープの圧力への対応。'],
      interview: [
        { q: '本番稼働の2週間前に、上級管理職が新機能を求めています。どうしますか？', a: 'お礼を言い、影響分析（工数、再テスト、日程）をして、後のリリースや回避策などの選択肢を出し、変更管理を通じてオーナーに決めてもらいます。' },
        { q: 'UATが目標95%に対して93%で終わりました。本番稼働しますか？', a: '原則しません。何が失敗したかを見ます。回避策のある軽微な失敗なら、オーナーが正式にリスクを受け入れられます。そうでなければ修正して再実行します。' }
      ]
    }
  });
})();
