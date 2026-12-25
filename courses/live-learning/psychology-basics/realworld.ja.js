/* Psychology Basics track: Real world (level 'pro'): product design, psychological safety, fair hiring.
 * Stage is 800 x 450 px. NOTES panel (lang: 'notes'); steps find their note lines by full text with a finder.
 * Steps build on each other; a jump replays every earlier step at once, so a deep link lands on the same
 * picture as playback. Numbers come from fixed data with checks that throw if they drift.
 * Every class and id starts with psy4- (CSS: realworld.css).
 * People, companies and figures are fictional examples. Not legal advice: check the official source. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var fm = function (s) { var v = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return v[+k + 1]; }); };
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = lines.indexOf(arguments[k]);
        if (hit < 0) throw new Error(name + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }).join(' '); };
  var FIG = '<svg class="psy4-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="psy4-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/><circle class="psy4-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="psy4-eye" cx="27" cy="18.5" r="1.8"/><circle class="psy4-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="psy4-mo psy4-mo-ok" d="M27 26.5 L37 26.5"/><path class="psy4-mo psy4-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="psy4-mo psy4-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b><small>' + role + '</small>', { w: 56, cls: 'psy4-fig ' + (cls || 'gray') });
  };
  var mood = function (a, id, m) { a.rm(id, 'psy4-hap psy4-sad'); if (m) a.add(id, 'psy4-' + m); };
  var bub = function (id, x, y, w, cls) { return I(id, x, y, '', { w: w, cls: 'psy4-bub ' + (cls || 'gray') + ' hidden' }); };
  var talk = function (a, id, html) { a.text(id, html); a.show(id); a.flash(id); };

  var S = [];

  /* ======================= 1. Designing for Real Minds ======================= */
  var uxCode = [
    '# 人の心に合わせたデザイン',
    '事例：東京の決済アプリ Kumo Pay（架空）',
    '登録の完了率はわずか 38%',
    '',
    '# 認知負荷',
    '- 1 画面に 9 項目はワーキングメモリを圧迫する',
    '- 改善：3 項目ずつの短い 3 ステップに',
    '',
    '# 選択肢の過多',
    '- 12 のプラン：決めるのが遅く、多くがあきらめる',
    '- ヒックの法則：選択時間は選択肢数の対数で増える',
    '- 改善：プランは 3 つ、1 つに「おすすめ」',
    '',
    '# デフォルト',
    '- 多くの人はデフォルトのままにする',
    '- ユーザーのためになるデフォルトを選ぶ',
    '',
    '# 倫理：ダークパターンは使わない',
    '- 有料オプションの事前チェックや、隠れた解約手順はなし',
    '- 消費者保護のルールがある：公式情報で確認を',
    '',
    '# 結果',
    '- A/B テスト：完了率 38% → 61%'
  ];
  var uxAt = finder(uxCode, 'ux-design');
  var FIELDS = ['氏名', '氏名（カナ）', '生年月日', 'メール', '電話', '郵便番号', '住所', 'パスワード', '確認'];
  var STEPS = 3, PER = FIELDS.length / STEPS;
  var PLANS0 = 12, PLANS1 = 3, B = 0.2; /* Hick's law: T = b * log2(n + 1), b in seconds (example value) */
  var hick = function (n) { return (B * Math.log2(n + 1)).toFixed(2); };
  var DONE0 = 38, DONE1 = 61;
  if (PER !== 3 || hick(PLANS0) !== '0.74' || hick(PLANS1) !== '0.40' || DONE1 - DONE0 !== 23) throw new Error('ux-design: data');
  S.push({
    level: 'pro', id: 'ux-design', title: '人の心に合わせたデザイン', pillar: 'プロダクト', file: 'ux-design.md',
    tag: '<b>記憶・注意・選択</b>の限界を尊重したデザインは成果を上げます。ただし誠実であることが条件です。',
    code: uxCode.join('\n'),
    html:
      I('psy4-ux-ph', 20, 40, '<div class="psy4-notch"></div><div class="psy4-ptitle" id="psy4-ux-pt">アカウント作成</div>' +
        FIELDS.map(function (f, k) { return '<div class="psy4-fld" id="psy4-ux-f' + k + '">' + f + '</div>'; }).join('') +
        '<div class="psy4-dots hidden" id="psy4-ux-st">' + range(STEPS).map(function (k) { return '<i class="' + (k ? '' : 'on') + '"></i>'; }).join('') + '</div>', { w: 190, h: 312, cls: 'psy4-phone hidden' }) +
      I('psy4-ux-load', 20, 358, '', { cls: 'chip red hidden' }) +
      I('psy4-ux-pl', 230, 40, '<div class="hd">プランを選ぶ</div><div class="psy4-grid" id="psy4-ux-g">' +
        range(PLANS0).map(function (k) { return '<i class="psy4-plan" id="psy4-ux-p' + k + '">' + fm('プラン {0}', k + 1) + '</i>'; }).join('') + '</div>' +
        '<div class="psy4-cap" id="psy4-ux-hk"></div>', { w: 310, h: 196, cls: 'card gray hidden' }) +
      I('psy4-ux-df', 230, 250, '<div class="hd">デフォルトと倫理</div>' +
        '<div class="psy4-opt hidden" id="psy4-ux-o0"><i class="psy4-tg on"></i>メールで領収書（無料）</div>' +
        '<div class="psy4-opt hidden" id="psy4-ux-o1"><i class="psy4-tg on" id="psy4-ux-tg1"></i>スマホ保険 月 ¥300</div>', { w: 310, h: 134, cls: 'card gray hidden' }) +
      I('psy4-ux-rs', 560, 40, '<div class="hd">登録の完了率</div><div class="psy4-cols">' +
        '<div class="psy4-colw"><i class="red" id="psy4-ux-c0" style="height:' + DONE0 * 2 + 'px"></i><b>' + DONE0 + '%</b><span>変更前</span></div>' +
        '<div class="psy4-colw hidden" id="psy4-ux-cw1"><i class="green" style="height:' + DONE1 * 2 + 'px"></i><b>' + DONE1 + '%</b><span>新しい流れ</span></div></div>', { w: 220, h: 230, cls: 'card gray hidden' }) +
      I('psy4-ux-ab', 560, 284, fm('A/B テスト：+{0} ポイント', DONE1 - DONE0), { cls: 'chip green hidden' }) +
      moral('psy4-ux-moral', '人の心に合わせ、決して逆らわないデザインを'),
    steps: [
      { line: uxAt('# 人の心に合わせたデザイン', '事例：東京の決済アプリ Kumo Pay（架空）', '登録の完了率はわずか 38%'), say: fm('東京の決済アプリ Kumo Pay には課題があります。登録を始めた人のうち、最後まで終えるのは <b>{0}%</b> だけです。', DONE0), run: function (a) {
        a.show('psy4-ux-ph psy4-ux-rs');
      }, wait: 3400 },
      { line: uxAt('# 認知負荷', '- 1 画面に 9 項目はワーキングメモリを圧迫する'), say: fm('1 画面に <b>{0} 項目</b>あると、少しのチャンクしか持てないワーキングメモリを圧迫します。人は手が止まり、離脱します。', FIELDS.length), run: function (a) {
        a.text('psy4-ux-load', fm('一度に {0} 項目', FIELDS.length)); a.show('psy4-ux-load'); a.flash('psy4-ux-ph', 'shake');
      }, wait: 3600 },
      { line: uxAt('- 改善：3 項目ずつの短い 3 ステップに'), say: fm('改善：{1} 項目ずつの<b>短い {0} ステップ</b>に分け、進捗バーを付けます。どの画面も頭に収まります。', STEPS, PER), run: function (a) {
        range(FIELDS.length).forEach(function (k) { if (k >= PER) a.add('psy4-ux-f' + k, 'psy4-off'); });
        a.show('psy4-ux-st'); a.text('psy4-ux-pt', fm('ステップ 1 / {0}', STEPS));
        a.text('psy4-ux-load', fm('1 ステップ {0} 項目', PER)); tone(a, 'psy4-ux-load', 'green');
      }, wait: 3600 },
      { line: uxAt('# 選択肢の過多', '- 12 のプラン：決めるのが遅く、多くがあきらめる'), say: fm('次の画面には<b>{0} のプラン</b>。選択肢が多すぎると決めるのが遅くなり、選ばずにあきらめる人が増えます。', PLANS0), run: function (a) {
        a.show('psy4-ux-pl');
      }, wait: 3400 },
      { line: uxAt('- ヒックの法則：選択時間は選択肢数の対数で増える'), say: fm('<b>ヒックの法則</b>：選択にかかる時間は、選択肢の数の対数に比例して増えます。例の定数では、{1} プランで {0} 秒です。', hick(PLANS0), PLANS0), run: function (a) {
        a.text('psy4-ux-hk', fm('T = b × log₂(n + 1)：{0} プラン → {1} 秒', PLANS0, hick(PLANS0)));
      }, wait: 3800 },
      { line: uxAt('- 改善：プランは 3 つ、1 つに「おすすめ」'), say: fm('改善：<b>プランは {0} つ</b>にし、1 つに「おすすめ」を付けます。決める時間は {1} 秒に下がり、やめる人が減ります。', PLANS1, hick(PLANS1)), run: function (a) {
        range(PLANS0).forEach(function (k) { if (k >= PLANS1) a.add('psy4-ux-p' + k, 'psy4-off'); });
        a.add('psy4-ux-g', 'psy4-few'); a.add('psy4-ux-p1', 'psy4-rec');
        a.text('psy4-ux-hk', fm('{0} プラン → {1} 秒', PLANS1, hick(PLANS1)));
      }, wait: 3800 },
      { line: uxAt('# デフォルト', '- 多くの人はデフォルトのままにする', '- ユーザーのためになるデフォルトを選ぶ'), say: '<b>デフォルト</b>は強力です。多くの人がそのままにするからです。無料の領収書メールを初期設定でオンにするのはユーザーのためになります。', run: function (a) {
        a.show('psy4-ux-df psy4-ux-o0');
      }, wait: 3600 },
      { line: uxAt('# 倫理：ダークパターンは使わない', '- 有料オプションの事前チェックや、隠れた解約手順はなし', '- 消費者保護のルールがある：公式情報で確認を'), say: 'でも<b>有料オプションの事前チェック</b>はダークパターンです。外し、解約を簡単にし、消費者保護のルールは公式情報で確認しましょう。', run: function (a) {
        a.show('psy4-ux-o1'); a.later(800, function () { a.add('psy4-ux-o1', 'psy4-bad'); a.rm('psy4-ux-tg1', 'on'); });
      }, wait: 4000 },
      { line: uxAt('# 結果', '- A/B テスト：完了率 38% → 61%'), say: fm('A/B テストで、古い流れと新しい流れを比べます。完了率は {0}% から <b>{1}%</b> に上がります。', DONE0, DONE1), run: function (a) {
        a.show('psy4-ux-cw1 psy4-ux-ab'); a.flash('psy4-ux-cw1');
      }, wait: 3600 },
      { say: '<b>人の心</b>に合わせ、決して逆らわないデザインを。', run: function (a) {
        a.show('psy4-ux-moral');
      }, wait: 3200 }
    ]
  });

  /* ======================= 2. Psychological Safety ======================= */
  var psCode = [
    '# 心理的安全性',
    '事例：大阪の Sakura Systems のチーム（架空）',
    '',
    '# それは何か',
    '- 罰を恐れずに発言できるという信頼',
    '- 「仲良し」ではない：高い基準 + 安全',
    '',
    '# 沈黙のリスク',
    '- 若手が問題に気づくが、黙っている',
    '- 問題は後で見つかり、コストが高くつく',
    '',
    '# リーダーがすること',
    '- 仕事を学びとして位置づける：「見落としは出る」',
    '- 問う：「何を見落としているだろう？」',
    '- 責めずに感謝で応える',
    '',
    '# 日本の文脈',
    '- 年功序列と「空気を読む」文化が反対意見を抑えがち',
    '- 1on1 や会議前の書面での意見が助けになる',
    '',
    '# 測る',
    '- 短い匿名サーベイと、スプリントごとに挙がった課題の数'
  ];
  var psAt = finder(psCode, 'psych-safety');
  var RAISED = [1, 1, 2, 4, 5, 6], FIX_PROD = 3, FIX_REV = 1;
  if (RAISED.length !== 6 || RAISED[5] / RAISED[0] !== 6) throw new Error('psych-safety: data');
  /* quadrant: x = standards, y = safety; zones are 0 apathy, 1 anxiety, 2 comfort, 3 learning */
  var ZONES = [['無関心', 0, 1], ['不安', 1, 1], ['快適', 0, 0], ['学習', 1, 0]];
  var QX = function (c) { return 30 + c * 150; }, QY = function (r) { return 30 + r * 72; };
  S.push({
    level: 'pro', id: 'psych-safety', title: '職場の心理的安全性', pillar: 'チーム', file: 'psych-safety.md',
    tag: '人が恐れずに<b>発言できる</b>とき、チームは最も速く学びます。リーダーは意図してそれを作ります。',
    code: psCode.join('\n'),
    html:
      fig('psy4-ps-mori', 40, 130, 'Mori', 'マネージャー', 'amber hidden') +
      fig('psy4-ps-haru', 150, 130, 'Haruto', '若手', 'blue hidden') +
      fig('psy4-ps-saki', 260, 130, 'Saki', 'シニア', 'purple hidden') +
      bub('psy4-ps-b0', 20, 30, 150, 'amber') +
      bub('psy4-ps-b1', 172, 66, 220, 'blue') +
      I('psy4-ps-cost', 20, 220, '', { cls: 'chip red hidden' }) +
      I('psy4-ps-q', 420, 40, '<div class="hd">安全性 × 基準</div><div class="psy4-quad">' +
        ZONES.map(function (z, k) { return '<span class="psy4-zone" id="psy4-ps-z' + k + '" style="left:' + QX(z[1]) + 'px;top:' + QY(z[2]) + 'px">' + z[0] + '</span>'; }).join('') +
        '<em class="psy4-qy">安全性 ↑</em><em class="psy4-qx">基準 →</em><i class="psy4-qdot hidden" id="psy4-ps-dot" style="left:' + (QX(1) + 100) + 'px;top:' + (QY(1) + 4) + 'px"></i></div>', { w: 360, h: 204, cls: 'card gray hidden' }) +
      I('psy4-ps-ld', 20, 252, '<div class="hd">リーダーの行動</div>' +
        '<div class="psy4-mv hidden" id="psy4-ps-m0">① 学びとして位置づける</div><div class="psy4-mv hidden" id="psy4-ps-m1">② 見落としを問う</div><div class="psy4-mv hidden" id="psy4-ps-m2">③ 責めずに感謝</div>' +
        '<div class="psy4-mv amber hidden" id="psy4-ps-m3">日本：1on1 と書面の意見を先に</div>', { w: 380, cls: 'card gray hidden' }) +
      I('psy4-ps-ch', 420, 258, '<div class="hd">スプリントごとに挙がった課題</div><div class="psy4-spr">' +
        RAISED.map(function (v, k) { return '<div class="psy4-sb"><i style="height:' + v * 11 + 'px"></i><b>' + v + '</b><span>' + fm('S{0}', k + 1) + '</span></div>'; }).join('') + '</div>', { w: 360, h: 128, cls: 'card gray hidden' }) +
      moral('psy4-ps-moral', '発言を安全にし、基準は高く保とう'),
    steps: [
      { line: psAt('# 心理的安全性', '事例：大阪の Sakura Systems のチーム（架空）'), say: '大阪の Sakura Systems のチーム。マネージャーの Mori、若手エンジニアの Haruto、シニアエンジニアの Saki です。', run: function (a) {
        a.show('psy4-ps-mori psy4-ps-haru psy4-ps-saki');
      }, wait: 3400 },
      { line: psAt('# それは何か', '- 罰を恐れずに発言できるという信頼', '- 「仲良し」ではない：高い基準 + 安全'), say: '<b>心理的安全性</b>とは、罰を恐れずに発言できるという共有された信頼です。高い基準と組み合わさると、チームは<b>学習</b>ゾーンに入ります。', run: function (a) {
        a.show('psy4-ps-q'); a.add('psy4-ps-z3', 'psy4-zon');
      }, wait: 4000 },
      { line: psAt('# 沈黙のリスク', '- 若手が問題に気づくが、黙っている'), say: 'Mori が「懸念はある？」と聞きます。Haruto は決済のリトライ処理にリスクを見つけますが、<b>黙って</b>います。チームは不安ゾーンにいます。', run: function (a) {
        a.rm('psy4-ps-z3', 'psy4-zon'); a.add('psy4-ps-z1', 'psy4-zon'); a.show('psy4-ps-dot');
        talk(a, 'psy4-ps-b0', '懸念はある？ないね、よし。'); a.add('psy4-ps-b1', 'psy4-th'); talk(a, 'psy4-ps-b1', 'リトライで二重請求になるかも…でも自分が言うことじゃない？');
        mood(a, 'psy4-ps-haru', 'sad');
      }, wait: 4200 },
      { line: psAt('- 問題は後で見つかり、コストが高くつく'), say: fm('バグが顧客に届きます。本番での修正には <b>{0} 日</b>かかり、顧客へのお詫びも必要になりました。', FIX_PROD), run: function (a) {
        a.hide('psy4-ps-b0 psy4-ps-b1'); a.text('psy4-ps-cost', fm('本番で発見：修正に {0} 日', FIX_PROD)); a.show('psy4-ps-cost'); a.flash('psy4-ps-cost', 'shake');
        mood(a, 'psy4-ps-mori', 'sad');
      }, wait: 3800 },
      { line: psAt('# リーダーがすること', '- 仕事を学びとして位置づける：「見落としは出る」'), say: 'Mori はリードの仕方を変えます。まず、<b>仕事を学びとして位置づけます</b>。「これは新しい仕事。見落としは出るから、みんなの目が必要です。」', run: function (a) {
        a.show('psy4-ps-ld psy4-ps-m0'); mood(a, 'psy4-ps-mori', null); a.hide('psy4-ps-cost');
        talk(a, 'psy4-ps-b0', '見落としは出る。みんなの目が必要です。');
      }, wait: 4000 },
      { line: psAt('- 問う：「何を見落としているだろう？」'), say: '次に、本気で<b>問い</b>、待ちます。「何を見落としているだろう？」Haruto が声を上げます。', run: function (a) {
        a.show('psy4-ps-m1'); talk(a, 'psy4-ps-b0', '何を見落としているだろう？');
        a.rm('psy4-ps-b1', 'psy4-th'); a.later(800, function () { talk(a, 'psy4-ps-b1', 'リトライで顧客に二重請求するかもしれません。'); mood(a, 'psy4-ps-haru', null); });
      }, wait: 4000 },
      { line: psAt('- 責めずに感謝で応える'), say: fm('最後に、<b>感謝で応えます</b>。バグは {1} 日ではなく、レビューの段階で約 {0} 時間で直りました。', FIX_REV, FIX_PROD), run: function (a) {
        a.show('psy4-ps-m2'); talk(a, 'psy4-ps-b0', 'ありがとう、助かりました。'); mood(a, 'psy4-ps-haru', 'hap'); mood(a, 'psy4-ps-mori', 'hap');
        a.text('psy4-ps-cost', fm('レビューで発見：約 {0} 時間', FIX_REV)); tone(a, 'psy4-ps-cost', 'green'); a.show('psy4-ps-cost');
      }, wait: 4000 },
      { line: psAt('# 日本の文脈', '- 年功序列と「空気を読む」文化が反対意見を抑えがち', '- 1on1 や会議前の書面での意見が助けになる'), say: '日本では<b>年功序列</b>や「空気を読む」文化から、若手は待ちがちです。1on1 や会議前の書面での意見が、発言の機会になります。', run: function (a) {
        a.show('psy4-ps-m3'); a.flash('psy4-ps-m3');
      }, wait: 4000 },
      { line: psAt('# 測る', '- 短い匿名サーベイと、スプリントごとに挙がった課題の数'), say: fm('測りましょう。短い匿名サーベイと、スプリントごとに挙がった課題の数は {0} から <b>{1}</b> へ。チームは学習ゾーンに移ります。', RAISED[0], RAISED[RAISED.length - 1]), run: function (a) {
        a.show('psy4-ps-ch'); a.rm('psy4-ps-z1', 'psy4-zon'); a.add('psy4-ps-z3', 'psy4-zon');
        a.css('psy4-ps-dot', 'top', (QY(0) + 4) + 'px');
      }, wait: 4000 },
      { say: '<b>発言</b>を安全にし、基準は<b>高く</b>保ちましょう。', run: function (a) {
        a.show('psy4-ps-moral');
      }, wait: 3200 }
    ]
  });

  /* ======================= 3. Debiasing a Hiring Panel ======================= */
  var hrCode = [
    '# 採用面接のバイアスを減らす',
    '事例：Hoshi Apps がエンジニアを 1 人採用（架空）',
    '',
    '# 何がまずいのか',
    '- ハロー効果：1 つの強みが全体の評価を染める',
    '- 類似性バイアス：「よく合う」は「自分に似ている」の意味かも',
    '- 最初に話した人がパネルのアンカーになる',
    '',
    '# 構造化面接',
    '- すべての候補者に同じ質問',
    '- 事前に合意した採点基準（ルーブリック）',
    '',
    '# まず独立して採点',
    '- 面接官は 1 人で採点し、その後で話し合う',
    '- 点数を平均し、大きな差について話し合う',
    '',
    '# 日本の文脈',
    '- 新卒一括採用では、多くの面接が同時に行われる',
    '- 共通のルーブリックが判断をそろえる',
    '',
    '# 結果を検証する',
    '- 点数をその後の仕事ぶりと比べる'
  ];
  var hrAt = finder(hrCode, 'fair-hiring');
  var CRIT = ['問題解決', 'コード', 'チームワーク', '話し方'];
  /* candidates: name, gut score after an unstructured chat, rubric averages per criterion (1-5) */
  var CAND = [['Kenta', 4.6, [3, 3, 3, 5]], ['Lina', 3.4, [4, 4, 4, 3]], ['Maya', 3.6, [5, 4, 4, 4]]];
  var mean = function (xs) { return xs.reduce(function (s, x) { return s + x; }, 0) / xs.length; };
  var AVG = CAND.map(function (c) { return mean(c[2]); });
  var best = function (vals) { return vals.indexOf(Math.max.apply(null, vals)); };
  var GUT_TOP = best(CAND.map(function (c) { return c[1]; })), RUB_TOP = best(AVG);
  if (AVG.join(',') !== '3.5,3.75,4.25' || GUT_TOP !== 0 || RUB_TOP !== 2) throw new Error('fair-hiring: data');
  var cell = function (r, c, v) { return '<td class="psy4-c hidden" id="psy4-hr-c' + r + c + '">' + v + '</td>'; };
  S.push({
    level: 'pro', id: 'fair-hiring', title: '採用面接のバイアスを減らす', pillar: '意思決定', file: 'fair-hiring.md',
    tag: '構造化された質問、ルーブリック、<b>独立した採点</b>が、面接官の直感をより公正な判断に変えます。',
    code: hrCode.join('\n'),
    html:
      fig('psy4-hr-p0', 30, 54, 'Mori', 'リーダー', 'amber hidden') +
      fig('psy4-hr-p1', 110, 54, 'Aki', 'エンジニア', 'gray hidden') +
      fig('psy4-hr-p2', 190, 54, 'Sam', 'エンジニア', 'gray hidden') +
      bub('psy4-hr-b0', 20, 154, 230, 'amber') +
      I('psy4-hr-tb', 280, 40, '<table class="psy4-tab"><thead><tr><th>候補者</th><th>直感</th>' +
        CRIT.map(function (c, k) { return '<th class="psy4-c hidden" id="psy4-hr-h' + k + '">' + c + '</th>'; }).join('') + '<th class="psy4-c hidden" id="psy4-hr-ha">平均</th></tr></thead><tbody>' +
        CAND.map(function (c, r) {
          return '<tr id="psy4-hr-r' + r + '"><td><b>' + c[0] + '</b></td><td class="psy4-gut" id="psy4-hr-g' + r + '">' + c[1].toFixed(1) + '</td>' +
            c[2].map(function (v, k) { return cell(r, k, v); }).join('') + cell(r, 'a', AVG[r].toFixed(2)) + '</tr>';
        }).join('') + '</tbody></table>', { w: 500, cls: 'card gray hidden' }) +
      I('psy4-hr-k0', 280, 196, 'ハロー：自信のある話し方', { cls: 'chip red hidden' }) +
      I('psy4-hr-k1', 460, 196, '類似性：同じ大学', { cls: 'chip red hidden' }) +
      I('psy4-hr-k2', 280, 232, 'アンカー：リーダーが先に発言', { cls: 'chip red hidden' }) +
      I('psy4-hr-q', 20, 230, '<div class="hd">同じ質問、ルーブリック</div><div class="psy4-sm">「直したバグについて教えてください。」<br>1 = あいまい · 3 = 手順が明確 · 5 = 手順が明確 + 再発防止</div>', { w: 240, cls: 'card blue hidden' }) +
      I('psy4-hr-res', 280, 284, '', { w: 500, cls: 'chip green psy4-wide hidden' }) +
      I('psy4-hr-jp', 280, 330, '日本：新卒採用シーズンも 1 つのルーブリックで', { cls: 'chip amber hidden' }) +
      I('psy4-hr-out', 280, 362, '検証：点数と 1 年後の仕事ぶり', { cls: 'chip purple hidden' }) +
      moral('psy4-hr-moral', 'ルーブリックで 1 人で採点し、それから話す'),
    steps: [
      { line: hrAt('# 採用面接のバイアスを減らす', '事例：Hoshi Apps がエンジニアを 1 人採用（架空）'), say: 'Hoshi Apps はエンジニアを 1 人採用します。3 人の面接官が、くだけた非構造的な面談で 3 人の候補者に会います。', run: function (a) {
        a.show('psy4-hr-p0 psy4-hr-p1 psy4-hr-p2 psy4-hr-tb');
      }, wait: 3400 },
      { line: hrAt('# 何がまずいのか', '- ハロー効果：1 つの強みが全体の評価を染める'), say: fm('Kenta は自信たっぷりに話します。<b>ハロー効果</b>で、その 1 つの特徴がすべてに広がり、直感スコアは <b>{0}</b> です。', CAND[0][1].toFixed(1)), run: function (a) {
        a.show('psy4-hr-k0'); a.add('psy4-hr-g0', 'psy4-hi'); a.add('psy4-hr-r0', 'psy4-glow');
      }, wait: 3600 },
      { line: hrAt('- 類似性バイアス：「よく合う」は「自分に似ている」の意味かも'), say: '彼は Mori と同じ大学の出身です。<b>類似性バイアス</b>：「とても合う」が、いつの間にか「自分に似ている」の意味になります。', run: function (a) {
        a.show('psy4-hr-k1');
      }, wait: 3600 },
      { line: hrAt('- 最初に話した人がパネルのアンカーになる'), say: 'Mori が最初に言います。「Kenta で決まりだね。」Aki と Sam も同意します。最初の声がパネルの<b>アンカー</b>になります。', run: function (a) {
        a.show('psy4-hr-k2'); talk(a, 'psy4-hr-b0', 'Kenta で決まりだね。いいよね？');
        a.send('psy4-hr-p0', 'psy4-hr-p1', '✓'); a.send('psy4-hr-p0', 'psy4-hr-p2', '✓');
      }, wait: 3800 },
      { line: hrAt('# 構造化面接', '- すべての候補者に同じ質問', '- 事前に合意した採点基準（ルーブリック）'), say: '<b>構造化面接</b>でやり直します。全員に同じ質問をし、1・3・5 がどんな状態かを示すルーブリックを使います。', run: function (a) {
        a.hide('psy4-hr-b0'); a.show('psy4-hr-q'); a.show(ids('psy4-hr-h', CRIT.length));
        a.add('psy4-hr-k0 psy4-hr-k1 psy4-hr-k2', 'dim');
      }, wait: 4000 },
      { line: hrAt('# まず独立して採点', '- 面接官は 1 人で採点し、その後で話し合う'), say: '面接官はそれぞれ、話し合いの前にルーブリックに沿って<b>1 人で採点</b>します。誰も他の人のアンカーになりません。', run: function (a) {
        a.send('psy4-hr-p0', 'psy4-hr-tb', '1–5'); a.send('psy4-hr-p1', 'psy4-hr-tb', '1–5'); a.send('psy4-hr-p2', 'psy4-hr-tb', '1–5');
        CAND.forEach(function (c, r) { CRIT.forEach(function (x, k) { a.later(120 * (r * 4 + k), function () { a.show('psy4-hr-c' + r + k); }); }); });
      }, wait: 4000 },
      { line: hrAt('- 点数を平均し、大きな差について話し合う'), say: fm('点数を平均します。Kenta <b>{0}</b>、Lina <b>{1}</b>、Maya <b>{2}</b>。面接官の間で大きな差がある点は話し合います。', AVG[0].toFixed(2), AVG[1].toFixed(2), AVG[2].toFixed(2)), run: function (a) {
        a.show('psy4-hr-ha ' + CAND.map(function (c, r) { return 'psy4-hr-c' + r + 'a'; }).join(' '));
      }, wait: 4000 },
      { line: hrAt('- 点数を平均し、大きな差について話し合う'), say: fm('順位が逆転します。仕事のスキルで最も強いのは <b>{0}</b> です。{1} は話がうまいものの、問題解決は {2} 点です。', CAND[RUB_TOP][0], CAND[0][0], CAND[0][2][0]), run: function (a) {
        a.rm('psy4-hr-r0', 'psy4-glow'); a.rm('psy4-hr-g0', 'psy4-hi'); a.add('psy4-hr-r' + RUB_TOP, 'psy4-glow');
        a.text('psy4-hr-res', fm('ルーブリックでの選択：{0}（{1}）· 直感では {2}', CAND[RUB_TOP][0], AVG[RUB_TOP].toFixed(2), CAND[GUT_TOP][0])); a.show('psy4-hr-res');
      }, wait: 4000 },
      { line: hrAt('# 日本の文脈', '- 新卒一括採用では、多くの面接が同時に行われる', '- 共通のルーブリックが判断をそろえる', '# 結果を検証する', '- 点数をその後の仕事ぶりと比べる'), say: '日本の<b>新卒採用</b>シーズンには、企業は多くの面接を同時に行います。1 つのルーブリックで判断がそろいます。後で、点数を実際の仕事ぶりと比べましょう。', run: function (a) {
        a.show('psy4-hr-jp'); a.later(600, function () { a.show('psy4-hr-out'); });
      }, wait: 4200 },
      { say: 'ルーブリックで<b>1 人で</b>採点し、それから話しましょう。', run: function (a) {
        a.show('psy4-hr-moral');
      }, wait: 3200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ux-design': {
      facts: [['認知負荷', '画面や作業がワーキングメモリに求める心的な労力'], ['ヒックの法則', '判断にかかる時間は、選択肢の数のおよそ対数に比例して増える'], ['選択肢の過多', '選択肢が多すぎると、決定が遅れたり、決められなくなったりする'], ['デフォルト効果', '人は最初に設定された選択肢をそのままにしがち'], ['ダークパターン', 'ユーザーをだまして、本人の利益に反する選択をさせるデザイン']],
      pitfalls: ['ユーザーをだますことで効く「グロースハック」をまねる。信頼を失い、消費者保護のルールに反することもある。', 'A/B テストなしで、または少なすぎるユーザー数で成果をうたう。', '一部のユーザーに本当に必要な選択肢まで削る。実際のユーザーでテストする。'],
      uses: ['進捗表示のある複数ステップのフォーム。', '選択肢 3 つと明確なおすすめのあるプランページ。', 'プライバシーに配慮したデフォルト。マーケティングはオプトインで。'],
      interview: [{ q: '登録の離脱率が高いです。心理学を使ってどう取り組みますか？', a: 'ファネルを見てどこで離脱しているかを確認し、そのステップの負荷を減らします。1 画面あたりの項目を減らし、選択肢を減らし、役立つデフォルトを設定します。誠実さを保ち、展開する前にそれぞれの変更を A/B テストで確かめます。' }]
    },
    'psych-safety': {
      facts: [['心理的安全性', 'チームが対人関係のリスクをとっても安全だという共有された信頼（Amy Edmondson, 1999）'], ['Project Aristotle', 'Google 社内のチームの効果性に関する研究。調べたチームの要素の中で、心理的安全性が最も重要だとした'], ['学習ゾーン', '高い安全性と高い基準がそろった状態'], ['不安ゾーン', '基準は高いが安全性が低い：人は問題を隠す'], ['発言（ボイス）', 'アイデア、質問、懸念を口にすること']],
      pitfalls: ['安全性を、居心地の良さや基準を下げることと混同する。', '「懸念はある？」と聞いて、2 秒の沈黙で次に進む。', '課題を挙げた人に感謝しておきながら、後で責める。'],
      uses: ['誰も責めないインシデント後の振り返り。', 'リーダーが「何を見落としているだろう？」と聞き、最後に話す。', '継続的に追う匿名のパルスサーベイ。'],
      interview: [{ q: '新しいチームで心理的安全性をどう築きますか？', a: '仕事を学びとして位置づけ、自分も間違えることを示し（「私が間違っているかもしれない」）、開かれた質問をして待ち、悪い知らせには感謝で応え、誰も責めない振り返りを行います。基準は高く保ち、短い匿名サーベイで状況を追います。' }]
    },
    'fair-hiring': {
      facts: [['ハロー効果', '1 つの良い特徴があると、ほかの特徴まで高く評価してしまう'], ['類似性バイアス', '経歴やスタイルが自分に似た人を好むこと'], ['構造化面接', '同じ質問を同じ順序で行い、事前に決めたルーブリックで採点する'], ['行動基準評定尺度', '各点数の水準を、具体的で観察できる行動で説明する'], ['独立した評定', 'アンカリングを避けるため、集団での話し合いの前に点数を記録する']],
      pitfalls: ['説明のない「カルチャーフィット」を拒否権として使う。', '振り返りで最も立場が上の人に最初に話させる。', '気に入った候補者を見た後でルーブリックを変える。'],
      uses: ['振り返りの前に書面でフィードバックを出すエンジニア面接の流れ。', '多くの面接官で共通のルーブリックを使う新卒採用。', '採用時の点数をその後の仕事ぶりと比べて、質問を改善する。'],
      interview: [{ q: '採用面接をより公正にするには？', a: '面接の前に基準と行動ベースのルーブリックを合意し、すべての候補者に同じ中心的な質問をし、各面接官が書面で独立して採点し、点数を平均し、大きな差について話し合い、最も立場が上の人は最後に話します。' }]
    }
  });
})();
