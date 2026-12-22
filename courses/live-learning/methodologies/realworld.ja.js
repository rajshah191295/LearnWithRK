/* Software Development Methodologies track — Real world lessons (level 'pro'):
 * choosing a methodology, fixed-price contracts vs agile, the Japanese SI process, and a waterfall-to-agile case study.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates (0-indexed, looked up by text with `at`, which throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or fast-forward lands on the same picture as live playback.
 * Every number on stage is computed from fixed data below, with a check that throws if it drifts.
 * All companies and people are fictional. CSS: realworld.css (every class and id prefixed sm4-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, idl, t) { a.rm(idl, TONES); if (t) a.add(idl, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (xs) { return xs.reduce(function (s, v) { return s + v; }, 0); };

  /* at('text a', 'text b') -> index (or array of indexes) of the first note line containing each text */
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error('methodologies ' + name + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };

  /* show exactly the ids in `on` (space separated) among the toggleable ids `all` */
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  /* a Japanese term: kanji · reading · English */
  var jt = function (k, r, e) {
    return '<span class="sm4-jk">' + k + '</span>' + (r ? '<span class="sm4-jr">' + r + '</span>' : '') + (e ? '<span class="sm4-je">' + e + '</span>' : '');
  };
  var li = function (html, cls) { return '<div class="sm4-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };
  var card = function (head, body) { return '<div class="hd">' + head + '</div>' + body; };

  var S = [];

  /* ======================= 1. Choosing a methodology ======================= */
  var cmCode = [
    '# 開発手法の選び方',
    '常に最良の手法はない — プロジェクトに合わせる',
    '',
    '# 1. 重要なプロジェクト特性を挙げる',
    '- 要件はどのくらいの頻度で変わるか？',
    '- どのくらいの頻度でリリースが必要か？',
    '- 顧客はどの程度関与できるか？',
    '- 監査・安全・文書の要件は？',
    '- 範囲と期日は最初に固定されているか？',
    '',
    '# 2. 各特性に「この」プロジェクトでの重み 1–5 を付ける',
    '# 3. 各手法を特性ごとに 1–5 で採点する',
    '# 4. 合計 = Σ 重み × スコア を求めて比較する',
    '',
    '# 5. 結果が妥当か確かめる',
    '- スコアが同じでも、重みが変われば勝者も変わる',
    '- 合計が僅差なら？ 話し合い、ハイブリッドも検討する',
    '- チームのスキル、文化、契約も考慮する',
    '',
    '# 6. 決定を記録する',
    '- 選択肢、スコア、理由、見直す時期'
  ];
  var cmAt = finder(cmCode, 'choosing-method');
  var CM_T = ['要件が頻繁に変わる', '早期かつ頻繁なリリース', '顧客が毎週関与できる', '監査と文書化', '範囲 + 期日が最初から固定'];
  var CM_M = ['ウォーターフォール', 'スクラム', 'カンバン', 'ハイブリッド'];
  /* how well each method copes with each trait (1–5) — the same for every project */
  var CM_S = [[1, 1, 2, 5, 5], [5, 4, 5, 2, 2], [4, 5, 3, 2, 1], [3, 3, 3, 4, 4]];
  /* how strongly each trait applies to the project (1–5) */
  var CM_P = [
    { name: 'ShopCo · 新しいモバイルショッピングアプリ', w: [5, 4, 4, 1, 2] },
    { name: 'Sakura Bank · 規制当局向け報告システム', w: [1, 1, 2, 5, 5] }
  ];
  var CM_TOT = CM_P.map(function (p) { return CM_S.map(function (s) { return sum(s.map(function (v, k) { return v * p.w[k]; })); }); });
  var CM_MAX = CM_P.map(function (p) { return 5 * sum(p.w); });
  var cmRank = function (p) { return range(CM_M.length).sort(function (x, y) { return CM_TOT[p][y] - CM_TOT[p][x]; }); };
  var CM_R = [cmRank(0), cmRank(1)];
  var CM_GAP = CM_TOT[1][CM_R[1][0]] - CM_TOT[1][CM_R[1][1]];
  var CM_GAPP = Math.round(100 * CM_GAP / CM_MAX[1]);
  if (CM_TOT[0].join() !== '32,67,56,51' || CM_TOT[1].join() !== '56,39,30,52' || CM_MAX.join() !== '80,70' ||
      CM_R[0][0] !== 1 || CM_R[1][0] !== 0 || CM_R[1][1] !== 3 || CM_GAP !== 4 || CM_GAPP !== 6) throw new Error('choosing-method: data');

  var cmCol = function (m) { return ' sm4-col' + m; };
  var CM_MX = '<div class="sm4-mr sm4-mh"><span class="sm4-tn">プロジェクトの特性</span><span class="sm4-wt">重み</span>' +
      CM_M.map(function (n, m) { return '<span class="sm4-sc' + cmCol(m) + '">' + n + '</span>'; }).join('') + '</div>' +
    CM_T.map(function (t, k) {
      return '<div id="sm4-a-r' + k + '" class="sm4-mr sm4-off"><span class="sm4-tn">' + t + '</span><span id="sm4-a-w' + k + '" class="sm4-wt">·</span>' +
        CM_M.map(function (n, m) { return '<span id="sm4-a-c' + m + '-' + k + '" class="sm4-sc' + cmCol(m) + '">·</span>'; }).join('') + '</div>';
    }).join('') +
    '<div id="sm4-a-rt" class="sm4-mr sm4-mt sm4-off"><span class="sm4-tn">Σ 重み × スコア</span><span class="sm4-wt"></span>' +
      CM_M.map(function (n, m) { return '<span id="sm4-a-t' + m + '" class="sm4-sc' + cmCol(m) + '">—</span>'; }).join('') + '</div>';
  var CM_BARS = '<div class="hd">加重合計</div>' + CM_M.map(function (n, m) {
    return '<div id="sm4-a-br' + m + '" class="sm4-bar"><span class="sm4-bn">' + n + '</span><span class="sm4-bt"><i id="sm4-a-b' + m + '"></i></span><b id="sm4-a-v' + m + '"></b></div>';
  }).join('');
  /* o: { p: project, rows: n traits shown, w, s, t: show weights / scores / totals, hi: [method indexes to highlight] } */
  var cmFill = function (a, o) {
    var p = o.p, w = CM_P[p].w;
    a.text('sm4-a-proj', '<span class="sm4-pk">プロジェクト</span> ' + CM_P[p].name);
    range(CM_T.length).forEach(function (k) {
      if (k < o.rows) a.rm('sm4-a-r' + k, 'sm4-off'); else a.add('sm4-a-r' + k, 'sm4-off');
      a.text('sm4-a-w' + k, o.w ? String(w[k]) : '·');
      range(CM_M.length).forEach(function (m) { a.text('sm4-a-c' + m + '-' + k, o.s ? String(CM_S[m][k]) : '·'); });
    });
    if (o.t) a.rm('sm4-a-rt', 'sm4-off'); else a.add('sm4-a-rt', 'sm4-off');
    a.rm('sm4-a-mx', 'sm4-hi0 sm4-hi1 sm4-hi2 sm4-hi3');
    (o.hi || []).forEach(function (m) { a.add('sm4-a-mx', 'sm4-hi' + m); });
    range(CM_M.length).forEach(function (m) {
      var tot = CM_TOT[p][m];
      a.text('sm4-a-t' + m, o.t ? String(tot) : '—');
      a.css('sm4-a-b' + m, 'width', o.t ? (100 * tot / CM_MAX[p]).toFixed(1) + '%' : '0%');
      a.text('sm4-a-v' + m, o.t ? tot + ' / ' + CM_MAX[p] : '');
      tone(a, 'sm4-a-br' + m, (o.hi || []).indexOf(m) === 0 ? 'green' : (o.hi || []).indexOf(m) > 0 ? 'amber' : 'gray');
    });
  };
  var CM_ALL = ['sm4-a-proj', 'sm4-a-mx', 'sm4-a-side', 'sm4-a-bars', 'sm4-a-tip', 'sm4-a-chips', 'sm4-a-moral'];
  var CM_BASE = 'sm4-a-proj sm4-a-mx';
  var cmTip = function (a, html, t) { a.text('sm4-a-tip', html); tone(a, 'sm4-a-tip', t || 'gray'); };
  S.push({
    level: 'pro', id: 'choosing-method', title: '開発手法の選び方', pillar: '決定', file: 'choose-method.md',
    tag: '<b>このプロジェクトの特性</b>に照らして、重み付きマトリクスで候補を採点し、勝者が妥当か確かめます。',
    code: cmCode.join('\n'),
    html: I('sm4-a-proj', 20, 14, '', { w: 500, cls: 'sm4-strip blue hidden' }) +
      I('sm4-a-mx', 20, 64, CM_MX, { w: 500, cls: 'sm4-mx hidden' }) +
      I('sm4-a-side', 540, 64, '', { w: 240, cls: 'card purple sm4-side hidden' }) +
      I('sm4-a-bars', 540, 64, CM_BARS, { w: 240, cls: 'card gray sm4-bars hidden' }) +
      I('sm4-a-chips', 540, 64, '<div class="hd">候補</div>' + CM_M.map(function (n, m) {
        return li('<b>' + n + '</b> · ' + ['フェーズを順番に、ゲートあり', '固定スプリント、役割、イベント', '継続的なフロー、WIP 制限', '最初に計画、スプリントで開発'][m]);
      }).join(''), { w: 240, cls: 'card gray sm4-side hidden' }) +
      I('sm4-a-tip', 20, 344, '', { w: 760, cls: 'sm4-tag gray hidden' }) +
      moral('sm4-a-moral', 'マトリクスは決定を支えるもの — 決めるのは人であり、決定は見直す'),
    steps: [
      { line: cmAt('# 開発手法の選び方', '常に最良の手法はない'), say: 'ウォーターフォール、スクラム、カンバン、ハイブリッド — それぞれ<b>一部の</b>プロジェクトに合います。問題は、<b>この</b>プロジェクトにどれが合うかです。', run: function (a) {
        cmFill(a, { p: 0, rows: 0 });
        cmTip(a, '常に最良の手法はありません：正しい選択はプロジェクトと人によって決まります', 'purple');
        paint(a, CM_ALL, CM_BASE + ' sm4-a-chips sm4-a-tip');
      }, wait: 3600 },
      { line: cmAt('# 1. 重要なプロジェクト特性', '- 要件はどのくらいの頻度で変わるか', '- どのくらいの頻度でリリース', '- 顧客はどの程度関与', '- 監査', '- 範囲と期日'), say: 'まず、選択を左右するプロジェクトの<b>特性</b>を挙げます：変化、リリースのリズム、顧客の時間、監査の要件、範囲の固定。', run: function (a) {
        cmFill(a, { p: 0, rows: CM_T.length });
        a.text('sm4-a-side', card('ShopCo のアプリ', li('市場は新しく、機能は変わる') + li('早く店舗で使える版がほしい') + li('プロダクトオーナーは毎週参加できる') + li('監査の要件は軽い')));
        cmTip(a, '選択肢の間で本当に差が出る特性を 4–7 個選ぶ — 多すぎるとマトリクスはノイズになる');
        paint(a, CM_ALL, CM_BASE + ' sm4-a-side sm4-a-tip');
      }, wait: 3800 },
      { line: cmAt('# 2. 各特性に'), say: '各特性が ShopCo にどれだけ強く当てはまるかで、<b>1–5</b> の重みを付けます。要件の変化は 5 です。', run: function (a) {
        cmFill(a, { p: 0, rows: CM_T.length, w: true });
        a.text('sm4-a-side', card('重み', li('<b>5</b> = この特性がプロジェクトを左右する') + li('<b>1</b> = ここではほとんど関係ない') + li('採点の<b>前に</b>重みを合意し、お気に入りの手法に合わせて曲げられないようにする')));
        cmTip(a, 'ShopCo：変化 5 · リリース 4 · 顧客 4 · 監査 1 · 範囲の固定 2');
        paint(a, CM_ALL, CM_BASE + ' sm4-a-side sm4-a-tip');
        a.flash(ids('sm4-a-w', CM_T.length));
      }, wait: 3800 },
      { line: cmAt('# 3. 各手法を'), say: '各手法が各特性にどれだけうまく対応できるかを <b>1–5</b> で採点します。ウォーターフォールは変化に弱く、監査に強い手法です。', run: function (a) {
        cmFill(a, { p: 0, rows: CM_T.length, w: true, s: true });
        a.text('sm4-a-side', card('スコア', li('ウォーターフォール：変化 1、監査 5') + li('スクラム：変化 5、顧客 5') + li('カンバン：リリース 5（継続的）') + li('ハイブリッド：ほとんどの特性で中程度')));
        cmTip(a, 'スコアは手法を、重みはプロジェクトを表す — 2 つを分けておく');
        paint(a, CM_ALL, CM_BASE + ' sm4-a-side sm4-a-tip');
      }, wait: 3800 },
      { line: cmAt('# 4. 合計'), say: '各スコアに重みを掛けて合計します。ShopCo では<b>スクラム</b>が首位で、スコアは ' + CM_TOT[0][1] + ' / ' + CM_MAX[0] + '.', run: function (a) {
        cmFill(a, { p: 0, rows: CM_T.length, w: true, s: true, t: true, hi: [CM_R[0][0]] });
        cmTip(a, 'スクラム = 5×5 + 4×4 + 5×4 + 2×1 + 2×2 = ' + CM_TOT[0][1] + ' · 次点：カンバン ' + CM_TOT[0][2], 'green');
        paint(a, CM_ALL, CM_BASE + ' sm4-a-bars sm4-a-tip');
        a.flash('sm4-a-t1');
      }, wait: 4000 },
      { line: cmAt('- スコアが同じでも'), say: '次は別のプロジェクト、Sakura Bank の規制対応システムです。<b>スコアは同じで重みだけが変わる</b>と、ウォーターフォールが首位になります。', run: function (a) {
        cmFill(a, { p: 1, rows: CM_T.length, w: true, s: true, t: true, hi: [CM_R[1][0]] });
        cmTip(a, '法定の固定期限、厳格な監査、安定したルール → 重み 1 · 1 · 2 · 5 · 5 → ウォーターフォール ' + CM_TOT[1][0] + ' / ' + CM_MAX[1], 'blue');
        paint(a, CM_ALL, CM_BASE + ' sm4-a-bars sm4-a-tip');
        a.flash(ids('sm4-a-w', CM_T.length));
      }, wait: 4200 },
      { line: cmAt('- 合計が僅差'), say: 'ただし、ハイブリッドとの差はわずか ' + CM_GAP + ' ポイントです。これほど小さな差は<b>僅差</b>です：最上位の数字をそのまま採用せず、話し合いましょう。', run: function (a) {
        cmFill(a, { p: 1, rows: CM_T.length, w: true, s: true, t: true, hi: [CM_R[1][0], CM_R[1][1]] });
        cmTip(a, '差 ' + CM_TOT[1][0] + ' − ' + CM_TOT[1][3] + ' = ' + CM_GAP + ' / ' + CM_MAX[1] + ' (' + CM_GAPP + '%） → 例：ウォーターフォールのフェーズ + 短い開発スプリント', 'amber');
        paint(a, CM_ALL, CM_BASE + ' sm4-a-bars sm4-a-tip');
      }, wait: 4000 },
      { line: cmAt('- チームのスキル'), say: '数字がすべてではありません：チームのスキル、会社の文化、そして<b>契約</b>も、何がうまくいくかを左右します。', run: function (a) {
        cmFill(a, { p: 1, rows: CM_T.length, w: true, s: true, t: true, hi: [CM_R[1][0], CM_R[1][1]] });
        a.text('sm4-a-side', card('あわせて検討', li('チームにスクラムの経験はあるか？') + li('マネージャーは範囲の変更を受け入れるか？') + li('固定価格か、タイム＆マテリアルの契約か？') + li('テストを自動化できるか？')));
        cmTip(a, 'チームがうまく回せない手法は、回せるシンプルな手法に負ける');
        paint(a, CM_ALL, CM_BASE + ' sm4-a-side sm4-a-tip');
      }, wait: 3800 },
      { line: cmAt('# 6. 決定を記録', '- 選択肢、スコア'), say: '短い<b>決定記録</b>を書きます：選択肢、マトリクス、理由 — そして、いつ見直すか。', run: function (a) {
        cmFill(a, { p: 1, rows: CM_T.length, w: true, s: true, t: true, hi: [CM_R[1][0], CM_R[1][1]] });
        a.text('sm4-a-side', card('決定記録', li('<b>選択：</b>ハイブリッド — フェーズ型の計画、2 週間の開発スプリント') + li('<b>理由：</b>監査 + 固定期日。ただし早期のデモでリスクを下げる') + li('<b>見直し：</b>設計の承認後'), ''));
        paint(a, CM_ALL, CM_BASE + ' sm4-a-side sm4-a-moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. Fixed-price contracts vs agile ======================= */
  var caCode = [
    '# 鉄の三角形：範囲 · 時間 · コスト',
    '3 つすべてを固定すると、品質が犠牲になる',
    '計画駆動型：範囲を固定し、時間 + コストを見積もる',
    'アジャイル：時間 + コストを固定し、範囲を柔軟にする',
    '',
    '# 固定価格 · 請負',
    '- ベンダーが価格に対して成果を約束する',
    '- ベンダーがリスクを負う → バッファを上乗せ',
    '- 変更のたびに → 変更要求（変更管理）',
    '',
    '# タイム＆マテリアル · 準委任',
    '- 顧客が工数に対して支払う（例：スプリントごと）',
    '- 顧客がリスクを負う。信頼が必要',
    '',
    '# アジャイル向きの中間案',
    '- スプリント単位またはリリース単位の固定価格',
    '- 上限付き T&M：上限まで工数を支払う',
    '- 入れ替え条項：新しい項目を入れたら同じ規模を外す',
    '',
    '# 不確実性に合わせて契約を選ぶ',
    '- 書き出す：変更をどう扱うか'
  ];
  var caAt = finder(caCode, 'contracts-agile');
  /* ShopCo app: 160 story points, team velocity 20 / sprint, a 2-week sprint costs ¥4M */
  var CA = { pts: 160, vel: 20, cost: 4, buf: 25, chg: 30 };
  CA.spr = CA.pts / CA.vel; CA.base = CA.spr * CA.cost; CA.quote = CA.base * (1 + CA.buf / 100);
  CA.chgSpr = CA.chg / CA.vel; CA.chgCost = CA.chgSpr * CA.cost;
  if (CA.spr !== 8 || CA.base !== 32 || CA.quote !== 40 || CA.chgSpr !== 1.5 || CA.chgCost !== 6) throw new Error('contracts-agile: data');
  var yen = function (m) { return '¥' + m + 'M'; };
  var TRI_A = '<svg viewBox="0 0 260 220" aria-hidden="true"><polygon points="130,8 8,212 252,212"/></svg>';
  var TRI_B = '<svg viewBox="0 0 260 220" aria-hidden="true"><polygon points="8,8 252,8 130,212"/></svg>';
  var vx = function (id, x, y) { return I(id, x, y, '', { w: 110, cls: 'sm4-vx gray hidden' }); };
  var vxSet = function (a, id, name, state) {
    a.text(id, '<b>' + name + '</b><small>' + (state === 'f' ? '固定' : state === 'e' ? '見積もり' : state === 'x' ? '変動' : '') + '</small>');
    tone(a, id, state === 'f' ? 'blue' : state === 'e' ? 'amber' : state === 'x' ? 'green' : 'gray');
  };
  var CT = [
    ['固定価格', jt('請負', 'ukeoi', '完成した成果に対する契約'), ['支払い対象：合意した成果', 'リスク：ベンダー', '変更：変更要求'], 'blue'],
    ['タイム＆マテリアル', jt('準委任', 'jun-inin', '準委任：行った作業に対して支払う'), ['支払い対象：工数（スプリントごと）', 'リスク：顧客', '変更：優先順位を付け直す'], 'amber'],
    ['アジャイル向き', '<span class="sm4-je">スプリント単位の価格 · 上限付き T&amp;M · 入れ替え条項</span>', ['支払い対象：各インクリメント', 'リスク：共有', '変更：同じ規模の項目を入れ替える'], 'green']
  ];
  var CA_TRI = 'sm4-b-ta sm4-b-qa sm4-b-v0 sm4-b-v1 sm4-b-v2 sm4-b-capa';
  var CA_TRI_B = 'sm4-b-tb sm4-b-qb sm4-b-v3 sm4-b-v4 sm4-b-v5 sm4-b-capb';
  var CA_ALL = ['sm4-b-ta', 'sm4-b-tb', 'sm4-b-qa', 'sm4-b-qb', 'sm4-b-capa', 'sm4-b-capb', 'sm4-b-side', 'sm4-b-calc', 'sm4-b-risk', 'sm4-b-moral']
    .concat(ids('sm4-b-v', 6), ids('sm4-b-k', 3));
  var CA_CARDS = ids('sm4-b-k', 3).join(' ');
  var caFocus = function (a, k) { range(3).forEach(function (j) { if (k < 0 || j === k) a.rm('sm4-b-k' + j, 'sm4-dim'); else a.add('sm4-b-k' + j, 'sm4-dim'); }); };
  var calc = function (rows) {
    return rows.map(function (r) { return '<div class="sm4-cl ' + (r[2] || '') + '"><span>' + r[0] + '</span><b>' + r[1] + '</b></div>'; }).join('');
  };
  /* risk scale: who carries the risk of overrun (0 = client ... 100 = vendor) */
  var CA_RISK = [['T&M · 準委任', 8, 'amber'], ['上限付き T&M', 38, 'green'], ['スプリント単位の価格', 58, 'green'], ['固定価格 · 請負', 92, 'blue']];
  if (CA_RISK.some(function (r, k) { return k > 0 && r[1] <= CA_RISK[k - 1][1]; })) throw new Error('contracts-agile: risk order');
  S.push({
    level: 'pro', id: 'contracts-agile', title: '固定価格契約とアジャイル', pillar: '契約', file: 'contracts.md',
    tag: '固定価格は<b>範囲</b>を固定し、アジャイルは<b>時間とコスト</b>を固定します。契約には変更の扱い方を書いておく必要があります。',
    code: caCode.join('\n'),
    html: I('sm4-b-ta', 20, 50, TRI_A, { w: 260, h: 220, cls: 'sm4-tri hidden' }) +
      I('sm4-b-tb', 300, 50, TRI_B, { w: 260, h: 220, cls: 'sm4-tri green hidden' }) +
      I('sm4-b-qa', 100, 190, '品質', { w: 100, cls: 'sm4-q hidden' }) +
      I('sm4-b-qb', 380, 96, '品質', { w: 100, cls: 'sm4-q hidden' }) +
      vx('sm4-b-v0', 95, 6) + vx('sm4-b-v1', 0, 274) + vx('sm4-b-v2', 190, 274) +
      vx('sm4-b-v3', 255, 6) + vx('sm4-b-v4', 495, 6) + vx('sm4-b-v5', 375, 274) +
      I('sm4-b-capa', 20, 330, '計画駆動型：範囲を固定 → 時間とコストを見積もる', { w: 270, cls: 'sm4-cap hidden' }) +
      I('sm4-b-capb', 300, 330, 'アジャイル：時間とコストを固定 → 範囲が柔軟に変わる', { w: 260, cls: 'sm4-cap hidden' }) +
      I('sm4-b-side', 584, 60, '', { w: 196, cls: 'card purple sm4-side hidden' }) +
      CT.map(function (c, k) {
        return I('sm4-b-k' + k, 20 + k * 260, 46, '<div class="hd">' + c[0] + '</div><div class="sm4-jt">' + c[1] + '</div>' + c[2].map(function (t) { return li(t); }).join(''),
          { w: 240, h: 176, cls: 'card sm4-ct ' + c[3] + ' hidden' });
      }).join('') +
      I('sm4-b-calc', 20, 236, '', { w: 760, cls: 'card gray sm4-calc hidden' }) +
      I('sm4-b-risk', 20, 236, '<div class="hd">超過のリスクは誰が負う？</div><div class="sm4-scale"><span class="sm4-sl">顧客</span><span class="sm4-sr">ベンダー</span>' +
        CA_RISK.map(function (r) { return '<span class="sm4-mk ' + r[2] + '" style="left:' + r[1] + '%"><i></i><em>' + r[0] + '</em></span>'; }).join('') +
        '</div>', { w: 760, cls: 'card gray sm4-calc hidden' }) +
      moral('sm4-b-moral', '不確実性に合わせて契約を選び、変更の扱い方は起きる前に合意しておく'),
    steps: [
      { line: caAt('# 鉄の三角形', '3 つすべてを固定'), say: 'どのプロジェクトも<b>範囲、時間、コスト</b>のトレードオフを抱えています。3 つすべてを固定すると、しわ寄せは品質に来ます。', run: function (a) {
        vxSet(a, 'sm4-b-v0', '範囲', ''); vxSet(a, 'sm4-b-v1', '時間', ''); vxSet(a, 'sm4-b-v2', 'コスト', '');
        a.text('sm4-b-side', card('鉄の三角形', li('範囲：何を作るか') + li('時間：いつ終わるか') + li('コスト：人 × 時間') + li('品質は内側にあり、真っ先に損なわれる')));
        paint(a, CA_ALL, 'sm4-b-ta sm4-b-qa sm4-b-v0 sm4-b-v1 sm4-b-v2 sm4-b-side');
      }, wait: 3600 },
      { line: caAt('計画駆動型：'), say: '<b>計画駆動型</b>の仕事では、まず範囲を固定し、それからかかる時間とコストを<b>見積もり</b>ます。', run: function (a) {
        vxSet(a, 'sm4-b-v0', '範囲', 'f'); vxSet(a, 'sm4-b-v1', '時間', 'e'); vxSet(a, 'sm4-b-v2', 'コスト', 'e');
        a.text('sm4-b-side', card('plan-driven', li('完全な仕様書を書く') + li('それをもとに工数を見積もる') + li('リスク：見積もりが外れる、またはニーズが変わる')));
        paint(a, CA_ALL, CA_TRI + ' sm4-b-side');
      }, wait: 3600 },
      { line: caAt('アジャイル：'), say: '<b>アジャイル</b>はこれを逆にします：固定のチームが固定の期間で働くのでコストは固定され、<b>範囲</b>が優先順位に応じて柔軟に変わります。', run: function (a) {
        vxSet(a, 'sm4-b-v0', '範囲', 'f'); vxSet(a, 'sm4-b-v1', '時間', 'e'); vxSet(a, 'sm4-b-v2', 'コスト', 'e');
        vxSet(a, 'sm4-b-v3', '時間', 'f'); vxSet(a, 'sm4-b-v4', 'コスト', 'f'); vxSet(a, 'sm4-b-v5', '範囲', 'x');
        a.text('sm4-b-side', card('アジャイル', li('固定のチーム、固定のスプリント') + li('最も価値の高い項目から') + li('優先度の低い項目は入らないこともある')));
        paint(a, CA_ALL, CA_TRI + ' ' + CA_TRI_B + ' sm4-b-side');
      }, wait: 3800 },
      { line: caAt('# 固定価格', '- ベンダーが価格に対して', '- ベンダーがリスクを負う'), say: '<b>固定価格</b>契約（請負）：ベンダーは成果に対して見積もり、<b>リスクバッファ</b>を上乗せします。', run: function (a) {
        caFocus(a, 0);
        a.text('sm4-b-calc', card('ShopCo の見積もり · 固定価格', calc([
          ['見積もった範囲 ÷ チームのベロシティ', CA.pts + ' ÷ ' + CA.vel + ' = ' + CA.spr + ' スプリント'],
          ['× 2 週間スプリントあたりのコスト', yen(CA.cost)], ['= 基本コスト', yen(CA.base)], ['+ ' + CA.buf + '% のリスクバッファ → 見積額', yen(CA.quote), 'sm4-hl']])));
        paint(a, CA_ALL, CA_CARDS + ' sm4-b-calc');
      }, wait: 4200 },
      { line: caAt('- 変更のたびに'), say: 'プロジェクトの途中で、ShopCo が新機能を求めます。規模は ' + CA.chg + ' ポイント。固定価格では、これは<b>変更要求</b>になり、価格も期日も変わります。', run: function (a) {
        caFocus(a, 0);
        a.text('sm4-b-calc', card('変更要求 · 変更管理', calc([
          ['新機能 ÷ ' + CA.vel + ' ポイント／スプリント', '+' + CA.chg + ' ポイント = +' + CA.chgSpr + ' スプリント'],
          ['× ' + yen(CA.cost) + ' / スプリント', '+' + yen(CA.chgCost)], ['影響分析、承認、契約変更', '数週間', 'sm4-warn'],
          ['新しい合計（バッファ前）', yen(CA.base + CA.chgCost) + ' · ' + (CA.spr + CA.chgSpr) + ' スプリント', 'sm4-hl']])));
        paint(a, CA_ALL, CA_CARDS + ' sm4-b-calc');
      }, wait: 4200 },
      { line: caAt('# タイム＆マテリアル', '- 顧客が工数に対して支払う', '- 顧客がリスクを負う'), say: '<b>タイム＆マテリアル</b>（準委任）：ShopCo はスプリントごとに工数分を支払い、リスクも負います。そのため、しっかり舵取りする必要があります。', run: function (a) {
        caFocus(a, 1);
        a.text('sm4-b-calc', card('ShopCo · タイム＆マテリアル', calc([
          ['スプリントあたりの価格（6 人チーム）', yen(CA.cost)], ['計画スプリント数', String(CA.spr)], ['計画コスト — バッファなし', yen(CA.base)],
          ['作業が超過したら', '顧客が追加で支払う', 'sm4-warn'], ['必要なもの', '信頼 + 毎スプリント参加するプロダクトオーナー', 'sm4-hl']])));
        paint(a, CA_ALL, CA_CARDS + ' sm4-b-calc');
      }, wait: 4000 },
      { line: caAt('# アジャイル向き', '- スプリント単位またはリリース単位', '- 上限付き', '- 入れ替え条項'), say: '中間案：<b>スプリント単位</b>の価格、<b>上限</b>、または<b>入れ替え条項</b> — 新しい ' + CA.chg + ' ポイントを入れ、優先度の低い ' + CA.chg + ' ポイント分を外します。', run: function (a) {
        caFocus(a, 2);
        a.text('sm4-b-calc', card('ShopCo · 入れ替え条項', calc([
          ['新機能を追加', '+' + CA.chg + ' ポイント'], ['優先度の最も低い項目を外す', '−' + CA.chg + ' ポイント'],
          ['範囲', CA.pts + ' ポイント（規模は変わらず）'], ['時間とコスト', CA.spr + ' スプリント · ' + yen(CA.base) + ' （変わらず）', 'sm4-hl'],
          ['よくある条項', 'どのスプリント後でも早期終了できる']])));
        paint(a, CA_ALL, CA_CARDS + ' sm4-b-calc');
      }, wait: 4400 },
      { line: caAt('- ベンダーがリスクを負う', '- 顧客がリスクを負う'), say: '本当の問題は、超過の<b>リスクを誰が負うか</b>です。ベンダーのリスクが大きいほどバッファは大きくなり、顧客のリスクが大きいほど、毎スプリント舵取りが必要になります。', run: function (a) {
        caFocus(a, -1);
        paint(a, CA_ALL, CA_CARDS + ' sm4-b-risk');
      }, wait: 4000 },
      { line: caAt('# 不確実性に合わせて', '- 書き出す'), say: '範囲が明確で安定している？ なら固定価格も機能します。範囲が不確実？ インクリメントごとに支払い、変更の扱い方を<b>書き出して</b>おきましょう。', run: function (a) {
        caFocus(a, -1);
        paint(a, CA_ALL, CA_CARDS + ' sm4-b-risk sm4-b-moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. The Japanese SI process ======================= */
  var jsCode = [
    '# 日本の SI プロセス（V 字型）',
    '顧客（ユーザー企業）が発注し、SIer が構築する',
    '',
    '要件定義 youken teigi · requirements definition',
    '基本設計 kihon sekkei · 外部設計',
    '詳細設計 shousai sekkei · 内部設計',
    '製造 seizou · コーディング',
    '単体テスト tantai tesuto · ユニットテスト',
    '結合テスト ketsugou tesuto · インテグレーションテスト',
    '総合テスト sougou tesuto · システムテスト',
    '受入テスト ukeire tesuto · 受け入れテスト',
    '検収 kenshuu · 正式な受け入れ → 支払い',
    '',
    '# 各テストレベルが 1 つの設計フェーズを検証する',
    '（対応は会社により異なる：プログラム設計を 4 段階目として加える会社もある）',
    '',
    '# レビュー rebyuu · ゲートごとにレビュー',
    '- ピアレビュー、次に顧客レビュー',
    '- ページあたりの指摘数を数える',
    '',
    '# 品質指標 hinshitsu shihyou · 品質メトリクス',
    '- テスト密度 = テストケース数 / KLOC',
    '- バグ密度 = バグ数 / KLOC',
    '- バグが少なすぎるのも警告サイン'
  ];
  var jsAt = finder(jsCode, 'japanese-si');
  /* V nodes: [kanji, reading, short English, x, y] — left arm, bottom, right arm, acceptance */
  var JS_N = [
    ['要件定義', 'youken teigi', 'requirements', 20, 104],
    ['基本設計', 'kihon sekkei', 'basic design', 70, 174],
    ['詳細設計', 'shousai sekkei', 'detailed design', 120, 244],
    ['製造', 'seizou', 'build', 200, 314],
    ['単体テスト', 'tantai tesuto', 'unit test', 280, 244],
    ['結合テスト', 'ketsugou tesuto', 'integration test', 330, 174],
    ['総合テスト', 'sougou tesuto', 'system test', 380, 104],
    ['受入テスト', 'ukeire tesuto', 'acceptance test', 430, 34]
  ];
  var NW = 112, NH = 56;
  /* mirror pairs: design phase -> the test level that checks it */
  var JS_PAIRS = [[2, 4], [1, 5], [0, 6]];
  JS_PAIRS.forEach(function (p) { if (JS_N[p[0]][4] !== JS_N[p[1]][4]) throw new Error('japanese-si: V geometry'); });
  var jsFlow = range(JS_N.length - 1).map(function (k) {
    var f = JS_N[k], t = JS_N[k + 1], down = t[4] > f[4];
    var x1 = f[3] + NW / 2 + (down ? 0 : 20), y1 = down ? f[4] + NH : f[4];
    var x2 = t[3] + NW / 2 - (down ? 20 : 0), y2 = down ? t[4] : t[4] + NH;
    if (k === 2) { x1 = f[3] + NW / 2; y1 = f[4] + NH; x2 = t[3] + 8; y2 = t[4] + NH / 2; }
    if (k === 3) { x1 = f[3] + NW - 8; y1 = f[4] + NH / 2; x2 = t[3] + NW / 2; y2 = t[4] + NH; }
    return wire('sm4-c-f' + k, 'M ' + x1 + ' ' + y1 + ' L ' + x2 + ' ' + y2);
  }).join('');
  var jsMirror = JS_PAIRS.map(function (p, k) {
    var f = JS_N[p[0]], t = JS_N[p[1]], y = f[4] + NH / 2;
    return wire('sm4-c-m' + k, 'M ' + (f[3] + NW + 4) + ' ' + y + ' L ' + (t[3] - 6) + ' ' + y, { cls: 'sm4-mirror' });
  }).join('') + wire('sm4-c-m3', 'M ' + (JS_N[0][3] + NW / 2) + ' ' + JS_N[0][4] + ' C ' + (JS_N[0][3] + 80) + ' 50, 330 60, ' + (JS_N[7][3] - 6) + ' ' + (JS_N[7][4] + NH / 2), { cls: 'sm4-mirror' });
  /* quality data (fictional order system, 20 KLOC): [module, KLOC, test cases, bugs found in 結合テスト] */
  var JS_Q = [['受注', 8, 480, 20], ['在庫', 7, 420, 2], ['請求', 5, 150, 22]];
  var JS_TD = [40, 80], JS_BD = [1.5, 3.5]; /* this company's baseline ranges from past projects */
  var jsRow = function (r) { return { td: r[2] / r[1], bd: r[3] / r[1] }; };
  var JS_V = JS_Q.map(function (r) {
    var m = jsRow(r);
    var tdOk = m.td >= JS_TD[0] && m.td <= JS_TD[1], bdOk = m.bd >= JS_BD[0] && m.bd <= JS_BD[1];
    return tdOk && bdOk ? 0 : tdOk && m.bd < JS_BD[0] ? 1 : 2;
  });
  var JS_TOT = [sum(JS_Q.map(function (r) { return r[1]; })), sum(JS_Q.map(function (r) { return r[2]; })), sum(JS_Q.map(function (r) { return r[3]; }))];
  var JS_REV = { pages: 120, finds: 84 }; JS_REV.dens = JS_REV.finds / JS_REV.pages;
  if (JS_V.join() !== '0,1,2' || JS_TOT.join() !== '20,1050,44' || JS_REV.dens !== 0.7) throw new Error('japanese-si: quality data');
  var JS_VERD = [['OK', 'ベースライン内', 'green'], ['要調査', 'バグが少なすぎる — テストが弱かった？', 'amber'], ['要対応', 'テストが少なすぎ、バグが多すぎる — テストを追加し、コードをレビュー', 'red']];
  var fx = function (v) { return (Math.round(v * 10) / 10).toFixed(1); };
  var JS_QT = '<div class="hd">品質分析 · 結合テスト</div>' +
    '<div class="sm4-qr sm4-qh"><span>モジュール</span><span>KLOC</span><span>テストケース数</span><span>バグ数</span><span>テスト数/KLOC<small>' + JS_TD[0] + '–' + JS_TD[1] + '</small></span><span>バグ数/KLOC<small>' + JS_BD[0] + '–' + JS_BD[1] + '</small></span><span>判定</span></div>' +
    JS_Q.map(function (r, k) {
      var m = jsRow(r), v = JS_VERD[JS_V[k]];
      return '<div id="sm4-c-q' + k + '" class="sm4-qr ' + v[2] + '"><span>' + r[0] + '</span><span>' + r[1] + '</span><span>' + r[2] + '</span><span>' + r[3] + '</span>' +
        '<span class="' + (m.td < JS_TD[0] || m.td > JS_TD[1] ? 'sm4-bad' : '') + '">' + fx(m.td) + '</span>' +
        '<span class="' + (m.bd < JS_BD[0] || m.bd > JS_BD[1] ? 'sm4-bad' : '') + '">' + fx(m.bd) + '</span>' +
        '<span class="sm4-vd ' + v[2] + '"><b>' + v[0] + '</b><small>' + v[1] + '</small></span></div>';
    }).join('') +
    '<div class="sm4-qr sm4-qt"><span>合計</span><span>' + JS_TOT[0] + '</span><span>' + JS_TOT[1] + '</span><span>' + JS_TOT[2] + '</span><span>' + fx(JS_TOT[1] / JS_TOT[0]) + '</span><span>' + fx(JS_TOT[2] / JS_TOT[0]) + '</span><span></span></div>';
  var JS_NODES = ids('sm4-c-n', JS_N.length);
  var JS_ALL = ['sm4-c-side', 'sm4-c-stamp', 'sm4-c-qt', 'sm4-c-tip', 'sm4-c-moral'].concat(JS_NODES, ids('sm4-c-r', 3));
  /* nodes 0..n-1 visible, `on` highlighted; flows drawn between visible nodes; mirrors 0..m-1 drawn */
  var jsV = function (a, n, on, mirrors) {
    a.rm(JS_NODES, 'sm4-ghost');
    range(JS_N.length).forEach(function (k) {
      a.rm('sm4-c-n' + k, 'sm4-on');
      if (on.indexOf(k) !== -1) a.add('sm4-c-n' + k, 'sm4-on');
    });
    range(JS_N.length - 1).forEach(function (k) { if (k + 1 < n) a.draw('sm4-c-f' + k); else a.rm('sm4-c-f' + k, 'drawn'); });
    range(4).forEach(function (k) { if (k < mirrors) a.draw('sm4-c-m' + k); else a.rm('sm4-c-m' + k, 'drawn'); });
    return JS_NODES.slice(0, n).join(' ');
  };
  var jsSide = function (a, head, body, t) { a.text('sm4-c-side', card(head, body)); tone(a, 'sm4-c-side', t || 'purple'); };
  S.push({
    level: 'pro', id: 'japanese-si', title: '日本の SI プロセス', pillar: '日本の SI', file: 'si-process.md',
    tag: '<b>要件定義</b>から<b>検収</b>まで：文書、レビュー、テストレベルが V 字型に流れ、品質指標で評価されます。',
    code: jsCode.join('\n'),
    html: svg(jsFlow + jsMirror) +
      JS_N.map(function (n, k) {
        return I('sm4-c-n' + k, n[3], n[4], '<b>' + n[0] + '</b><small>' + n[1] + '</small><em>' + n[2] + '</em>', { w: NW, h: NH, cls: 'sm4-vn ' + (k < 3 ? 'blue' : k === 3 ? 'purple' : 'green') + ' hidden' });
      }).join('') +
      range(3).map(function (k) { return I('sm4-c-r' + k, JS_N[k][3] - 6, JS_N[k][4] - 10, 'レビュー', { cls: 'sm4-rv hidden' }); }).join('') +
      I('sm4-c-stamp', JS_N[7][3] + NW + 10, JS_N[7][4] + 6, '検収', { w: 44, h: 44, cls: 'sm4-stamp hidden' }) +
      I('sm4-c-side', 556, 104, '', { w: 224, cls: 'card purple sm4-side hidden' }) +
      I('sm4-c-qt', 20, 40, JS_QT, { w: 760, cls: 'card gray sm4-qtab hidden' }) +
      I('sm4-c-tip', 20, 352, '', { w: 760, cls: 'sm4-tag gray hidden' }) +
      moral('sm4-c-moral', 'レビューと指標が品質を見える化する — 数字はただ数えるのではなく、読み解く'),
    steps: [
      { line: jsAt('# 日本の SI', '顧客（ユーザー企業）'), say: '日本の業務ソフトウェアの多くは、<b>SIer</b>（システムインテグレーター）が顧客企業のために、明確なフェーズに沿って構築します。', run: function (a) {
        jsSide(a, 'それぞれの立場', li(jt('ユーザー企業', 'yuuzaa kigyou', '発注する顧客企業')) + li(jt('SIer', 'esu-ai-yaa', 'システムを構築する受託企業')) + li('多くの SI プロジェクトは IPA の共通フレームのフェーズに従う'));
        jsV(a, 0, [], 0); a.add(JS_NODES, 'sm4-ghost');
        paint(a, JS_ALL, JS_NODES.join(' ') + ' sm4-c-side');
      }, wait: 3600 },
      { line: jsAt('要件定義'), say: '<b>要件定義</b>：顧客と SIer が、業務に何が必要かを合意します。工数に対する支払い（準委任）になることがよくあります。', run: function (a) {
        jsSide(a, '要件定義書 · 要件仕様', li('業務フロー、機能、データ') + li('非機能要件：速度、セキュリティ、稼働率') + li('顧客が承認する'));
        paint(a, JS_ALL, jsV(a, 1, [0], 0) + ' sm4-c-side');
      }, wait: 3600 },
      { line: jsAt('基本設計'), say: '<b>基本設計</b>（外部設計）：画面、帳票、インターフェースなど、ユーザーに見える部分です。顧客がレビューします。', run: function (a) {
        jsSide(a, '基本設計書 · 基本設計', li('画面と帳票のレイアウト') + li('他システムとのインターフェース') + li('顧客が詳細に承認する最後の設計'));
        paint(a, JS_ALL, jsV(a, 2, [1], 0) + ' sm4-c-side');
      }, wait: 3600 },
      { line: jsAt('詳細設計', '製造 seizou'), say: '<b>詳細設計</b>（内部設計）で作業をプログラム単位に分割し、V の底にある<b>製造</b>でコーディングします。', run: function (a) {
        jsSide(a, 'SIer の内部', li('プログラム構造、テーブル、ロジック') + li('コーディング規約、コードレビュー') + li('この部分は固定価格（請負）になることが多い'));
        paint(a, JS_ALL, jsV(a, 4, [2, 3], 0) + ' sm4-c-side');
      }, wait: 3600 },
      { line: jsAt('単体テスト', '結合テスト', '総合テスト', '# 各テストレベル', '（対応は会社により異なる'), say: 'V の右側を上りながら、各テストレベルが設計フェーズと<b>対になります</b>：単体 ↔ 詳細、結合 ↔ 基本、総合 ↔ 要件。', run: function (a) {
        jsSide(a, 'テストレベル', li('<b>単体</b>：各プログラムを詳細設計に照らして検証') + li('<b>結合</b>：プログラムの組み合わせを基本設計に照らして検証') + li('<b>総合</b>：システム全体を要件定義に照らして検証'), 'green');
        paint(a, JS_ALL, jsV(a, 7, [4, 5, 6], 3) + ' sm4-c-side');
      }, wait: 4000 },
      { line: jsAt('受入テスト', '検収'), say: '顧客が<b>受入テスト</b>を実施し、続いて<b>検収</b>（正式な受け入れ）を行います。これが支払いのきっかけになります。', run: function (a) {
        jsSide(a, '検収 · 受け入れ', li('顧客が実際の業務シナリオでテストする') + li('検収書（受け入れの証明書）に署名する') + li('請負では、検収の後に支払いが行われる'), 'green');
        paint(a, JS_ALL, jsV(a, 8, [7], 4) + ' sm4-c-side');
        a.later(600, function () { a.show('sm4-c-stamp'); a.flash('sm4-c-stamp'); });
      }, wait: 4000 },
      { line: jsAt('# レビュー', '- ピアレビュー', '- ページあたりの指摘数'), say: 'すべての文書は、次のフェーズに進む前に<b>レビュー</b>を通ります：まず同僚、次に顧客です。指摘は件数を数えます。', run: function (a) {
        jsSide(a, 'レビュー · 基本設計書', li('ページ数：<b>' + JS_REV.pages + '</b>') + li('指摘数：<b>' + JS_REV.finds + '</b>') + li('密度：<b>' + JS_REV.dens.toFixed(1) + ' 件／ページ</b>') + li('各指摘：担当者、修正、再確認'), 'amber');
        paint(a, JS_ALL, jsV(a, 8, [0, 1, 2], 4) + ' sm4-c-side sm4-c-stamp sm4-c-r0 sm4-c-r1 sm4-c-r2');
      }, wait: 4000 },
      { line: jsAt('# 品質指標', '- テスト密度', '- バグ密度'), say: '結合テストの後、チームは<b>品質指標</b>を確認します：KLOC あたりのテストケース数とバグ数を、過去のプロジェクトから得た基準値と比べます。', run: function (a) {
        jsV(a, 0, [], 0);
        a.rm(ids('sm4-c-q', 3), 'sm4-qon');
        a.text('sm4-c-tip', 'KLOC = 1,000 行のコード · 基準範囲は国の標準ではなく、この会社の過去のプロジェクトから得たもの');
        tone(a, 'sm4-c-tip', 'gray');
        paint(a, JS_ALL, 'sm4-c-qt sm4-c-tip');
      }, wait: 4200 },
      { line: jsAt('- バグが少なすぎる'), say: '数字を読み解きます：<b>在庫</b>はバグがほとんど見つかっていません — 怪しいので、テストを確認します。<b>請求</b>はテストが少なすぎ、バグが多すぎます。', run: function (a) {
        jsV(a, 0, [], 0);
        a.rm(ids('sm4-c-q', 3), 'sm4-qon'); a.add('sm4-c-q1 sm4-c-q2', 'sm4-qon');
        a.text('sm4-c-tip', '範囲外の数字は問うべき疑問であり、自動的な合否ではない');
        tone(a, 'sm4-c-tip', 'amber');
        paint(a, JS_ALL, 'sm4-c-qt sm4-c-tip sm4-c-moral');
      }, wait: 4400 }
    ]
  });

  /* ======================= 4. Case study: waterfall to agile ======================= */
  var wtCode = [
    '# 事例：Sakura Systems の受注チーム（架空）',
    '導入前：6 か月ごとに大規模リリース 1 回',
    '- バグの発見が遅い（総合テストで発見）',
    '- 小さな変更も約 180 日待ち',
    '',
    '# 1. 手法より先に課題を合意する',
    '# 2. 1 つのパイロットチームから始める',
    '- プロダクトオーナーは業務部門から',
    '- スクラムマスター。マネージャーはコーチになる',
    '- チーム全員で一緒にトレーニングする',
    '',
    '# 3. 最初のスプリントは波乱含み',
    '- ベロシティは 3–4 スプリントで安定する',
    '- 古い習慣：テストはすべてスプリントの最後',
    '→ 完成の定義にテストを含める',
    '',
    '# 4. まだ価値を生むものは残す',
    '- アーキテクチャメモ、監査の承認',
    '- スプリントごとの契約（準委任）',
    '',
    '# 5. 前後で測定する',
    '- リードタイム · デプロイ回数 · 変更失敗率',
    '',
    '# 6. ゆっくり広げ、改善を続ける',
    '- 毎スプリントにレトロスペクティブ'
  ];
  var wtAt = finder(wtCode, 'waterfall-to-agile');
  /* before: one 26-week waterfall release — [phase, start week, end week, tone] */
  var WT_G = [['要件定義', 0, 5, 'blue'], ['設計', 5, 11, 'blue'], ['製造', 11, 18, 'purple'], ['テスト', 18, 25, 'green'], ['リリース', 25, 26, 'amber']];
  var WT_WK = 26, WT_BUG = 20;
  if (WT_G[WT_G.length - 1][2] !== WT_WK || WT_G.some(function (g, k) { return k > 0 && g[1] !== WT_G[k - 1][2]; })) throw new Error('waterfall-to-agile: gantt');
  /* velocity of the pilot's first six 2-week sprints */
  var WT_VEL = [12, 9, 15, 19, 21, 20];
  var WT_AVG3 = sum(WT_VEL.slice(3)) / 3;
  if (WT_AVG3 !== 20) throw new Error('waterfall-to-agile: velocity');
  var WT_VMAX = 25;
  /* before / after (after 6 months) */
  var WT_SPRINT_WK = 2, WT_DEP = [2, 52 / WT_SPRINT_WK];
  var WT_M = [
    ['変更のリードタイム', '180 日', '14 日', 180 / 14, '速く'],
    ['年間リリース数', String(WT_DEP[0]), String(WT_DEP[1]), WT_DEP[1] / WT_DEP[0], '頻繁に'],
    ['ホットフィックスが必要なリリース', '30%', '10%', 30 / 10, '減少']
  ];
  if (WT_DEP[1] !== 26 || Math.round(WT_M[0][3]) !== 13 || WT_M[1][3] !== 13 || WT_M[2][3] !== 3) throw new Error('waterfall-to-agile: metrics');
  /* timeline months; marker positions */
  var WT_TL = ['M0 目的', 'M1 パイロット', 'M2', 'M3', 'M4 振り返り', 'M5', 'M6 展開'];
  var tlX = function (m) { return 40 + m * 98; };
  var WT_GANTT = '<div class="hd">導入前 · リリース間隔 ' + WT_WK + ' weeks</div><div class="sm4-gw">' +
    WT_G.map(function (g) {
      return '<div class="sm4-gr"><span class="sm4-gn">' + g[0] + '</span><span class="sm4-gtk"><i class="' + g[3] + '" style="left:' + (100 * g[1] / WT_WK).toFixed(2) + '%;width:' + (100 * (g[2] - g[1]) / WT_WK).toFixed(2) + '%"></i></span></div>';
    }).join('') +
    '<div class="sm4-gr"><span class="sm4-gn"></span><span class="sm4-gtk sm4-gax">' + [0, 5, 10, 15, 20, 26].map(function (w) {
      return '<em style="left:' + (100 * w / WT_WK).toFixed(2) + '%">wk ' + w + '</em>';
    }).join('') + '<b class="sm4-bug" style="left:' + (100 * WT_BUG / WT_WK).toFixed(2) + '%">ここでバグ発見</b></span></div></div>';
  var WT_VELH = '<div class="hd">パイロットのベロシティ · スプリントあたりのポイント</div><div class="sm4-vel">' +
    WT_VEL.map(function (v, k) {
      return '<div class="sm4-vc"><span class="sm4-vb"><i id="sm4-d-vb' + k + '"><b id="sm4-d-vv' + k + '"></b></i></span><em>S' + (k + 1) + '</em></div>';
    }).join('') + '<div id="sm4-d-avg" class="sm4-avg" style="bottom:' + (26 + 160 * WT_AVG3 / WT_VMAX).toFixed(1) + 'px"><span>S4–S6 の平均 = ' + WT_AVG3 + '</span></div></div>';
  var wtVel = function (a, n, avg) {
    WT_VEL.forEach(function (v, k) {
      a.css('sm4-d-vb' + k, 'height', k < n ? (100 * v / WT_VMAX).toFixed(1) + '%' : '0%');
      a.text('sm4-d-vv' + k, k < n ? String(v) : '');
    });
    if (avg) a.rm('sm4-d-avg', 'sm4-off'); else a.add('sm4-d-avg', 'sm4-off');
  };
  /* board: counts of cards per column [to do, doing, test, done] at sprint end */
  var WT_COLS = ['未着手', '進行中', 'テスト', '完了'];
  var WT_BOARD = { jam: [1, 1, 6, 2], flow: [1, 1, 1, 7] };
  if (sum(WT_BOARD.jam) !== sum(WT_BOARD.flow)) throw new Error('waterfall-to-agile: board');
  var wtBoard = function (a, key) {
    var c = WT_BOARD[key];
    a.text('sm4-d-board', '<div class="hd">スプリントボード · 最終日 · スプリント ' + (key === 'jam' ? 2 : 5) + '</div><div class="sm4-cols">' + WT_COLS.map(function (n, k) {
      return '<div class="sm4-col' + (key === 'jam' && k === 2 ? ' sm4-jam' : '') + '"><span>' + n + ' <b>' + c[k] + '</b></span>' + range(c[k]).map(function () { return '<i></i>'; }).join('') + '</div>';
    }).join('') + '</div>' + (key === 'jam' ? '<div class="sm4-bnote red">' + c[2] + ' 件のストーリーがテスト待ち → 完了はわずか ' + c[3] + ' 件</div>' :
      '<div class="sm4-bnote green">完了 = コーディング + テスト + レビュー済み → ' + c[3] + ' 件</div>'));
  };
  var WT_ALL = ['sm4-d-tl', 'sm4-d-mk', 'sm4-d-gantt', 'sm4-d-why', 'sm4-d-team', 'sm4-d-velc', 'sm4-d-board', 'sm4-d-keep', 'sm4-d-ba', 'sm4-d-spread', 'sm4-d-moral'];
  var wtMark = function (a, m) {
    if (m < 0) { a.add('sm4-d-mk', 'sm4-off'); return; }
    a.rm('sm4-d-mk', 'sm4-off'); a.move('sm4-d-mk', tlX(m) + 12, 22);
  };
  var tile = function (big, small, t) { return '<div class="sm4-tile ' + t + '"><b>' + big + '</b><small>' + small + '</small></div>'; };
  S.push({
    level: 'pro', id: 'waterfall-to-agile', title: 'ケーススタディ：ウォーターフォールからアジャイルへ', pillar: 'ケーススタディ', file: 'case-study.md',
    tag: '6 か月ごとのリリースから 2 週間スプリントへ移行するチーム：<b>小さく始め</b>、一時的な落ち込みを想定し、うまくいくものは残し、<b>測定</b>します。',
    code: wtCode.join('\n'),
    html: I('sm4-d-tl', 20, 12, '<div class="sm4-tl">' + WT_TL.map(function (t, m) { return '<span style="left:' + (tlX(m) - 20) + 'px"><i></i>' + t + '</span>'; }).join('') + '</div>', { w: 660, h: 44, cls: 'sm4-tlw hidden' }) +
      I('sm4-d-mk', tlX(0) + 12, 22, '', { w: 16, h: 16, cls: 'sm4-mkr hidden' }) +
      I('sm4-d-gantt', 20, 72, WT_GANTT, { w: 760, cls: 'card gray hidden' }) +
      I('sm4-d-why', 20, 72, '<div class="hd">ワークショップ · 今、何に困っている？</div><div class="sm4-tiles">' +
        tile('180 日', '小さな変更がユーザーに届くまで', 'red') + tile(String(WT_DEP[0]) + ' 回／年', 'ビッグバンリリース', 'amber') + tile('30%', 'のリリースでホットフィックスが必要', 'red') +
        '</div><div class="sm4-p">業務部門と IT が合意した目標：<b>小さな変更を 1 か月以内にユーザーへ届ける</b>。手法はこの目標のために選びます。</div>', { w: 760, cls: 'card purple hidden' }) +
      I('sm4-d-team', 20, 72, '<div class="hd">パイロットチーム · 受注プラットフォーム</div><div class="sm4-tiles">' +
        tile('プロダクトオーナー', '営業部門から — バックログを管理', 'blue') + tile('スクラムマスター', '元テストリーダー、研修済み', 'purple') +
        tile('開発者 6 名', 'テスター 2 名を含む 1 チーム', 'green') + tile('マネージャー', '障害を取り除き、コーチする', 'amber') +
        '</div><div class="sm4-p">全員で一緒に 2 日間の研修 — PO とマネージャーも参加。他のチームは当面ウォーターフォールのまま。</div>', { w: 760, cls: 'card blue hidden' }) +
      I('sm4-d-velc', 20, 72, WT_VELH, { w: 370, h: 300, cls: 'card gray hidden' }) +
      I('sm4-d-board', 410, 72, '', { w: 370, h: 300, cls: 'card gray sm4-board hidden' }) +
      I('sm4-d-keep', 20, 72, '<div class="sm4-two"><div><div class="hd">維持する</div>' +
        li('簡潔なアーキテクチャメモ（生きた基本設計）', 'sm4-yes') + li('リリース前のセキュリティと監査の承認', 'sm4-yes') + li('顧客の受け入れ — 1 回きりではなくリリースごとに', 'sm4-yes') +
        '</div><div><div class="hd">変える</div>' +
        li('最初に分厚い仕様書 → 優先順位付きのバックログ', 'sm4-chg') + li('最後にテスト → 毎スプリントの中でテスト', 'sm4-chg') + li('1 本の固定価格契約 → スプリントごとの準委任契約', 'sm4-chg') +
        '</div></div>', { w: 760, cls: 'card gray hidden' }) +
      I('sm4-d-ba', 20, 72, '<div class="hd">導入前 → 6 か月後</div>' + WT_M.map(function (r) {
        return '<div class="sm4-bar2"><span class="sm4-bn">' + r[0] + '</span><span class="sm4-was">' + r[1] + '</span><span class="sm4-arr">→</span><b>' + r[2] + '</b><em>' + Math.round(r[3]) + '× ' + r[4] + '</em></div>';
      }).join('') + '<div class="sm4-p">DORA 型の指標のうちの 3 つ。士気と顧客の声も追跡しました — 数字だけではすべては分かりません。</div>', { w: 760, cls: 'card green hidden' }) +
      I('sm4-d-spread', 20, 72, '<div class="hd">6 か月目 · 慎重に展開</div><div class="sm4-tiles">' +
        tile('受注チーム', 'パイロット。1 か月目からスプリントを実施', 'green') + tile('請求チーム', '今から開始。パイロットの SM がコーチ', 'blue') + tile('在庫チーム', '今から開始', 'blue') + tile('データチーム', 'カンバンを継続 — 割り込み主体の仕事のため', 'purple') +
        '</div><div class="sm4-p">どのチームも毎スプリント<b>レトロスペクティブ</b>を行い、一度に 1 つずつ変えていきます。すべてのチームにスクラムが必要なわけではありません。</div>', { w: 760, cls: 'card gray hidden' }) +
      moral('sm4-d-moral', '小さく始め、落ち込みを想定し、うまくいくものは残し、測定する — そして改善を続ける'),
    steps: [
      { line: wtAt('# 事例', '導入前：', '- バグの発見が遅い', '- 小さな変更も'), say: 'Sakura Systems の受注チームは<b>6 か月に 1 回の大規模リリース</b>を行っています。バグは遅れて見つかり、小さな変更も何か月も待たされます。', run: function (a) {
        wtMark(a, -1);
        paint(a, WT_ALL, 'sm4-d-gantt');
      }, wait: 4000 },
      { line: wtAt('# 1. 手法より先に'), say: '0 か月目：業務部門と IT はまず<b>課題を合意</b>し、目標を決めます — 「スクラムをやる」ではなく、「小さな変更を 1 か月以内にユーザーへ届ける」です。', run: function (a) {
        wtMark(a, 0);
        paint(a, WT_ALL, 'sm4-d-tl sm4-d-mk sm4-d-why');
      }, wait: 4000 },
      { line: wtAt('# 2. 1 つのパイロットチーム', '- プロダクトオーナー', '- スクラムマスター', '- チーム全員で'), say: '1 か月目：<b>パイロットチームを 1 つ</b>。業務部門からのプロダクトオーナーとスクラムマスターを置き、マネージャーはタスクの割り当てからコーチングへと役割を移します。', run: function (a) {
        wtMark(a, 1);
        paint(a, WT_ALL, 'sm4-d-tl sm4-d-mk sm4-d-team');
      }, wait: 4200 },
      { line: wtAt('# 3. 最初のスプリント'), say: '最初のスプリントは波乱含みです：新しい習慣を身につける間、スプリント 2 でベロシティが<b>下がります</b>。この落ち込みは正常です。', run: function (a) {
        wtMark(a, 2); wtVel(a, 3, false); wtBoard(a, 'jam');
        paint(a, WT_ALL, 'sm4-d-tl sm4-d-mk sm4-d-velc');
      }, wait: 4000 },
      { line: wtAt('- 古い習慣'), say: 'なぜでしょう？ 古い習慣が残っているからです：スプリント中ずっとコーディングし、<b>最終日にテスト</b>する。ストーリーがテスト列に溜まり、ミニ・ウォーターフォールになります。', run: function (a) {
        wtMark(a, 2); wtVel(a, 3, false); wtBoard(a, 'jam');
        paint(a, WT_ALL, 'sm4-d-tl sm4-d-mk sm4-d-velc sm4-d-board');
      }, wait: 4200 },
      { line: wtAt('- ベロシティは', '→ 完成の定義'), say: 'レトロスペクティブで解決します：<b>完成の定義</b>にテストを含め、テスターが開発者とペアで作業します。ベロシティは次の値付近で安定します：約 ' + WT_AVG3 + '.', run: function (a) {
        wtMark(a, 3); wtVel(a, WT_VEL.length, true); wtBoard(a, 'flow');
        paint(a, WT_ALL, 'sm4-d-tl sm4-d-mk sm4-d-velc sm4-d-board');
      }, wait: 4400 },
      { line: wtAt('# 4. まだ価値を生むもの', '- アーキテクチャ', '- スプリントごとの契約'), say: 'アジャイルとは、すべてを捨てることではありません。チームはまだ価値を生むものを<b>残し</b>、フローを妨げていたものを変えます。', run: function (a) {
        wtMark(a, 4);
        paint(a, WT_ALL, 'sm4-d-tl sm4-d-mk sm4-d-keep');
      }, wait: 4200 },
      { line: wtAt('# 5. 前後で測定', '- リードタイム'), say: '6 か月目：0 か月目の数字と比較します。リードタイムは 180 日から 14 日へ。毎スプリントでリリース。', run: function (a) {
        wtMark(a, 6);
        paint(a, WT_ALL, 'sm4-d-tl sm4-d-mk sm4-d-ba');
      }, wait: 4200 },
      { line: wtAt('# 6. ゆっくり広げ', '- 毎スプリントにレトロスペクティブ'), say: 'ここで初めて変革が<b>広がります</b> — パイロットのコーチを受けて、さらに 2 チームが加わります。1 チームは仕事に合っているため、カンバンを続けます。', run: function (a) {
        wtMark(a, 6);
        paint(a, WT_ALL, 'sm4-d-tl sm4-d-mk sm4-d-spread sm4-d-moral');
      }, wait: 4400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'choosing-method': {
      facts: [
        ['重み付き意思決定マトリクス', '基準を挙げ、それぞれに重みを付け、各選択肢を採点し、重み × スコアを合計する。Pugh 型マトリクスや重み付きスコアリングマトリクスとも呼ばれる'],
        ['最も重要な特性', '要件の安定度、リリースの必要頻度、顧客の関与度、規制と監査の要件、チームの規模と所在地、契約形態'],
        ['大まかな適合', '安定・規制あり・範囲固定の仕事 → 計画駆動型または V 字モデル。ニーズが変わる新製品 → スクラム。継続的で割り込み主体の仕事 → カンバン。制約が混在 → ハイブリッド'],
        ['感度チェック', '重みを 1 つ ±1 変えて勝者が変わるか確かめる。変わるなら、その選択は脆く、議論が必要'],
        ['決定記録', '選択肢、スコア、理由、見直す日付を短くまとめたメモ — 後のチームが理由を分かるように']
      ],
      pitfalls: [
        'チームがもともと好きな手法を選び、それが勝つまで重みを調整すること。',
        '2–3 ポイントの差を明確な答えとして扱うこと。',
        '人を無視すること：チームが実践したことのない手法には、研修と時間が必要。',
        '一度選んだら、プロジェクトが変わっても見直さないこと。'
      ],
      uses: [
        '新しいプロジェクトのキックオフ：顧客やチームと進め方を合意する。',
        'RFP や提案書：フェーズ、スプリント、ハイブリッドのどれを提案するのか、その理由を説明する。',
        '問題を抱えたプロジェクト：現在の特性で採点し直し、進め方がまだ合っているか確かめる。'
      ],
      interview: [
        { q: '新しいプロジェクトで、ウォーターフォールとスクラムのどちらを選ぶかをどう決めますか？', a: '特性を見ます：要件の安定度、リリースの必要頻度、顧客の関与度、監査の要件、契約形態です。このプロジェクトに合わせて重みを付け、各手法を採点し、僅差の結果はチームと妥当性を確かめます。決定は記録し、後で見直します。' },
        { q: 'アジャイルは常にウォーターフォールより優れていますか？', a: 'いいえ。アジャイルは要件の変化や早期のフィードバックにうまく対応できます。一方、計画駆動型の仕事は、安定した、規制のある、または範囲が固定されたプロジェクトに向いています。実際のプロジェクトの多くはハイブリッドを使っています。' }
      ]
    },

    'contracts-agile': {
      facts: [
        ['鉄の三角形', '範囲、時間、コスト。品質は中央に描かれることが多い。3 つすべてを固定すると、たいてい品質が犠牲になる'],
        ['請負', '民法上の、完成した成果に対する契約。ベンダーは仕事を完成させる義務を負い、欠陥に責任を負う（契約不適合責任）'],
        ['準委任', '準委任：ベンダーは善良な管理者の注意（善管注意義務）をもって作業する義務を負うが、成果の完成は約束しない。工数に対して支払われるほか、2020 年の民法改正以降は成果に対して支払う形も選べる'],
        ['日本でよくある分け方', '要件定義は準委任、設計からテストまでは請負とすることが多い — 経済産業省／IPA のモデル契約と同様'],
        ['アジャイル向きのモデル', 'スプリント単位またはリリース単位の価格、上限付きタイム＆マテリアル、入れ替え条項（同じ規模の項目を外せば無償で変更可能）、任意のスプリント後の早期終了']
      ],
      pitfalls: [
        '1 ページの範囲記述で固定価格に署名すること — ベンダーのリスクバッファや後からの変更要求で高くつく。',
        '契約ですべての機能、期日、価格を固定したまま、プロジェクトを「アジャイル」と呼ぶこと。',
        '積極的に関わるプロダクトオーナーのいないタイム＆マテリアル：誰も支出の舵取りをしない。',
        '変更プロセスが文書化されておらず、変更のたびに揉めること。'
      ],
      uses: [
        '顧客に新しいアプリを提案する：短い準委任の探索フェーズの後、スプリント単位の価格にする。',
        'ルールが明確な、規制上の固定期限：厳格な変更要求プロセスを伴う固定価格。',
        '契約の更新：1 本の大きな固定価格から、リリース単位の価格に移行する。'
      ],
      interview: [
        { q: '顧客が、固定価格、固定期日、そして範囲を変更する権利を求めています。どう答えますか？', a: '品質を危険にさらさずに 3 つすべてを同時に固定することはできません。時間とコストを固定して範囲を優先順位で管理する（たとえば入れ替え条項を使う）か、範囲を厳密に固定し、すべての変更を有償の変更要求として扱うことを提案します。' },
        { q: '請負と準委任の違いは何ですか？', a: '請負は完成した成果に対する契約で、ベンダーは完成させる義務を負い、欠陥に責任を負います。準委任は、成果を約束せず、善良な管理者の注意をもって行った専門的な作業に対して支払うものです。アジャイルの仕事には準委任のほうが合うことが多いです。' }
      ]
    },

    'japanese-si': {
      facts: [
        ['SIer', 'システムインテグレーター。日本の企業は社内に開発チームを持つ代わりに、開発を SIer に外注することが多い'],
        ['外部設計 / 内部設計', '基本設計（外部の、ユーザーに見える設計）と詳細設計（内部の、プログラムの設計）の別名'],
        ['V 字型', '単体テストは詳細設計を、結合テストは基本設計を、総合テストは要件定義を検証し、顧客の受入テストは業務ニーズを検証する'],
        ['検収', '顧客による正式な受け入れ。署名した検収書を伴うことが多く、請負契約では通常これが支払いのきっかけになる'],
        ['品質指標', 'テスト密度（KLOC あたりのケース数）とバグ密度（KLOC あたりのバグ数）を、過去のプロジェクトから得た基準値と比べる。文書ではページあたりのレビュー指摘数を見る'],
        ['IPA', '情報処理推進機構（IPA）は、共通フレームのフェーズ定義やガイドを公開している。アジャイルのガイドも含む']
      ],
      pitfalls: [
        '範囲外の指標を、理由を問わずに合格・不合格として扱うこと。',
        'バグが非常に少ないことを喜ぶこと — テストが弱すぎた可能性がある。',
        'フェーズの終わりにだけレビューすること。小さく早いレビューのほうが、安く問題を見つけられる。',
        '基本設計の承認を省き、受入テストの段階で画面について揉めること。'
      ],
      uses: [
        '日本の SI プロジェクトに参加する：今どのフェーズにいて、そのフェーズでどの文書を作るかを把握する。',
        '結合テストの終わりに品質分析報告書を書く。',
        '顧客がなぜ文書やレビュー記録を求めるのかを、海外のチームに説明する。'
      ],
      interview: [
        { q: '典型的な日本の SI プロジェクトのフェーズを挙げてください。', a: '要件定義、基本設計、詳細設計、製造、単体テスト、結合テスト、総合テスト、そして顧客による受入テストと検収です。' },
        { q: 'あるモジュールのバグ密度が基準値を大きく下回っています。良い知らせでしょうか？', a: '必ずしもそうではありません。テスト密度とテストケースそのものを確認します — 弱いテストや抜けているテストはバグを隠すことがあります。調べるべき疑問です。' }
      ]
    },

    'waterfall-to-agile': {
      facts: [
        ['課題から始める', '何に困っているかと、測定可能な目標をまず合意する。手法は目標のためにある'],
        ['パイロットチーム', '意欲のある 1 チームに、本物のプロダクトオーナー、スクラムマスター、経営層の支援をそろえる'],
        ['J カーブ', '習慣が変わる間、数スプリントのあいだ成果が落ち込み、その後に改善することが多い'],
        ['完成の定義', '共有のチェックリスト（コーディング済み、テスト済み、レビュー済み、文書化済み）で、「完了したがテストしていない」仕事を防ぐ'],
        ['DORA の 4 つの主要指標', 'デプロイ頻度、変更のリードタイム、変更失敗率、サービス復旧時間'],
        ['変革モデル', 'Kotter の 8 ステップや類似のモデルは、危機感、変革を導くチーム、短期的な成果、変革の定着を重視する']
      ],
      pitfalls: [
        '全チームを同じ日に一斉に切り替えること。',
        'セレモニー（スタンドアップ、スプリント）だけまねて、テストと承認は最後に残すこと。',
        '本物のプロダクトオーナーがいない — 決定権のない代理人。',
        'マネージャーがベロシティを生産性として測り、それでチームを比較すること。'
      ],
      uses: [
        '自部門の変革提案を計画する。',
        'チームの最初の 3 スプリントをコーチする。',
        '導入前後の指標で経営層に進捗を報告する。'
      ],
      interview: [
        { q: 'ウォーターフォールのチームをアジャイルに移行させるには、どうしますか？', a: '課題と目標を合意し、本物のプロダクトオーナーのいるパイロットチーム 1 つから始め、全員を一緒に研修し、落ち込みを想定し、レトロスペクティブで習慣を直し（たとえばテストを含む完成の定義）、前後で測定し、それからゆっくり広げます。' },
        { q: '最初のスプリントでベロシティが下がりました。やめるべきでしょうか？', a: 'いいえ — 習慣が変わる間、初期の落ち込みは正常です。テストが最後に残されているなどの原因をレトロスペクティブで探り、数スプリント後に、ベロシティだけでなくリードタイムなどの成果で判断します。' }
      ]
    }
  });
})();
