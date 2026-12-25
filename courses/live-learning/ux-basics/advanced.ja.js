/* UX Design Basics track: Advanced lessons (level 'adv'): accessibility basics, measuring UX (task
 * metrics and SUS), deceptive patterns. Same conventions as core.js (notes keys, cumulative steps,
 * checked data, uxb prefix; level styles in advanced.css). Contrast ratios are computed with the
 * WCAG formula and checked. People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  /* f('Text {0} and {1}', x, y): fill numbered holes (keeps whole sentences together for translation) */
  var f = function (s) { var v = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return v[+k + 1]; }); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  /* notes(name, [[key, line], ...]) -> { code, at(key...) } : at() throws if a key is missing */
  var notes = function (name, pairs) {
    var keys = pairs.map(function (p) { return p[0]; });
    return {
      code: pairs.map(function (p) { return p[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var j = keys.indexOf(arguments[k]);
          if (j < 0) throw new Error(name + ': note key not found: ' + arguments[k]);
          out.push(j);
        }
        return out;
      }
    };
  };
  var FIG = '<svg viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="uxb-fb" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="uxb-fh" cx="32" cy="20" r="14"/>' +
    '<circle class="uxb-fe" cx="27" cy="18.5" r="1.8"/><circle class="uxb-fe" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="uxb-fm uxb-fm0" d="M27 26.5 L37 26.5"/>' +
    '<path class="uxb-fm uxb-fm1" d="M26 25 Q32 31 38 25"/>' +
    '<path class="uxb-fm uxb-fm2" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b><small>' + role + '</small>', { w: 64, cls: 'uxb-fig ' + cls });
  };
  var mood = function (a, id, m) { a.rm(id, 'uxb-hap uxb-sad'); if (m) a.add(id, 'uxb-' + m); };
  var pct = function (n, d) { return Math.round(n / d * 100); };

  var S = [];

  /* ======================= 7. Accessibility Basics ======================= */
  var aN = notes('ux-accessibility', [
    ['t', '# アクセシビリティの基本'],
    ['i', '障害のある人も使えるようにデザインする'],
    ['b0', ''],
    ['h1', '# WCAG 2.2（W3C）：4つの原則 POUR'],
    ['p1', '- 知覚可能：見たり聞いたりできるか？'],
    ['p2', '- 操作可能：キーボード、十分な時間、閉じ込めなし'],
    ['p3', '- 理解可能：明確なラベルとエラー'],
    ['p4', '- 堅牢：支援技術で動作する'],
    ['b1', ''],
    ['h2', '# クイックチェック'],
    ['c1', '- 文字のコントラストは 4.5:1 以上（大きな文字は 3:1）'],
    ['c2', '- 色だけで意味を伝えない'],
    ['c3', '- すべての入力欄に見えるラベルを付ける'],
    ['c4', '- キーボードのフォーカスを常に見えるようにする'],
    ['c5', '- アイコンボタンと画像にテキストの名前を付ける'],
    ['b2', ''],
    ['h3', '# まとめ'],
    ['k1', '- アクセシブルなデザインは、誰にとってもより良いデザイン']
  ]);
  /* WCAG contrast ratio: (L1 + 0.05) / (L2 + 0.05) with relative luminance L */
  var lum = function (hex) {
    var c = [1, 3, 5].map(function (i) { var v = parseInt(hex.substr(i, 2), 16) / 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  var ratio = function (fg, bg) { var x = lum(fg), y = lum(bg); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  var A_MIN = 4.5, A_BG = '#FFFFFF';
  var A_COL = [['#AAAAAA', '2.32'], ['#767676', '4.54'], ['#595959', '7.00']];
  A_COL.forEach(function (c) { if (ratio(c[0], A_BG).toFixed(2) !== c[1]) throw new Error('ux-accessibility: contrast drifted ' + c[0]); });
  if (!(+A_COL[0][1] < A_MIN && +A_COL[1][1] >= A_MIN && +A_COL[2][1] >= A_MIN)) throw new Error('ux-accessibility: thresholds');
  S.push({
    level: 'adv', id: 'ux-accessibility', title: 'アクセシビリティの基本', pillar: 'インクルージョン', file: 'accessibility.md',
    tag: '<b>コントラスト</b>、<b>ラベル</b>、<b>キーボードフォーカス</b>、<b>テキストの名前</b>を確認します。小さな修正で、誰もが使える製品になります。',
    code: aN.code,
    html:
      I('uxb3-a-form', 24, 20, '<div class="uxb-ph-t">店舗を探す</div>' +
        '<div class="uxb-ph-l uxb-off" id="uxb3-a-lab">メールアドレス</div>' +
        '<div class="uxb-ph-in uxb3-in" id="uxb3-a-in"><span id="uxb3-a-ph" style="color:#AAAAAA">メールアドレス</span></div>' +
        '<div class="uxb-ph-msg uxb-off" id="uxb3-a-err">⚠ name@example.com の形式で入力してください</div>' +
        '<div class="uxb3-srch"><div class="uxb-ph-in uxb3-in">郵便番号または市区町村</div><span class="uxb3-icon" id="uxb3-a-ic">⌕</span></div>' +
        '<div class="uxb-ph-btn" id="uxb3-a-go">検索</div>', { w: 290, cls: 'uxb-phone uxb3-form hidden' }) +
      I('uxb3-a-tab', 330, 40, '<span class="chip">Tab 1 → 2 → 3</span>', { w: 140, cls: 'hidden' }) +
      I('uxb3-a-pour', 24, 268, '<div class="hd">POUR</div><div class="uxb3-pour">' +
        ['知覚可能', '操作可能', '理解可能', '堅牢'].map(function (p) { return '<span class="chip purple">' + p + '</span>'; }).join('') + '</div>', { w: 290, cls: 'card purple hidden' }) +
      I('uxb3-a-con', 484, 20, '<div class="hd">白背景でのコントラスト</div>' + A_COL.map(function (c, k) {
        var ok = +c[1] >= A_MIN;
        return '<div class="uxb-row uxb-dim" id="uxb3-a-c' + k + '"><span class="uxb3-sw" style="color:' + c[0] + '">Aa</span><span>' + c[0] + '</span><b>' + c[1] + ':1 ' + (ok ? '✓' : '✗') + '</b></div>';
      }).join('') + '<div class="uxb-cap">' + f('通常の文字は {0}:1 以上が必要', A_MIN) + '</div>', { w: 296, cls: 'card gray hidden' }) +
      I('uxb3-a-sr', 484, 196, '<div class="hd">スクリーンリーダーの読み上げ</div><div class="uxb3-sr" id="uxb3-a-srt">「ボタン」</div>', { w: 296, cls: 'card amber hidden' }) +
      I('uxb3-a-all', 484, 296, '<div class="hd">ほかにも役立つ</div><span class="chip">強い日差し</span> <span class="chip">腕の骨折</span> <span class="chip">老眼</span>', { w: 296, cls: 'card green hidden' }) +
      moral('uxb3-a-moral', 'アクセシブルなデザインは、誰にとってもより良いデザイン'),
    steps: [
      { line: aN.at('t', 'i'), say: '店舗検索フォームは一見すっきりしています。でも、<b>弱視</b>の人、<b>スクリーンリーダー</b>の利用者、<b>キーボードだけ</b>の人は使えるでしょうか？', run: function (a) {
        a.show('uxb3-a-form'); a.flash('uxb3-a-form');
      }, wait: 3600 },
      { line: aN.at('h1', 'p1', 'p2', 'p3', 'p4'), say: 'W3C の <b>WCAG 2.2</b> は、ルールを4つの原則にまとめています。<b>知覚可能、操作可能、理解可能、堅牢</b>です。', run: function (a) {
        a.show('uxb3-a-pour'); a.flash('uxb3-a-pour');
      }, wait: 3800 },
      { line: aN.at('h2', 'c1'), say: f('薄いグレーのヒント文字は、白背景でコントラストがわずか <b>{0}:1</b> です。通常の文字には <b>{1}:1</b> 以上が必要です。', A_COL[0][1], A_MIN), run: function (a) {
        a.show('uxb3-a-con'); a.rm('uxb3-a-c0', 'uxb-dim'); a.add('uxb3-a-c0', 'uxb-bad'); a.flash('uxb3-a-ph');
      }, wait: 3800 },
      { line: aN.at('c1', 'c3'), say: f('{0} は {1}:1 でぎりぎり合格、{2} なら余裕のある <b>{3}:1</b> です。ラベルも入力欄の<b>上</b>に移し、入力中も消えないようにします。', A_COL[1][0], A_COL[1][1], A_COL[2][0], A_COL[2][1]), run: function (a) {
        a.rm('uxb3-a-c1 uxb3-a-c2', 'uxb-dim'); a.add('uxb3-a-c2', 'uxb-on');
        a.rm('uxb3-a-lab', 'uxb-off'); a.text('uxb3-a-ph', 'name@example.com'); a.css('uxb3-a-ph', 'color', A_COL[2][0]);
      }, wait: 4000 },
      { line: aN.at('c2'), say: '赤い枠線だけでは、赤が見分けにくい人に伝わりません。何が問題でどう直すかを示す<b>アイコンと言葉</b>を加えます。', run: function (a) {
        a.add('uxb3-a-in', 'uxb-err'); a.rm('uxb3-a-err', 'uxb-off'); a.flash('uxb3-a-err');
      }, wait: 3800 },
      { line: aN.at('c4'), say: 'キーボード利用者は <b>Tab</b> キーで移動します。止まる場所ごとに、はっきりした<b>フォーカスリング</b>を論理的な順序で表示します。', run: function (a) {
        a.show('uxb3-a-tab'); a.add('uxb3-a-go', 'uxb3-focus'); a.flash('uxb3-a-tab');
      }, wait: 3600 },
      { line: aN.at('c5'), say: '虫めがねアイコンには名前がないため、スクリーンリーダーは「ボタン」としか読みません。「<b>店舗を検索</b>、ボタン」というテキストの名前を付けます。', run: function (a) {
        a.show('uxb3-a-sr');
        a.later(900, function () { a.set('uxb3-a-srt', '「店舗を検索、ボタン」'); tone(a, 'uxb3-a-sr', 'green'); a.add('uxb3-a-ic', 'uxb3-named'); });
      }, wait: 4000 },
      { line: aN.at('k1'), say: 'これらの修正は誰にでも役立ちます。<b>強い日差し</b>の下でスマホを見るとき、片手で操作するとき、<b>老眼</b>のときにも。', run: function (a) {
        a.show('uxb3-a-all'); a.flash('uxb3-a-all');
      }, wait: 3600 },
      { line: aN.at('h3', 'k1'), say: 'アクセシブルなデザインは、誰にとっても<b>より良いデザイン</b>です。', run: function (a) {
        a.show('uxb3-a-moral');
      }, wait: 3200 }
    ]
  });

  /* ======================= 8. Measuring UX (SUS) ======================= */
  var mN = notes('ux-metrics', [
    ['t', '# UX を測る'],
    ['i', 'デザインが良くなったかを示す数字'],
    ['b0', ''],
    ['h1', '# タスクの指標'],
    ['m1', '- 成功率：タスクを完了した人の割合'],
    ['m2', '- タスク時間：平均ではなく中央値を使う'],
    ['m3', '- タスクあたりのエラー数'],
    ['b1', ''],
    ['h2', '# SUS：システムユーザビリティスケール'],
    ['s1', '- 10の項目に1〜5で回答'],
    ['s2', '- 奇数項目（肯定的）：回答 − 1'],
    ['s3', '- 偶数項目（否定的）：5 − 回答'],
    ['s4', '- 合計 × 2.5 = 0〜100のスコア'],
    ['s5', '- 平均は約68が目安'],
    ['b2', ''],
    ['h3', '# 数字は慎重に読む'],
    ['r1', '- 5人の結果は方向性であって証明ではない'],
    ['r2', '- 数字は必ず観察した内容とセットで'],
    ['b3', ''],
    ['h4', '# まとめ'],
    ['k1', '- 同じタスクを前後で測る']
  ]);
  var M_ITEMS = ['頻繁に使いたい', '複雑すぎる', '使いやすい', '技術的なサポートが必要', '機能がよくまとまっている',
    '一貫性がない', '多くの人がすぐ覚えられる', '使いにくい', '自信を持って使えた', '使う前に多くを覚える必要があった'];
  var M_ANS = [4, 2, 5, 1, 4, 2, 5, 2, 4, 1];
  var M_PTS = M_ANS.map(function (v, k) { return k % 2 === 0 ? v - 1 : 5 - v; });
  var M_ODD = 0, M_EVEN = 0;
  M_PTS.forEach(function (p, k) { if (k % 2 === 0) M_ODD += p; else M_EVEN += p; });
  var M_SUS = (M_ODD + M_EVEN) * 2.5, M_AVG = 68;
  var M_TEAM = [M_SUS, 70, 62.5, 77.5, 55], M_TEAM_AVG = M_TEAM.reduce(function (s, v) { return s + v; }, 0) / M_TEAM.length;
  var M_TIMES = [48, 62, 55, 120, 51], M_SORT = M_TIMES.slice().sort(function (x, y) { return x - y; });
  var M_MED = M_SORT[2], M_MEAN = M_TIMES.reduce(function (s, v) { return s + v; }, 0) / M_TIMES.length;
  var M_OK = 4, M_N = 5;
  if (M_ODD !== 17 || M_EVEN !== 17 || M_SUS !== 85 || M_TEAM_AVG !== 70 || M_MED !== 55 || M_MEAN.toFixed(1) !== '67.2' || pct(M_OK, M_N) !== 80) throw new Error('ux-metrics: data drifted');
  S.push({
    level: 'adv', id: 'ux-metrics', title: 'UX を測る', pillar: '指標', file: 'metrics.md',
    tag: 'タスクごとに<b>成功率・時間・エラー</b>を追い、満足度を<b>システムユーザビリティスケール</b>で測ります。',
    code: mN.code,
    html:
      I('uxb3-m-sus', 20, 16, '<div class="hd">SUS の回答・参加者1</div>' + M_ITEMS.map(function (t, k) {
        var dots = '';
        for (var v = 1; v <= 5; v++) dots += '<i class="uxb3-dot" id="uxb3-m-d' + k + '-' + v + '"></i>';
        return '<div class="uxb3-q ' + (k % 2 === 0 ? 'uxb3-pos' : 'uxb3-neg') + '"><b>' + (k + 1) + '</b><span>' + t + '</span><em>' + dots + '</em><strong class="uxb-off" id="uxb3-m-p' + k + '">+' + M_PTS[k] + '</strong></div>';
      }).join(''), { w: 380, cls: 'card gray hidden' }) +
      I('uxb3-m-calc', 416, 16, '<div class="hd">スコア</div>' +
        '<div class="uxb-row uxb-off" id="uxb3-m-c0"><span>奇数項目</span><b>' + M_ODD + '</b></div>' +
        '<div class="uxb-row uxb-off" id="uxb3-m-c1"><span>偶数項目</span><b>' + M_EVEN + '</b></div>' +
        '<div class="uxb-row uxb-off" id="uxb3-m-c2"><span>' + f('{0} × 2.5', M_ODD + M_EVEN) + '</span><b>' + M_SUS + '</b></div>', { w: 364, cls: 'card blue hidden' }) +
      I('uxb3-m-gauge', 416, 150, '<div class="uxb3-gauge"><i class="uxb3-gfill" id="uxb3-m-gf"></i>' +
        '<em class="uxb3-mark" style="left:' + M_AVG + '%"><span>' + f('平均 {0}', M_AVG) + '</span></em>' +
        '<em class="uxb3-mark uxb3-team uxb-off" id="uxb3-m-team" style="left:' + M_TEAM_AVG + '%"><span>' + f('チーム {0}', M_TEAM_AVG) + '</span></em></div>' +
        '<div class="uxb3-scale"><span>0</span><span>50</span><span>100</span></div>', { w: 364, cls: 'hidden' }) +
      I('uxb3-m-task', 416, 232, '<div class="hd">タスク：席の予約・5人</div>' +
        '<div class="uxb-row"><span>成功</span><b>' + f('{0}/{1} = {2}%', M_OK, M_N, pct(M_OK, M_N)) + '</b></div>' +
        '<div class="uxb-row uxb-off" id="uxb3-m-t0"><span>秒数</span><b>' + M_TIMES.join(' · ') + '</b></div>' +
        '<div class="uxb-row uxb-off" id="uxb3-m-t1"><span>平均と中央値</span><b>' + M_MEAN.toFixed(1) + ' vs ' + M_MED + '</b></div>', { w: 364, cls: 'card amber hidden' }) +
      I('uxb3-m-care', 20, 340, '⚠ 5人の結果は方向性であって証明ではありません。観察した内容とセットで見ましょう。', { w: 380, cls: 'uxb-tag amber hidden' }) +
      moral('uxb3-m-moral', '同じタスクを前後で測る'),
    steps: [
      { line: mN.at('t', 'i', 'h1', 'm1'), say: f('5人がレストランの席を予約します。<b>{1}人中{0}人</b>が完了したので、<b>成功率</b>は {2}% です。最も基本的な UX の数字です。', M_OK, M_N, pct(M_OK, M_N)), run: function (a) {
        a.show('uxb3-m-task'); a.flash('uxb3-m-task');
      }, wait: 3600 },
      { line: mN.at('m2'), say: f('秒数を見ると、1人だけ {0} 秒かかっています。平均は {1} ですが、<b>中央値</b>は {2} です。遅い1回に引っぱられません。', M_SORT[4], M_MEAN.toFixed(1), M_MED), run: function (a) {
        a.rm('uxb3-m-t0 uxb3-m-t1', 'uxb-off'); a.flash('uxb3-m-t1');
      }, wait: 4000 },
      { line: mN.at('h2', 's1'), say: 'タスクの後、各参加者が <b>SUS</b> に回答します。肯定と否定が交互に並ぶ、10の短い文です。', run: function (a) {
        a.show('uxb3-m-sus'); a.flash('uxb3-m-sus');
      }, wait: 3600 },
      { line: mN.at('s1'), say: 'それぞれ <b>1（まったくそう思わない）</b>から <b>5（とてもそう思う）</b>で答えます。', run: function (a) {
        M_ANS.forEach(function (v, k) { a.later(80 * k, function () { a.add('uxb3-m-d' + k + '-' + v, 'uxb3-on'); }); });
      }, wait: 3400 },
      { line: mN.at('s2'), say: f('奇数項目は肯定的なので、各項目は<b>回答 − 1</b> 点です。項目1・3・5・7・9の合計は <b>{0}</b>。', M_ODD), run: function (a) {
        a.show('uxb3-m-calc');
        M_PTS.forEach(function (p, k) { if (k % 2 === 0) a.rm('uxb3-m-p' + k, 'uxb-off'); });
        a.rm('uxb3-m-c0', 'uxb-off');
      }, wait: 3800 },
      { line: mN.at('s3'), say: f('偶数項目は否定的なので、各項目は <b>5 − 回答</b> 点です。項目2・4・6・8・10の合計は <b>{0}</b>。', M_EVEN), run: function (a) {
        M_PTS.forEach(function (p, k) { if (k % 2 === 1) a.rm('uxb3-m-p' + k, 'uxb-off'); });
        a.rm('uxb3-m-c1', 'uxb-off');
      }, wait: 3800 },
      { line: mN.at('s4', 's5'), say: f('{0} × 2.5 = 100点中 <b>{1}</b>。これはパーセントではありません。一般的な平均の約 <b>{2}</b> と比べます。', M_ODD + M_EVEN, M_SUS, M_AVG), run: function (a) {
        a.rm('uxb3-m-c2', 'uxb-off'); a.show('uxb3-m-gauge'); a.css('uxb3-m-gf', 'width', M_SUS + '%');
      }, wait: 4000 },
      { line: mN.at('h3', 'r1', 'r2'), say: f('5人のスコアの平均は <b>{0}</b>。5人では<b>方向性</b>にすぎず、証明ではありません。観察した内容と合わせて判断します。', M_TEAM_AVG), run: function (a) {
        a.rm('uxb3-m-team', 'uxb-off'); a.css('uxb3-m-gf', 'width', M_TEAM_AVG + '%'); a.show('uxb3-m-care');
      }, wait: 4000 },
      { line: mN.at('h4', 'k1'), say: '<b>同じタスク</b>を前後で測りましょう。', run: function (a) {
        a.show('uxb3-m-moral');
      }, wait: 3200 }
    ]
  });

  /* ======================= 9. Deceptive Patterns ======================= */
  var dN = notes('ux-dark-patterns', [
    ['t', '# ディセプティブパターン'],
    ['i', '望まない選択へと人をだますデザイン'],
    ['b0', ''],
    ['h1', '# よくあるパターン'],
    ['d1', '- 解約しにくい：入るのは簡単、出るのは困難'],
    ['d2', '- オプションやメール配信に最初からチェック'],
    ['d3', '- コンファームシェイミング：「いいえ」に罪悪感を抱かせる文言'],
    ['d4', '- 最後のステップで隠れた費用を追加'],
    ['b1', ''],
    ['h2', '# 避けるべき理由'],
    ['w1', '- 短期的な利益、長期的な不信と苦情'],
    ['w2', '- 多くの国の規制当局が対策している'],
    ['b2', ''],
    ['h3', '# 公正な代替案'],
    ['f1', '- 登録と同じくらい簡単に解約できる'],
    ['f2', '- チェックボックスは未チェックで始める'],
    ['f3', '- 「いいえ」は中立的な言葉で'],
    ['f4', '- 最初から総額を表示する'],
    ['b3', ''],
    ['h4', '# まとめ'],
    ['k1', '- 「はい」は勝ち取るもの。だまし取らない']
  ]);
  var D_JOIN = 2, D_OLD = 7, D_NEW = 2, D_PRICE = 980, D_FEE = 330, D_TOTAL = D_PRICE + D_FEE;
  var yen = function (v) { return '¥' + v.toLocaleString('en-US'); };
  if (D_TOTAL !== 1310 || D_OLD - D_NEW !== 5 || D_NEW !== D_JOIN) throw new Error('ux-dark-patterns: data drifted');
  var dBox = function (pre, n, x, y, t) {
    var out = '';
    for (var k = 0; k < n; k++) out += I(pre + k, x + k * 58, y, String(k + 1), { w: 48, cls: 'uxb-node ' + t + ' hidden' });
    return out;
  };
  S.push({
    level: 'adv', id: 'ux-dark-patterns', title: 'ディセプティブパターン', pillar: '倫理', file: 'deceptive-patterns.md',
    tag: '<b>解約しにくさ</b>、<b>事前チェック</b>、<b>罪悪感を誘う文言</b>、<b>隠れた手数料</b>といったトリックを見抜き、代わりに公正な選択肢をデザインします。',
    code: dN.code,
    html:
      I('uxb3-d-jl', 20, 22, '登録', { w: 110, cls: 'uxb3-lbl hidden' }) +
      dBox('uxb3-d-j', D_JOIN, 20, 44, 'green') +
      I('uxb3-d-cl', 20, 98, '解約', { w: 110, cls: 'uxb3-lbl hidden' }) +
      dBox('uxb3-d-c', D_OLD, 20, 120, 'red') +
      I('uxb3-d-cc', 20, 168, 'アカウント → 設定 → プラン →「本当によろしいですか？」→ 特典の提案 → アンケート → 電話', { w: 410, cls: 'uxb-cap hidden' }) +
      I('uxb3-d-ph', 470, 16, '<div class="uxb-ph-t">プレミアムに登録</div>' +
        '<div class="uxb3-price" id="uxb3-d-pr">' + yen(D_PRICE) + ' / 月</div>' +
        '<div class="uxb3-box" id="uxb3-d-box"><i id="uxb3-d-tick">✓</i>提携企業からのお知らせを受け取る</div>' +
        '<div class="uxb-ph-btn">はい、アップグレード</div>' +
        '<div class="uxb-ph-btn uxb-ghost" id="uxb3-d-no">いいえ、高いままでいいです</div>' +
        '<div class="uxb3-bill uxb-off" id="uxb3-d-bill">お会計： ' + yen(D_PRICE) + ' ＋ サービス料 ' + yen(D_FEE) + ' = <b>' + yen(D_TOTAL) + '</b></div>', { w: 300, cls: 'uxb-phone hidden' }) +
      I('uxb3-d-why', 20, 206, '<div class="hd">逆効果になる理由</div><div class="uxb-cap">今月の登録は増えても、その後に苦情、悪いレビュー、信頼の低下が続きます。多くの国の規制当局がこうしたトリックに対応しています。</div>', { w: 410, cls: 'card amber hidden' }) +
      I('uxb3-d-fair', 20, 296, '<div class="hd">公正なバージョン</div><div class="uxb3-2col">' +
        ['2ステップで解約', 'チェックなしで開始', '中立的な「結構です」', '最初から総額表示'].map(function (r, k) {
          return '<div class="uxb-row uxb-dim" id="uxb3-d-f' + k + '"><span>' + r + '</span><b>✓</b></div>';
        }).join('') + '</div>', { w: 410, cls: 'card green hidden' }) +
      moral('uxb3-d-moral', '「はい」は勝ち取るもの。だまし取らない'),
    steps: [
      { line: dN.at('t', 'i'), say: f('ある動画アプリは登録が簡単で、<b>{0}ステップ</b>です。ここまでは問題ありません。', D_JOIN), run: function (a) {
        a.show('uxb3-d-jl uxb3-d-j0 uxb3-d-j1');
      }, wait: 3200 },
      { line: dN.at('h1', 'd1'), say: f('解約には<b>{0}ステップ</b>かかり、最後は電話です。入るのは簡単、出るのは困難。人が残るのは使いたいからではなく、やめるのが面倒だからです。', D_OLD), run: function (a) {
        a.show('uxb3-d-cl uxb3-d-cc');
        for (var k = 0; k < D_OLD; k++) (function (k) { a.later(110 * k, function () { a.show('uxb3-d-c' + k); }); })(k);
      }, wait: 4000 },
      { line: dN.at('d2'), say: 'アップグレード画面には<b>最初からチェックが入った</b>ボックスがあり、多くの人は提携メールに同意したことに気づきません。', run: function (a) {
        a.show('uxb3-d-ph'); a.add('uxb3-d-box', 'uxb3-bad'); a.flash('uxb3-d-box');
      }, wait: 3600 },
      { line: dN.at('d3'), say: '<b>コンファームシェイミング</b>：「いいえ」のボタンが、断る人を愚かに感じさせる言葉になっています。', run: function (a) {
        a.add('uxb3-d-no', 'uxb3-shame'); a.flash('uxb3-d-no');
      }, wait: 3400 },
      { line: dN.at('d4'), say: f('<b>隠れた費用</b>：提案では月 {0} なのに、お会計で {1} の手数料が現れます。本当の価格は <b>{2}</b> です。', yen(D_PRICE), yen(D_FEE), yen(D_TOTAL)), run: function (a) {
        a.rm('uxb3-d-bill', 'uxb-off'); a.flash('uxb3-d-bill');
      }, wait: 3800 },
      { line: dN.at('h2', 'w1', 'w2'), say: 'こうしたトリックは今月の数字を押し上げますが、その後は苦情と信頼の低下を招きます。多くの規制当局が対策を進めています。', run: function (a) {
        a.show('uxb3-d-why'); a.flash('uxb3-d-why');
      }, wait: 3800 },
      { line: dN.at('h3', 'f1', 'f2'), say: f('公正なバージョンでは、解約は登録と同じ<b>{0}ステップ</b>、チェックボックスは<b>未チェック</b>で始まります。', D_NEW), run: function (a) {
        for (var k = D_NEW; k < D_OLD; k++) a.hide('uxb3-d-c' + k);
        tone(a, 'uxb3-d-c0 uxb3-d-c1', 'green'); a.text('uxb3-d-cc', 'アカウント →「プランを解約」→ 完了');
        a.text('uxb3-d-tick', ''); a.rm('uxb3-d-box', 'uxb3-bad');
        a.show('uxb3-d-fair'); a.rm('uxb3-d-f0 uxb3-d-f1', 'uxb-dim'); a.add('uxb3-d-f0 uxb3-d-f1', 'uxb-on');
      }, wait: 4000 },
      { line: dN.at('f3', 'f4'), say: f('中立的な<b>「結構です」</b>、そして<b>総額</b> {0} を最初から表示します。', yen(D_TOTAL)), run: function (a) {
        a.text('uxb3-d-no', '結構です'); a.rm('uxb3-d-no', 'uxb3-shame');
        a.text('uxb3-d-pr', yen(D_TOTAL) + ' / 月（手数料込み）'); a.add('uxb3-d-bill', 'uxb-off');
        a.rm('uxb3-d-f2 uxb3-d-f3', 'uxb-dim'); a.add('uxb3-d-f2 uxb3-d-f3', 'uxb-on');
      }, wait: 3800 },
      { line: dN.at('h4', 'k1'), say: '「はい」は<b>勝ち取る</b>もの。決してだまし取らないこと。', run: function (a) {
        a.show('uxb3-d-moral');
      }, wait: 3200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ux-accessibility': {
      facts: [
        ['WCAG', 'W3C による Web コンテンツ・アクセシビリティ・ガイドライン。バージョン 2.2 は2023年に W3C 勧告になった'],
        ['レベル', 'A、AA、AAA。法律や契約では通常 AA が目標'],
        ['コントラスト（AA）', '通常の文字は 4.5:1、大きな文字と、操作部品・図の重要な部分は 3:1'],
        ['テキストの名前', 'スクリーンリーダーが操作部品について読み上げるアクセシブルな名前。ラベルや aria-label などから決まる'],
        ['日本', 'JIS X 8341-3:2016 は Web アクセシビリティの日本の規格で、WCAG 2.0 と一致している']
      ],
      pitfalls: [
        'プレースホルダーだけをラベルにすること。入力を始めた瞬間に消えてしまう。',
        '「見た目が悪い」という理由でフォーカスの枠線を消すこと。',
        '自動チェッカーだけに頼ること。ツールは問題の一部しか見つけられないので、キーボードとスクリーンリーダーでも試す。'
      ],
      uses: [
        '公共機関や大企業のサイト。法律や契約でアクセシビリティが求められることが多い。',
        'あらゆる製品。高齢化、一時的なけが、強い日差しなど、多くの利用者に関わる。'
      ],
      interview: [
        { q: 'フォームのアクセシビリティで、最初に何を確認しますか？', a: '見えるラベル、4.5:1 以上の文字コントラスト、色だけでなく言葉で伝えるエラー、論理的な Tab 順序と見えるフォーカスリング、アイコンボタンのテキストの名前です。そのうえで、キーボードだけ、そしてスクリーンリーダーで実際に試します。' }
      ]
    },
    'ux-metrics': {
      facts: [
        ['成功率', '助けなしでタスクを完了した参加者の割合'],
        ['タスク時間', '少数の遅い回に偏りやすいので、平均より中央値（または幾何平均）が安全'],
        ['SUS', 'システムユーザビリティスケール：10項目、回答は1〜5、スコアは0〜100。1986年に John Brooke が作成'],
        ['SUS の平均', '大規模な調査では平均は約68。スコアはパーセントではない'],
        ['UMUX-Lite', '10項目では多すぎるときに使う、2項目の短いアンケート']
      ],
      pitfalls: [
        'SUS スコア85を「85%使いやすい」と報告すること。スコアであってパーセントではない。',
        '各バージョン5人ずつの結果から「有意な改善」と主張すること。',
        'ラウンドごとにタスクを変えてしまい、前後を比較できなくなること。'
      ],
      uses: [
        '同じタスクでのリデザイン前後の比較。',
        '同じアンケートで、製品をリリースごとに追跡すること。'
      ],
      interview: [
        { q: 'SUS はどう採点しますか？', a: '奇数項目は回答から1を引き、偶数項目は5から回答を引きます。10個の結果を足して2.5を掛けると0〜100のスコアになります。約68が一般的な平均です。' }
      ]
    },
    'ux-dark-patterns': {
      facts: [
        ['ディセプティブパターン', '利用者をだましたり圧力をかけたりして、意図しない行動をさせるデザイン（ダークパターンとも呼ばれる。2010年に Harry Brignull が名付けた）'],
        ['コンファームシェイミング', '断る利用者に恥ずかしさを感じさせる文言'],
        ['ドリッププライシング', '最初に安い価格を見せ、手続きの途中で手数料を足していく手法'],
        ['規制', '多くの地域（例：EU、米国、日本）の消費者保護当局が、こうした手法についてルールや指針を出している。自分の市場については公式情報を確認すること']
      ],
      pitfalls: [
        '苦情や解約率を追わずに、短期の指標が上がったからとトリックを擁護すること。',
        '公正かどうかを考えずに競合のパターンをまねること。',
        '「解約」は技術的には可能でも、見つけられないようにすること。'
      ],
      uses: [
        '公開前に、サブスクリプション・同意・購入のフローを見直すこと。',
        '「やめるのは始めるのと同じくらい簡単に」といったチームのデザイン原則を書くこと。'
      ],
      interview: [
        { q: '上司から、リストを増やすためにメルマガのチェックを最初から入れるよう頼まれました。どうしますか？', a: 'リスク（望まないメール、苦情、配信停止、法的な問題の可能性）を説明し、はっきりした特典と未チェックのボックスといった公正な代案を提案します。そしてリストの数だけでなく、実際に読んでくれる購読者数を測ることを申し出ます。' }
      ]
    }
  });
})();
