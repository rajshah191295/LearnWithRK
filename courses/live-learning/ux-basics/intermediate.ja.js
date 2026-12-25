/* UX Design Basics track: Intermediate lessons (level 'mid'): usability heuristics, wireframes and
 * hierarchy, simple usability testing. Same conventions as core.js (notes keys, cumulative steps,
 * checked data, uxb prefix; level styles in intermediate.css).
 * People, companies and figures are fictional examples. */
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

  /* ======================= 4. Usability Heuristics ======================= */
  var hN = notes('ux-heuristics', [
    ['t', '# ユーザビリティのヒューリスティック'],
    ['i', '画面を素早く評価するための経験則'],
    ['b0', ''],
    ['h1', '# Nielsen の10のヒューリスティック（短い名前）'],
    ['l1', '- 1 システム状態の可視性'],
    ['l2', '- 2 現実世界との一致'],
    ['l3', '- 3 ユーザーの主導権と自由'],
    ['l4', '- 4 一貫性と標準'],
    ['l5', '- 5 エラーの防止'],
    ['l6', '- 6 記憶より認識'],
    ['l7', '- 7 柔軟性と効率'],
    ['l8', '- 8 ミニマルなデザイン'],
    ['l9', '- 9 エラーからの回復を助ける'],
    ['l10', '- 10 ヘルプとドキュメント'],
    ['b1', ''],
    ['h2', '# 評価の進め方'],
    ['r1', '- 3〜5人の評価者が、まず1人ずつ'],
    ['r2', '- 問題、ルール、場所を記録'],
    ['r3', '- 重大度を0〜4で評価し、リストを統合'],
    ['b2', ''],
    ['h3', '# まとめ'],
    ['k1', '- ヒューリスティックはありそうな問題を見つけ、利用者がそれを確かめる']
  ]);
  var H_RULES = ['システム状態の可視性', '現実世界との一致', 'ユーザーの主導権と自由', '一貫性と標準', 'エラーの防止',
    '記憶より認識', '柔軟性と効率', 'ミニマルなデザイン', 'エラーへの対処を助ける', 'ヘルプとドキュメント'];
  /* findings: [text, heuristic number, severity 0-4] */
  var H_FIND = [
    ['今どのステップか分からない', 1, 2],
    ['日付を YYYYMMDD で入力させる', 5, 3],
    ['「Error 402」では意味が分からない', 9, 3],
    ['クーポンコードを覚えておく必要がある', 6, 2],
    ['戻るとカートが空になる', 3, 4],
    ['「支払う」に反応がなく2回押してしまう', 1, 4]
  ];
  var H_HIGH = H_FIND.filter(function (p) { return p[2] >= 3; }).length;
  var H_ORDER = H_FIND.map(function (p, k) { return k; }).sort(function (x, y) { return H_FIND[y][2] - H_FIND[x][2] || x - y; });
  if (H_RULES.length !== 10 || H_FIND.length !== 6 || H_HIGH !== 4 || H_ORDER.join('') !== '451203') throw new Error('ux-heuristics: data drifted');
  var hRow = function (k, slot) {
    var p = H_FIND[k];
    return I('uxb2-h-f' + k, 270, 52 + slot * 44, '<span class="uxb-pin uxb2-in">' + (k + 1) + '</span><span class="uxb2-ft">' + p[0] + '</span>' +
      '<b class="uxb2-hn">H' + p[1] + '</b><b class="uxb2-sv uxb2-s' + p[2] + ' uxb-off" id="uxb2-h-s' + k + '">' + p[2] + '</b>', { w: 274, cls: 'uxb2-find hidden' });
  };
  var hPin = function (k, top) { return '<span class="uxb-pin uxb2-pp hidden" id="uxb2-h-p' + k + '" style="top:' + top + 'px">' + (k + 1) + '</span>'; };
  S.push({
    level: 'mid', id: 'ux-heuristics', title: 'ユーザビリティのヒューリスティック', pillar: '評価', file: 'heuristics.md',
    tag: '画面を<b>10の経験則</b>に照らして確認し、各問題の<b>重大度</b>を評価して、最も悪いものから直します。',
    code: hN.code,
    html:
      I('uxb2-h-ph', 24, 20, hPin(0, 2) + '<div class="uxb-ph-t">さくらマート · お会計</div>' +
        '<div class="uxb-ph-l">お届け日</div><div class="uxb-ph-in" id="uxb2-h-in0">YYYYMMDD</div>' + hPin(1, 60) +
        '<div class="uxb-ph-msg" id="uxb2-h-msg">Error 402</div>' + hPin(2, 88) +
        '<div class="uxb-ph-l">クーポンコード</div><div class="uxb-ph-in" id="uxb2-h-in1">前のページのコード</div>' + hPin(3, 132) +
        '<div class="uxb-ph-btn uxb-ghost" id="uxb2-h-back">‹ 戻る（カートは空になります）</div>' + hPin(4, 172) +
        '<div class="uxb-ph-btn" id="uxb2-h-pay">¥3,480 を支払う</div>' + hPin(5, 206), { w: 220, cls: 'uxb-phone uxb2-ph hidden' }) +
      I('uxb2-h-fhd', 270, 20, '発見事項', { w: 274, cls: 'uxb2-lbl hidden' }) +
      H_FIND.map(function (p, k) { return hRow(k, k); }).join('') +
      I('uxb2-h-rules', 560, 20, '<div class="hd">10のヒューリスティック</div>' + H_RULES.map(function (r, k) {
        return '<div class="uxb2-rule" id="uxb2-h-r' + (k + 1) + '"><b>' + (k + 1) + '</b>' + r + '</div>';
      }).join(''), { w: 222, cls: 'card purple hidden' }) +
      I('uxb2-h-scale', 24, 340, '<b>重大度</b> <span class="uxb2-sv uxb2-s0">0</span> なし <span class="uxb2-sv uxb2-s1">1</span> 見た目 ' +
        '<span class="uxb2-sv uxb2-s2">2</span> 軽微 <span class="uxb2-sv uxb2-s3">3</span> 重大 <span class="uxb2-sv uxb2-s4">4</span> 致命的', { w: 520, cls: 'uxb2-scale hidden' }) +
      I('uxb2-h-team', 560, 300, '<div class="hd">評価者3人</div><div class="uxb-cap">それぞれが違う問題を見つけます。統合すると、リストはずっと長くなります。</div>', { w: 222, cls: 'card blue hidden' }) +
      moral('uxb2-h-moral', 'ヒューリスティックはありそうな問題を素早く見つけ、利用者がそれを確かめる'),
    steps: [
      { line: hN.at('t', 'i'), say: 'あるお店のお会計画面で、購入者が離脱しています。ユーザーテストの前に、<b>ヒューリスティック評価</b>で既知のルールに照らして1時間以内に確認します。', run: function (a) {
        a.show('uxb2-h-ph'); a.flash('uxb2-h-ph');
      }, wait: 3400 },
      { line: hN.at('h1', 'l1', 'l5', 'l9'), say: 'Jakob Nielsen の<b>10のユーザビリティ・ヒューリスティック</b>は最も有名なリストです。ピクセル単位のチェックリストではなく、幅広いルールです。', run: function (a) {
        a.show('uxb2-h-rules'); a.flash('uxb2-h-rules');
      }, wait: 3600 },
      { line: hN.at('l1', 'r2'), say: 'ルール1、<b>システム状態の可視性</b>：ステップ表示がなく、「支払う」を押しても反応がないので、2回押されてしまいます。', run: function (a) {
        a.show('uxb2-h-fhd uxb2-h-p0 uxb2-h-p5 uxb2-h-f0 uxb2-h-f5'); a.add('uxb2-h-r1', 'uxb2-hit'); a.flash('uxb2-h-p0 uxb2-h-p5');
      }, wait: 3800 },
      { line: hN.at('l5', 'l9'), say: 'ルール5、<b>エラーの防止</b>：「YYYYMMDD」の入力は間違いを招きます。日付ピッカーなら防げます。ルール9：「Error 402」では何をすればよいか分かりません。', run: function (a) {
        a.show('uxb2-h-p1 uxb2-h-p2 uxb2-h-f1 uxb2-h-f2'); a.add('uxb2-h-r5 uxb2-h-r9', 'uxb2-hit'); a.add('uxb2-h-in0', 'uxb-err');
        a.flash('uxb2-h-p1 uxb2-h-p2');
      }, wait: 4000 },
      { line: hN.at('l6', 'l3'), say: 'ルール6、<b>記憶より認識</b>：前のページのコードを覚えておく必要があります。ルール3：「戻る」でカートが空になり、安全な逃げ道がありません。', run: function (a) {
        a.show('uxb2-h-p3 uxb2-h-p4 uxb2-h-f3 uxb2-h-f4'); a.add('uxb2-h-r6 uxb2-h-r3', 'uxb2-hit'); a.flash('uxb2-h-p3 uxb2-h-p4');
      }, wait: 4000 },
      { line: hN.at('r3'), say: f('各問題を<b>0〜4</b>で評価します。頻度、深刻さ、回避の難しさです。{1}件中{0}件が重大以上です。', H_HIGH, H_FIND.length), run: function (a) {
        a.show('uxb2-h-scale'); H_FIND.forEach(function (p, k) { a.rm('uxb2-h-s' + k, 'uxb-off'); }); a.flash('uxb2-h-scale');
      }, wait: 3800 },
      { line: hN.at('r3'), say: '重大度で並べ替えます。2つの<b>致命的</b>な問題（カートと二重タップ）が修正リストの先頭です。', run: function (a) {
        H_ORDER.forEach(function (k, slot) { a.move('uxb2-h-f' + k, 270, 52 + slot * 44); });
        a.add('uxb2-h-f4 uxb2-h-f5', 'uxb2-top');
      }, wait: 3600 },
      { line: hN.at('r1'), say: '1人の評価者は多くの問題を見落とします。<b>3〜5人の評価者</b>がまず1人ずつ評価し、その後リストを統合します。', run: function (a) {
        a.show('uxb2-h-team'); a.flash('uxb2-h-team');
      }, wait: 3600 },
      { line: hN.at('h3', 'k1'), say: 'ヒューリスティックは<b>ありそうな</b>問題を素早く見つけます。実際の利用者でのテストがそれを確かめます。', run: function (a) {
        a.show('uxb2-h-moral');
      }, wait: 3200 }
    ]
  });

  /* ======================= 5. Wireframes and Hierarchy ======================= */
  var gN = notes('ux-wireframes', [
    ['t', '# ワイヤーフレームと階層'],
    ['i', 'ワイヤーフレームは、装飾を除いたレイアウト'],
    ['b0', ''],
    ['h1', '# 忠実度のはしご'],
    ['f1', '- スケッチ → ワイヤーフレーム → モックアップ → プロトタイプ'],
    ['f2', '- アイデアが変わるうちは粗いままで'],
    ['b1', ''],
    ['h2', '# わかりやすくする'],
    ['c1', '- ダミー文ではなく実際のコンテンツを使う'],
    ['c2', '- 関係するものをまとめる（近接）'],
    ['c3', '- 大きさとコントラストで重要度を示す'],
    ['c4', '- 1画面に主要なアクションは1つ'],
    ['c5', '- 詳細は必要なときに表示'],
    ['b2', ''],
    ['h3', '# 目を細めるテスト'],
    ['s1', '- 目を細めても、主要なアクションは目立つか？'],
    ['b3', ''],
    ['h4', '# まとめ'],
    ['k1', '- 階層が、どこを最初に見るかを教える']
  ]);
  /* blocks: [placeholder, real content, messy [x, y], clean [x, y, w, h]] */
  var G_B = [
    ['テキスト', '京都 町家ステイ', [56, 44], [56, 40, 218, 30]],
    ['画像', '［家の写真］', [130, 44], [56, 76, 218, 70]],
    ['テキスト', '¥18,000 / 泊', [204, 44], [56, 152, 104, 30]],
    ['テキスト', '★ 4.6 · 口コミ212件', [56, 108], [166, 152, 108, 30]],
    ['入力欄', 'チェックイン · チェックアウト', [130, 108], [64, 204, 202, 30]],
    ['入力欄', '大人2名', [204, 108], [64, 240, 202, 30]],
    ['ボタン', '今すぐ予約', [56, 172], [56, 288, 218, 36]],
    ['ボタン', 'あとで見る', [130, 172], [56, 330, 218, 28]],
    ['テキスト', 'キャンセルポリシー', [204, 172], [56, 362, 218, 18]]
  ];
  var G_RULES = ['実際のコンテンツ', '関係するものをまとめる', '大きさで重要度を示す', '主要なアクションは1つ', '詳細は必要なときに'];
  if (G_B.length !== 9 || G_RULES.length !== 5) throw new Error('ux-wireframes: data drifted');
  G_B.forEach(function (b) { if (b[3][0] + b[3][2] > 280 || b[3][1] + b[3][3] > 384) throw new Error('ux-wireframes: block off the phone'); });
  S.push({
    level: 'mid', id: 'ux-wireframes', title: 'ワイヤーフレームと階層', pillar: 'レイアウト', file: 'wireframes.md',
    tag: '画面をグレーの箱で配置し、<b>グループ化</b>、<b>大きさ</b>、<b>1つの主要なアクション</b>で視線を導きます。',
    code: gN.code,
    html:
      I('uxb2-g-ph', 40, 16, '', { w: 250, h: 374, cls: 'uxb-phone hidden' }) +
      I('uxb2-g-grp', 56, 196, '', { w: 218, h: 82, cls: 'uxb2-grp hidden' }) +
      G_B.map(function (b, k) {
        return I('uxb2-g-b' + k, b[2][0], b[2][1], '<span id="uxb2-g-t' + k + '">' + b[0] + '</span>', { w: 68, h: 56, cls: 'uxb2-blk hidden' });
      }).join('') +
      I('uxb2-g-lad', 316, 20, '<div class="hd">忠実度のはしご</div><div class="uxb2-lad">' +
        ['スケッチ', 'ワイヤーフレーム', 'モックアップ', 'プロトタイプ'].map(function (s, k) { return '<span class="chip' + (k === 1 ? ' blue' : '') + '" id="uxb2-g-l' + k + '">' + s + '</span>'; }).join('<i>→</i>') +
        '</div><div class="uxb-cap">粗いほど変更が速い。アイデアが動くうちは低い段階で。</div>', { w: 464, cls: 'card gray hidden' }) +
      I('uxb2-g-rules', 316, 128, '<div class="hd">わかりやすいレイアウト</div>' + G_RULES.map(function (r, k) {
        return '<div class="uxb-row uxb-dim" id="uxb2-g-r' + k + '"><span>' + r + '</span><b>✓</b></div>';
      }).join(''), { w: 250, cls: 'card green hidden' }) +
      I('uxb2-g-sq', 584, 128, '<div class="hd">目を細めるテスト</div><div class="uxb-cap" id="uxb2-g-sqt">画面をぼかすと、何が目立ちますか？</div>', { w: 196, cls: 'card amber hidden' }) +
      I('uxb2-g-more', 584, 250, '<div class="hd">もっと見る</div><div class="uxb-cap">ポリシー全文と全口コミはタップで開くので、最初の表示は短く保てます。</div>', { w: 196, cls: 'card purple hidden' }) +
      moral('uxb2-g-moral', '階層が、どこを最初に見るかを教える'),
    steps: [
      { line: gN.at('t', 'i', 'h1', 'f1'), say: '<b>ワイヤーフレーム</b>は、グレーの箱で表した画面です。レイアウトとコンテンツだけで、色やフォントはまだありません。<b>忠実度のはしご</b>の低い段にあります。', run: function (a) {
        a.show('uxb2-g-lad'); a.flash('uxb2-g-l1');
      }, wait: 3600 },
      { line: gN.at('f2'), say: '民泊ページの最初のワイヤーフレームです。9つの箱がすべて<b>同じ大きさ</b>で、どこから見ればよいか分かりません。', run: function (a) {
        a.show('uxb2-g-ph'); G_B.forEach(function (b, k) { a.later(90 * k, function () { a.show('uxb2-g-b' + k); }); });
      }, wait: 3600 },
      { line: gN.at('h2', 'c1'), say: '<b>実際のコンテンツ</b>を入れます。「¥18,000 / 泊」や「大人2名」で本当の長さと問題が見えます。ダミー文はそれを隠してしまいます。', run: function (a) {
        a.show('uxb2-g-rules'); a.rm('uxb2-g-r0', 'uxb-dim'); a.add('uxb2-g-r0', 'uxb-on');
        G_B.forEach(function (b, k) { a.text('uxb2-g-t' + k, b[1]); });
      }, wait: 3600 },
      { line: gN.at('c2'), say: '関係するものをまとめます。日付と人数を<b>1つの箱</b>に入れ、互いに近く、ほかから離して置きます。これが<b>近接</b>です。', run: function (a) {
        G_B.forEach(function (b, k) { var c = b[3]; a.move('uxb2-g-b' + k, c[0], c[1]); a.css('uxb2-g-b' + k, 'width', c[2] + 'px'); a.css('uxb2-g-b' + k, 'height', c[3] + 'px'); });
        a.show('uxb2-g-grp'); a.rm('uxb2-g-r1', 'uxb-dim'); a.add('uxb2-g-r1', 'uxb-on');
      }, wait: 3800 },
      { line: gN.at('c3'), say: '<b>大きさとコントラスト</b>を使います。名前は見出しになり、写真は広くなります。重要なものは重要に見えるように。', run: function (a) {
        a.add('uxb2-g-b0', 'uxb2-h1'); a.add('uxb2-g-b1', 'uxb2-img'); a.rm('uxb2-g-r2', 'uxb-dim'); a.add('uxb2-g-r2', 'uxb-on');
      }, wait: 3600 },
      { line: gN.at('c4'), say: '<b>主要なアクションは1つ</b>：「今すぐ予約」は塗りつぶしで全幅。「あとで見る」は控えめな枠線ボタンなので、競い合いません。', run: function (a) {
        a.add('uxb2-g-b6', 'uxb2-pri'); a.add('uxb2-g-b7', 'uxb2-sec'); a.rm('uxb2-g-r3', 'uxb-dim'); a.add('uxb2-g-r3', 'uxb-on'); a.flash('uxb2-g-b6');
      }, wait: 3800 },
      { line: gN.at('h3', 's1'), say: '<b>目を細めるテスト</b>：画面をぼかします。主要なアクションがまだ目立てば、階層はうまく働いています。', run: function (a) {
        a.show('uxb2-g-sq'); a.add('uxb2-g-ph', 'uxb2-blur');
        G_B.forEach(function (b, k) { if (k !== 6) a.add('uxb2-g-b' + k, 'uxb2-blur'); });
        a.text('uxb2-g-sqt', '目立つのは「今すぐ予約」だけ。合格。');
      }, wait: 3800 },
      { line: gN.at('c5'), say: '詳細は<b>必要なときに</b>表示します。ポリシー全文と全口コミはタップで開くので、最初の表示は短く保てます。', run: function (a) {
        a.rm('uxb2-g-ph', 'uxb2-blur'); G_B.forEach(function (b, k) { a.rm('uxb2-g-b' + k, 'uxb2-blur'); });
        a.show('uxb2-g-more'); a.rm('uxb2-g-r4', 'uxb-dim'); a.add('uxb2-g-r4', 'uxb-on'); a.add('uxb2-g-b8', 'uxb2-link');
      }, wait: 3600 },
      { line: gN.at('h4', 'k1'), say: '<b>階層</b>が、どこを最初に見るかを利用者に教えます。', run: function (a) {
        a.show('uxb2-g-moral');
      }, wait: 3200 }
    ]
  });

  /* ======================= 6. Simple Usability Testing ======================= */
  var uN = notes('ux-usability-test', [
    ['t', '# シンプルなユーザビリティテスト'],
    ['i', '実際の人が実際のタスクを試す様子を観察する'],
    ['b0', ''],
    ['h1', '# 準備'],
    ['s1', '- 役割：参加者、進行役、記録係'],
    ['s2', '- タスクはボタン名ではなく実際の状況で'],
    ['b1', ''],
    ['h2', '# セッション中'],
    ['d1', '- 考えていることを声に出してもらう'],
    ['d2', '- 助けない、誘導しない。「何を期待しますか？」と聞く'],
    ['b2', ''],
    ['h3', '# 結果'],
    ['r1', '- タスク成功：誰が各タスクを完了したか'],
    ['r2', '- どこで、なぜつまずいたかを記録'],
    ['b3', ''],
    ['h4', '# 何人に？'],
    ['n1', '- 1ラウンド約5人で、大きな問題の多くが見つかる'],
    ['n2', '- 大きな1回より、小さなラウンドを何回も'],
    ['b4', ''],
    ['h5', '# まとめ'],
    ['k1', '- 聞くより観察。小さく、何度もテストする']
  ]);
  /* results[task][participant]: 1 = finished without help */
  var U_RES = [[1, 1, 1, 1, 1], [0, 1, 0, 0, 1], [1, 1, 1, 0, 1], [1, 0, 1, 1, 0]];
  var U_TASKS = ['店を探す', '金曜19時を予約', 'メモを追加', '予約を取り消す'];
  var U_OK = U_RES.map(function (r) { return r.reduce(function (s, v) { return s + v; }, 0); });
  var U_SUM = U_OK.reduce(function (s, v) { return s + v; }, 0), U_CELLS = U_RES.length * U_RES[0].length;
  /* share of problems found by n users, if each user finds L of them (Nielsen & Landauer's model) */
  var U_L = 0.31, U_FOUND = [1, 2, 3, 4, 5].map(function (n) { return Math.round((1 - Math.pow(1 - U_L, n)) * 100); });
  if (U_OK.join(',') !== '5,2,4,3' || U_SUM !== 14 || U_CELLS !== 20 || pct(U_SUM, U_CELLS) !== 70 || U_FOUND.join(',') !== '31,52,67,77,84') throw new Error('ux-usability-test: data drifted');
  S.push({
    level: 'mid', id: 'ux-usability-test', title: 'シンプルなユーザビリティテスト', pillar: 'テスト', file: 'usability-test.md',
    tag: '<b>5人</b>に実際のタスクを試してもらい、考えを声に出す様子を観察し、成功した人を数えます。ラボは不要です。',
    code: uN.code,
    html:
      fig('uxb2-u-p', 30, 16, '芽衣', '参加者', 'blue hidden') +
      fig('uxb2-u-f', 140, 16, '空', '進行役', 'purple hidden') +
      fig('uxb2-u-o', 250, 16, '純', '記録係', 'gray hidden') +
      I('uxb2-u-task', 20, 114, '<div class="hd">タスクカード</div>金曜の19時に友人3人と夕食の約束があります。お店の席を予約してください。', { w: 336, cls: 'card amber hidden' }) +
      I('uxb2-u-say', 20, 206, '「うーん…このページで時間を選べると思ったのに。」', { w: 336, cls: 'uxb-bub blue hidden' }) +
      I('uxb2-u-bad', 20, 258, '✗「時計のアイコンを押せばいいですよ。」', { w: 160, cls: 'uxb-tag red hidden' }) +
      I('uxb2-u-good', 190, 258, '✓「そこで何を期待しましたか？」', { w: 166, cls: 'uxb-tag green hidden' }) +
      I('uxb2-u-loop', 20, 314, '<span class="chip blue">5人でテスト</span><i>→</i><span class="chip amber">修正</span><i>→</i><span class="chip green">もう一度5人で</span>', { w: 336, cls: 'uxb2-loop hidden' }) +
      I('uxb2-u-grid', 376, 16, '<div class="hd">完了したのは？（5人）</div>' + U_TASKS.map(function (t, r) {
        return '<div class="uxb2-gr" id="uxb2-u-r' + r + '"><span>' + t + '</span>' + U_RES[r].map(function (v, c) {
          return '<i class="uxb2-cell" id="uxb2-u-c' + r + c + '">' + (v ? '✓' : '✗') + '</i>';
        }).join('') + '<b>' + U_OK[r] + '/5</b></div>';
      }).join('') + '<div class="uxb-cap" id="uxb2-u-tot">' + f('合計：{1}回中{0}回 = {2}%', U_SUM, U_CELLS, pct(U_SUM, U_CELLS)) + '</div>', { w: 404, cls: 'card gray hidden' }) +
      I('uxb2-u-curve', 376, 214, '<div class="hd">見つかった問題</div>' + U_FOUND.map(function (v, k) {
        return '<div class="uxb-brow" id="uxb2-u-k' + k + '"><span>' + (k ? f('{0}人', k + 1) : '1人') + '</span><div class="uxb-track"><i class="uxb-fill" id="uxb2-u-b' + k + '"></i></div><b>' + v + '%</b></div>';
      }).join(''), { w: 404, cls: 'card blue hidden' }) +
      moral('uxb2-u-moral', '聞くより観察。小さく、何度もテストする'),
    steps: [
      { line: uN.at('t', 'i', 'h1', 's1'), say: 'レストラン予約アプリを<b>3つの役割</b>でテストします。芽衣さんがアプリを試し、空さんが進行し、純さんが記録します。', run: function (a) {
        a.show('uxb2-u-p uxb2-u-f uxb2-u-o');
      }, wait: 3400 },
      { line: uN.at('s2'), say: '<b>タスクカード</b>は実際の状況を説明します。「予約ボタンを使って」とは決して書かないので、答えを教えてしまいません。', run: function (a) {
        a.show('uxb2-u-task'); a.flash('uxb2-u-task');
      }, wait: 3600 },
      { line: uN.at('h2', 'd1'), say: '芽衣さんは作業しながら<b>考えを声に出します</b>。その言葉から、何を期待し、デザインがどこでそれを裏切るかが分かります。', run: function (a) {
        a.show('uxb2-u-say'); a.flash('uxb2-u-say');
      }, wait: 3600 },
      { line: uN.at('d2'), say: '空さんは<b>誘導してはいけません</b>。「時計のアイコンを押して」と言えば問題が隠れます。中立的な質問なら問題が見えたままです。', run: function (a) {
        a.show('uxb2-u-bad uxb2-u-good'); a.add('uxb2-u-bad', 'uxb2-strike'); a.flash('uxb2-u-good');
      }, wait: 3800 },
      { line: uN.at('h3', 'r1'), say: '5人がそれぞれ4つのタスクを試します。純さんは<b>助けなしで完了した</b>人に印を付けます。', run: function (a) {
        a.show('uxb2-u-grid'); a.hide('uxb2-u-tot');
        U_RES.forEach(function (row, r) { row.forEach(function (v, c) { a.add('uxb2-u-c' + r + c, v ? 'uxb2-ok' : 'uxb2-no'); }); });
      }, wait: 3600 },
      { line: uN.at('r1', 'r2'), say: f('全体で{1}回中{0}回が成功、<b>{2}%</b>です。金曜の予約が最も失敗し、成功は<b>5人中{3}人</b>だけ。ここを深掘りします。', U_SUM, U_CELLS, pct(U_SUM, U_CELLS), U_OK[1]), run: function (a) {
        a.show('uxb2-u-tot'); a.add('uxb2-u-r1', 'uxb2-worst'); a.flash('uxb2-u-r1');
      }, wait: 4000 },
      { line: uN.at('h4', 'n1'), say: f('なぜ5人？1人が問題の約{0}%を見つけるとすると、5人合わせて約<b>{1}%</b>が見つかります（Nielsen と Landauer のモデル）。', Math.round(U_L * 100), U_FOUND[4]), run: function (a) {
        a.show('uxb2-u-curve');
        U_FOUND.forEach(function (v, k) { a.later(150 * k, function () { a.css('uxb2-u-b' + k, 'width', v + '%'); }); });
      }, wait: 4200 },
      { line: uN.at('n2'), say: '1人増えるごとに得られるものは減ります。だから5人でテストし、<b>修正</b>し、また5人でテストします。小さなラウンドの方が、大きな1回より多く見つかります。', run: function (a) {
        a.show('uxb2-u-loop'); a.flash('uxb2-u-loop');
      }, wait: 3600 },
      { line: uN.at('h5', 'k1'), say: '聞くより<b>観察</b>。小さく、何度もテストしましょう。', run: function (a) {
        a.show('uxb2-u-moral');
      }, wait: 3200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ux-heuristics': {
      facts: [
        ['ヒューリスティック評価', '専門家がユーザビリティのルール一覧に照らしてインターフェースを評価する手法。1990年に Jakob Nielsen と Rolf Molich が発表した'],
        ['Nielsen の10原則', '最も有名なユーザビリティ・ヒューリスティックの一覧。1990年代初めに発表され、今も広く使われている'],
        ['重大度 0〜4', 'よく使われる尺度：0 問題なし、1 見た目のみ、2 軽微、3 重大、4 ユーザビリティ上の致命的問題'],
        ['評価者', '1人の評価者は多くの問題を見落とす。独立した3〜5人なら、はるかに多く見つかる']
      ],
      pitfalls: [
        'ヒューリスティックの指摘を証明済みとして扱うこと。利用者が確かめるまでは専門家の推測にすぎない。',
        '最初からグループで評価し、全員が一番声の大きい人に従ってしまうこと。',
        '重大度なしで見た目の問題を80件並べ、チームが重要なものではなく簡単なものから直してしまうこと。'
      ],
      uses: [
        'ユーザビリティテストの前の素早いチェック。明らかな問題で利用者が止まらないようにする。',
        'ベンダー製品や競合アプリを1日で評価するとき。'
      ],
      interview: [
        { q: 'Nielsen のヒューリスティックを3つ、例とともに挙げてください。', a: 'システム状態の可視性（アップロード中の進捗バー）、エラーの防止（自由入力ではなく日付ピッカー）、記憶より認識（覚えさせる代わりに最近の検索を表示）です。' }
      ]
    },
    'ux-wireframes': {
      facts: [
        ['ワイヤーフレーム', '画面の低忠実度のレイアウト：箱、ラベル、実際のコンテンツだけで、見た目の装飾はない'],
        ['忠実度', 'デザインが最終製品にどれだけ近いか：スケッチ、ワイヤーフレーム、モックアップ、操作できるプロトタイプ'],
        ['近接', 'ゲシュタルト原則の1つ：近くに置かれたものは1つのグループに見える'],
        ['視覚的な階層', '最も重要なものを示す、大きさ・コントラスト・位置・余白'],
        ['段階的な開示', '基本的な選択肢を先に見せ、詳細は求められたときだけ見せること']
      ],
      pitfalls: [
        'いきなり仕上がったモックアップに進み、構造ではなく色の議論になること。',
        '長い名前や価格など、本当の問題を隠すダミー文。',
        '1つの画面に、同じくらい目立つボタンが2つも3つもあること。'
      ],
      uses: [
        'ビジュアルデザインの前に、クライアントや開発者とページ構造を合意するとき。',
        '紙やクリックできるワイヤーフレームで、ナビゲーションとレイアウトを素早くテストするとき。'
      ],
      interview: [
        { q: '高忠実度のモックアップではなく、低忠実度のワイヤーフレームを使うのはどんなときですか？', a: '構造とコンテンツがまだ変わる初期の段階です。変更が安く、フィードバックが色ではなくレイアウトや流れに集まります。' }
      ]
    },
    'ux-usability-test': {
      facts: [
        ['ユーザビリティテスト', '代表的な利用者が製品で現実的なタスクを試す様子を観察すること'],
        ['思考発話（シンクアラウド）', '参加者が作業しながら考えていることを声に出す'],
        ['モデレートあり / なし', '進行役が同席する（対面またはリモート）か、利用者がテストツールで1人で行うか'],
        ['5人の利用者', 'Nielsen と Landauer のモデル：1人あたり約31%の問題が見つかるとすると、5人で約85%が見つかる（式では84%）。1つの利用者グループと似た問題を前提とする']
      ],
      pitfalls: [
        'ボタン名を出して誘導するタスク（「予約ボタンを使って」）。',
        '参加者が迷った途端に助け、問題を隠してしまうこと。',
        '製品の使い方をすでに知っている同僚だけでテストすること。',
        '5人の結果を、全顧客についての割合の主張に使うこと。'
      ],
      uses: [
        '公開前に新しいフローを確認し、修正後にもう一度確認するとき。',
        '同じタスクで自社製品と競合製品を比べるとき。'
      ],
      interview: [
        { q: 'なぜ5人だけでテストするのですか？', a: '1つの利用者グループの問題を見つけるなら、最初の数人で大きな問題の多くが見つかり、1人増えるごとに得られるものは減ります。修正を挟んで小さなラウンドを何回も行う方が良いのです。全顧客の成功率のような統計には、もっと大きなサンプルが必要です。' }
      ]
    }
  });
})();
