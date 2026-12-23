/* AI Governance track — Advanced lessons (level 'adv'): Japan's approach, privacy rules and AI, AI management systems.
 * General education, not legal advice. Laws and standards are described at the level of structure, as of 2026.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates (looked up by text with `at`, which throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or fast-forward lands on the same picture as live playback.
 * People are simple schematic SVG figures; all names and companies are fictional.
 * CSS: advanced.css (every class and id prefixed agv-b-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var finder = function (lines) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error('ai-governance advanced: note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var FIG = '<svg class="agv-b-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="agv-b-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="agv-b-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="agv-b-eye" cx="27" cy="18.5" r="1.8"/><circle class="agv-b-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="agv-b-mo agv-b-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="agv-b-mo agv-b-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="agv-b-mo agv-b-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b>' + (role ? '<small>' + role + '</small>' : ''), { w: 64, cls: 'agv-b-fig ' + (cls || 'gray') + ' hidden' });
  };
  var mood = function (a, id, m) { a.rm(id, 'agv-b-hap agv-b-sad'); if (m) a.add(id, 'agv-b-' + m); };
  var li = function (text, kind) { return '<div class="agv-b-li' + (kind ? ' agv-b-' + kind : '') + '">' + text + '</div>'; };
  var jp = function (j, r) { return '<span class="agv-b-jp">' + j + '</span><span class="agv-b-ro">' + r + '</span>'; };
  var NOTICE = '一般的な教育目的の情報であり、法的助言ではありません';

  var S = [];

  /* ======================= 1. Japan's approach to AI ======================= */
  var jaCode = [
    '# 日本の AI へのアプローチ · 2026 年時点',
    NOTICE,
    '',
    '# ソフトロー中心',
    '- ガイドライン中心で、単一の厳格な AI 規則集はない',
    '- AI 事業者ガイドライン',
    '- 3 つの役割：AI 開発者、AI 提供者、AI 利用者',
    '- 既存の法律も適用される：APPI、著作権、…',
    '',
    '# AI に関する基本法',
    '- AI の研究開発と活用を推進',
    '- 政府の AI 戦略本部を設置',
    '- 国の AI 計画。直接の罰則はほとんどない',
    '',
    '# アジャイル・ガバナンス',
    '- 分析 → デザイン → 運用 → 評価',
    '- ガイドラインは随時更新される「生きた文書」',
    '',
    '# EU AI 法との比較',
    '- EU：リスク区分ごとの拘束力のある義務',
    '- 日本：ガイダンス + 推進。自主点検',
    '',
    '# 日本のチームがすること',
    '- 自社の役割に応じたガイドラインに従う',
    '- APPI、著作権、業界ルールを確認',
    '- 判断を記録し、説明できるようにしておく'
  ];
  var jaAt = finder(jaCode);
  /* the soft ↔ hard spectrum: bar from x0, width w; pins are 120 px wide */
  var JA_BAR = { x0: 90, w: 620, y: 132 };
  var JA_POS = { jp: 0.2, jpLaw: 0.34, eu: 0.84 };
  var jaPinX = function (f) { return JA_BAR.x0 + Math.round(f * JA_BAR.w) - 60; };
  if (!(jaPinX(JA_POS.jpLaw) + 120 < jaPinX(JA_POS.eu)) || jaPinX(JA_POS.jp) < 20) throw new Error('japan-approach: spectrum data');
  var JA_ROLES = [
    ['dev', '開発者', 'AI モデルを作る', '安全なデータ、テスト、記録', 'blue'],
    ['prov', '提供者', 'AI をサービスに組み込む', '説明・監視・問題の修正', 'purple'],
    ['user', '利用者', '業務で AI を使う', '利用ルールを守り、出力を確認', 'green']
  ];
  var JA_LAWS = [
    ['APPI', '個人データ', 'blue'],
    ['著作権法', '学習データと出力', 'purple'],
    ['消費者関連のルール', '誤解を招く表示をしない', 'amber'],
    ['労働関連のルール', '公正な採用と働き方', 'green'],
    ['業界ごとのルール', '金融、医療、…', 'gray']
  ];
  var JA_CYCLE = [
    ['分析', 'リスク、目標、影響を受ける人', 'blue'],
    ['デザイン', 'ルールと管理策', 'purple'],
    ['運用', '動かして、監視する', 'green'],
    ['評価', '何がうまくいった？ 更新', 'amber']
  ];
  /* Hikari Retail (fictional): a Tokyo shop using a support chatbot, i.e. an AI business user. 1 = done */
  var JA_CHECK = [
    ['役割を明確化：チャットボットの利用者', 1],
    ['ガイドラインに基づく社員の利用ルール', 1],
    ['APPI：利用目的がチャットログをカバー', 1],
    ['生成画像の著作権チェック', 0],
    ['AI と会話していることを顧客に通知', 1],
    ['判断ログと年 1 回のレビュー', 0]
  ];
  var JA_DONE = JA_CHECK.filter(function (c) { return c[1]; }).length;
  if (JA_DONE !== 4 || JA_CHECK.length !== 6) throw new Error('japan-approach: checklist data');
  var JA_SPEC = 'agv-b-j-bar agv-b-j-soft agv-b-j-hard agv-b-j-jp agv-b-j-eu';
  var JA_ALL = ['agv-b-j-hd', 'agv-b-j-doc', 'agv-b-j-side', 'agv-b-j-laws', 'agv-b-j-same', 'agv-b-j-law', 'agv-b-j-eu2', 'agv-b-j-jp2',
    'agv-b-j-chk', 'agv-b-j-cnt', 'agv-b-j-moral', 'agv-b-j-loop']
    .concat(JA_SPEC.split(' '), ids('agv-b-j-r', 3), ids('agv-b-j-rt', 3), ids('agv-b-j-c', 4));
  var jaHd = function (a, t, s) { a.text('agv-b-j-hd', t + (s ? '<small>' + s + '</small>' : '')); };
  var jaPins = function (a, law) {
    a.move('agv-b-j-jp', jaPinX(law ? JA_POS.jpLaw : JA_POS.jp), 76);
    a.move('agv-b-j-eu', jaPinX(JA_POS.eu), 76);
    a.text('agv-b-j-jp', '日本<small>' + (law ? 'ガイドライン + AI 基本法' : 'ガイドライン') + '</small>');
  };
  var jaWires = function (a, on) { if (on) a.draw('agv-b-j-w0 agv-b-j-w1 agv-b-j-w2 agv-b-j-wb'); else a.rm('agv-b-j-w0 agv-b-j-w1 agv-b-j-w2 agv-b-j-wb', 'drawn'); };
  var jaCycle = function (a, k) { range(4).forEach(function (j) { a.rm('agv-b-j-c' + j, 'agv-b-on'); }); if (k >= 0) a.add('agv-b-j-c' + k, 'agv-b-on'); };
  S.push({
    level: 'adv', id: 'japan-approach', title: '日本の AI へのアプローチ', pillar: '規制', file: 'japan-approach.md',
    tag: '日本は、1 つの厳格な規則集ではなく、<b>ソフトロー</b>（事業者向けガイドラインと、AI を推進する基本法）を中心にしています。',
    code: jaCode.join('\n'),
    html: svg(
      JA_CYCLE.map(function (c, k) { return k < 3 ? wire('agv-b-j-w' + k, 'M ' + (200 + k * 190) + ' 262 L ' + (226 + k * 190) + ' 262', {}) : ''; }).join('') +
      wire('agv-b-j-wb', 'M 690 304 L 690 334 L 120 334 L 120 308', {})) +
      I('agv-b-j-hd', 40, 10, '', { w: 600, cls: 'agv-b-strip purple hidden' }) +
      I('agv-b-j-bar', JA_BAR.x0, JA_BAR.y, '', { w: JA_BAR.w, cls: 'agv-b-bar hidden' }) +
      I('agv-b-j-soft', JA_BAR.x0, JA_BAR.y + 22, '◀ ソフトロー · ガイダンス', { cls: 'agv-b-end hidden' }) +
      I('agv-b-j-hard', JA_BAR.x0 + JA_BAR.w - 190, JA_BAR.y + 22, 'ハードロー · 拘束力のある義務 ▶', { w: 190, cls: 'agv-b-end hidden', style: 'text-align:right' }) +
      I('agv-b-j-jp', jaPinX(JA_POS.jp), 76, '', { w: 120, cls: 'agv-b-pin green hidden' }) +
      I('agv-b-j-eu', jaPinX(JA_POS.eu), 76, 'EU<small>AI 法</small>', { w: 120, cls: 'agv-b-pin red hidden' }) +
      I('agv-b-j-doc', 40, 196, '<div class="hd">AI 事業者ガイドライン</div>' +
        '<div>' + jp('AI事業者ガイドライン', 'AI jigyōsha gaidorain') + '</div>' +
        li('2 つの省が策定：<b>経済産業省</b>と<b>総務省</b>') +
        li('任意：従わなくても罰金はない') +
        li('2024 年に初版公表、その後も随時更新'), { w: 350, cls: 'card green hidden' }) +
      I('agv-b-j-side', 420, 196, '', { w: 340, cls: 'card gray hidden' }) +
      JA_ROLES.map(function (r, k) {
        return fig('agv-b-j-r' + k, 140 + k * 240, 190, r[1], r[2], r[4]) +
          I('agv-b-j-rt' + k, 62 + k * 240, 300, '<b>' + r[1] + '</b> · ' + r[3], { w: 220, cls: 'agv-b-tag agv-b-sq ' + r[4] + ' hidden' });
      }).join('') +
      I('agv-b-j-laws', 30, 196, JA_LAWS.map(function (l) {
        return '<span class="chip ' + l[2] + '"><b>' + l[0] + '</b> ' + l[1] + '</span>';
      }).join(''), { w: 740, cls: 'agv-b-row hidden' }) +
      I('agv-b-j-same', 130, 262, '<div class="hd">AI だから免除、はない</div><div class="agv-b-p">AI がなくても違法なことは、AI を使っても違法です。 ' +
        'ガイドラインは、すでに適用される法律の<b>上に</b>重なるものです。</div>', { w: 540, cls: 'card amber hidden' }) +
      I('agv-b-j-law', 40, 196, '<div class="hd">AI に関する基本法 <small>2026 年時点</small></div>' +
        '<div>' + jp('AI推進法', 'AI suishin-hō · 一般的な略称') + '</div>' +
        li('AI の研究開発と活用を推進') +
        li('内閣に AI 戦略本部を設置') +
        li('国の AI 基本計画。政府は不適切な利用を調査し、指導などを行える'), { w: 360, cls: 'card blue hidden' }) +
      JA_CYCLE.map(function (c, k) {
        return I('agv-b-j-c' + k, 40 + k * 190, 222, '<b>' + c[0] + '</b><small>' + c[1] + '</small>', { w: 160, h: 82, cls: 'agv-b-box ' + c[2] + ' hidden' });
      }).join('') +
      I('agv-b-j-loop', 250, 342, '↻ 技術と社会の変化に合わせて繰り返す', { w: 300, cls: 'agv-b-tag gray hidden' }) +
      I('agv-b-j-eu2', 40, 196, '<div class="hd">EU · AI 法</div>' +
        li('規則（regulation）：すべての EU 加盟国で拘束力を持つ') +
        li('義務は<b>リスク区分</b>によって決まる') +
        li('一部の用途は禁止、高リスクの用途にはチェックが必要') +
        li('違反には罰金'), { w: 350, cls: 'card red hidden' }) +
      I('agv-b-j-jp2', 410, 196, '<div class="hd">日本</div>' +
        li('開発者・提供者・利用者向けのガイドライン') +
        li('AI を<b>推進する</b>基本法') +
        li('企業が自主点検し、説明する') +
        li('既存の法律（APPI、著作権、…）が適用される'), { w: 350, cls: 'card green hidden' }) +
      I('agv-b-j-chk', 130, 70, '<div class="hd">Hikari Retail · チャットボットのガバナンス点検</div>' + JA_CHECK.map(function (c) {
        return li(c[0], c[1] ? 'ok' : 'part');
      }).join(''), { w: 420, cls: 'card blue hidden' }) +
      I('agv-b-j-cnt', 580, 150, '<div class="agv-b-cap">完了</div><div class="agv-b-big">' + JA_DONE + ' / ' + JA_CHECK.length + '</div><div class="agv-b-note">未完了 2 件 → 責任者 + 期日</div>', { w: 170, cls: 'card amber hidden' }) +
      moral('agv-b-j-moral', 'ソフトローは「法がない」ことではない：ガイドラインに従い、既存の法律を守り、記録を残す'),
    steps: [
      { line: jaAt('# 日本の AI へのアプローチ', NOTICE), say: '各国の AI ガバナンスは、一方の端に緩やかなガイダンス、もう一方の端に拘束力のあるルールがある連続体の上にあります。2026 年時点で、日本は<b>ソフト</b>寄り、EU は<b>ハード</b>寄りです。', run: function (a) {
        jaHd(a, 'AI を統治する 2 つの方法', '一般的な教育目的の情報であり、法的助言ではありません');
        jaPins(a, false); jaWires(a, false);
        paint(a, JA_ALL, 'agv-b-j-hd ' + JA_SPEC);
      }, wait: 3800 },
      { line: jaAt('- ガイドライン中心', '- AI 事業者ガイドライン'), say: '日本の主な手段はガイダンス、つまり政府の <b>AI 事業者ガイドライン</b>です。任意のものですが、顧客や取引先は準拠を期待します。', run: function (a) {
        jaHd(a, 'ソフトロー中心', '企業が自ら選んで従うガイダンス');
        jaPins(a, false); jaWires(a, false);
        a.text('agv-b-j-side', '<div class="hd">なぜソフトローか</div>' + li('AI は変化が速く、ルールは遅れがち') + li('利用とイノベーションを促す') + li('企業が自社のリスクに合わせてガイダンスを適用できる'));
        paint(a, JA_ALL, 'agv-b-j-hd agv-b-j-doc agv-b-j-side ' + JA_SPEC);
      }, wait: 4000 },
      { line: jaAt('- 3 つの役割'), say: 'ガイドラインは <b>3 つの役割</b>に向けて書かれています。AI を開発する者、AI をサービスとして提供する者、そして AI を利用する事業者です。', run: function (a) {
        jaHd(a, '誰が何をするか', '1 つの会社が複数の役割を担うこともある');
        jaWires(a, false);
        paint(a, JA_ALL, 'agv-b-j-hd ' + ids('agv-b-j-r', 3).join(' ') + ' ' + ids('agv-b-j-rt', 3).join(' '));
      }, wait: 3800 },
      { line: jaAt('- 既存の法律'), say: 'ソフトローはハードローの上に重なります。<b>APPI</b>、著作権、消費者、労働、業界ごとのルールは、AI にもすべて引き続き適用されます。', run: function (a) {
        jaHd(a, '既存の法律は引き続き適用', 'AI はそれらを回避する手段ではない');
        jaWires(a, false);
        paint(a, JA_ALL, 'agv-b-j-hd agv-b-j-laws agv-b-j-same');
      }, wait: 3800 },
      { line: jaAt('# AI に関する基本法', '- AI の研究開発', '- 政府の AI 戦略本部', '- 国の AI 計画'), say: '2026 年時点で、日本には <b>AI に関する基本法</b>もあります。主に AI を<b>推進</b>するもので、戦略組織と国の計画を設けますが、直接の罰則はほとんどありません。', run: function (a) {
        jaHd(a, 'AI に関する基本法', '日本を連続体の上で少しだけ動かす');
        jaPins(a, true); jaWires(a, false);
        a.text('agv-b-j-side', '<div class="hd">この法律がしないこと</div>' + li('罰金を伴う EU 型のリスク区分はない') + li('AI を作るための免許は不要') + li('詳細は引き続きガイダンスで示される'));
        paint(a, JA_ALL, 'agv-b-j-hd agv-b-j-law agv-b-j-side ' + JA_SPEC);
      }, wait: 4200 },
      { line: jaAt('# アジャイル・ガバナンス', '- 分析 →', '- ガイドラインは'), say: '<b>アジャイル・ガバナンス</b>：分析し、デザインし、運用し、評価し、また最初に戻ります。ガイドライン自体も AI の変化に合わせて更新されます。', run: function (a) {
        jaHd(a, 'アジャイル・ガバナンス', '一度きりのルールではなく、ループ');
        jaCycle(a, -1);
        jaWires(a, true);
        paint(a, JA_ALL, 'agv-b-j-hd agv-b-j-loop ' + ids('agv-b-j-c', 4).join(' '));
        range(4).forEach(function (k) { a.later(300 + k * 550, function () { jaCycle(a, k); }); });
      }, wait: 4000 },
      { line: jaAt('# EU AI 法との比較', '- EU：', '- 日本：'), say: '並べて比べると、EU は<b>リスク区分ごとに拘束力のある義務</b>を定め、日本は<b>ガイダンスと推進</b>を示して自主点検を求めます。', run: function (a) {
        jaHd(a, 'EU と日本の比較', '両方で販売する企業は、それぞれの地域でより厳しい方を満たす必要がある');
        jaCycle(a, -1);
        jaWires(a, false);
        paint(a, JA_ALL, 'agv-b-j-hd agv-b-j-eu2 agv-b-j-jp2');
      }, wait: 4000 },
      { line: jaAt('# 日本のチームが', '- 自社の役割に応じた', '- APPI、著作権', '- 判断を記録'), say: '実際には、Hikari Retail は自社の役割を明確にし、利用ルールを作り、APPI と著作権を確認し、顧客に通知しています。現在 <b>' + JA_DONE + ' / ' + JA_CHECK.length + '</b> 項目が完了しています。', run: function (a) {
        jaWires(a, false);
        paint(a, JA_ALL, 'agv-b-j-chk agv-b-j-cnt');
      }, wait: 4400 },
      { say: 'ルールが軽いことは、ルールがないことではありません。ガイダンスに従い、すでに適用される法律を守り、説明できるように<b>記録を残し</b>ます。', run: function (a) {
        jaWires(a, false);
        paint(a, JA_ALL, 'agv-b-j-chk agv-b-j-cnt agv-b-j-moral');
      }, wait: 3800 }
    ]
  });

  /* ======================= 2. Privacy rules and AI ======================= */
  var pvCode = [
    '# プライバシー規則と AI',
    NOTICE,
    '',
    '# 共通の原則（GDPR · APPI）',
    '- 明確な目的を本人に伝える',
    '- GDPR：利用ごとに適法な根拠',
    '- APPI：利用目的を特定する',
    '- 最小化：必要なデータだけ',
    '- 正確・安全に、無期限には保持しない',
    '- 本人の権利：アクセス、訂正、削除、異議',
    '- 越境移転には注意が必要',
    '',
    '# AI が加えるリスク',
    '- 学習データに個人データが含まれうる',
    '- モデルが記憶して再現しうる',
    '- 人についての推論も個人データ',
    '- 人に関する自動化された意思決定',
    '',
    '# 管理策',
    '- データフローを把握し、目的を書き出す',
    '- 不要な項目はマスクするか削除する',
    '- 高リスクにはデータ保護影響評価（DPIA）',
    '- 権利行使の請求に対応する手順',
    '- 移転とベンダーの契約条件を確認'
  ];
  var pvAt = finder(pvCode);
  var PV_PIPE = [['収集', '問い合わせチケット', 'blue'], ['格納', 'チケットデータベース', 'purple'], ['学習', '要約モデル', 'amber'], ['使い方', 'スタッフ向けの要約', 'green']];
  /* fields in a ticket: [name, why, keep?] — purpose: help staff answer tickets faster */
  var PV_FIELDS = [
    ['name', '要約には不要', 0],
    ['email', '不要', 0],
    ['account_no', '不要。高リスク', 0],
    ['phone', '不要', 0],
    ['message', '必要 · 名前はマスク', 1],
    ['product', '振り分けに必要', 1]
  ];
  var PV_KEEP = PV_FIELDS.filter(function (f) { return f[2]; }).length;
  if (PV_KEEP !== 2 || PV_FIELDS.length !== 6) throw new Error('privacy-ai: field data');
  var PV_ALL = ['agv-b-p-hd', 'agv-b-p-side', 'agv-b-p-gdpr', 'agv-b-p-appi', 'agv-b-p-purp', 'agv-b-p-flds', 'agv-b-p-kept', 'agv-b-p-store',
    'agv-b-p-aiko', 'agv-b-p-bub', 'agv-b-p-req', 'agv-b-p-mem', 'agv-b-p-inf', 'agv-b-p-a0', 'agv-b-p-a1', 'agv-b-p-a2', 'agv-b-p-adm',
    'agv-b-p-tok', 'agv-b-p-eu', 'agv-b-p-ven', 'agv-b-p-xb', 'agv-b-p-ctl', 'agv-b-p-moral']
    .concat(ids('agv-b-p-s', 4), ids('agv-b-p-t', 4));
  var PV_PIPEIDS = ids('agv-b-p-s', 4).join(' ');
  var pvHd = function (a, t) { a.text('agv-b-p-hd', t); };
  var pvOn = function (a, k) { range(4).forEach(function (j) { a.rm('agv-b-p-s' + j, 'agv-b-on agv-b-dim'); if (k >= 0 && j !== k) a.add('agv-b-p-s' + j, 'agv-b-dim'); }); if (k >= 0) a.add('agv-b-p-s' + k, 'agv-b-on'); };
  var pvFields = function (a, cut) { PV_FIELDS.forEach(function (f, k) { a.rm('agv-b-p-f' + k, 'agv-b-cut'); if (cut && !f[2]) a.add('agv-b-p-f' + k, 'agv-b-cut'); }); };
  var pvTags = function (a, on, texts, tones) {
    range(4).forEach(function (k) { if (texts[k]) { a.text('agv-b-p-t' + k, texts[k]); tone(a, 'agv-b-p-t' + k, tones[k]); } });
    return on;
  };
  var pvArrows = function (a, on) { if (on) a.draw('agv-b-p-w0 agv-b-p-w1 agv-b-p-w2'); else a.rm('agv-b-p-w0 agv-b-p-w1 agv-b-p-w2', 'drawn'); };
  var pvMap = function (a, on) { if (on) a.draw('agv-b-p-x0 agv-b-p-x1'); else a.rm('agv-b-p-x0 agv-b-p-x1', 'drawn'); };
  var pvAdm = function (a, on) { if (on) a.draw('agv-b-p-d0 agv-b-p-d1'); else a.rm('agv-b-p-d0 agv-b-p-d1', 'drawn'); };
  S.push({
    level: 'adv', id: 'privacy-ai', title: 'プライバシー規則と AI（GDPR、APPI）', pillar: 'プライバシー', file: 'privacy-ai.md',
    tag: 'AI システムの中を流れる個人データを追い、各段階で GDPR と日本の APPI に<b>共通する原則</b>を当てはめます。',
    code: pvCode.join('\n'),
    html: svg(
      range(3).map(function (k) { return wire('agv-b-p-w' + k, 'M ' + (190 + k * 190) + ' 98 L ' + (226 + k * 190) + ' 98', {}); }).join('') +
      wire('agv-b-p-x0', 'M 200 272 L 326 216', {}) + wire('agv-b-p-x1', 'M 200 286 L 326 330', {}) +
      wire('agv-b-p-d0', 'M 200 262 L 286 262', {}) + wire('agv-b-p-d1', 'M 446 262 L 532 262', {})) +
      I('agv-b-p-hd', 40, 10, '', { w: 600, cls: 'agv-b-strip blue hidden' }) +
      PV_PIPE.map(function (p, k) {
        return I('agv-b-p-s' + k, 40 + k * 190, 66, '<b>' + p[0] + '</b><small>' + p[1] + '</small>', { w: 150, h: 64, cls: 'agv-b-box ' + p[2] + ' hidden' }) +
          I('agv-b-p-t' + k, 40 + k * 190, 138, '', { w: 150, cls: 'agv-b-tag gray hidden' });
      }).join('') +
      I('agv-b-p-side', 130, 186, '<div class="hd">Sora Bank（架空）</div><div class="agv-b-p">スタッフ向けに<b>問い合わせチケットを要約する</b> AI を作ります。 ' +
        '顧客は<b>日本</b>（APPI が適用）と <b>EU</b>（GDPR が適用）から問い合わせてきます。</div>' +
        '<div class="agv-b-note">2 つの法律、多くの共通の考え方：目的、最小化、安全管理、本人の権利、移転。</div>', { w: 540, cls: 'card gray hidden' }) +
      I('agv-b-p-gdpr', 40, 180, '<div class="hd">GDPR · EU</div>' +
        li('利用ごとに<b>適法な根拠</b>：同意、契約、法的義務、重大な利益、公的任務、正当な利益のいずれか') +
        li('プライバシー通知で本人に伝える'), { w: 350, cls: 'card blue hidden' }) +
      I('agv-b-p-appi', 410, 180, '<div class="hd">APPI · 日本</div>' +
        '<div>' + jp('利用目的', 'riyō mokuteki · 利用目的') + '</div>' +
        li('目的をできる限り具体的に特定し、本人に通知または公表する') +
        li('第三者への提供には通常、同意が必要'), { w: 350, cls: 'card purple hidden' }) +
      I('agv-b-p-purp', 150, 344, 'Sora Bank の目的：「スタッフがチケットに速く回答できるようにする」', { w: 500, cls: 'agv-b-tag green hidden' }) +
      I('agv-b-p-flds', 130, 186, '<div class="hd">チケットの項目 · 目的に必要なものだけ残す</div><div class="agv-b-fields">' +
        PV_FIELDS.map(function (f, k) { return '<div id="agv-b-p-f' + k + '" class="agv-b-fld ' + (f[2] ? 'green' : 'gray') + '">' + f[0] + '<small>' + f[1] + '</small></div>'; }).join('') +
        '</div>', { w: 540, cls: 'card gray hidden' }) +
      I('agv-b-p-kept', 250, 344, '残す：' + PV_KEEP + ' / ' + PV_FIELDS.length + ' 項目', { w: 300, cls: 'agv-b-tag green hidden' }) +
      I('agv-b-p-store', 130, 186, '<div class="hd"><span class="agv-b-lock">🔒</span> 保存</div>' +
        li('<b>安全</b>：暗号化、役割に応じたアクセス、アクセスを記録') +
        li('<b>正確</b>：顧客から訂正があればデータを直す') +
        li('<b>無期限にしない</b>：Sora Bank は元のチケットを 24 か月後に削除（自社ルール）') +
        '<div class="agv-b-note">APPI も GDPR も、安全管理措置と誤ったデータを訂正する手段を求めています。</div>', { w: 540, cls: 'card purple hidden' }) +
      fig('agv-b-p-aiko', 70, 262, 'Aiko', '顧客', 'blue') +
      I('agv-b-p-bub', 30, 186, '「私のデータを削除してください。」', { w: 220, cls: 'agv-b-bub agv-b-bl blue hidden' }) +
      I('agv-b-p-req', 290, 180, '<div class="hd">請求への対応</div>' +
        li('チケットストア：3 件見つかった → 削除', 'ok') +
        li('学習データ：見つかった → 次の学習の前に除去', 'ok') +
        li('モデル v3：重みは編集できない → 予定どおり再学習し、出力をフィルター', 'part') +
        '<div class="agv-b-note">法律が定める期限内に回答する（GDPR：通常 1 か月）。</div>', { w: 470, cls: 'card blue hidden' }) +
      I('agv-b-p-mem', 40, 186, '<div class="hd">記憶</div><div class="agv-b-p">要約が顧客の口座番号をそのまま繰り返してしまう。</div>' +
        li('学習前に番号をマスク') + li('出力から ID をフィルター'), { w: 350, cls: 'card red hidden' }) +
      I('agv-b-p-inf', 410, 186, '<div class="hd">推論</div><div class="agv-b-p">モデルが「この顧客は金銭的に困っているかもしれない」と付け加える。人についての推測も個人データです。</div>' +
        li('目的に必要でない限り生成しない'), { w: 350, cls: 'card amber hidden' }) +
      I('agv-b-p-a0', 60, 226, '<b>AI が提案</b><small>「この口座を解約」</small>', { w: 140, h: 72, cls: 'agv-b-box amber hidden' }) +
      I('agv-b-p-a1', 290, 226, '<b>人がレビュー</b><small>実質的な確認、覆すこともできる</small>', { w: 156, h: 72, cls: 'agv-b-box green hidden' }) +
      I('agv-b-p-a2', 536, 226, '<b>決定</b><small>顧客は理由を尋ねられる</small>', { w: 150, h: 72, cls: 'agv-b-box blue hidden' }) +
      I('agv-b-p-adm', 110, 318, 'GDPR には、人に重大な影響を与える、機械<b>だけ</b>で行われる決定についての特別なルールがある', { w: 580, cls: 'agv-b-tag agv-b-sq amber hidden' }) +
      I('agv-b-p-tok', 50, 248, '<b>東京</b><small>Sora Bank · チケット</small>', { w: 150, h: 64, cls: 'agv-b-box purple hidden' }) +
      I('agv-b-p-eu', 330, 186, '<b>EU オフィス</b><small>EU ⇄ 日本：相互の十分性認定</small>', { w: 190, h: 60, cls: 'agv-b-box blue hidden' }) +
      I('agv-b-p-ven', 330, 300, '<b>クラウド AI ベンダー</b><small>サーバーは別の国</small>', { w: 190, h: 60, cls: 'agv-b-box amber hidden' }) +
      I('agv-b-p-xb', 544, 186, '<div class="hd">移転の前に</div>' +
        li('どこで保存・処理されるか？') +
        li('APPI：外国への移転には同意または同等の保護措置が必要') +
        li('GDPR：十分性認定、または標準契約条項などの保護措置'), { w: 226, cls: 'card gray hidden' }) +
      I('agv-b-p-ctl', 130, 176, '<div class="hd">Sora Bank の AI 向けプライバシー管理策</div>' +
        li('データフロー図 + 書面化した目的', 'ok') + li('項目を最小化・マスク', 'ok') +
        li('DPIA 実施済み：高リスクの利用（多数の顧客、AI）', 'ok') + li('権利行使の請求が学習データまで届く手順', 'ok') +
        li('移転とベンダーの契約条件を確認済み', 'ok'), { w: 540, cls: 'card green hidden' }) +
      moral('agv-b-p-moral', 'どの段階でも同じ原則：目的、最小限のデータ、安全管理、本人の権利、移転'),
    steps: [
      { line: pvAt('# プライバシー規則と AI', NOTICE), say: '個人データは AI システムの中を<b>収集 → 保存 → 学習 → 利用</b>と流れます。プライバシー規則はすべての段階に適用されます。', run: function (a) {
        pvHd(a, 'AI システムの中のデータを追う');
        pvOn(a, -1); pvArrows(a, true); pvMap(a, false); pvAdm(a, false);
        paint(a, PV_ALL, 'agv-b-p-hd agv-b-p-side ' + PV_PIPEIDS);
        a.send('agv-b-p-s0', 'agv-b-p-s1', 'チケット');
        a.later(800, function () { a.send('agv-b-p-s1', 'agv-b-p-s2', 'データ'); });
        a.later(1600, function () { a.send('agv-b-p-s2', 'agv-b-p-s3', '要約'); });
      }, wait: 4200 },
      { line: pvAt('# 共通の原則', '- 明確な目的', '- GDPR：', '- APPI：'), say: '収集の前に、<b>明確な目的</b>を決めます。GDPR ではさらに<b>適法な根拠</b>が必要です。APPI では<b>利用目的</b>を特定し、本人に知らせることが求められます。', run: function (a) {
        pvHd(a, '収集 · まず目的');
        pvOn(a, 0); pvArrows(a, true); pvMap(a, false); pvAdm(a, false);
        paint(a, PV_ALL, 'agv-b-p-hd agv-b-p-gdpr agv-b-p-appi agv-b-p-purp ' + PV_PIPEIDS);
      }, wait: 4400 },
      { line: pvAt('- 最小化', '- 不要な項目'), say: '<b>最小化</b>：要約には名前、メール、口座番号、電話番号は不要です。残すのは ' + PV_KEEP + ' / ' + PV_FIELDS.length + ' 項目で、本文中の名前はマスクします。', run: function (a) {
        pvHd(a, '収集 · 目的に必要なものだけ');
        pvOn(a, 0); pvArrows(a, true); pvMap(a, false); pvAdm(a, false); pvFields(a, false);
        paint(a, PV_ALL, 'agv-b-p-hd agv-b-p-flds ' + PV_PIPEIDS);
        a.later(900, function () { pvFields(a, true); a.show('agv-b-p-kept'); });
      }, wait: 4200 },
      { line: pvAt('- 正確・安全'), say: '保存中は、<b>安全</b>に、<b>正確</b>に保ち、<b>無期限には保持しません</b>。保存期間を決めて守ります。', run: function (a) {
        pvHd(a, '保存 · 安全、正確、期間限定');
        pvOn(a, 1); pvArrows(a, true); pvMap(a, false); pvAdm(a, false); pvFields(a, true);
        paint(a, PV_ALL, 'agv-b-p-hd agv-b-p-store ' + PV_PIPEIDS);
      }, wait: 4000 },
      { line: pvAt('- 本人の権利：', '- 権利行使の請求'), say: '本人には<b>権利</b>があります。アクセス、訂正、削除、異議です。AI では、請求が<b>学習データ</b>にも届かなければなりません。', run: function (a) {
        pvHd(a, '権利 · 請求はすべてのコピーに届く必要がある');
        pvOn(a, -1); pvArrows(a, true); pvMap(a, false); pvAdm(a, false);
        pvTags(a, 1, ['', '発見 ✓', '発見 ✓', '出力をフィルター'], ['', 'green', 'green', 'amber']);
        paint(a, PV_ALL, 'agv-b-p-hd agv-b-p-aiko agv-b-p-bub agv-b-p-req agv-b-p-t1 agv-b-p-t2 agv-b-p-t3 ' + PV_PIPEIDS);
      }, wait: 4600 },
      { line: pvAt('# AI が加えるリスク', '- 学習データに', '- モデルが', '- 人についての推論'), say: 'AI は新しいリスクを加えます。モデルは個人データを<b>記憶</b>して繰り返すことがあり、その<b>人についての推測</b>も個人データです。', run: function (a) {
        pvHd(a, '学習と利用 · AI の新しいリスク');
        pvOn(a, 2); pvArrows(a, true); pvMap(a, false); pvAdm(a, false);
        paint(a, PV_ALL, 'agv-b-p-hd agv-b-p-mem agv-b-p-inf ' + PV_PIPEIDS);
      }, wait: 4400 },
      { line: pvAt('- 人に関する自動'), say: 'AI の出力が<b>人についての決定</b>に使われるなら、実質的な人によるレビューを残します。GDPR には、機械だけで行われる決定についての特別なルールがあります。', run: function (a) {
        pvHd(a, '利用 · 人に関する決定');
        pvOn(a, 3); pvArrows(a, true); pvMap(a, false); pvAdm(a, true);
        paint(a, PV_ALL, 'agv-b-p-hd agv-b-p-a0 agv-b-p-a1 agv-b-p-a2 agv-b-p-adm ' + PV_PIPEIDS);
      }, wait: 4200 },
      { line: pvAt('- 越境移転', '- 移転とベンダー'), say: '国外へ出るデータには注意が必要です。EU と日本は互いを<b>十分</b>な保護水準にあると認めています。それ以外の移転には同意か保護措置が必要です。', run: function (a) {
        pvHd(a, '移転 · データはどこへ行くか');
        pvOn(a, -1); pvArrows(a, false); pvMap(a, true); pvAdm(a, false);
        paint(a, PV_ALL, 'agv-b-p-hd agv-b-p-tok agv-b-p-eu agv-b-p-ven agv-b-p-xb');
      }, wait: 4400 },
      { line: pvAt('# 管理策', '- データフロー', '- 高リスクには'), say: 'まとめ：フローを把握し、最小化し、高リスクの利用には <b>DPIA</b> を行い、権利行使の請求が機能するようにし、移転を確認します。', run: function (a) {
        pvHd(a, '管理策 · 両方の法律に 1 つのチェックリスト');
        pvOn(a, -1); pvArrows(a, false); pvMap(a, false); pvAdm(a, false);
        paint(a, PV_ALL, 'agv-b-p-hd agv-b-p-ctl agv-b-p-moral');
      }, wait: 4400 }
    ]
  });

  /* ======================= 3. AI management systems (ISO/IEC 42001) ======================= */
  var amCode = [
    '# AI マネジメントシステム（AIMS）',
    'ISO/IEC 42001 · 2023 年発行',
    NOTICE,
    '',
    '# どんなものか',
    '- すべての AI を毎年しっかり運営する仕組み',
    '- 1 つのモデルのテストではない',
    '- ISO 9001 や ISO/IEC 27001 と同じ構成',
    '- 認証機関の審査で認証を受けられる',
    '',
    '# Plan（計画）',
    '- スコープ：対象の AI システムと役割',
    '- リーダーシップ：AI ポリシー、役割、資源',
    '- AI のリスク評価と影響評価',
    '- 測定可能な目標',
    '',
    '# Do（実行）',
    '- 管理策：データ、ライフサイクル、供給者',
    '- 力量、教育訓練、文書',
    '',
    '# Check（評価）',
    '- モニタリング、内部監査',
    '- マネジメントレビュー',
    '',
    '# Act（改善）',
    '- 不適合を是正し、改善し、繰り返す'
  ];
  var amAt = finder(amCode);
  var AM_PDCA = [['Plan（計画）', 'スコープ、ポリシー、リスク', 'blue', 40, 90], ['Do（実行）', '管理策、教育訓練', 'green', 220, 90], ['Check（評価）', 'モニタリング、監査', 'amber', 220, 230], ['Act（改善）', '是正、改善', 'purple', 40, 230]];
  var AM_CLAUSES = ['文脈', 'リーダーシップ', 'プランニング', '支援', '運用', '評価', '改善'];
  /* Nimbus Insurance (fictional): AI systems and whether they are in the first scope */
  var AM_SYS = [['保険金請求の振り分けモデル', 1], ['顧客向けチャットボット', 1], ['不正検知アラート', 1], ['社内文章作成アシスタント', 0], ['人事の CV スクリーナー（一時停止中）', 0]];
  var AM_SCOPE = AM_SYS.filter(function (s) { return s[1]; }).length;
  var AM_TRAIN = { done: 42, staff: 45 };
  var AM_AUDIT = { checks: 20, nc: 3, after: 1 };
  var pct = function (n, d) { return Math.round(100 * n / d); };
  var AM_TP = pct(AM_TRAIN.done, AM_TRAIN.staff), AM_A1 = pct(AM_AUDIT.checks - AM_AUDIT.nc, AM_AUDIT.checks), AM_A2 = pct(AM_AUDIT.checks - AM_AUDIT.after, AM_AUDIT.checks);
  if (AM_SCOPE !== 3 || AM_TP !== 93 || AM_A1 !== 85 || AM_A2 !== 95) throw new Error('ai-management-system: data');
  var AM_WHEEL = 'agv-b-m-hub ' + ids('agv-b-m-q', 4).join(' ');
  var AM_ALL = ['agv-b-m-hd', 'agv-b-m-hub', 'agv-b-m-r', 'agv-b-m-one', 'agv-b-m-sys', 'agv-b-m-moral', 'agv-b-m-cert', 'agv-b-m-ceo', 'agv-b-m-own']
    .concat(ids('agv-b-m-q', 4));
  var amHd = function (a, t, s) { a.text('agv-b-m-hd', t + (s ? '<small>' + s + '</small>' : '')); };
  var amQ = function (a, k) {
    range(4).forEach(function (j) { a.rm('agv-b-m-q' + j, 'agv-b-on agv-b-dim'); if (k >= 0 && j !== k) a.add('agv-b-m-q' + j, 'agv-b-dim'); });
    if (k >= 0) a.add('agv-b-m-q' + k, 'agv-b-on');
    if (k >= 0) a.draw('agv-b-m-a0 agv-b-m-a1 agv-b-m-a2 agv-b-m-a3'); else a.rm('agv-b-m-a0 agv-b-m-a1 agv-b-m-a2 agv-b-m-a3', 'drawn');
  };
  var amR = function (a, html, t) { a.text('agv-b-m-r', html); tone(a, 'agv-b-m-r', t); };
  var meter = function (v, t) { return '<div class="agv-b-meter ' + (t || 'green') + '"><i style="width:' + v + '%"></i></div>'; };
  var kv = function (k, v, t) { return '<div class="agv-b-kv ' + (t || '') + '"><span>' + k + '</span><b>' + v + '</b></div>'; };
  S.push({
    level: 'adv', id: 'ai-management-system', title: 'AI マネジメントシステム（ISO/IEC 42001）', pillar: '標準', file: 'aims.md',
    tag: '<b>AI マネジメントシステム</b>は、ガバナンスを監査人が検証できる年次の Plan–Do–Check–Act のループにします。',
    code: amCode.join('\n'),
    html: svg(
      wire('agv-b-m-a0', 'M 160 130 L 216 130', {}) + wire('agv-b-m-a1', 'M 280 170 L 280 226', {}) +
      wire('agv-b-m-a2', 'M 220 270 L 164 270', {}) + wire('agv-b-m-a3', 'M 100 230 L 100 174', {})) +
      I('agv-b-m-hd', 40, 10, '', { w: 600, cls: 'agv-b-strip purple hidden' }) +
      AM_PDCA.map(function (q, k) {
        return I('agv-b-m-q' + k, q[3], q[4], '<b>' + q[0] + '</b><small>' + q[1] + '</small>', { w: 120, h: 80, cls: 'agv-b-box ' + q[2] + ' hidden' });
      }).join('') +
      I('agv-b-m-hub', 156, 166, 'AIMS<small>42001</small>', { w: 68, h: 68, cls: 'agv-b-hub hidden' }) +
      I('agv-b-m-r', 380, 70, '', { w: 390, cls: 'card gray hidden' }) +
      I('agv-b-m-one', 40, 330, '<span class="chip red">単発のレビュー：1 つのモデル、1 日</span><span class="chip green">マネジメントシステム：すべての AI、毎年</span>', { w: 730, cls: 'agv-b-row hidden' }) +
      I('agv-b-m-sys', 40, 330, '', { w: 730, cls: 'agv-b-row hidden' }) +
      fig('agv-b-m-ceo', 70, 318, 'Hana', 'CEO · AI ポリシーに署名', 'purple') +
      fig('agv-b-m-own', 240, 318, 'Leo', 'AIMS 管理責任者', 'blue') +
      I('agv-b-m-cert', 420, 262, '<div class="agv-b-cap">認証書（イメージ）</div><b>Nimbus Insurance</b><small>AI マネジメントシステム · ISO/IEC 42001<br>スコープ：保険金請求の振り分け、チャットボット、不正検知アラート</small>', { w: 330, cls: 'agv-b-cert hidden' }) +
      moral('agv-b-m-moral', '毎年繰り返し、そのたびに証拠を残すガバナンス'),
    steps: [
      { line: amAt('# AI マネジメントシステム', 'ISO/IEC 42001', NOTICE), say: '単発のレビューは 1 つのモデルを 1 回確認するだけです。<b>AI マネジメントシステム</b>（AIMS）は、<b>すべて</b>の AI のガバナンスをループで毎年回します。', run: function (a) {
        amHd(a, '単発のレビューから仕組みへ', 'ISO/IEC 42001 · 一般的な教育目的の情報であり、法的助言ではありません');
        amQ(a, -1);
        amR(a, '<div class="hd">Nimbus Insurance（架空）</div><div class="agv-b-p">保険金請求、チャット、不正検知アラートに AI を使っています。顧客から「AI をどう<b>管理</b>していますか？」と聞かれます。単発のレビューの山は示しにくいですが、<b>仕組み</b>なら証明しやすくなります。</div>', 'gray');
        paint(a, AM_ALL, 'agv-b-m-hd agv-b-m-r agv-b-m-one ' + AM_WHEEL);
      }, wait: 4200 },
      { line: amAt('- すべての AI を', '- 1 つのモデルの', '- ISO 9001 や'), say: 'ISO/IEC 42001 は ISO 9001（品質）や ISO/IEC 27001（情報セキュリティ）と<b>同じ構成</b>なので、多くの企業がすでに運用している仕組みと並べて運用できます。', run: function (a) {
        amHd(a, '他の ISO マネジメントシステムと同じ骨格', '組織の状況 → リーダーシップ → … → 改善');
        amQ(a, -1);
        a.text('agv-b-m-sys', AM_CLAUSES.map(function (c, k) { return '<span class="chip ' + ['blue', 'purple', 'blue', 'green', 'green', 'amber', 'purple'][k] + '">' + (k + 1) + ' ' + c + '</span>'; }).join(''));
        amR(a, '<div class="hd">同じファミリー、3 つのテーマ</div>' + li('<b>ISO 9001</b> · 品質マネジメント') + li('<b>ISO/IEC 27001</b> · 情報セキュリティ') + li('<b>ISO/IEC 42001</b> · AI マネジメント') +
          '<div class="agv-b-note">共通の構造：1 つの監査チームでまとめて確認できることが多い。</div>', 'blue');
        paint(a, AM_ALL, 'agv-b-m-hd agv-b-m-r agv-b-m-sys ' + AM_WHEEL);
      }, wait: 4200 },
      { line: amAt('# Plan（計画）', '- スコープ：'), say: '<b>Plan</b> はスコープ決めから始まります。Nimbus は AI システム ' + AM_SCOPE + ' 件（全 ' + AM_SYS.length + ' 件中）を最初のスコープに入れ、残りを対象外とする理由も示します。', run: function (a) {
        amHd(a, 'Plan · スコープ');
        amQ(a, 0);
        amR(a, '<div class="hd">Nimbus の AI システム <small>最初のスコープ</small></div>' + AM_SYS.map(function (s) { return li(s[0] + (s[1] ? '' : ' — 次回以降'), s[1] ? 'ok' : 'part'); }).join('') +
          kv('スコープ内', AM_SCOPE + ' / ' + AM_SYS.length, 'blue'), 'blue');
        paint(a, AM_ALL, 'agv-b-m-hd agv-b-m-r ' + AM_WHEEL);
      }, wait: 4200 },
      { line: amAt('- リーダーシップ'), say: '<b>リーダーシップ</b>：トップマネジメントが AI ポリシーに署名し、役割を決め、作業のための時間と予算を割り当てます。', run: function (a) {
        amHd(a, 'Plan · リーダーシップ');
        amQ(a, 0);
        amR(a, '<div class="hd">誰が責任を持つか</div>' + li('CEO が署名した <b>AI ポリシー</b>') + li('<b>AIMS 管理責任者</b>が仕組みを運営') + li('AI システムごとに<b>責任者</b>') + li('1 年分の時間と予算を合意'), 'purple');
        paint(a, AM_ALL, 'agv-b-m-hd agv-b-m-r agv-b-m-ceo agv-b-m-own ' + AM_WHEEL);
      }, wait: 4000 },
      { line: amAt('- AI のリスク評価', '- 測定可能な'), say: '次に、システムごとの<b>リスク評価と影響評価</b>、そして測定可能な<b>目標</b>です。', run: function (a) {
        amHd(a, 'Plan · リスクと目標');
        amQ(a, 0);
        amR(a, '<div class="hd">リスク → 管理策 → 目標</div>' + li('保険金請求の振り分け：不公平な結果 → 公平性テスト', 'part') + li('チャットボット：誤った回答 → 人への引き継ぎ', 'part') +
          '<div class="agv-b-cap" style="margin-top:8px">目標</div>' + li('スコープ内のシステムの 100% を評価') + li('モデル変更はすべてリリース前に承認'), 'blue');
        paint(a, AM_ALL, 'agv-b-m-hd agv-b-m-r ' + AM_WHEEL);
      }, wait: 4200 },
      { line: amAt('# Do（実行）', '- 管理策：', '- 力量'), say: '<b>Do</b>：管理策（データ品質、ライフサイクルの承認、供給者のチェック）を運用し、人を教育します。研修修了は ' + AM_TRAIN.done + ' / ' + AM_TRAIN.staff + ' 人 = ' + AM_TP + '%.', run: function (a) {
        amHd(a, 'Do · 管理策と力量');
        amQ(a, 1);
        amR(a, '<div class="hd">管理策の運用</div>' + li('データ：出所、品質、個人データを確認', 'ok') + li('ライフサイクル：承認、リリース、監視、廃止', 'ok') + li('供給者：AI ベンダーを評価', 'ok') +
          kv('研修修了', AM_TRAIN.done + ' / ' + AM_TRAIN.staff + ' = ' + AM_TP + '%', 'green') + meter(AM_TP, 'green'), 'green');
        paint(a, AM_ALL, 'agv-b-m-hd agv-b-m-r ' + AM_WHEEL);
      }, wait: 4400 },
      { line: amAt('# Check（評価）', '- モニタリング', '- マネジメントレビュー'), say: '<b>Check</b>：内部監査で ' + AM_AUDIT.checks + ' 項目を確認し、 ' + AM_AUDIT.nc + ' 件の<b>不適合</b>が見つかります。適合率は ' + AM_A1 + '%。経営層が結果をレビューします。', run: function (a) {
        amHd(a, 'Check · 内部監査とマネジメントレビュー');
        amQ(a, 2);
        amR(a, '<div class="hd">内部監査 <small>' + AM_AUDIT.checks + ' 項目を確認</small></div>' + li('チャットボットのモデルが承認なしに変更された', 'no') + li('不正検知モデル：監視アラートがレビューされていない', 'no') + li('スタッフ 3 人が研修を受けていない', 'no') +
          kv('適合', (AM_AUDIT.checks - AM_AUDIT.nc) + ' / ' + AM_AUDIT.checks + ' = ' + AM_A1 + '%', 'amber') + meter(AM_A1, 'amber'), 'amber');
        paint(a, AM_ALL, 'agv-b-m-hd agv-b-m-r ' + AM_WHEEL);
      }, wait: 4400 },
      { line: amAt('# Act（改善）', '- 不適合を是正'), say: '<b>Act</b>：症状だけでなく<b>原因</b>を直します。再確認で残る未解決項目は ' + AM_AUDIT.after + ' 件、適合率は ' + AM_A2 + '%。そしてループがまた始まります。', run: function (a) {
        amHd(a, 'Act · 是正処置、そして繰り返し');
        amQ(a, 3);
        amR(a, '<div class="hd">是正処置</div>' + li('リリースパイプラインが未承認のモデルをブロック', 'ok') + li('週次のアラートレビューを責任者の定常業務に追加', 'ok') + li('研修：3 人中 2 人が完了、1 人は予約済み', 'part') +
          kv('適合', (AM_AUDIT.checks - AM_AUDIT.after) + ' / ' + AM_AUDIT.checks + ' = ' + AM_A2 + '%', 'green') + meter(AM_A2, 'green'), 'purple');
        paint(a, AM_ALL, 'agv-b-m-hd agv-b-m-r ' + AM_WHEEL);
      }, wait: 4400 },
      { line: amAt('- 認証機関の審査'), say: '認定を受けた機関が仕組みを<b>認証</b>できます。認証は通常、数年単位のサイクルで、毎年の維持審査があります。', run: function (a) {
        amHd(a, '認証（任意）', '顧客への証明。すべてのモデルが完璧だという保証ではない');
        amQ(a, -1);
        amR(a, '<div class="hd">外部審査</div>' + li('審査員が仕組みとその記録を確認') + li('認証は明記されたスコープだけが対象') + li('維持審査で有効性を保つ'), 'green');
        paint(a, AM_ALL, 'agv-b-m-hd agv-b-m-r agv-b-m-cert agv-b-m-moral ' + AM_WHEEL);
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'japan-approach': {
      facts: [
        ['ステータス', '一般的な教育目的の情報であり、法的助言ではありません。2026 年時点の内容です。行動する前に最新の公式文書を確認してください'],
        ['AI 事業者ガイドライン', 'AI 開発者、AI 提供者、AI 利用者向けの日本政府のガイダンス（AI事業者ガイドライン）。経済産業省と総務省が策定。任意で、随時更新される'],
        ['AI に関する基本法', 'AI の研究開発と活用を推進し、政府の AI 戦略本部と国の計画を設ける法律。直接の罰則はほとんどない'],
        ['アジャイル・ガバナンス', '固定的な一度きりのルールではなく、分析、デザイン、運用、評価のサイクルを技術の変化に合わせて繰り返すこと'],
        ['広島 AI プロセス', '日本が議長国を務めた 2023 年に始まった G7 の取り組み。高度な AI を開発する組織向けの国際的な指針と行動規範をまとめた']
      ],
      pitfalls: [
        '「ソフトロー」を「ルールがない」と読むこと。APPI、著作権、消費者、労働関連の法律は引き続き適用されます。',
        '1 社に役割は 1 つと思い込むこと。モデルをファインチューニングしてサービスを販売する企業は、開発者でもあり提供者でもあります。',
        'EU 向けのコンプライアンス資料をそのまま流用すること。義務も用語も異なります。',
        '記録を残さないこと。ソフトローの下では、自社の選択を説明できることが主な防御になります。'
      ],
      uses: [
        '日本の小売企業が、ガイドラインの AI 利用者向けの部分をもとに、顧客向けチャットボットの社員ルールを書く。',
        'EU に販売する日本のソフトウェア企業：国内では日本のガイドライン、EU の顧客にはEU AI 法の義務。',
        'ガイドラインのチェックリストを、社内の AI レビューフォームの初稿として使う。'
      ],
      interview: [
        { q: '日本の AI 規制のアプローチをどう説明しますか？', a: '主にソフトローです。AI 開発者、AI 提供者、AI 利用者向けの政府のガイドラインに加え、（2026 年時点で）AI を推進し戦略組織を設ける基本法があります。APPI や著作権法などの既存の法律は引き続き適用されます。これは一般的な教育目的の情報であり、法的助言ではありません。' },
        { q: 'EU とはどう違いますか？', a: 'EU AI 法は拘束力のある規則で、義務はリスク区分によって決まり、違反には罰金があります。日本はガイダンス、推進、企業の自主点検により重きを置いています。' }
      ]
    },

    'privacy-ai': {
      facts: [
        ['ステータス', '一般的な教育目的の情報であり、法的助言ではありません。プライバシー関連の法律は国によって異なり、時間とともに変わります'],
        ['GDPR', 'EU のデータ保護規則。個人データの利用ごとに適法な根拠が必要で、本人にはアクセス、訂正、消去、異議などの権利がある'],
        ['APPI', '日本の個人情報の保護に関する法律（個人情報保護法）。個人情報保護委員会（PPC）が所管。事業者は利用目的を特定し、その範囲内でデータを扱う'],
        ['共通の原則', '明確な目的、データの最小化、正確性、安全管理、保存期間の限定、本人の権利、移転への注意'],
        ['EU ⇄ 日本', 'EU と日本は 2019 年から互いのデータ保護を十分と認めており、両者間の移転が容易になっている'],
        ['DPIA', 'データ保護影響評価。GDPR では高リスクの処理に求められる。個人データを使うあらゆる AI にとって良い習慣']
      ],
      pitfalls: [
        '将来のモデルのために「念のため全部」集めること。',
        'データベースからは顧客を削除したのに、次の学習データからは削除しないこと。',
        '推論（人についての推測）が個人データになりうることを忘れること。',
        '保存場所や契約内容を確認せずに、海外の AI ベンダーにデータを送ること。'
      ],
      uses: [
        '要約モデルを学習させる前に、問い合わせチケットの名前と番号をマスクする。',
        'すべてのコピー（データベース、バックアップ、学習データ、ログ）を列挙した権利行使請求の対応手順書。',
        '顧客をプロファイリングする AI 機能を公開する前の DPIA。'
      ],
      interview: [
        { q: '顧客からデータの削除を求められましたが、そのデータはモデルの学習に使われていました。どうしますか？', a: 'ストアとログから削除し、次の学習の前に学習データから除去し、再学習や出力フィルターが必要か検討し、実施内容を記録し、法律が定める期限内に回答します。' },
        { q: 'GDPR と APPI に共通する原則を 3 つ挙げてください。', a: '明確に示された目的、必要なデータだけを使うこと、安全に保つこと。さらに本人の権利と越境移転への注意です。' }
      ]
    },

    'ai-management-system': {
      facts: [
        ['ISO/IEC 42001', 'AI マネジメントシステムの国際規格（2023 年発行）。組織が AI をどう統治するかについての要求事項'],
        ['マネジメントシステム', 'ポリシー、役割、リスク評価、管理策、モニタリング、監査、改善をサイクルとして運用するもの'],
        ['PDCA', 'Plan–Do–Check–Act：ISO マネジメントシステムの根底にある改善のループ'],
        ['共通の構造（調和構造）', 'ISO 9001 や ISO/IEC 27001 と同じ箇条構成（組織の状況、リーダーシップ、計画、支援、運用、パフォーマンス評価、改善）'],
        ['認証', '認定を受けた認証機関が、明記されたスコープについて仕組みを審査し認証できる。維持審査で有効性を保つ']
      ],
      pitfalls: [
        '規格を、回し続けるループではなく、一度書けば終わりの文書一式として扱うこと。',
        'スコープが広すぎて 1 年目に失敗する、あるいは狭すぎて何の役にも立たないこと。',
        '監査の指摘を、原因となったプロセスを直さずに書類の上だけで是正すること。',
        '認証書をすべてのモデルが安全な証拠と読むこと。示しているのは仕組みが運用されていることです。'
      ],
      uses: [
        '保険会社が、顧客のデューデリジェンスの質問に、多数の場当たり的なレビューではなく 1 つの認証済みの仕組みで答える。',
        'ISO/IEC 27001 を持つ企業が、同じマネジメントシステムに AI の管理策を追加する。',
        '認証を取らなくても、社内で PDCA のループを使う。'
      ],
      interview: [
        { q: 'ISO/IEC 42001 とは何ですか？', a: 'AI マネジメントシステムの国際規格です。組織が AI ポリシー、役割、リスク評価と影響評価、管理策、モニタリング、監査、改善をどう定めるかを扱います。認証を受けることができます。' },
        { q: 'マネジメントシステムはモデルのレビューとどう違いますか？', a: 'レビューは 1 つのモデルをある時点で確認します。マネジメントシステムはスコープ内のすべての AI を対象にし、Plan–Do–Check–Act を毎年繰り返して、そのたびに証拠を残します。' }
      ]
    }
  });
})();
