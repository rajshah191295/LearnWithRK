/* UI Design & Design Systems track: Advanced lessons (level 'adv'):
 * accessible components by default, theming (dark mode and brands), governance and versioning.
 * Stage is 800 x 450 px. Notes panel lines are found by fixed keys (notes() rows are [key, text]).
 * Every step paints its full end state; every number on stage comes from the fixed data below, with checks
 * (contrast ratios use the WCAG 2.x formula). People, companies and figures are fictional examples.
 * CSS: advanced.css (every class and id starts with uds3-). */
(function () {
  'use strict';
  var I = LL.item;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, id, t) { a.rm(id, TONES); if (t) a.add(id, t); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="uds3-li' + (c ? ' ' + c : '') + '">' + h + '</div>'; };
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
          if (i < 0) throw new Error('ui-design-systems adv ' + name + ': no note ' + arguments[k]);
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
  var lum = function (hex) {
    var c = [1, 3, 5].map(function (i) { return parseInt(hex.substr(i, 2), 16) / 255; })
      .map(function (v) { return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  var ratio = function (fg, bg) {
    var x = lum(fg), y = lum(bg);
    return Math.round(100 * (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)) / 100;
  };

  var S = [];

  /* ======================= 7. Accessible components ======================= */
  var N7 = notes('a11y', [
    ['h', '# コンポーネントにアクセシビリティを組み込む'],
    ['once', 'コンポーネントで一度直す → すべての画面で直る'],
    ['', ''],
    ['kb', '# キーボード'],
    ['tab', '- Tab で操作部品を論理的な順に移動する'],
    ['ring', '- フォーカスは常に見える（コントラスト 3:1 のリング）'],
    ['dialog', '- ダイアログ：フォーカスが中に入り、中に留まり、Esc で閉じ、元に戻る'],
    ['', ''],
    ['names', '# 名前とメッセージ'],
    ['label', '- すべての入力欄に、見えるラベルを関連付ける'],
    ['icon', '- アイコンだけのボタンにも名前を付ける：aria-label="Close"'],
    ['err', '- エラー：テキスト＋アイコンで、入力欄に関連付ける'],
    ['', ''],
    ['native', '# ネイティブ要素を優先'],
    ['native1', '本物の <button> なら、フォーカス・Enter・Space が最初から使える'],
    ['', ''],
    ['test', '# テスト'],
    ['test1', '自動チェック＋キーボード操作の確認＋スクリーンリーダー'],
    ['', ''],
    ['take', '# まとめ'],
    ['take1', '最初からアクセシブルにすれば、どのチームも手間なく恩恵を受ける']
  ]);
  /* where each component is used (screens) */
  var A_USES = [['Button', 120], ['Input', 85], ['Dialog', 14]];
  var A_TOTAL = sum(A_USES.map(function (u) { return u[1]; }));
  if (A_TOTAL !== 219) throw new Error('a11y: data');
  /* dialog parts: [id suffix, x, y, w, h] ; focusable order: close, input, cancel, delete */
  var DX = 50, DY = 52;
  var A_F = [[352, 14, 30, 30], [24, 150, 330, 38], [154, 222, 96, 38], [262, 222, 116, 38]].map(function (r) { return [DX + r[0], DY + r[1], r[2], r[3]]; });
  var A_BADGE = ids('uds3-a-n', 4);
  var A_ALL = A_BADGE.concat(['uds3-a-dlg', 'uds3-a-x', 'uds3-a-in', 'uds3-a-c', 'uds3-a-d', 'uds3-a-ring', 'uds3-a-side', 'uds3-a-err', 'uds3-a-page',
    'uds3-a-trig', 'uds3-a-bad', 'uds3-a-good', 'uds3-a-uses', 'uds3-a-moral']);
  var DLG = 'uds3-a-dlg uds3-a-x uds3-a-in uds3-a-c uds3-a-d';
  var ring = function (a, k) {
    var r = A_F[k];
    a.move('uds3-a-ring', r[0] - 5, r[1] - 5);
    a.css('uds3-a-ring', 'width', (r[2] + 10) + 'px');
    a.css('uds3-a-ring', 'height', (r[3] + 10) + 'px');
  };
  S.push({
    level: 'adv', id: 'uids-a11y', title: '最初からアクセシブルなコンポーネント', pillar: 'アクセシビリティ', file: 'a11y.md',
    tag: 'キーボード・フォーカス・名前・エラーを<b>コンポーネントに組み込めば</b>、すべての画面がそれを受け継ぎます。',
    code: N7.code,
    html:
      I('uds3-a-page', 30, 30, '<i></i><i></i><i></i>', { w: 420, h: 352, cls: 'uds3-page hidden' }) +
      I('uds3-a-dlg', DX, DY, '<b>プロジェクトを削除しますか？</b><p>48 個のファイルがすべて削除されます。確認のためプロジェクト名を入力してください。</p><label>プロジェクト名</label>', { w: 400, h: 280, cls: 'uds3-dlg hidden' }) +
      I('uds3-a-x', A_F[0][0], A_F[0][1], '×', { w: A_F[0][2], h: A_F[0][3], cls: 'uds3-x hidden' }) +
      I('uds3-a-in', A_F[1][0], A_F[1][1], 'sakura-site', { w: A_F[1][2], h: A_F[1][3], cls: 'uds3-in hidden' }) +
      I('uds3-a-c', A_F[2][0], A_F[2][1], 'キャンセル', { w: A_F[2][2], h: A_F[2][3], cls: 'uds3-btn uds3-sec hidden' }) +
      I('uds3-a-d', A_F[3][0], A_F[3][1], '削除', { w: A_F[3][2], h: A_F[3][3], cls: 'uds3-btn uds3-dan hidden' }) +
      I('uds3-a-err', A_F[1][0], A_F[1][1] + 42, '⚠ 名前が一致しません。つづりを確認してください。', { w: 340, cls: 'uds3-err hidden' }) +
      A_F.map(function (r, k) { return I(A_BADGE[k], r[0] - 12, r[1] - 12, String(k + 1), { w: 22, h: 22, cls: 'uds3-badge hidden' }); }).join('') +
      I('uds3-a-ring', A_F[0][0] - 5, A_F[0][1] - 5, '', { w: 40, h: 40, cls: 'uds3-ring hidden' }) +
      I('uds3-a-trig', 60, 340, 'プロジェクトを削除…', { w: 150, h: 34, cls: 'uds3-btn uds3-sec hidden' }) +
      I('uds3-a-side', 480, 52, '', { w: 300, cls: 'card blue uds3-side hidden' }) +
      I('uds3-a-uses', 480, 52, hd('使われている画面') + A_USES.map(function (u) { return '<div class="uds3-use"><b>' + u[0] + '</b><span>' + u[1] + ' 画面</span></div>'; }).join('') +
        '<div class="uds3-use uds3-tot"><b>合計</b><span>' + A_TOTAL + ' 画面</span></div>', { w: 300, cls: 'card green hidden' }) +
      I('uds3-a-bad', 40, 80, hd('✗ ボタンに見えるだけの div') + '<code>&lt;div class="btn" onclick="save()"&gt;Save&lt;/div&gt;</code>' +
        '<ul><li>キーボードでフォーカスできない</li><li>Enter も Space も効かない</li><li>スクリーンリーダーが「ボタン」と読まない</li></ul>', { w: 340, cls: 'card red uds3-cmp hidden' }) +
      I('uds3-a-good', 420, 80, hd('✓ 本物のボタン') + '<code>&lt;button type="button"&gt;Save&lt;/button&gt;</code>' +
        '<ul><li>Tab でフォーカスできる</li><li>Enter と Space が効く</li><li>「保存、ボタン」と読み上げられる</li></ul>', { w: 340, cls: 'card green uds3-cmp hidden' }) +
      moral('uds3-a-moral', '最初からアクセシブルにすれば、どのチームも手間なく恩恵を受ける'),
    steps: [
      { line: N7.at('h', 'once'), say: 'Button・Input・Dialog の各コンポーネントは <b>' + A_TOTAL + ' 画面</b>で使われています。コンポーネントで一度アクセシビリティを直せば、そのすべてが良くなります。', run: function (a) {
        paint(a, A_ALL, DLG + ' uds3-a-uses');
      }, wait: 3800 },
      { line: N7.at('kb', 'tab'), say: '<b>Tab</b> キーで、読む順にフォーカスが移ります：閉じる、名前の入力欄、キャンセル、削除。', run: function (a) {
        ring(a, 0);
        a.text('uds3-a-side', hd('Tab の順序') + li('見た目の順序に合わせる：上から下、左から右。') + li('Shift + Tab で戻る。'));
        paint(a, A_ALL, DLG + ' uds3-a-ring uds3-a-side ' + A_BADGE.join(' '));
        [1, 2, 3].forEach(function (k) { a.later(k * 700, function () { ring(a, k); }); });
      }, wait: 4000 },
      { line: N7.at('ring'), say: '<b>フォーカスリング</b>は常に見えていなければなりません。3:1 以上のコントラストを持つ代わりのスタイルなしに outline を消してはいけません。', run: function (a) {
        ring(a, 1);
        a.text('uds3-a-side', hd('見えるフォーカス') + li('代わりのスタイルなしの <code>outline: none</code> は、ユーザーの現在位置を隠してしまう。', 'uds3-warn') +
          li('リングはトークンで一度だけ設計する：色・太さ・オフセット。', 'uds3-ok'));
        paint(a, A_ALL, DLG + ' uds3-a-ring uds3-a-side');
      }, wait: 3800 },
      { line: N7.at('dialog'), say: '<b>ダイアログ</b>は、開いたらフォーカスを中に移し、中に留め、<b>Esc</b> で閉じ、開いたボタンにフォーカスを戻します。', run: function (a) {
        ring(a, 0);
        a.text('uds3-a-side', hd('ダイアログの動き') + li('開く → フォーカスがダイアログ内へ移る。') + li('開いている間、Tab は中だけを回る。') + li('Esc かキャンセルで閉じる。') + li('フォーカスは「プロジェクトを削除…」に戻る。'));
        paint(a, A_ALL, 'uds3-a-page uds3-a-trig ' + DLG + ' uds3-a-ring uds3-a-side');
        a.send('uds3-a-trig', 'uds3-a-x', 'フォーカス');
      }, wait: 4000 },
      { line: N7.at('names', 'label', 'icon'), say: 'すべての操作部品には<b>名前</b>が必要です。入力欄には見えるラベルを関連付け、× アイコンのボタンには <code>aria-label="Close"</code> を付けて、スクリーンリーダーが「閉じる、ボタン」と読めるようにします。', run: function (a) {
        ring(a, 0);
        a.text('uds3-a-side', hd('アクセシブルな名前') + li('<code>&lt;label for="pname"&gt;</code> でラベルを入力欄に関連付ける。') + li('<code>&lt;button aria-label="Close"&gt;×&lt;/button&gt;</code>') +
          li('プレースホルダーはラベルではない：入力中に消えてしまう。', 'uds3-warn'));
        paint(a, A_ALL, DLG + ' uds3-a-ring uds3-a-side');
      }, wait: 4200 },
      { line: N7.at('err'), say: 'エラーは<b>テキストとアイコン</b>で示し、入力欄に関連付けます（例：<code>aria-describedby</code>）。目で見えて、読み上げもされます。', run: function (a) {
        ring(a, 1);
        a.add('uds3-a-in', 'uds3-bad');
        a.text('uds3-a-side', hd('エラー') + li('何が悪く、どう直せばよいかを書く。') + li('入力した文字は残す。欄を空にしない。') + li('最初のエラー欄にフォーカスを移す。'));
        paint(a, A_ALL, DLG + ' uds3-a-ring uds3-a-err uds3-a-side');
      }, wait: 4000 },
      { line: N7.at('native', 'native1'), say: '<b>ネイティブ要素を優先</b>：本物のボタンなら、フォーカス・Enter・Space・正しい役割が最初から付いてきます。クリックできる div には何もありません。', run: function (a) {
        a.rm('uds3-a-in', 'uds3-bad');
        paint(a, A_ALL, 'uds3-a-bad uds3-a-good');
      }, wait: 3800 },
      { line: N7.at('test', 'test1'), say: '自動ツールが見つけられるのは問題の一部だけです。コンポーネントのリリースごとに、<b>キーボードだけの操作確認</b>と<b>スクリーンリーダー</b>（NVDA や VoiceOver など）での確認を加えます。', run: function (a) {
        a.rm('uds3-a-in', 'uds3-bad');
        ring(a, 3);
        a.text('uds3-a-side', hd('コンポーネントのチェックリスト') + li('✓ テキストとフォーカスリングのコントラスト', 'uds3-ok') + li('✓ キーボードだけで操作できる', 'uds3-ok') +
          li('✓ 名前・役割・状態が読み上げられる', 'uds3-ok') + li('✓ ターゲットは 24 × 24 px 以上', 'uds3-ok') + li('✓ ドキュメントに「アクセシビリティ」の節がある', 'uds3-ok'));
        paint(a, A_ALL, DLG + ' uds3-a-ring uds3-a-side');
      }, wait: 4000 },
      { line: N7.at('take', 'take1'), say: 'コンポーネントが最初からアクセシブルなら、プロダクトチームは<b>追加の作業なしに</b>恩恵を受けます。対象は全 ' + A_TOTAL + ' 画面です。', run: function (a) {
        a.rm('uds3-a-in', 'uds3-bad');
        paint(a, A_ALL, DLG + ' uds3-a-uses uds3-a-moral');
      }, wait: 4000 }
    ]
  });

  /* ======================= 8. Theming ======================= */
  var N8 = notes('theming', [
    ['h', '# テーマ ＝ セマンティックトークンに入れる値のひとそろい'],
    ['read', 'コンポーネントはセマンティックトークンだけを読む'],
    ['', ''],
    ['dark', '# ダークモード'],
    ['naive', '- 背景と文字を入れ替えるだけでは足りない'],
    ['fix', '- アクションの色も割り当て直し、コントラストを再確認する'],
    ['elev', '- 上に重なる面ほど明るくする（暗くしない）'],
    ['', ''],
    ['brand', '# 複数のブランド'],
    ['brand1', '同じコンポーネントに、ブランドごとの新しいパレット'],
    ['matrix', '2 ブランド × 2 モード ＝ 4 テーマ × 3 組 ＝ 12 チェック'],
    ['', ''],
    ['limits', '# 制限'],
    ['may', '✓ ブランドが変えてよいもの：色、フォントファミリー、角の丸み'],
    ['fixed', '✗ 固定：余白、サイズ、ふるまい、フォーカスのスタイル'],
    ['', ''],
    ['take', '# まとめ'],
    ['take1', 'トークンの割り当て直しでテーマを作り、どのテーマもテストする']
  ]);
  /* themes: [name, surface, text, action, on-action] */
  var TH = [
    ['Aozora · ライト', '#FFFFFF', '#111827', '#2563EB', '#FFFFFF'],
    ['Aozora · ダーク（最初の案）', '#111827', '#F9FAFB', '#2563EB', '#FFFFFF'],
    ['Aozora · ダーク', '#111827', '#F9FAFB', '#60A5FA', '#111827'],
    ['Midori · ライト', '#FFFFFF', '#111827', '#15803D', '#FFFFFF'],
    ['Midori · ダーク', '#111827', '#F9FAFB', '#4ADE80', '#111827']
  ];
  /* three checked pairs per theme: text on surface, action (link) on surface, label on action */
  var TH_R = TH.map(function (t) { return [ratio(t[2], t[1]), ratio(t[3], t[1]), ratio(t[4], t[3])]; });
  var TH_FINAL = [0, 2, 3, 4];
  var TH_CHECKS = TH_FINAL.length * 3;
  if (TH_R[0].join(',') !== '17.74,5.17,5.17' || TH_R[1][1] !== 3.43 || TH_R[2][1] !== 6.98 || TH_R[3][1] !== 5.02 || TH_R[4][1] !== 10.18 ||
    TH_CHECKS !== 12 || TH_FINAL.some(function (k) { return TH_R[k].some(function (r) { return r < 4.5; }); })) throw new Error('theming: data');
  var TH_PAIRS = ['面の上の文字', '面の上のリンク', 'ボタン上のラベル'];
  var TH_GRID = ids('uds3-b-g', TH_CHECKS);
  var TH_ALL = TH_GRID.concat(ids('uds3-b-r', 4), ['uds3-b-prev', 'uds3-b-tab', 'uds3-b-side', 'uds3-b-e0', 'uds3-b-e1', 'uds3-b-e2', 'uds3-b-gh', 'uds3-b-may', 'uds3-b-fix', 'uds3-b-moral']);
  var theme = function (a, k) {
    var t = TH[k];
    a.css('uds3-b-prev', '--s', t[1]); a.css('uds3-b-prev', '--x', t[2]); a.css('uds3-b-prev', '--a', t[3]); a.css('uds3-b-prev', '--o', t[4]);
    var r = TH_R[k];
    a.text('uds3-b-tab', hd(t[0]) +
      [['color.surface.default', t[1]], ['color.text.default', t[2]], ['color.action.primary', t[3]], ['color.text.on-action', t[4]]].map(function (row) {
        return '<div class="uds3-trow"><i style="background:' + row[1] + '"></i><code>' + row[0] + '</code><span>' + row[1] + '</span></div>';
      }).join('') +
      '<div class="uds3-checks">' + TH_PAIRS.map(function (p, j) {
        return '<span class="' + (r[j] >= 4.5 ? 'uds3-pass' : 'uds3-fail') + '">' + p + ' <b>' + r[j] + ':1</b></span>';
      }).join('') + '</div>');
  };
  var TH_VIEW = 'uds3-b-prev uds3-b-tab';
  S.push({
    level: 'adv', id: 'uids-theming', title: 'テーマ：ダークモードと複数ブランド', pillar: 'テーマ', file: 'theming.md',
    tag: 'テーマは<b>セマンティックトークンを割り当て直す</b>もの。コンポーネントは変わりませんが、どのテーマもテストします。',
    code: N8.code,
    html:
      I('uds3-b-prev', 40, 52, '<div class="uds3-bar"><b>Aozora Pay</b></div><div class="uds3-body"><h4>残高</h4><p>¥128,400 利用可能</p>' +
        '<span class="uds3-link">履歴を見る</span><span class="uds3-pbtn">送金する</span></div>', { w: 300, h: 260, cls: 'uds3-prev hidden' }) +
      I('uds3-b-tab', 370, 52, '', { w: 400, cls: 'card gray uds3-tab hidden' }) +
      I('uds3-b-side', 370, 52, '', { w: 400, cls: 'card purple uds3-side hidden' }) +
      [['#111827', 'ページ · 0'], ['#1F2937', 'カード · 1'], ['#374151', 'メニュー · 2']].map(function (e, k) {
        return I('uds3-b-e' + k, 50 + k * 50, 60 + k * 50, '<span>' + e[1] + '</span><small>' + e[0] + '</small>', { w: 230, h: 150, cls: 'uds3-elev hidden', style: 'background:' + e[0] + ';' });
      }).join('') +
      I('uds3-b-gh', 60, 56, '<span></span>' + TH_PAIRS.map(function (p) { return '<span>' + p + '</span>'; }).join(''), { w: 680, cls: 'uds3-gh hidden' }) +
      TH_GRID.map(function (id, k) {
        var t = Math.floor(k / 3), j = k % 3;
        return I(id, 260 + j * 160, 96 + t * 62, TH_R[TH_FINAL[t]][j] + ':1', { w: 140, h: 46, cls: 'uds3-cell hidden' });
      }).join('') +
      TH_FINAL.map(function (k, t) { return I('uds3-b-r' + t, 60, 96 + t * 62, TH[k][0], { w: 190, h: 46, cls: 'uds3-rl hidden' }); }).join('') +
      I('uds3-b-may', 40, 70, hd('✓ ブランドが変えてよいもの') + li('パレットの色（セマンティックトークン経由）') + li('フォントファミリー') + li('角の丸み'), { w: 340, cls: 'card green hidden' }) +
      I('uds3-b-fix', 420, 70, hd('✗ 変えないもの') + li('余白とサイズ') + li('コンポーネントのふるまい') + li('フォーカスのスタイルとターゲットサイズ'), { w: 340, cls: 'card red hidden' }) +
      moral('uds3-b-moral', 'トークンの割り当て直しでテーマを作り、どのテーマもテストする'),
    steps: [
      { line: N8.at('h', 'read'), say: 'Aozora Pay の画面は<b>セマンティックトークン</b>だけを読みます。テーマとは、そこに入れる値のひとそろいにすぎません。', run: function (a) {
        theme(a, 0);
        paint(a, TH_ALL, TH_VIEW);
      }, wait: 3800 },
      { line: N8.at('dark', 'naive'), say: '最初のダークテーマは背景と文字だけを入れ替えました。リンクは <b>#2563EB</b> のまま。暗いグレーの上では ' + TH_R[1][1] + ':1 で、<b>不合格</b>です。', run: function (a) {
        theme(a, 1);
        paint(a, TH_ALL, TH_VIEW);
        a.flash('uds3-b-tab', 'shake');
      }, wait: 4000 },
      { line: N8.at('fix'), say: '修正では、ダークモードの <b>color.action.primary</b> を明るい青に、ボタンのラベルを暗い文字に割り当て直します： ' + TH_R[2][1] + ':1 で合格です。', run: function (a) {
        theme(a, 2);
        paint(a, TH_ALL, TH_VIEW);
      }, wait: 4000 },
      { line: N8.at('elev'), say: 'ダークモードでは影が見えにくいもの。<b>高さ（エレベーション）</b>は面の明るさで示します。上の層ほど明るいグレーにします。', run: function (a) {
        a.text('uds3-b-side', hd('ダークモードのエレベーション') + li('ページ → カード → メニュー：一段ごとに少し明るく。') + li('真っ黒（#000000）に真っ白な文字は避ける。きつく感じることがある。') + li('面の色もトークンにする：surface.raised、surface.overlay。'));
        paint(a, TH_ALL, 'uds3-b-e0 uds3-b-e1 uds3-b-e2 uds3-b-side');
      }, wait: 4000 },
      { line: N8.at('brand', 'brand1'), say: '2 つ目のブランド <b>Midori</b> は、すべてのコンポーネントを緑のパレットで使い回します。#15803D の上の白は ' + TH_R[3][2] + ':1.', run: function (a) {
        theme(a, 3);
        paint(a, TH_ALL, TH_VIEW);
      }, wait: 3800 },
      { line: N8.at('brand1'), say: 'Midori のダークでは明るい緑 <b>#4ADE80</b> に暗いラベル文字を使います： ' + TH_R[4][1] + ':1.', run: function (a) {
        theme(a, 4);
        paint(a, TH_ALL, TH_VIEW);
      }, wait: 3600 },
      { line: N8.at('matrix'), say: '2 ブランド × 2 モード ＝ 4 テーマ。それぞれ重要な 3 組で、<b>' + TH_CHECKS + ' 件のコントラストチェック</b>を、トークンが変わるたびに自動で実行します。', run: function (a) {
        paint(a, TH_ALL, TH_GRID.join(' ') + ' uds3-b-gh uds3-b-r0 uds3-b-r1 uds3-b-r2 uds3-b-r3');
        TH_GRID.forEach(function (id, k) { a.later(k * 90, function () { a.flash(id); }); });
      }, wait: 4000 },
      { line: N8.at('limits', 'may', 'fixed'), say: '<b>制限</b>を決めます。ブランドが変えてよいのは色・フォント・角の丸み。余白・サイズ・ふるまい・フォーカスは同じに保たないと、システムがばらばらになります。', run: function (a) {
        paint(a, TH_ALL, 'uds3-b-may uds3-b-fix');
      }, wait: 4000 },
      { line: N8.at('take', 'take1'), say: 'テーマは<b>トークンの割り当て直し</b>で作り、コンポーネントを分岐させないこと。どのテーマもリリースと同じようにテストします。', run: function (a) {
        theme(a, 2);
        paint(a, TH_ALL, TH_VIEW + ' uds3-b-moral');
      }, wait: 4000 }
    ]
  });

  /* ======================= 9. Governance ======================= */
  var N9 = notes('governance', [
    ['h', '# デザインシステムは、利用者のいるプロダクト'],
    ['drift', '手入れしない → チームが切り離し、上書きし、ばらばらになる'],
    ['', ''],
    ['model', '# チームの形'],
    ['models', '中央チーム · フェデレーテッド（各チームが貢献）· ハイブリッド'],
    ['', ''],
    ['flow', '# 貢献の流れ'],
    ['flow1', '提案 → レビュー → 作成 → 文書化 → リリース'],
    ['', ''],
    ['ver', '# セマンティックバージョニング'],
    ['patch', '- 3.4.1 → 3.4.2 パッチ：バグ修正'],
    ['minor', '- 3.4.2 → 3.5.0 マイナー：新機能。何も壊れない'],
    ['major', '- 3.5.0 → 4.0.0 メジャー：互換性のない変更'],
    ['dep', '- まず非推奨にし、移行ガイドを出し、後で削除する'],
    ['', ''],
    ['metric', '# 測る'],
    ['adopt', '採用率 ＝ システムのインスタンス ÷ UI のインスタンス全体'],
    ['', ''],
    ['take', '# まとめ'],
    ['take1', 'バージョンを付け、測り、貢献しやすくする']
  ]);
  /* [team, design-system instances, all UI instances] */
  var G_TEAMS = [['チェックアウト', 410, 460], ['検索', 300, 400], ['アカウント', 150, 300], ['管理', 90, 300]];
  var G_PCT = G_TEAMS.map(function (t) { return Math.round(100 * t[1] / t[2]); });
  var G_ALL_DS = sum(G_TEAMS.map(function (t) { return t[1]; })), G_ALL_UI = sum(G_TEAMS.map(function (t) { return t[2]; }));
  var G_TOTAL = Math.round(100 * G_ALL_DS / G_ALL_UI), G_TARGET = 80;
  if (G_PCT.join(',') !== '89,75,50,30' || G_ALL_DS !== 950 || G_ALL_UI !== 1460 || G_TOTAL !== 65) throw new Error('governance: data');
  var G_BARS = ids('uds3-c-b', 4), G_LABS = ids('uds3-c-l', 4), G_FLOW = ids('uds3-c-f', 5), G_VER = ids('uds3-c-v', 4), G_MOD = ids('uds3-c-m', 3);
  var G_ALL = G_BARS.concat(G_LABS, G_FLOW, G_VER, G_MOD, ['uds3-c-h', 'uds3-c-tgt', 'uds3-c-tot', 'uds3-c-side', 'uds3-c-dep', 'uds3-c-doc', 'uds3-c-moral']);
  var G_BX = 160, G_BW = 420;
  var G_CHART = G_BARS.concat(G_LABS).join(' ') + ' uds3-c-h uds3-c-tot';
  var G_STEPS = [['提案', '課題＋ユースケース', 'gray'], ['レビュー', '再利用できる？', 'blue'], ['作成', 'デザイン＋コード', 'purple'], ['文書化', '使い方、a11y', 'amber'], ['リリース', '変更履歴', 'green']];
  var G_VERS = [['3.4.1', '現在', 'gray'], ['3.4.2', 'パッチ · フォーカスリングの修正', 'green'], ['3.5.0', 'マイナー · 新しい「link」バリアント', 'blue'], ['4.0.0', 'メジャー · 古い prop を削除', 'red']];
  S.push({
    level: 'adv', id: 'uids-governance', title: 'デザインシステムを健全に保つ', pillar: 'ガバナンス', file: 'governance.md',
    tag: 'デザインシステムが生き続けるのは、<b>バージョン管理され、測定され、貢献しやすい</b>ときだけです。',
    code: N9.code,
    html:
      I('uds3-c-h', 40, 50, 'チーム別の採用率（システムのインスタンス ÷ UI のインスタンス全体）', { w: 720, cls: 'uds3-cap hidden' }) +
      G_TEAMS.map(function (t, k) {
        return I(G_LABS[k], 40, 90 + k * 52, t[0], { w: 110, h: 36, cls: 'uds3-blab hidden' }) +
          I(G_BARS[k], G_BX, 90 + k * 52, '<span>' + G_PCT[k] + '%</span><small>' + t[1] + ' / ' + t[2] + '</small>',
            { w: Math.round(G_BW * G_PCT[k] / 100), h: 36, cls: 'uds3-gbar ' + (G_PCT[k] >= G_TARGET ? 'green' : G_PCT[k] >= 60 ? 'amber' : 'red') + ' hidden' });
      }).join('') +
      I('uds3-c-tgt', G_BX + Math.round(G_BW * G_TARGET / 100) - 1, 80, '<span>目標 ' + G_TARGET + '%</span>', { w: 2, h: 210, cls: 'uds3-tgt hidden' }) +
      I('uds3-c-tot', 40, 312, '全体： ' + G_ALL_DS + ' ÷ ' + G_ALL_UI + ' = <b>' + G_TOTAL + '%</b>', { w: 540, cls: 'uds3-formula hidden' }) +
      I('uds3-c-side', 470, 60, '', { w: 300, cls: 'card blue uds3-side hidden' }) +
      [['中央型', '1 チームがすべてを作る', 'blue'], ['フェデレーテッド型', 'プロダクトチームが貢献し、小さなコアがレビューする', 'green'], ['ハイブリッド型', 'コアチーム＋貢献者', 'purple']].map(function (m, k) {
        return I(G_MOD[k], 40 + k * 250, 110, hd(m[0]) + '<p>' + m[1] + '</p>', { w: 220, h: 140, cls: 'card ' + m[2] + ' uds3-mod hidden' });
      }).join('') +
      G_STEPS.map(function (s, k) {
        return I(G_FLOW[k], 24 + k * 154, 150, '<b>' + s[0] + '</b><small>' + s[1] + '</small>', { w: 136, h: 74, cls: 'uds3-node ' + s[2] + ' hidden' });
      }).join('') +
      G_VERS.map(function (v, k) {
        return I(G_VER[k], 30 + k * 190, 110, '<b>' + v[0] + '</b><small>' + v[1] + '</small>', { w: 170, h: 84, cls: 'uds3-node ' + v[2] + ' hidden' });
      }).join('') +
      I('uds3-c-dep', 40, 230, '', { w: 720, cls: 'card amber uds3-side hidden' }) +
      I('uds3-c-doc', 40, 60, hd('Button · ドキュメントページ') + '<div class="uds3-tabs"><span>使い方</span><span>Do / Don’t</span><span>Props</span><span>アクセシビリティ</span><span>変更履歴</span></div>' +
        '<div class="uds3-dd"><b>Do</b> 1 画面に主ボタンは 1 つ。</div><div class="uds3-dd uds3-dn"><b>Don’t</b> 別のページへのリンクにボタンを使わない。</div>', { w: 400, cls: 'card gray hidden' }) +
      moral('uds3-c-moral', 'バージョンを付け、測り、貢献しやすくする'),
    steps: [
      { line: N9.at('h', 'drift'), say: '1 年たつと、チームごとの使い方は大きく違っています：チェックアウトは <b>' + G_PCT[0] + '%</b>、管理はわずか <b>' + G_PCT[3] + '%</b>。残りは切り離されたか、自作の UI です。', run: function (a) {
        paint(a, G_ALL, G_CHART);
      }, wait: 3800 },
      { line: N9.at('model', 'models'), say: '誰がシステムを作るのか？ <b>中央</b>チーム、プロダクトチームが貢献する<b>フェデレーテッド</b>型、または両方を組み合わせた<b>ハイブリッド</b>型があります。', run: function (a) {
        paint(a, G_ALL, G_MOD.join(' '));
      }, wait: 3800 },
      { line: N9.at('flow', 'flow1'), say: 'はっきりした<b>貢献の流れ</b>があれば、「自分たちで作った」が「システムに追加した」に変わります。', run: function (a) {
        paint(a, G_ALL, G_FLOW.join(' '));
        range(4).forEach(function (k) { a.later(k * 450, function () { a.send(G_FLOW[k], G_FLOW[k + 1], '▪'); }); });
      }, wait: 4000 },
      { line: N9.at('ver', 'patch', 'minor'), say: '<b>セマンティックバージョニング</b>は、更新のリスクをチームに伝えます。パッチはバグ修正、マイナーは新しい追加で、何も壊れません。', run: function (a) {
        paint(a, G_ALL, G_VER.slice(0, 3).join(' '));
      }, wait: 3800 },
      { line: N9.at('major'), say: '<b>メジャー</b>バージョン（4.0.0）は、古い prop の削除などで既存の使い方を壊すことがあります。チームはアップグレードの時間を計画する必要があります。', run: function (a) {
        paint(a, G_ALL, G_VER.join(' '));
        a.flash(G_VER[3]);
      }, wait: 3800 },
      { line: N9.at('dep'), say: '<b>削除の前に非推奨に</b>：3.5 で警告し、移行ガイド（できればスクリプトも）を公開し、4.0 で初めて削除します。', run: function (a) {
        a.text('uds3-c-dep', hd('非推奨から削除までの道筋') + li('3.5.0 · 古い prop はまだ動くが、コンソールとデザインツールで警告を出す') +
          li('移行ガイド：変更前と変更後のコード、確認すること') + li('4.0.0 · 予告した期間のあとで削除'));
        paint(a, G_ALL, G_VER.join(' ') + ' uds3-c-dep');
      }, wait: 4000 },
      { line: N9.at('metric', 'adopt'), say: '<b>採用率</b> ＝ システムのインスタンス ÷ UI のインスタンス全体、を測ります。全体： ' + G_ALL_DS + ' ÷ ' + G_ALL_UI + ' = <b>' + G_TOTAL + '%</b>。目標は ' + G_TARGET + '%.', run: function (a) {
        paint(a, G_ALL, G_CHART + ' uds3-c-tgt');
        a.flash('uds3-c-tot');
      }, wait: 4000 },
      { line: N9.at('h'), say: 'システムを<b>プロダクト</b>として扱います：コンポーネントごとのドキュメントページ、変更履歴、相談会（オフィスアワー）、依頼からリリースまでの短い道筋。', run: function (a) {
        a.text('uds3-c-side', hd('健全さのシグナル') + li('チームごとの採用率（毎月）') + li('切り離された／上書きされたインスタンス') + li('依頼からリリースまでの日数') + li('未解決の課題と質問'));
        paint(a, G_ALL, 'uds3-c-doc uds3-c-side');
      }, wait: 4000 },
      { line: N9.at('take', 'take1'), say: '<b>バージョン</b>を付け、<b>測り</b>、<b>貢献</b>しやすくする。そうすれば、いちばん速い方法としてチームが自らシステムを選びます。', run: function (a) {
        paint(a, G_ALL, G_CHART + ' uds3-c-tgt uds3-c-moral');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'uids-a11y': {
      facts: [['WCAG 2.2', 'W3C のアクセシビリティガイドライン（2023 年）。多くの基準はレベル A と AA に属する'],
        ['フォーカスの可視化（2.4.7）', 'キーボードフォーカスはすべての操作部品で見えていなければならない'],
        ['名前・役割・値（4.1.2）', '操作部品は名前・役割・状態を支援技術に伝える'],
        ['ARIA の第一のルール', 'ネイティブの HTML 要素で足りるなら、div に ARIA を付けずにその要素を使う']],
      pitfalls: ['見た目のためにブラウザのフォーカス outline を消し、代わりを用意しない。',
        'プレースホルダーをラベル代わりにする。',
        '自動スキャンだけを信じる：フォーカス順、意味、名前は判断できない。'],
      uses: ['各コンポーネントページに「アクセシビリティ」の節：キー操作、役割、確認したスクリーンリーダー。',
        '新しいコンポーネントのリリース前チェックに、キーボードだけの操作確認を入れる。'],
      interview: [{ q: 'アクセシブルなモーダルダイアログに必要なことは？', a: '開いたらフォーカスをダイアログに移し、Tab を中に留め、Esc と見えるボタンで閉じられるようにし、名前（見出し）を付け、閉じたら開いた操作部品にフォーカスを戻すこと。' },
        { q: 'デザインシステムでアクセシビリティに取り組むと効率がよいのはなぜ？', a: '修正は共有コンポーネントで一度行えば、それを使うすべての画面に届く。各チームが同じ作業を繰り返さずに済む。' }]
    },
    'uids-theming': {
      facts: [['テーマ', 'セマンティックトークンに入れる値のひとそろい（ライト、ダーク、ブランド）'],
        ['モード', '1 つのテーマのバリエーション。ライトやダークなど'],
        ['prefers-color-scheme', 'ユーザーが OS でライトとダークのどちらを選んだかを教えてくれる CSS のメディア特性'],
        ['ダーク UI のエレベーション', '暗い背景では影がほとんど見えないため、上の層ほど明るい面を使う']],
      pitfalls: ['色を自動で反転させ、リンクやボタンのコントラストを確認しない。',
        'ブランドごとにコンポーネントを分岐させ、修正を何度もする羽目になる。',
        '暗い背景で不自然に見える画像・グラフ・イラストを忘れる。'],
      uses: ['複数の顧客に販売するホワイトラベル製品。顧客ごとに独自のパレットを持つ。',
        '1 つのトークンソースからライトとダークを生成し、コントラストを自動チェックする。'],
      interview: [{ q: '既存のデザインシステムにダークモードを加えるには？', a: 'コンポーネントがセマンティックトークンだけを読むようにし、それらのダーク用の値を作り、重要なコントラストの組をすべて再確認し、エレベーションと画像を調整し、ユーザーが OS の設定に従うか自分で選べるようにする。' },
        { q: 'ブランドには何を変えさせてよい？', a: 'アイデンティティを表すもの：パレット、フォントファミリー、角の丸み。余白・サイズ・ふるまい・フォーカスのスタイルは固定し、コンポーネントの使いやすさと保守性を守る。' }]
    },
    'uids-governance': {
      facts: [['セマンティックバージョニング', 'MAJOR.MINOR.PATCH：互換性のない変更 · 後方互換のある新機能 · バグ修正'],
        ['非推奨', '「今後削除される」と示すこと。警告と移行の道筋を添える'],
        ['採用率', 'システムのコンポーネントで作られた UI の割合。チームごとに推移を測る'],
        ['フェデレーテッド型', 'プロダクトチームがコンポーネントを貢献し、小さなコアチームがレビューと保守をする']],
      pitfalls: ['互換性のない変更をマイナーリリースで出し、チームが更新を信用しなくなる。',
        'あらゆる依頼に「ノー」と言うシステムチーム。結果、各チームが自作する。',
        'どれだけ使われているかではなく、コンポーネントの数だけを測る。'],
      uses: ['経営層向けの、プロダクトチーム別の月次採用率レポート。',
        'チームを新しいメジャーバージョンへ移すための codemod や一括置換スクリプト。'],
      interview: [{ q: 'あるチームがコンポーネントを切り離し続けています。どうしますか？', a: 'まず話を聞く：何が足りないのかを探り、上書きの中身から本当のニーズを見る。そのうえでバリアントを足す、コンポーネントを直す、または既存のもので足りる理由を文書化する。切り離されたインスタンスの数を継続して追う。' },
        { q: 'デザインシステムで「メジャー」な変更とは？', a: 'チームが何も変えなくても、既存の使い方が壊れたり見た目が変わったりする変更：prop の削除や名前変更、既定のふるまいの変更、トークンの削除など。' }]
    }
  });
})();
