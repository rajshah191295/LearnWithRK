/* Pharmaceuticals track — Advanced lessons (level 'adv'): regulations, risks, digital and AI use cases.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; each step highlights the note line(s) it
 * illustrates, looked up by their full text with a finder (throws if a line is missing).
 * Every step paints its full end state, so a deep link or a jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples. Rules described as of 2026. General education, not
 * legal or medical advice. CSS: advanced.css (every class and id prefixed tpharma-a-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'tpharma-a-';
  var TONES = 'gray blue green red amber purple';
  var $ = function (k) { return P + k; };
  var $$ = function (ks) { return ks.map($).join(' '); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var keys = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var f = function (s) { var args = arguments; return s.replace(/\{(\d+)\}/g, function (m, i) { return args[+i + 1]; }); };
  var num = function (n) { return n.toLocaleString('en-US'); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h) { return '<div class="' + P + 'li">' + h + '</div>'; };
  var finder = function (name, lines) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = lines.indexOf(arguments[k]);
        if (hit < 0) throw new Error('pharma ' + name + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  var paint = function (a, all, on) {
    var off = all.filter(function (k) { return on.indexOf(k) < 0; });
    if (off.length) a.hide($$(off));
    if (on.length) a.show($$(on));
  };
  var wires = function (a, all, on) { all.forEach(function (k) { if (on.indexOf(k) >= 0) a.draw($(k)); else a.rm($(k), 'drawn'); }); };
  var mark = function (a, all, on, c) { all.forEach(function (k) { if (on.indexOf(k) >= 0) a.add($(k), P + c); else a.rm($(k), P + c); }); };
  var side = function (k, y) { return I($(k), 470, y || 40, '', { w: 310, cls: 'card gray ' + P + 'side hidden' }); };
  var card = function (k, x, y, w, html, t) { return I($(k), x, y, html, { w: w, cls: 'card ' + (t || 'gray') + ' ' + P + 'card hidden' }); };
  var moral = function (k, text) { return I($(k), 20, 396, '<span>' + text + '</span>', { w: 760, cls: 'moral ' + P + 'moral hidden' }); };
  var node = function (k, x, y, w, h, b, s, t) { return I($(k), x, y, '<b>' + b + '</b>' + (s ? '<small>' + s + '</small>' : ''), { w: w, h: h, cls: P + 'node ' + (t || 'gray') + ' hidden' }); };
  var chip = function (k, x, y, w, h, t, c) { return I($(k), x, y, t, { w: w, h: h, cls: P + 'chip ' + (c || 'gray') + ' hidden' }); };
  var cap = function (k, x, y, w, t) { return I($(k), x, y, t, { w: w, cls: P + 'cap hidden' }); };
  var tag = function (k, x, y, w, t, c) { return I($(k), x, y, t, { w: w, cls: P + 'tag ' + (c || 'gray') + ' hidden' }); };
  var bar = function (k, x, y, w, h, t, c, out) { return I($(k), x, y, '<span>' + t + '</span>', { w: w, h: h, cls: P + 'bar ' + (c || 'gray') + (out ? ' ' + P + 'out' : '') + ' hidden' }); };
  var vbar = function (k, x, base, w, h, t, c) { return I($(k), x, base - h, '<span>' + t + '</span>', { w: w, h: h, style: 'align-items:flex-start;justify-content:center;padding-top:4px', cls: P + 'bar ' + (c || 'gray') + ' hidden' }); };
  var blab = function (k, x, y, w, h, t) { return I($(k), x, y, t, { w: w, h: h, cls: P + 'blab hidden' }); };
  var seg = function (k, x, y, w, h, s, b, c) { return I($(k), x, y, '<span>' + s + '</span>' + (b ? '<b>' + b + '</b>' : ''), { w: w, h: h, cls: P + 'seg ' + (c || 'gray') + ' hidden' }); };
  var row = function (k, x, y, w, i, t, c) { return I($(k), x, y, '<i>' + i + '</i><span>' + t + '</span>', { w: w, cls: P + 'row ' + (c || 'gray') + ' hidden' }); };
  var big = function (k, x, y, w, t, s, c) { return I($(k), x, y, t + (s ? '<small>' + s + '</small>' : ''), { w: w, cls: P + 'big ' + (c || 'gray') + ' hidden' }); };

  var S = [];

  /* ======================= 1. GxP and data integrity ======================= */
  var gxCode = [
    '# GxP：適正基準のルール',
    'GxP の x は業務の領域を表します',
    '- GLP 非臨床試験 · GCP 治験 · GMP 製造所',
    '- GDP 流通 · GVP 安全管理',
    '',
    '# 日本',
    '- 製造販売業者が品質（GQP）と安全（GVP）に責任を持つ',
    '',
    '# データインテグリティ：ALCOA',
    '- 帰属性、判読性、同時性、原本性、正確性',
    '- ALCOA+ は完全性、一貫性、永続性、可用性を追加',
    '',
    '# 電子記録',
    '- 監査証跡：誰が、何を、いつ、なぜ変更したか',
    '- 米国 21 CFR Part 11 · EU Annex 11 · 日本 ER/ES 指針',
    '',
    '# 査察',
    '- 内部監査で記録を抜き取り、指摘を数える',
    '- 規制当局も査察し、指摘ごとに CAPA が必要',
    '',
    '# まとめ',
    '記録にないことは、行われなかったこと'
  ];
  var gxAt = finder('ph-gxp', gxCode);
  var GX_ST = [['非臨床試験', 'GLP'], ['治験', 'GCP'], ['製造所', 'GMP'], ['流通', 'GDP'], ['安全管理', 'GVP']];
  var GX_AL = [['A', '帰属性'], ['L', '判読性'], ['C', '同時性'], ['O', '原本性'], ['A', '正確性']];
  var GX_PL = [['C', '完全性'], ['C', '一貫性'], ['E', '永続性'], ['A', '可用性']];
  /* internal audit of a QC lab (fictional): [principle, what was found, count] */
  var GX_N = 40, GX_F = [['帰属性', '共有ログイン', 2], ['同時性', '数日後に入力', 2], ['原本性', '印刷物しか残っていない', 1], ['完全性', '失敗した測定を削除', 1]];
  var GX_NF = sum(GX_F.map(function (r) { return r[2]; })), GX_OK = GX_N - GX_NF, GX_PCT = Math.round(100 * GX_OK / GX_N);
  var GX_AT = [['09:02', 'k.mori', '結果を入力：98.7%', 'gray'], ['09:40', 'k.mori', '98.7% → 99.1% に変更 · 理由：入力ミス、生データ参照', 'amber'],
    ['10:15', 'a.sato', 'レビューして承認', 'green']];
  if (GX_NF !== 6 || GX_OK !== 34 || GX_PCT !== 85 || GX_AL.length + GX_PL.length !== 9) throw new Error('ph-gxp: data');
  var GX_TX = function (k) { return 20 + (k % 3) * 142; };
  var GX_ALL = ['jp', 'rules', 'auh', 'aut', 'side', 'moral'].concat(keys('s', 5), keys('g', 5), keys('al', 5), keys('pl', 4), keys('t', 3),
    keys('fl', 4), keys('n', 4));
  var GX_W = ['w0', 'w1', 'w2'];
  var GX_MAP = keys('s', 5).concat(keys('g', 5));
  S.push({
    level: 'adv', id: 'ph-gxp', title: 'GxP とデータインテグリティ', pillar: '規制', file: 'gxp.md',
    tag: 'GxP のルールはすべての段階に及び、どれも<b>信頼できる記録</b>（ALCOA+ と監査証跡）が土台です。',
    code: gxCode.join('\n'),
    html: svg(wire($('w0'), 'M 116 150 L 128 150', {}) + wire($('w1'), 'M 224 150 L 236 150', {}) + wire($('w2'), 'M 332 150 L 344 150', {})) +
      GX_ST.map(function (s, k) {
        return chip('s' + k, 20 + k * 86, 40, 80, 50, s[0], 'gray') + chip('g' + k, 20 + k * 86, 100, 80, 40, s[1], ['purple', 'blue', 'amber', 'gray', 'green'][k]);
      }).join('') +
      card('jp', 20, 170, 424, hd('日本') + li('<b>製造販売業者</b>が、市場に出た製品に責任を持ちます。') +
        li('<b>GQP</b>：品質保証のルール。<b>GVP</b>：製造販売後の安全管理のルール。') + li('PMDA と都道府県が製造所と記録を査察します。'), 'amber') +
      GX_AL.map(function (t, k) { return node('al' + k, GX_TX(k), 40 + Math.floor(k / 3) * 72, 136, 62, t[0], t[1], 'blue'); }).join('') +
      GX_PL.map(function (t, k) { return node('pl' + k, GX_TX(k), 196 + Math.floor(k / 3) * 72, 136, 62, t[0], t[1], 'purple'); }).join('') +
      GX_AT.map(function (r, k) { return row('t' + k, 20, 60 + k * 62, 424, r[0], '<b>' + r[1] + '</b> · ' + r[2], r[3]); }).join('') +
      card('rules', 20, 260, 424, hd('電子記録のルール') + li('<b>米国</b>：21 CFR Part 11。<b>EU</b>：GMP ガイドの Annex 11。') +
        li('<b>日本</b>：厚生労働省の電子記録・電子署名に関する指針（ER/ES 指針）。'), 'gray') +
      cap('auh', 20, 40, 424, f('内部監査：QC ラボで記録を {0} 件抜き取り（架空）', GX_N)) +
      GX_F.map(function (r, k) {
        return row('fl' + k, 20, 84 + k * 50, 424, String(r[2]), '<b>' + r[0] + '</b> · ' + r[1], r[2] > 1 ? 'red' : 'amber');
      }).join('') +
      tag('aut', 20, 300, 424, f('{1} 件中 {0} 件に問題なし = {2}% · 指摘 {3} 件', GX_OK, GX_N, GX_PCT, GX_NF), 'amber') +
      ['査察', '指摘', 'CAPA', '効果を確認'].map(function (t, k) {
        return node('n' + k, 20 + k * 108, 120, 96, 60, t, '', ['gray', 'red', 'amber', 'green'][k]);
      }).join('') +
      side('side') +
      moral('moral', '記録にないことは、行われなかったこと'),
    steps: [
      { line: gxAt('# GxP：適正基準のルール', 'GxP の x は業務の領域を表します', '- GLP 非臨床試験 · GCP 治験 · GMP 製造所', '- GDP 流通 · GVP 安全管理'), say: '医薬品のライフの各段階に、それぞれの<b>適正基準</b>があります。まとめて <b>GxP</b> と呼びます。', run: function (a) {
        a.text($('side'), hd('よく出会う 5 つ') + li('<b>GLP</b>：非臨床の安全性試験。') + li('<b>GCP</b>：治験。患者とデータを守ります。') +
          li('<b>GMP</b> と <b>GDP</b>：医薬品の製造と輸送。') + li('<b>GVP</b>：承認後の安全管理。'));
        paint(a, GX_ALL, GX_MAP.concat(['side'])); wires(a, GX_W, []);
      }, wait: 3800 },
      { line: gxAt('# 日本', '- 製造販売業者が品質（GQP）と安全（GVP）に責任を持つ'), say: '日本では<b>製造販売業者</b>が市場の製品に責任を持ちます。品質の義務は GQP、安全の義務は GVP が定めます。', run: function (a) {
        a.text($('side'), hd('なぜ重要か') + li('製造は外部に委託できても、この責任は委託できません。') +
          li('どの義務にも、手順書、責任者の指名、記録が必要です。') + li('査察ではルールだけでなく記録を確認します。'));
        paint(a, GX_ALL, GX_MAP.concat(['jp', 'side'])); wires(a, GX_W, []);
        a.flash($('jp'));
      }, wait: 4000 },
      { line: gxAt('# データインテグリティ：ALCOA', '- 帰属性、判読性、同時性、原本性、正確性'), say: 'GxP の記録はすべて信頼できなければなりません。<b>ALCOA</b> はその中身を示します：誰が行ったか、読めること、<b>その時に</b>記録したこと、原本であること、正しいこと。', run: function (a) {
        a.text($('side'), hd('ALCOA をやさしく') + li('<b>A</b> 帰属性：誰が行ったかわかる。') + li('<b>C</b> 同時性：後からではなく、その時に書く。') +
          li('<b>O</b> 原本性：最初の記録、または真正なコピー。'));
        paint(a, GX_ALL, keys('al', 5).concat(['side'])); wires(a, GX_W, []);
      }, wait: 4000 },
      { line: gxAt('- ALCOA+ は完全性、一貫性、永続性、可用性を追加'), say: '<b>ALCOA+</b> はさらに 4 つを加えます：欠けがない、順序に矛盾がない、保存期間中ずっと残る、査察官に求められたら<b>すぐ出せる</b>。', run: function (a) {
        a.text($('side'), hd('プラスの部分') + li('<b>完全性</b>：失敗した測定や再試験も残す。') +
          li('<b>一貫性</b>：日付と手順の順序に矛盾がない。') + li('<b>永続性</b>と<b>可用性</b>：長く残り、取り出せる。'));
        paint(a, GX_ALL, keys('al', 5).concat(keys('pl', 4), ['side'])); wires(a, GX_W, []);
      }, wait: 4000 },
      { line: gxAt('# 電子記録', '- 監査証跡：誰が、何を、いつ、なぜ変更したか'), say: '<b>監査証跡</b>はすべての変更を残します：変更前の値、変更後の値、誰が、いつ、そして<b>なぜ</b>。黙って上書きされることはありません。', run: function (a) {
        a.text($('side'), hd('良い監査証跡とは') + li('常に有効で、ユーザーが編集できない。') +
          li('変更ごとに理由を記録する。') + li('保存するだけでなく<b>レビュー</b>する。'));
        paint(a, GX_ALL, keys('t', 3).concat(['side'])); wires(a, GX_W, []);
        a.flash($('t1'));
      }, wait: 4000 },
      { line: gxAt('- 米国 21 CFR Part 11 · EU Annex 11 · 日本 ER/ES 指針'), say: '各地域に<b>電子記録・電子署名</b>のルールがあります。求める基本は同じです：バリデーション済みのシステム、個人ごとのログイン、監査証跡、アクセス管理。', run: function (a) {
        a.text($('side'), hd('共通の要件') + li('1 人 1 アカウント：共有アカウントは禁止。') +
          li('電子署名は、記録と特定の人を結びつけます。') + li('保存期間中ずっとバックアップとアクセス管理を行う。'));
        paint(a, GX_ALL, keys('t', 3).concat(['rules', 'side'])); wires(a, GX_W, []);
      }, wait: 4000 },
      { line: gxAt('# 査察', '- 内部監査で記録を抜き取り、指摘を数える'), say: f('内部監査でラボの記録を {0} 件抜き取り、<b>{1} 件の問題</b>が見つかりました：共有ログイン、後からの記入、原本の欠落、削除された測定。問題なしは {2}% です。', GX_N, GX_NF, GX_PCT), run: function (a) {
        a.text($('side'), hd('指摘を ALCOA+ に対応させる') + li('共有ログイン → <b>帰属性</b>がない。') +
          li('失敗した測定の削除 → <b>完全性</b>がない：結果を隠すことになる。') + li('記録だけでなく、仕組み（ログイン、設定）を直す。'));
        paint(a, GX_ALL, ['auh', 'aut', 'side'].concat(keys('fl', 4))); wires(a, GX_W, []);
        a.flash($('fl3'));
      }, wait: 4200 },
      { line: gxAt('- 規制当局も査察し、指摘ごとに CAPA が必要'), say: '規制当局も施設を査察します。指摘ごとに <b>CAPA</b> を行い、<b>効果</b>を確認します。重大な指摘は、製造所の供給停止や承認の遅れにつながることがあります。', run: function (a) {
        a.text($('side'), hd('査察のあと') + li('指摘ごとに、原因、対策、期限を回答する。') +
          li('再監査などで、対策が効いたか確認する。') + li('他の施設やシステムにも同じ穴がないか探す。'));
        paint(a, GX_ALL, keys('n', 4).concat(['side'])); wires(a, GX_W, GX_W);
      }, wait: 4000 },
      { line: gxAt('# まとめ', '記録にないことは、行われなかったこと'), say: 'GxP の業務では、信頼できる記録のない作業は<b>行っていないのと同じ</b>です。良い記録は患者を守り、会社も守ります。', run: function (a) {
        a.text($('side'), hd('IT 担当者へ') + li('最初から監査証跡と個人ログインを前提にシステムを設計する。') +
          li('用途に合わせてバリデーションし、すべての変更を管理する。') + li('記録を何年も読める状態に保つ方法を計画する。'));
        paint(a, GX_ALL, GX_MAP.concat(['side', 'moral'])); wires(a, GX_W, []);
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. Pharmacovigilance ======================= */
  var pvCode = [
    '# ファーマコビジランス（PV）',
    '販売を続ける限り、医薬品の安全性を見守る',
    '',
    '# 有効な症例',
    '- 最低 4 項目：患者、報告者、医薬品、事象',
    '- 重篤：死亡、生命を脅かす、入院、障害…',
    '- 未知：その事象が添付文書に載っていない',
    '',
    '# 報告期限',
    '- 0 日目：会社が初めて症例を知った日',
    '- 重篤かつ未知：15 日以内に報告',
    '',
    '# コーディング',
    '- MedDRA 用語で自由記述を数えられる事象にする',
    '',
    '# シグナル検出',
    '- この薬と他の薬で、事象の報告頻度を比べる',
    '- PRR = (a ÷ (a+b)) ÷ (c ÷ (c+d))',
    '- シグナルは確認し、評価し、対応する',
    '',
    '# 日本',
    '- 市販直後調査（EPPV）：発売後 6 か月',
    '',
    '# まとめ',
    '1 つの症例は物語、シグナルには集計と判断が必要'
  ];
  var pvAt = finder('ph-pv', pvCode);
  var PV_SRC = [['医師', 'blue'], ['患者', 'green'], ['治験', 'purple'], ['文献', 'gray']];
  var PV_MIN = ['特定できる患者', '特定できる報告者', '被疑薬', '有害事象'];
  /* one year of HP-101 cases (fictional) */
  var PV_ALL_N = 3600, PV_SER = 900, PV_SU = 180;
  var PV_DAYS = 15, PV_TRIAL = 7;
  /* 2x2 table: a = HP-101 & vertigo, b = HP-101 & other events, c = other drugs & vertigo, d = other drugs & other events */
  var PV_A = 9, PV_B = 591, PV_C = 60, PV_D = 19940;
  var PV_R1 = 100 * PV_A / (PV_A + PV_B), PV_R2 = 100 * PV_C / (PV_C + PV_D);
  var PV_PRR = Math.round(100 * PV_R1 / PV_R2) / 100;
  if (PV_A + PV_B !== 600 || PV_C + PV_D !== 20000 || PV_PRR !== 5 || Math.round(100 * PV_SER / PV_ALL_N) !== 25 ||
    Math.round(100 * PV_SU / PV_ALL_N) !== 5) throw new Error('ph-pv: data');
  var PV_DX = 26;
  var PV_ALL = ['db', 'valid', 'th', 'clk', 'c0', 'c7', 'c15', 'vb', 'pt', 'soc', 'h0', 'h1', 'r0', 'r1', 'x0', 'x1', 'x2', 'x3',
    'q1', 'q2', 'prr', 'eppv', 'side', 'moral'].concat(keys('src', 4), keys('m', 4), keys('tl', 3), keys('tb', 3), keys('sg', 4));
  var PV_W = ['w0', 'w1', 'w2', 'w3', 'v0', 'v1', 's0', 's1', 's2'];
  var PV_TAB = ['h0', 'h1', 'r0', 'r1', 'x0', 'x1', 'x2', 'x3'];
  S.push({
    level: 'adv', id: 'ph-pv', title: 'ファーマコビジランス：症例からシグナルへ', pillar: '医薬品安全性', file: 'pv.md',
    tag: '副作用の個別報告を<b>集め、期限を守り、コード化し、数える</b>ことで、本当の安全性シグナルが浮かび上がります。',
    code: pvCode.join('\n'),
    html: svg(PV_SRC.map(function (s, k) { return wire($('w' + k), 'M 140 ' + (68 + k * 72) + ' L 300 175', {}); }).join('') +
      wire($('v0'), 'M 150 112 L 180 112', {}) + wire($('v1'), 'M 300 112 L 320 112', {}) +
      wire($('s0'), 'M 116 150 L 128 150', {}) + wire($('s1'), 'M 224 150 L 236 150', {}) + wire($('s2'), 'M 332 150 L 344 150', {})) +
      PV_SRC.map(function (s, k) { return node('src' + k, 20, 40 + k * 72, 120, 56, s[0], '', s[1]); }).join('') +
      node('db', 300, 140, 140, 70, '安全性データベース', '1 症例 1 レコード', 'purple') +
      PV_MIN.map(function (t, k) { return chip('m' + k, 20 + (k % 2) * 214, 50 + Math.floor(k / 2) * 66, 206, 56, t, 'blue'); }).join('') +
      tag('valid', 20, 200, 420, '4 つそろう → 処理が必要な有効症例', 'green') +
      cap('th', 20, 40, 420, 'HP-101 の 1 年間の症例（架空）') +
      [['全症例', PV_ALL_N, 'blue'], ['重篤', PV_SER, 'amber'], ['重篤かつ未知', PV_SU, 'red']].map(function (r, k) {
        return blab('tl' + k, 20, 80 + k * 56, 150, 42, r[0]) + bar('tb' + k, 180, 80 + k * 56, Math.round(r[1] / 14), 42, num(r[1]), r[2], r[1] < 700);
      }).join('') +
      cap('clk', 20, 60, 420, '重篤・未知の症例の報告期限（暦日）') +
      seg('c15', 20, 110, PV_DAYS * PV_DX, 56, '評価、追加情報、報告', f('{0} 日', PV_DAYS), 'amber') +
      tag('c0', 20, 180, 120, '0 日目', 'gray') + tag('c7', 20 + PV_TRIAL * PV_DX - 60, 230, 150, f('{0} 日目：治験の死亡', PV_TRIAL), 'red') +
      node('vb', 20, 82, 130, 60, '「部屋がぐるぐる回る」', '報告者の言葉', 'gray') +
      node('pt', 180, 82, 120, 60, '回転性めまい', 'MedDRA 基本語', 'blue') +
      node('soc', 320, 82, 120, 60, '耳の障害', '器官別分類', 'purple') +
      blab('h0', 150, 60, 140, 30, '回転性めまい') + blab('h1', 300, 60, 140, 30, 'その他の事象') +
      blab('r0', 20, 96, 120, 50, 'HP-101') + blab('r1', 20, 156, 120, 50, 'その他すべての薬') +
      chip('x0', 150, 96, 140, 50, f('a = {0}', PV_A), 'red') + chip('x1', 300, 96, 140, 50, f('b = {0}', num(PV_B)), 'gray') +
      chip('x2', 150, 156, 140, 50, f('c = {0}', PV_C), 'amber') + chip('x3', 300, 156, 140, 50, f('d = {0}', num(PV_D)), 'gray') +
      tag('q1', 20, 226, 420, f('HP-101：{0} ÷ {1} = 症例の {2}%', PV_A, PV_A + PV_B, PV_R1), 'red') +
      tag('q2', 20, 262, 420, f('他の薬：{0} ÷ {1} = {2}%', PV_C, num(PV_C + PV_D), PV_R2), 'amber') +
      big('prr', 20, 306, 420, f('PRR = {0}', PV_PRR), '他の薬の 5 倍の頻度で報告', 'red') +
      ['検出', '確認', '評価', '対応'].map(function (t, k) { return node('sg' + k, 20 + k * 108, 120, 96, 60, t, '', ['gray', 'blue', 'amber', 'green'][k]); }).join('') +
      card('eppv', 20, 210, 420, hd('日本 · EPPV（市販直後調査）') + li('<b>発売後 6 か月間</b>、会社が医師に副作用の報告を積極的に依頼します。') +
        li('MR が処方医を訪問し、注意喚起と症例の収集を行います。'), 'amber') +
      side('side') +
      moral('moral', '1 つの症例は物語、シグナルには集計と判断が必要'),
    steps: [
      { line: pvAt('# ファーマコビジランス（PV）', '販売を続ける限り、医薬品の安全性を見守る'), say: '副作用の報告は、医師、患者、治験、公表論文から届きます。それぞれが安全性データベースの<b>症例</b>になります。', run: function (a) {
        a.text($('side'), hd('ファーマコビジランス') + li('副作用を集め、評価し、報告する。') +
          li('治験では規模が小さくて見えなかったリスクを見つける。') + li('医師が安全に使えるよう添付文書を改訂する。'));
        paint(a, PV_ALL, keys('src', 4).concat(['db', 'side'])); wires(a, PV_W, ['w0', 'w1', 'w2', 'w3']);
        a.send($('src0'), $('db'), '症例');
        a.later(600, function () { a.send($('src3'), $('db'), '症例'); });
      }, wait: 3800 },
      { line: pvAt('# 有効な症例', '- 最低 4 項目：患者、報告者、医薬品、事象'), say: '報告は 4 つがそろうと<b>有効な症例</b>になります：患者、報告者、被疑薬、有害事象。', run: function (a) {
        a.text($('side'), hd('なぜ 4 つだけ？') + li('詳細がそろうのを待つと報告が遅れます。') +
          li('その後、日付、用量、転帰などを<b>追加調査</b>します。') + li('「特定できる」は年齢やイニシャルだけでもかまいません。'));
        paint(a, PV_ALL, keys('m', 4).concat(['valid', 'side'])); wires(a, PV_W, []);
      }, wait: 3800 },
      { line: pvAt('- 重篤：死亡、生命を脅かす、入院、障害…', '- 未知：その事象が添付文書に載っていない'), say: f('{0} 件中 <b>{1}</b> 件が重篤（{2}%）。重篤<b>かつ</b>未知は <b>{3}</b> 件だけで、これが最も期限の厳しい症例です。', num(PV_ALL_N), PV_SER, Math.round(100 * PV_SER / PV_ALL_N), PV_SU), run: function (a) {
        a.text($('side'), hd('別々の 2 つの問い') + li('<b>重篤か？</b> 転帰の問題：死亡、生命の危険、入院、障害、先天異常。') +
          li('<b>既知か？</b> 添付文書の問題：その事象はすでに記載されているか。') + li('重篤と重度は違います：重い頭痛でも重篤とは限りません。'));
        paint(a, PV_ALL, ['th', 'side'].concat(keys('tl', 3), keys('tb', 3))); wires(a, PV_W, []);
        a.flash($('tb2'));
      }, wait: 4200 },
      { line: pvAt('# 報告期限', '- 0 日目：会社が初めて症例を知った日', '- 重篤かつ未知：15 日以内に報告'), say: f('期限は<b>0 日目</b>、社内の誰かが初めて症例を知った日に始まります。重篤で未知の症例は <b>{0} 日以内</b>に規制当局へ報告します。', PV_DAYS), run: function (a) {
        a.text($('side'), hd('知っておくべき期限') + li(f('<b>{0} 日</b>：重篤かつ未知の副作用（日本、米国、EU、2026 年時点）。', PV_DAYS)) +
          li(f('<b>{0} 日</b>：治験での未知の死亡または生命を脅かす副作用。', PV_TRIAL)) +
          li('MR の訪問やコールセンターのメモが 0 日目になることもあります。'));
        paint(a, PV_ALL, ['clk', 'c0', 'c7', 'c15', 'side']); wires(a, PV_W, []);
        a.flash($('c15'));
      }, wait: 4200 },
      { line: pvAt('# コーディング', '- MedDRA 用語で自由記述を数えられる事象にする'), say: '報告者は自分の言葉で書きます。コーダーはそれを <b>MedDRA</b> 用語に対応させるので、「部屋が回る」も「すべてが回転する」も<b>回転性めまい</b>として数えられます。', run: function (a) {
        a.text($('side'), hd('MedDRA') + li('規制当局と企業が共通で使う医学用語集。') +
          li('用語は階層になっていて、器官別大分類まであります。') + li('日本語版（MedDRA/J）もあります。'));
        paint(a, PV_ALL, ['vb', 'pt', 'soc', 'side']); wires(a, PV_W, ['v0', 'v1']);
      }, wait: 4000 },
      { line: pvAt('# シグナル検出', '- この薬と他の薬で、事象の報告頻度を比べる'), say: f('回転性めまいは HP-101 と関係があるのか？ <b>2 × 2 表</b>で数えます：HP-101 のめまい報告は {0} 件、他のすべての薬では {1} 件。', PV_A, PV_C), run: function (a) {
        a.text($('side'), hd('不均衡分析') + li('件数そのものではなく、報告の割合を比べる。') +
          li('よく使われる薬ほど、あらゆる報告が多くなる。') + li('表は大規模な報告データベースから作ります。'));
        paint(a, PV_ALL, PV_TAB.concat(['side'])); wires(a, PV_W, []);
        a.flash($('x0'));
      }, wait: 4000 },
      { line: pvAt('- PRR = (a ÷ (a+b)) ÷ (c ÷ (c+d))'), say: f('回転性めまいは HP-101 の報告の {0}%、他の薬では {1}%：<b>PRR = {2}</b>。よくある基準では、PRR 2 以上かつ 3 件以上でフラグを立てます。', PV_R1, PV_R2, PV_PRR), run: function (a) {
        a.text($('side'), hd('慎重に読む') + li('PRR は報告の傾向を示すだけで、薬が原因だという証明ではない。') +
          li('報告には偏りがある：新薬やニュースになった薬は報告が増える。') + li('フラグは医学的評価の始まりで、添付文書改訂ではない。'));
        paint(a, PV_ALL, PV_TAB.concat(['q1', 'q2', 'prr', 'side'])); wires(a, PV_W, []);
        a.flash($('prr'));
      }, wait: 4400 },
      { line: pvAt('- シグナルは確認し、評価し、対応する'), say: 'フラグはまず<b>確認</b>（症例は本物で新しいか）し、次に医師が<b>評価</b>します。リスクが本物なら、添付文書の改訂などで会社が<b>対応</b>します。', run: function (a) {
        a.text($('side'), hd('考えられる対応') + li('事象を添付文書に追加し、医師に注意喚起する。') +
          li('リスクを測る調査を始める。') + li('まれに：使用を制限する、または販売を中止する。'));
        paint(a, PV_ALL, keys('sg', 4).concat(['side'])); wires(a, PV_W, ['s0', 's1', 's2']);
      }, wait: 4000 },
      { line: pvAt('# 日本', '- 市販直後調査（EPPV）：発売後 6 か月', '# まとめ', '1 つの症例は物語、シグナルには集計と判断が必要'), say: '日本には <b>EPPV</b> があります：発売後 6 か月間、会社が積極的に症例を集めます。未知のリスクは、実臨床で使われ始めた時期に現れやすいのです。', run: function (a) {
        a.text($('side'), hd('PV は仕組み') + li('人：安全管理チームと責任者。') +
          li('プロセス：受付、トリアージ、コーディング、報告、シグナル。') + li('ツール：安全性データベースとその監査証跡。'));
        paint(a, PV_ALL, keys('sg', 4).concat(['eppv', 'side', 'moral'])); wires(a, PV_W, ['s0', 's1', 's2']);
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. AI and digital use cases ======================= */
  var aiCode = [
    '# 製薬で AI が役立つところ',
    'チェーン全体で：創薬、治験、安全性、製造所、文書',
    '',
    '# ユースケース',
    '- 創薬：どの分子が標的に結合しそうか予測する',
    '- 治験：施設を選び、適格な患者を早く見つける',
    '- 安全性：症例報告を読み、データベースに下書き入力する',
    '- 製造所：バッチを失う前に機械の故障を警告する',
    '- 文書：専門家がレビューする文章の下書きを作る',
    '',
    '# 価値：症例受付の例',
    '削減時間 = 症例数 × 短縮分 ÷ 60',
    '',
    '# ガードレール',
    '- 他の GxP システムと同じく、用途に合わせてバリデーションする',
    '- 判断ごとに、指名された人が責任を持ち続ける',
    '- 患者データを守り、偏りとドリフトを監視する',
    '',
    '# まとめ',
    'AI は仕事を速くする。判断の責任は人にある'
  ];
  var aiAt = finder('ph-ai', aiCode);
  var AI_ST = [['創薬', 'purple'], ['治験', 'blue'], ['安全管理', 'red'], ['製造所', 'gray'], ['文書', 'green']];
  /* case intake at Hoshi Pharma (fictional): same yearly volume as the PV lesson */
  var AI_CASES = 3600, AI_BEFORE = 60, AI_AFTER = 25, AI_HRS = AI_CASES * (AI_BEFORE - AI_AFTER) / 60;
  var AI_SAMPLE = 200, AI_RIGHT = 194, AI_ACC = Math.round(100 * AI_RIGHT / AI_SAMPLE);
  var AI_VIB = [40, 42, 41, 47, 55, 63], AI_LIM = 60;
  var AI_DRIFT = [97, 96, 97, 91, 96, 97], AI_MIN = 95;
  var AI_LOW = AI_DRIFT.map(function (v, k) { return v < AI_MIN ? k : -1; }).filter(function (k) { return k >= 0; });
  if (AI_HRS !== 2100 || AI_ACC !== 97 || AI_SAMPLE - AI_RIGHT !== 6 || AI_LOW.join() !== '3' || AI_VIB[5] <= AI_LIM || AI_VIB[4] >= AI_LIM) throw new Error('ph-ai: data');
  var AI_ALL = ['disc', 'tri', 'doc', 'n0', 'n1', 'n2', 'n3', 'vh', 'vl', 'vt', 'b0', 'b1', 'b2', 'g0', 'g1', 'g2', 'acc', 'dh', 'dl', 'side', 'moral']
    .concat(keys('st', 5), keys('v', 6), keys('d', 6), keys('dm', 6));
  var AI_W = ['w0', 'w1', 'w2'];
  var aiOn = function (a, k) { mark(a, keys('st', 5), k < 0 ? [] : ['st' + k], 'on'); };
  S.push({
    level: 'adv', id: 'ph-ai', title: 'AI とデジタルのユースケース、ガードレール付き', pillar: 'デジタルと AI', file: 'ai.md',
    tag: 'AI は<b>すべての段階</b>で時間を大きく節約します。ただし GxP の業務では、バリデーションし、監視し、人が責任を持つ必要があります。',
    code: aiCode.join('\n'),
    html: svg(wire($('w0'), 'M 116 160 L 128 160', {}) + wire($('w1'), 'M 224 160 L 236 160', {}) + wire($('w2'), 'M 332 160 L 344 160', {})) +
      AI_ST.map(function (s, k) { return chip('st' + k, 20 + k * 86, 40, 80, 50, s[0], s[1]); }).join('') +
      card('disc', 20, 110, 424, hd('創薬') + li('分子が標的にどれだけ強く結合しそうか、モデルが予測します。') +
        li('生成モデルが、合成して試す新しい構造を提案します。') + li('どの予測にも、やはり<b>実験結果</b>が必要です。'), 'purple') +
      card('tri', 20, 110, 424, hd('治験') + li('過去の登録実績と患者数で施設を順位づけする。') +
        li('匿名化された診療記録から、適格かもしれない患者を探す。') + li('データが異常に見える施設に印をつけ、モニターが確認する。'), 'blue') +
      node('n0', 20, 130, 96, 60, 'メール / PDF', '報告', 'gray') + node('n1', 128, 130, 96, 60, 'AI が読む', '項目を下書き', 'purple') +
      node('n2', 236, 130, 96, 60, '人が確認', '修正・判断', 'amber') + node('n3', 344, 130, 96, 60, '安全性 DB', '症例を保存', 'green') +
      cap('vh', 20, 110, 424, 'ポンプの振動（架空、mm/s）') +
      AI_VIB.map(function (v, k) { return vbar('v' + k, 40 + k * 66, 330, 46, v * 3, v, v > AI_LIM ? 'red' : 'gray'); }).join('') +
      I($('vl'), 30, 330 - AI_LIM * 3, '', { w: 400, h: 0, style: 'border-top:2px dashed var(--red)', cls: P + 'line hidden' }) +
      tag('vt', 20, 344, 200, f('{0} 超でアラート', AI_LIM), 'red') +
      card('doc', 20, 110, 424, hd('文書') + li('承認済みの情報源から、治験報告書、要約、当局への回答の下書きを作る。') +
        li('使う前に、専門家がすべての事実と数字を確認する。') + li('各記述の出典を残し、たどれるようにする。'), 'green') +
      big('b0', 20, 110, 136, num(AI_CASES), '年間症例数', 'blue') + big('b1', 164, 110, 136, f('{0}→{1}', AI_BEFORE, AI_AFTER), '1 件あたりの分数', 'amber') +
      big('b2', 308, 110, 136, num(AI_HRS), '年間の削減時間', 'green') +
      row('g0', 20, 110, 424, '1', '<b>バリデーション</b>：用途に合わせ、実際の症例で試す。', 'blue') +
      row('g1', 20, 160, 424, '2', '<b>人が判断</b>：AI は提案し、指名されたレビュアーが承認する。', 'amber') +
      row('g2', 20, 210, 424, '3', '<b>データとドリフト</b>：プライバシーを守り、精度を毎月確認する。', 'purple') +
      tag('acc', 20, 270, 424, f('テスト：{1} 件中 {0} 件を正しく下書き = {2}% · レビュアーが {3} 件を修正', AI_RIGHT, AI_SAMPLE, AI_ACC, AI_SAMPLE - AI_RIGHT), 'green') +
      cap('dh', 20, 110, 424, f('下書きの月次精度（%）· {0} 未満でアラーム', AI_MIN)) +
      AI_DRIFT.map(function (v, k) {
        return vbar('d' + k, 40 + k * 66, 330, 46, (v - 80) * 9, v, v < AI_MIN ? 'red' : 'green') + cap('dm' + k, 30 + k * 66, 336, 66, f('{0} か月目', k + 1));
      }).join('') +
      I($('dl'), 30, 330 - (AI_MIN - 80) * 9, '', { w: 400, h: 0, style: 'border-top:2px dashed var(--amber)', cls: P + 'line hidden' }) +
      side('side') +
      moral('moral', 'AI は仕事を速くする。判断の責任は人にある'),
    steps: [
      { line: aiAt('# 製薬で AI が役立つところ', 'チェーン全体で：創薬、治験、安全性、製造所、文書'), say: 'AI は<b>チェーン全体</b>で使われています。ここでは段階ごとに 1 つのユースケースを見て、そのあと価値とガードレールを見ます。', run: function (a) {
        a.text($('side'), hd('2 種類の AI') + li('<b>予測型</b>：データからスコア、ランキング、アラートを出す。') +
          li('<b>生成型</b>：文章、コード、分子の下書きを作る。') + li('どちらも良いデータと人のチェックが必要です。'));
        paint(a, AI_ALL, keys('st', 5).concat(['side'])); wires(a, AI_W, []); aiOn(a, -1);
      }, wait: 3600 },
      { line: aiAt('# ユースケース', '- 創薬：どの分子が標的に結合しそうか予測する'), say: '<b>創薬</b>では、どの分子が標的に結合しそうかをモデルが予測するので、化学者は少数のより良い候補を合成して試せます。', run: function (a) {
        a.text($('side'), hd('なぜ重要か') + li('創薬には何年もかかるので、サイクル短縮が効きます。') +
          li('良い候補は治験で失敗しにくいかもしれません。') + li('GxP 領域ではありませんが、結果は特許や申請資料につながります。'));
        paint(a, AI_ALL, keys('st', 5).concat(['disc', 'side'])); wires(a, AI_W, []); aiOn(a, 0);
      }, wait: 3800 },
      { line: aiAt('- 治験：施設を選び、適格な患者を早く見つける'), say: '<b>治験</b>では、モデルが施設を順位づけし、匿名化された記録から適格かもしれない患者を探します。遅れの最大の原因である<b>登録の遅れ</b>に効きます。', run: function (a) {
        a.text($('side'), hd('注意点') + li('患者データは同意とプライバシーのルールに沿って使う。') +
          li('患者が本当に適格かは医師が確認する。') + li('モデルが特定の患者グループを除外していないか確認する。'));
        paint(a, AI_ALL, keys('st', 5).concat(['tri', 'side'])); wires(a, AI_W, []); aiOn(a, 1);
      }, wait: 3800 },
      { line: aiAt('- 安全性：症例報告を読み、データベースに下書き入力する'), say: '<b>安全性</b>では、AI が届いた報告を読んで症例を下書き入力します。重篤性と予測性は、訓練を受けた人が<b>確認して判断</b>します。', run: function (a) {
        a.text($('side'), hd('なぜ安全性から？') + li('症例数は毎年増えています。') + li('仕事の多くは、メールや書式からのデータの転記です。') +
          li('15 日の期限は変わりません：AI で遅くなってはいけません。'));
        paint(a, AI_ALL, keys('st', 5).concat(['n0', 'n1', 'n2', 'n3', 'side'])); wires(a, AI_W, AI_W); aiOn(a, 2);
        a.send($('n0'), $('n1'), 'テキスト');
        a.later(600, function () { a.send($('n2'), $('n3'), '症例'); });
      }, wait: 4000 },
      { line: aiAt('- 製造所：バッチを失う前に機械の故障を警告する'), say: f('<b>製造所</b>では、センサーデータで故障前の摩耗がわかります。振動は月ごとに上がり、<b>{0}</b> を超えるとアラートが出るので、技術者はバッチの合間にポンプを直せます。', AI_LIM), run: function (a) {
        a.text($('side'), hd('予知保全') + li('バッチを 1 つ失うと、修理より高くつくことがあります。') +
          li('バッチの途中ではなく、計画停止中に直す。') + li('バリデーション済みの設備の変更は、やはり変更管理を通す。'));
        paint(a, AI_ALL, keys('st', 5).concat(keys('v', 6), ['vh', 'vl', 'vt', 'side'])); wires(a, AI_W, []); aiOn(a, 3);
        a.flash($('v5'));
      }, wait: 4000 },
      { line: aiAt('- 文書：専門家がレビューする文章の下書きを作る'), say: '生成 AI は承認済みの情報源から<b>文書</b>の下書きを作ります。申請資料に自信たっぷりの誤った一文が入るのは現実のリスクなので、専門家がすべての事実を確認します。', run: function (a) {
        a.text($('side'), hd('良い進め方') + li('承認済みで出典をたどれる情報源だけを使う。') +
          li('どの部分を AI が下書きしたか記録する。') + li('患者データを公開ツールに貼り付けない。'));
        paint(a, AI_ALL, keys('st', 5).concat(['doc', 'side'])); wires(a, AI_W, []); aiOn(a, 4);
      }, wait: 3800 },
      { line: aiAt('# 価値：症例受付の例', '削減時間 = 症例数 × 短縮分 ÷ 60'), say: f('安全性の受付に戻ります：年 {0} 件、1 件あたり {1} 分から {2} 分へ。年に <b>{3} 時間</b>、ほぼ 1 人分のフルタイムを節約できます。', num(AI_CASES), AI_BEFORE, AI_AFTER, num(AI_HRS)), run: function (a) {
        a.text($('side'), hd('ビジネスケースを作る') + li('削減時間 × 時間あたりコスト。') +
          li('ライセンス、バリデーション、監視のコストを引く。') + li('品質の効果も足す：入力漏れや報告遅れが減る。'));
        paint(a, AI_ALL, keys('st', 5).concat(['b0', 'b1', 'b2', 'side'])); wires(a, AI_W, []); aiOn(a, 2);
      }, wait: 4000 },
      { line: aiAt('# ガードレール', '- 他の GxP システムと同じく、用途に合わせてバリデーションする', '- 判断ごとに、指名された人が責任を持ち続ける'), say: f('本番前に、チームは実際の症例 {0} 件で試験します：<b>{1}%</b> が正しく下書きされました。残りの {2} 件はレビュアーが見つけたので、人のチェックは残します。', AI_SAMPLE, AI_ACC, AI_SAMPLE - AI_RIGHT), run: function (a) {
        a.text($('side'), hd('AI のバリデーション') + li('用途と必要な精度を定義する。') +
          li('モデルが見たことのない症例で試す。') + li('モデルにしてよいこと、してはいけないことを文書化する。'));
        paint(a, AI_ALL, keys('st', 5).concat(['g0', 'g1', 'g2', 'acc', 'side'])); wires(a, AI_W, []); aiOn(a, 2);
      }, wait: 4200 },
      { line: aiAt('- 患者データを守り、偏りとドリフトを監視する', '# まとめ', 'AI は仕事を速くする。判断の責任は人にある'), say: f('4 か月目に新しい報告書式が届き、精度が <b>{0}%</b> に落ちます。監視で気づき、モデルを再学習して再テストします。', AI_DRIFT[3]), run: function (a) {
        a.text($('side'), hd('ドリフト') + li('入力は変わる：新しい書式、新しい用語、新しい言語。') +
          li('アラームの水準と、鳴ったときの対応を決めておく。') + li('再学習も変更：テストして記録する。'));
        paint(a, AI_ALL, keys('d', 6).concat(keys('dm', 6), ['dh', 'dl', 'side', 'moral'])); wires(a, AI_W, []); aiOn(a, -1);
        a.flash($('d3'));
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ph-gxp': {
      facts: [['GxP', '適正基準のルール：GLP、GCP、GMP、GDP、GVP'], ['GQP / GVP（日本）', '製造販売業者の品質と製造販売後安全管理の義務'],
        ['ALCOA+', '帰属性、判読性、同時性、原本性、正確性に、完全性、一貫性、永続性、可用性を加えたもの'],
        ['監査証跡', '誰がどの記録を、いつ、なぜ変更したかの安全なログ'], ['21 CFR Part 11 / Annex 11', '米国 / EU の電子記録・電子署名のルール']],
      pitfalls: ['ラボや製造所での共有ログイン：記録の帰属性がなくなる。', '監査証跡を残すだけで、一度もレビューしない。',
        '失敗や再試験の測定を削除する：結果を隠し、完全性を損なう。'],
      uses: ['監査証跡と個人ログインを備えた新しいラボ・製造システムの設計。', 'データインテグリティの自己点検で当局の査察に備える。'],
      interview: [{ q: 'ALCOA+ とは何で、なぜ重要ですか？', a: '信頼できる記録の条件を並べたものです：帰属性、判読性、同時性、原本性、正確性に、完全性、一貫性、永続性、可用性。規制当局は記録で品質と安全を判断するので、信頼できない記録は供給や承認を止めることがあります。' },
        { q: '分析者が時間節約のためにログインを共有しています。何が問題ですか？', a: '記録の帰属性がなくなり、誰が作業したかわかりません。個人アカウントと素早いログインで直し、他の部署にも同じ習慣がないか確認します。' }]
    },
    'ph-pv': {
      facts: [['ICSR', '個別症例安全性報告：1 人の患者、1 つ以上の事象'], ['重篤', '死亡、生命を脅かす、入院、障害、先天異常、その他の医学的に重要な事象'],
        ['未知', '参照安全性情報や添付文書に記載がない'], ['MedDRA', '事象のコーディングに使う医学用語集'],
        ['PRR', '比例報告比。報告の不均衡を見つけるスクリーニング'], ['EPPV', '日本：市販直後調査、発売後 6 か月間']],
      pitfalls: ['社内の誰かが最初に知った時ではなく、安全管理チームが受け取った時から期限を数えてしまう。', '重篤（転帰）と重度（強さ）を混同する。',
        'PRR が高いことを、薬が事象の原因だという証明として扱う。'],
      uses: ['安全管理チームによる症例のトリアージと報告。', '自社と公開の報告データベースでのシグナル検出。'],
      interview: [{ q: '有効な症例の条件は？', a: '特定できる患者、特定できる報告者、被疑薬、有害事象です。この 4 つがそろえば症例として処理する必要があり、期限が動き出します。' },
        { q: '報告件数そのものに頼れないのはなぜですか？', a: '広く使われる薬ほど、あらゆる報告が多くなるからです。不均衡分析は、ある事象の報告割合をこの薬と他の薬で比べますが、それでもシグナルとして医学的評価に回すだけです。' }]
    },
    'ph-ai': {
      facts: [['予測型 AI', 'データから学んだスコア、ランキング、アラート'], ['生成 AI', '新しい文章、画像、分子の下書きを作る'],
        ['意図した用途', 'システムを正確に何に使うか：バリデーションの基準'], ['モデルのドリフト', '入力の変化につれて精度が変わること'],
        ['ヒューマン・イン・ザ・ループ', '指名された人が判断ごとにレビューし、責任を持つ']],
      pitfalls: ['一度バリデーションしたら、その後監視しない。', '訓練を受けたレビュアーなしに、AI に重篤性や因果関係を判断させる。',
        '患者データや機密データを公開ツールに入れる。'],
      uses: ['安全性症例の受付と下書き入力。', '治験の施設選定と患者探し。', '製造所の予知保全。'],
      interview: [{ q: '症例受付に AI を安全に導入するには？', a: '用途と必要な精度を定義し、未知の実症例で試し、症例ごとに訓練を受けたレビュアーが責任を持ち、患者データを守り、精度を毎月監視してアラームと変更管理下の再学習計画を用意します。' },
        { q: '製薬で AI プロジェクトの正当性をどう示しますか？', a: '削減時間 × 時間あたりコストに、報告遅れの減少などの品質効果を足し、ライセンス、バリデーション、監視のコストを引きます。狭く測定しやすいユースケースから始めます。' }]
    }
  });
})();
