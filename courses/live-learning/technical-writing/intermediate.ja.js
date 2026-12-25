/* Technical Writing track: Intermediate lessons (level 'mid'): step-by-step instructions, scannable pages,
 * code examples that work, release notes.
 * Stage is 800 x 450 px. NOTES panel; steps find note lines by key with `N.at('key', ...)` (throws if missing).
 * Steps build on each other; the player replays them on a jump, so deep links match playback.
 * Every class and id starts with tw- (CSS: intermediate.css + the shared toolkit in core.css).
 * All people, companies, products and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var notes = function (name, pairs) {
    var keys = pairs.map(function (p) { return p[0]; });
    return {
      code: pairs.map(function (p) { return p[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var hit = keys.indexOf(arguments[k]);
          if (hit < 0 || !arguments[k]) throw new Error(name + ': note key not found: ' + arguments[k]);
          out.push(hit);
        }
        return out.length === 1 ? out[0] : out;
      }
    };
  };
  var who = function (id, x, y, name, role, t) {
    return I(id, x, y, '<i class="tw-av">' + name.charAt(0) + '</i><b>' + name + '</b><small>' + role + '</small>', { w: 100, cls: 'tw-who ' + t + ' hidden' });
  };
  var mark = function (a, id, m) { a.rm(id, 'tw-ok tw-bad'); if (m) a.add(id, 'tw-' + m); };
  var fmt = function (t, v) { return t.replace(/\{(\w+)\}/g, function (m, k) { return v[k]; }); };
  var meter = function (id, label, t) {
    return '<div class="tw-mrow"><span>' + label + '</span><div class="tw-bar"><i class="tw-fill ' + t + '" id="' + id + '-f"></i></div><b id="' + id + '-v"></b></div>';
  };
  var fill = function (a, id, pct, val) { a.css(id + '-f', 'width', pct + '%'); a.set(id + '-v', val); };

  var S = [];

  /* ======================= 1. Step-by-Step Instructions ======================= */
  var PR = notes('procedures', [
    ['h', '# 手順書の書き方'],
    ['l1', '人は作業をしながら手順を読む'],
    ['', ''],
    ['h2', '# 段落のわな'],
    ['p1', '- 1 文に複数の操作が隠れている'],
    ['p2', '- 前提条件が出てくるのが遅すぎる'],
    ['', ''],
    ['h3', '# 手順のルール'],
    ['r1', '- 前提条件は手順 1 の前に'],
    ['r2', '- 1 ステップに 1 操作、動詞から始める'],
    ['r3', '- 条件を操作の前に：「〜の場合は、〜」'],
    ['r4', '- 読み手に何が見えるはずかを書く'],
    ['', ''],
    ['h4', '# テストする'],
    ['t1', '- 誰かが手順どおりにやるのを見る。手伝わない'],
    ['t2', '- 質問せずに最後まで終えた人を数える']
  ]);
  /* fictional hallway test: 8 colleagues per version */
  var PR_N = 8, PR_DONE = [4, 7];
  var prPct = PR_DONE.map(function (d) { return Math.round(d / PR_N * 100); });
  if (prPct[0] !== 50 || prPct[1] !== 88) throw new Error('procedures: data drifted');
  var PR_X = [440, 515, 590, 665, 740];
  var prSt = PR_X.map(function (x, k) { return I('tw-pr-s' + k, x - 15, 60, String(k + 1), { cls: 'tw-pr-st' }); }).join('');
  var PR_PARA = 'Tsuki VPN をダウンロードしてインストールし、それからサインインしますが、先に IT ポータルでアクセストークンを取得しておく必要があり、海外勤務でなければ東京サーバーを選んでください。';
  var PR_MARK = '<mark class="tw-wd">Tsuki VPN をダウンロードして</mark><mark class="tw-wd">インストールし</mark>、それから<mark class="tw-wd">サインインします</mark>が、<mark class="tw-pv">先に IT ポータルでアクセストークンを取得しておく必要があり</mark>、海外勤務でなければ<mark class="tw-wd">東京サーバーを選んでください</mark>。';
  var PR_ROWS = [
    ['tw-pr-r0', 'tw-hi', '<b>始める前に：</b>IT ポータルでアクセストークンを取得します。'],
    ['tw-pr-r1', '', '1. Tsuki VPN のインストーラーをダウンロードします。'],
    ['tw-pr-r2', '', '2. インストーラーを実行し、画面の指示に従います。'],
    ['tw-pr-r3', '', '3. Tsuki VPN を開き、アクセストークンを貼り付けます。'],
    ['tw-pr-x3', 'tw-res', '→「サインイン済み」と表示されます。'],
    ['tw-pr-r4', '', '4. 日本で勤務している場合は <b>Tokyo</b> を選びます。それ以外の場合は最寄りのリージョンを選びます。'],
    ['tw-pr-r5', '', '5. <b>Connect</b> をクリックします。'],
    ['tw-pr-x5', 'tw-res', '→ 盾のアイコンが緑になります。']
  ];
  var prNao = function (a, k) { a.move('tw-pr-nao', PR_X[k] - 50, 100); };
  var prRow = function (a, ids) { a.rm(ids, 'tw-off'); };
  S.push({
    level: 'mid', id: 'procedures', title: '手順書の書き方', pillar: '手順書', file: 'procedures.md',
    tag: '前提条件を先に、<b>1 ステップに 1 操作</b>、条件は操作の前に、そして読み手に見えるはずの結果を。',
    code: PR.code,
    html:
      I('tw-pr-para', 14, 18, '<div class="hd">VPN の設定</div><div class="tw-txt" id="tw-pr-pb">' + PR_PARA + '</div>', { w: 380, cls: 'card red tw-doc hidden' }) +
      I('tw-pr-steps', 14, 18, '<div class="hd">Tsuki VPN を設定する</div>' + PR_ROWS.map(function (r) {
        return '<div class="tw-ln tw-off ' + r[1] + '" id="' + r[0] + '">' + r[2] + '</div>';
      }).join(''), { w: 380, cls: 'card green tw-doc tw-pr hidden' }) +
      I('tw-pr-track', 440, 74, '', { w: 300, cls: 'tw-pr-track' }) + prSt +
      I('tw-pr-lbl', 420, 26, 'Nao の進み具合（ステップごと）', { w: 340, cls: 'tw-sub' }) +
      who('tw-pr-nao', PR_X[0] - 50, 100, 'Nao', '新入社員', 'blue') +
      I('tw-pr-bub', 420, 196, '', { w: 360, cls: 'tw-bub red hidden' }) +
      I('tw-pr-test', 420, 262, '<div class="hd">簡易テスト · 同僚 8 人</div>' + meter('tw-pr-m0', '段落', 'red') + meter('tw-pr-m1', '手順', 'green'),
        { w: 360, cls: 'card gray hidden' }) +
      moral('tw-pr-moral', '前提条件を先に、次に 1 ステップ 1 操作'),
    steps: [
      { line: PR.at('h', 'l1'), say: 'Nao が会社の VPN を設定します。1 行読んで実行し、次の行を探して読み返します。ここでは手順が<b>1 つの段落</b>で書かれています。', run: function (a) {
        a.show('tw-pr-para tw-pr-nao');
      }, wait: 4000 },
      { line: PR.at('h2', 'p1'), say: '1 つの文に<b>4 つの操作</b>が隠れています。Nao は読み返すたびに、どこまで進んだかを探さなければなりません。', run: function (a) {
        a.text('tw-pr-pb', PR_MARK);
      }, wait: 3600 },
      { line: PR.at('p2'), say: 'さらに悪いことに、<b>前提条件が出てくるのが遅すぎます</b>。サインインの段階で、先にトークンが必要だったと知り、中断して取りに行くことになります。', run: function (a) {
        prNao(a, 2); tone(a, 'tw-pr-s0 tw-pr-s1', 'green'); tone(a, 'tw-pr-s2', 'red'); mark(a, 'tw-pr-nao', 'bad');
        a.later(600, function () { a.show('tw-pr-bub'); a.set('tw-pr-bub', '「トークン？ どこで？ ここで止まるしかない。」'); });
      }, wait: 4000 },
      { line: PR.at('h3', 'r1'), say: '書き直します。読み手に必要なものは<b>手順 1 の前に</b>置き、最初にすべてそろえられるようにします。', run: function (a) {
        a.hide('tw-pr-para tw-pr-bub'); a.show('tw-pr-steps'); prRow(a, 'tw-pr-r0');
        prNao(a, 0); tone(a, 'tw-pr-s0 tw-pr-s1 tw-pr-s2', null); mark(a, 'tw-pr-nao', null);
      }, wait: 3600 },
      { line: PR.at('r2'), say: '次に<b>1 ステップに 1 操作</b>、動詞から始めます：ダウンロード、実行、開く、クリック。', run: function (a) {
        prRow(a, 'tw-pr-r1 tw-pr-r2 tw-pr-r3 tw-pr-r5'); a.flash('tw-pr-r1 tw-pr-r2 tw-pr-r3 tw-pr-r5');
      }, wait: 3600 },
      { line: PR.at('r3'), say: '<b>条件を先に</b>書きます：「日本で勤務している場合は Tokyo を選びます。」読み手は自分に関係ない部分を飛ばせます。', run: function (a) {
        prRow(a, 'tw-pr-r4'); a.add('tw-pr-r4', 'tw-hi'); a.rm('tw-pr-r0', 'tw-hi');
      }, wait: 3600 },
      { line: PR.at('r4'), say: '重要なステップの後には<b>何が見えるはずか</b>を書きます。Nao は正しく進んでいるか確かめながら、5 つの手順をすべて終えます。', run: function (a) {
        a.rm('tw-pr-r4', 'tw-hi'); prRow(a, 'tw-pr-x3 tw-pr-x5');
        PR_X.forEach(function (x, k) { a.later(300 * k, function () { prNao(a, k); tone(a, 'tw-pr-s' + k, 'green'); }); });
        a.later(1500, function () { mark(a, 'tw-pr-nao', 'ok'); });
      }, wait: 4000 },
      { line: PR.at('h4', 't1', 't2'), say: '同僚 ' + PR_N + ' 人で簡易テストをすると、段落版で完了したのは <b>' + PR_DONE[0] + '</b> 人、手順版では <b>' + PR_DONE[1] + '</b> 人でした（' + prPct[0] + '% → ' + prPct[1] + '%).', run: function (a) {
        a.show('tw-pr-test');
        fill(a, 'tw-pr-m0', prPct[0], PR_DONE[0] + '/' + PR_N); fill(a, 'tw-pr-m1', prPct[1], PR_DONE[1] + '/' + PR_N);
      }, wait: 4200 },
      { say: '<b>前提条件を先に</b>、次に 1 ステップ 1 操作。', run: function (a) {
        a.show('tw-pr-moral');
      }, wait: 3000 }
    ]
  });

  /* ======================= 2. Scannable Pages ======================= */
  var SP = notes('scannable-pages', [
    ['h', '# 拾い読みしやすいページ'],
    ['l1', 'ほとんどの読み手は、読む前に拾い読みする'],
    ['', ''],
    ['h2', '# 文字の壁'],
    ['w1', '- 目は行の最初の言葉をとらえる'],
    ['w2', '- 答えは 3 段落目に隠れている'],
    ['', ''],
    ['h3', '# 拾い読みしやすくする'],
    ['m1', '- 中身がわかる見出し'],
    ['m2', '- 各行の最初にキーワード'],
    ['m3', '- 手順にはリスト、比較には表'],
    ['m4', '- 段落は短く、太字はまれに'],
    ['', ''],
    ['h4', '# 測る'],
    ['t1', '- 実際の質問をして、探す時間を計る']
  ]);
  /* fictional test: seconds to find the answer */
  var SP_T = [52, 9];
  var SP_CUT = Math.round((SP_T[0] - SP_T[1]) / SP_T[0] * 100);
  if (SP_CUT !== 83) throw new Error('scannable-pages: data drifted');
  /* the wall: 3 paragraphs x 4 rows of grey bars (widths in px); the answer is paragraph 3, row 2, bar 2 */
  var SP_W = [[90, 60, 100, 60], [110, 70, 50, 80], [60, 90, 80, 70], [100, 90, 70], [130, 70]];
  var spWall = [0, 1, 2].map(function (p) {
    return '<p>' + SP_W.map(function (row, r) {
      return '<span>' + row.map(function (w, b) {
        return '<i class="tw-sp-bar' + (p === 2 && r === 1 && b === 1 ? '" id="tw-sp-ans' : '') + '" style="width:' + w + 'px"></i>';
      }).join('') + '</span>';
    }).join('') + '</p>';
  }).join('');
  /* eye path: an F-shaped skim (stage coordinates of the eye's top-left) */
  var SP_EYE = [[24, 50], [300, 50], [24, 64], [200, 64], [24, 132], [24, 210], [24, 236], [24, 290]];
  var spEye = function (a, pts, gap) { pts.forEach(function (p, k) { a.later(gap * k, function () { a.move('tw-sp-eye', p[0], p[1]); }); }); };
  S.push({
    level: 'mid', id: 'scannable-pages', title: '拾い読みしやすいページ', pillar: '構成', file: 'scannable-pages.md',
    tag: '読み手はまず<b>拾い読み</b>します。明確な見出し、行頭のキーワード、リストと表があれば、数秒で答えを見つけられます。',
    code: SP.code,
    html:
      I('tw-sp-wall', 14, 18, '<div class="hd">ファイルのアップロード</div>' + spWall, { w: 390, h: 320, cls: 'card gray tw-sp-wall hidden' }) +
      I('tw-sp-page', 14, 18, '<div class="hd">ファイルのアップロード</div>' +
        '<div class="tw-sp-h blue" id="tw-sp-h1">アップロードの上限</div>' +
        '<table class="tw-sp-tb tw-off" id="tw-sp-tb"><tr><th>プラン</th><th>最大ファイル</th><th>容量</th></tr>' +
        '<tr><td>Free</td><td id="tw-sp-cell">2 GB</td><td>10 GB</td></tr><tr><td>Team</td><td>20 GB</td><td>1 TB</td></tr><tr><td>Business</td><td>50 GB</td><td>10 TB</td></tr></table>' +
        '<div class="tw-sp-h blue" id="tw-sp-h2">対応形式</div>' +
        '<div class="tw-sp-li tw-off" id="tw-sp-l1">• <b>画像：</b>PNG、JPG、WebP</div><div class="tw-sp-li tw-off" id="tw-sp-l2">• <b>動画：</b>MP4、MOV</div>' +
        '<div class="tw-sp-h blue" id="tw-sp-h3">アップロードに失敗したら</div>' +
        '<div class="tw-sp-li tw-off" id="tw-sp-l3">• <b>大きすぎる？</b>プランの上限を確認します。</div><div class="tw-sp-li tw-off" id="tw-sp-l4">• <b>99% で止まる？</b>再読み込みしてやり直します。</div>',
        { w: 390, h: 320, cls: 'card green hidden' }) +
      I('tw-sp-eye', SP_EYE[0][0], SP_EYE[0][1], '', { cls: 'tw-sp-eye hidden' }) +
      who('tw-sp-kai', 424, 18, 'Kai', 'Free プランの利用者', 'amber') +
      I('tw-sp-q', 534, 26, '「Free プランでアップロードできる最大のファイルは？」', { w: 246, cls: 'tw-bub amber hidden' }) +
      I('tw-sp-time', 424, 130, '<div class="hd">答えを見つけるまでの秒数</div>' + meter('tw-sp-m0', '文字の壁', 'red') + meter('tw-sp-m1', '改善後', 'green') +
        '<div class="tw-sub" id="tw-sp-cut"></div>', { w: 356, cls: 'card gray hidden' }) +
      I('tw-sp-tips', 424, 252, '<span class="chip blue">見出しで中身を示す</span><span class="chip blue">キーワードを先に</span><span class="chip blue">比較は表で</span><span class="chip blue">段落は短く</span><span class="chip blue">太字はまれに</span>',
        { w: 356, cls: 'tw-chips hidden' }) +
      moral('tw-sp-moral', 'まず見つけてもらい、それから読んでもらう'),
    steps: [
      { line: SP.at('h', 'l1'), say: 'Kai が知りたいのは 1 つだけ：Free プランでアップロードできる最大のファイルです。ヘルプページは<b>文字の壁</b>です。', run: function (a) {
        a.show('tw-sp-wall tw-sp-kai tw-sp-q');
      }, wait: 3800 },
      { line: SP.at('h2', 'w1'), say: '多くの読み手と同じく、Kai は<b>拾い読み</b>します。目は行の最初の言葉をなぞり、左端を下へ進みます。長い段落には引っかかるものがありません。', run: function (a) {
        a.show('tw-sp-eye'); spEye(a, SP_EYE, 300);
      }, wait: 4200 },
      { line: SP.at('w2'), say: '答えは<b>3 段落目</b>の真ん中にあります。Kai が見つけるまで ' + SP_T[0] + ' 秒かかり、あきらめかけます。', run: function (a) {
        a.add('tw-sp-ans', 'tw-ans'); a.move('tw-sp-eye', 170, 220); a.show('tw-sp-time'); fill(a, 'tw-sp-m0', 100, SP_T[0] + ' s'); mark(a, 'tw-sp-kai', 'bad');
      }, wait: 3800 },
      { line: SP.at('h3', 'm1'), say: '<b>中身がわかる見出し</b>で書き直します。「アップロードの上限」なら Kai はどこを見ればよいかわかります。「概要」ではわかりません。', run: function (a) {
        a.hide('tw-sp-wall'); a.show('tw-sp-page'); a.move('tw-sp-eye', 26, 56); mark(a, 'tw-sp-kai', null);
      }, wait: 3800 },
      { line: SP.at('m2'), say: '行の最初に<b>キーワード</b>を置きます：「画像：」「大きすぎる？」。拾い読みする目は、まずそこをとらえます。', run: function (a) {
        a.rm('tw-sp-l1 tw-sp-l2 tw-sp-l3 tw-sp-l4', 'tw-off'); a.flash('tw-sp-l1 tw-sp-l2 tw-sp-l3 tw-sp-l4');
      }, wait: 3600 },
      { line: SP.at('m3'), say: 'プランの比較なら<b>表</b>です。Kai は 1 行と 1 列を読むだけ：Free、最大ファイル、<b>2 GB</b>。', run: function (a) {
        a.rm('tw-sp-tb', 'tw-off'); a.later(500, function () { a.add('tw-sp-cell', 'tw-cell'); a.move('tw-sp-eye', 126, 96); });
      }, wait: 3800 },
      { line: SP.at('m4'), say: 'これで Kai は <b>' + SP_T[1] + ' 秒</b>で見つけられます。段落は短く、太字はまれに。そうしないと何も目立ちません。', run: function (a) {
        fill(a, 'tw-sp-m1', Math.round(SP_T[1] / SP_T[0] * 100), SP_T[1] + ' s'); mark(a, 'tw-sp-kai', 'ok'); a.show('tw-sp-tips');
      }, wait: 4000 },
      { line: SP.at('h4', 't1'), say: 'ページをテストするには、誰かに<b>実際の質問</b>を出して探す時間を計ります。今回は ' + SP_T[0] + ' s → ' + SP_T[1] + ' s, ' + SP_CUT + '% 速くなりました。', run: function (a) {
        a.set('tw-sp-cut', fmt('{a} s → {b} s · −{c}%', { a: SP_T[0], b: SP_T[1], c: SP_CUT })); tone(a, 'tw-sp-time', 'green');
      }, wait: 3800 },
      { say: 'まず<b>見つけて</b>もらい、それから読んでもらう。', run: function (a) {
        a.show('tw-sp-moral');
      }, wait: 3000 }
    ]
  });

  /* ======================= 3. Code Examples That Work ======================= */
  var CE = notes('code-examples', [
    ['h', '# 動くコード例'],
    ['l1', '読み手はまずコピーし、読むのは後'],
    ['', ''],
    ['h2', '# サンプルが失敗する理由'],
    ['f1', '- import やセットアップ手順の抜け'],
    ['f2', '- 本物の秘密情報がページに貼られている'],
    ['f3', '- 成功したときの見え方が示されていない'],
    ['', ''],
    ['h3', '# 良いサンプル'],
    ['g1', '- 最小限：考え方を示すものだけ'],
    ['g2', '- 安全：プレースホルダーを使い、本物のキーは使わない'],
    ['g3', '- 完全：貼り付けたままで動く'],
    ['g4', '- 期待される出力を示す'],
    ['', ''],
    ['h4', '# 動く状態を保つ'],
    ['k1', '- サンプルもコードのように CI でテストする'],
    ['k2', '- テストしたバージョンを固定する']
  ]);
  var CE_SAMPLES = 42, CE_VER = '2.3.1';
  var CE_L = [
    ['tw-ce-i0', 'tw-off', 'import os'],
    ['tw-ce-i1', 'tw-off', 'import kumo'],
    ['tw-ce-n0', '', 'logging.basicConfig(level="DEBUG")'],
    ['tw-ce-k0', '', 'client = kumo.Client(token="kmo_live_8f3a91c2")'],
    ['tw-ce-k1', 'tw-off', 'client = kumo.Client(token=os.environ["KUMO_TOKEN"])'],
    ['tw-ce-n1', '', 'client.retries = 7; client.timeout = 93'],
    ['tw-ce-p0', '', 'result = client.push("./dist")'],
    ['tw-ce-p1', '', 'print(result.count, "files uploaded")'],
    ['tw-ce-o0', 'tw-off', '# Output: 3 files uploaded']
  ];
  var ceOut = function (a, text, cls) { a.set('tw-ce-out', text); a.rm('tw-ce-out', 'tw-err tw-pass'); if (cls) a.add('tw-ce-out', cls); };
  S.push({
    level: 'mid', id: 'code-examples', title: '動くコード例', pillar: 'サンプル', file: 'code-examples.md',
    tag: 'サンプルは<b>貼り付けたままで動く</b>ことが必要です：最小限、完全、安全なプレースホルダー、そして期待される出力。',
    code: CE.code,
    html:
      I('tw-ce-doc', 14, 18, '<div class="hd">docs › 最初のビルドをプッシュする</div>' + CE_L.map(function (l) {
        return '<div class="tw-ln ' + l[1] + '" id="' + l[0] + '">' + l[2] + '</div>';
      }).join(''), { w: 410, cls: 'card gray tw-doc tw-ce hidden' }) +
      who('tw-ce-lin', 450, 14, 'Lin', '開発者', 'purple') +
      I('tw-ce-copy', 560, 34, '⧉ コピー → 貼り付け → 実行', { cls: 'tw-tag purple hidden' }) +
      I('tw-ce-term', 444, 112, '<div class="hd">ターミナル</div><div class="tw-out" id="tw-ce-out"></div>', { w: 340, cls: 'card tw-term hidden' }) +
      I('tw-ce-leak', 444, 216, '⚠ キーが誰にでも見える → 失効させる', { cls: 'tw-tag red hidden' }) +
      I('tw-ce-ci', 444, 262, '<div class="hd">CI · docs-samples</div><div class="tw-ln tw-good tw-mono">' + CE_SAMPLES + ' 件のサンプルを実行 · kumo ' + CE_VER + ' · すべて成功</div>',
        { w: 340, cls: 'card green hidden' }) +
      moral('tw-ce-moral', 'サンプルは貼り付けたままで動くこと'),
    steps: [
      { line: CE.at('h', 'l1'), say: 'Lin は周りの説明を読む<b>前に</b>、サンプルをターミナルにコピーします。ほとんどの開発者がそうです。', run: function (a) {
        a.show('tw-ce-doc tw-ce-lin tw-ce-copy tw-ce-term'); a.send('tw-ce-doc', 'tw-ce-term', '⧉');
        ceOut(a, '$ python push.py', null);
      }, wait: 3600 },
      { line: CE.at('h2', 'f1'), say: 'すぐに失敗します：<b>import がない</b>のです。書き手のファイルの先頭にはあったので、気づきませんでした。', run: function (a) {
        ceOut(a, "$ python push.py\nNameError: name 'logging' is not defined", 'tw-err'); mark(a, 'tw-ce-lin', 'bad'); tone(a, 'tw-ce-doc', 'red');
      }, wait: 3800 },
      { line: CE.at('f2'), say: 'さらに悪いことに、<b>本物らしいキー</b>がページに載っています。誰でもコピーできるので、失効させなければなりません。', run: function (a) {
        a.add('tw-ce-k0', 'tw-bad'); a.show('tw-ce-leak');
      }, wait: 3600 },
      { line: CE.at('h3', 'g1'), say: '直しましょう。まず<b>最小限</b>に：ログ出力と調整の行は考え方を隠すので、削ります。', run: function (a) {
        a.add('tw-ce-n0 tw-ce-n1', 'tw-strike'); a.later(700, function () { a.add('tw-ce-n0 tw-ce-n1', 'tw-off'); });
      }, wait: 3600 },
      { line: CE.at('g2'), say: '<b>安全</b>に：トークンは環境変数から読みます。本物のキーは決してドキュメントに載せません。', run: function (a) {
        a.add('tw-ce-k0', 'tw-off'); a.rm('tw-ce-k1', 'tw-off'); a.add('tw-ce-k1', 'tw-good'); a.hide('tw-ce-leak');
      }, wait: 3600 },
      { line: CE.at('g3'), say: '<b>完全</b>に：import を追加します。これで貼り付けたままで動きます。', run: function (a) {
        a.rm('tw-ce-k1', 'tw-good'); a.rm('tw-ce-i0 tw-ce-i1', 'tw-off'); a.add('tw-ce-i0 tw-ce-i1', 'tw-good'); tone(a, 'tw-ce-doc', 'blue');
        ceOut(a, '$ python push.py\n3 files uploaded', 'tw-pass'); mark(a, 'tw-ce-lin', 'ok');
      }, wait: 3600 },
      { line: CE.at('f3', 'g4'), say: '<b>期待される出力</b>を示します。読み手はうまくいったとわかり、違いがあれば気づけます。', run: function (a) {
        a.rm('tw-ce-i0 tw-ce-i1', 'tw-good'); a.rm('tw-ce-o0', 'tw-off'); a.add('tw-ce-o0', 'tw-good'); tone(a, 'tw-ce-doc', 'green');
      }, wait: 3600 },
      { line: CE.at('h4', 'k1', 'k2'), say: '動く状態を保つ：CI ジョブが <b>' + CE_SAMPLES + ' 件のサンプル</b>すべてを kumo ' + CE_VER + 'に対して実行します。破壊的な変更があれば、読み手ではなくビルドが失敗します。', run: function (a) {
        a.rm('tw-ce-o0', 'tw-good'); a.show('tw-ce-ci'); a.flash('tw-ce-ci');
      }, wait: 4000 },
      { say: 'サンプルは<b>貼り付けたままで動く</b>こと。', run: function (a) {
        a.show('tw-ce-moral');
      }, wait: 3000 }
    ]
  });

  /* ======================= 4. Release Notes ======================= */
  var RN = notes('release-notes', [
    ['h', '# リリースノート'],
    ['l1', 'ユーザーにとって何が変わったかを伝える'],
    ['', ''],
    ['h2', '# コミットはリリースノートではない'],
    ['c1', '- 開発者が開発者向けに書いたもの'],
    ['c2', '- 内部の作業はユーザーには意味がない'],
    ['', ''],
    ['h3', '# 変更の種類でまとめる'],
    ['g1', '- Added · Changed · Deprecated'],
    ['g2', '- Removed · Fixed · Security'],
    ['g3', '- （Keep a Changelog の見出し）'],
    ['', ''],
    ['h4', '# ユーザーに向けて書く'],
    ['u1', '- コードの変更ではなく、効果を書く'],
    ['u2', '- 破壊的変更を先に、すべきことと一緒に'],
    ['', ''],
    ['h5', '# バージョン番号を決める'],
    ['v1', '- SemVer：MAJOR.MINOR.PATCH'],
    ['v2', '- 破壊的 → major、機能 → minor、修正 → patch']
  ]);
  /* commits since 2.4.1: kind is the change type (internal = left out) */
  var RN_C = [
    { id: 'c0', msg: 'feat: add CSV export to reports', kind: 'added' },
    { id: 'c1', msg: 'fix: null check in project loader', kind: 'fixed' },
    { id: 'c2', msg: 'refactor: split db module', kind: 'internal' },
    { id: 'c3', msg: 'feat!: remove v1 export API', kind: 'removed', breaking: true },
    { id: 'c4', msg: 'test: rename helpers', kind: 'internal' },
    { id: 'c5', msg: 'fix: escape HTML in comments', kind: 'security' },
    { id: 'c6', msg: 'feat: deprecate XML export', kind: 'deprecated' }
  ];
  var RN_FROM = [2, 4, 1];
  var bump = function (v, cs) {
    if (cs.some(function (c) { return c.breaking; })) return [v[0] + 1, 0, 0];
    if (cs.some(function (c) { return c.kind === 'added' || c.kind === 'deprecated'; })) return [v[0], v[1] + 1, 0];
    return [v[0], v[1], v[2] + 1];
  };
  var RN_TO = bump(RN_FROM, RN_C);
  var RN_KEPT = RN_C.filter(function (c) { return c.kind !== 'internal'; }).length;
  if (RN_TO.join('.') !== '3.0.0' || RN_KEPT !== 5) throw new Error('release-notes: data drifted');
  /* notes sections in display order (breaking first); each lists the commit it comes from */
  var RN_SEC = [
    { id: 'removed', from: 'c3', t: 'red', h: '⚠ Removed（破壊的変更）', txt: 'v1 のエクスポート API は廃止されました。<code>/v2/export</code> を使ってください。移行ガイドを参照してください。' },
    { id: 'added', from: 'c0', t: 'green', h: 'Added', txt: 'どのレポートも CSV ファイルとしてエクスポートできます。' },
    { id: 'deprecated', from: 'c6', t: 'amber', h: 'Deprecated（非推奨）', txt: 'XML エクスポートは 4.0 で削除されます。代わりに CSV を使ってください。' },
    { id: 'fixed', from: 'c1', t: 'blue', h: 'Fixed（修正）', txt: '空のプロジェクトを開いてもアプリがクラッシュしなくなりました。' },
    { id: 'security', from: 'c5', t: 'purple', h: 'Security（セキュリティ）', txt: 'コメント欄のクロスサイトスクリプティングの問題を修正しました。更新してください。' }
  ];
  var rnShow = function (a, ids) {
    ids.forEach(function (id) {
      var s = RN_SEC.filter(function (x) { return x.id === id; })[0];
      a.rm('tw-rn-' + id, 'tw-off'); a.text('tw-rn-' + id + '-t', s.txt);
      a.send('tw-rn-' + s.from, 'tw-rn-' + id, '→'); a.add('tw-rn-' + s.from, 'tw-good');
    });
  };
  var ver = function (v) { return v.join('.'); };
  S.push({
    level: 'mid', id: 'release-notes', title: 'リリースノート', pillar: 'リリース', file: 'release-notes.md',
    tag: 'コミットを<b>ユーザーが気にする</b>ノートに変えます：変更の種類でまとめ、破壊的変更を先に、正しいバージョン番号で。',
    code: RN.code,
    html:
      I('tw-rn-log', 14, 18, '<div class="hd">git log v' + ver(RN_FROM) + '..HEAD</div>' + RN_C.map(function (c) {
        return '<div class="tw-ln" id="tw-rn-' + c.id + '">' + c.msg + '</div>';
      }).join(''), { w: 330, cls: 'card gray tw-doc tw-rn hidden' }) +
      I('tw-rn-notes', 364, 18, '<div class="hd" id="tw-rn-head">## [?] · Kumo Reports</div>' + RN_SEC.map(function (s) {
        return '<div class="tw-ln tw-rn-sec tw-off ' + s.t + '" id="tw-rn-' + s.id + '"><b>' + s.h + '</b><span id="tw-rn-' + s.id + '-t"></span></div>';
      }).join(''), { w: 420, cls: 'card gray tw-doc hidden' }) +
      I('tw-rn-semver', 14, 268, '<div class="hd">セマンティックバージョニング</div><div class="tw-rn-ver" id="tw-rn-ver">' + ver(RN_FROM) + ' → ?</div>' +
        '<div class="tw-chips tw-rn-sv" style="justify-content:center;margin-top:6px"><span class="chip red">MAJOR：破壊的</span><span class="chip green">MINOR：機能</span><span class="chip blue">PATCH：修正</span></div>',
        { w: 330, cls: 'card gray hidden' }) +
      moral('tw-rn-moral', 'ユーザーにとって何が変わったかを書く'),
    steps: [
      { line: RN.at('h', 'l1'), say: 'Kumo Reports の出荷準備ができました。前回から <b>' + RN_C.length + ' 件のコミット</b>が対象です。起点はバージョン ' + ver(RN_FROM) + '.', run: function (a) {
        a.show('tw-rn-log tw-rn-notes');
      }, wait: 3400 },
      { line: RN.at('h2', 'c1', 'c2'), say: 'コミットは開発者が開発者向けに書いたものです。リファクタリングのような<b>内部の作業</b>はユーザーには意味がないので、載せません。', run: function (a) {
        RN_C.forEach(function (c) { if (c.kind === 'internal') a.add('tw-rn-' + c.id, 'tw-strike'); });
      }, wait: 3800 },
      { line: RN.at('h3', 'g1', 'g2', 'g3'), say: '残りを<b>変更の種類</b>でまとめます。Keep a Changelog の慣例では、Added、Changed、Deprecated、Removed、Fixed、Security の 6 つの見出しを使います。', run: function (a) {
        tone(a, 'tw-rn-notes', 'blue');
        RN_SEC.forEach(function (s) { a.rm('tw-rn-' + s.id, 'tw-off'); a.text('tw-rn-' + s.id + '-t', ''); });
      }, wait: 4200 },
      { line: RN.at('h4', 'u1'), say: '各行をユーザー向けに書き直します：<b>ユーザーが気づく効果</b>を。「プロジェクトローダーの null チェック」は「空のプロジェクトでもアプリがクラッシュしない」になります。', run: function (a) {
        rnShow(a, ['added', 'fixed']);
      }, wait: 4200 },
      { line: RN.at('u2'), say: '<b>破壊的変更は先頭に</b>、何をすればよいかを正確に添えて。ビルドの失敗で初めて知る人がいてはいけません。', run: function (a) {
        rnShow(a, ['removed']); a.flash('tw-rn-removed');
      }, wait: 3800 },
      { line: RN.at('g1', 'g2'), say: '非推奨の告知は、ユーザーに<b>移行する時間</b>を与えます。セキュリティ修正は更新を促しますが、攻撃者への手引きにはしません。', run: function (a) {
        rnShow(a, ['deprecated', 'security']);
      }, wait: 3800 },
      { line: RN.at('h5', 'v1'), say: '次は番号です。<b>セマンティックバージョニング</b>は MAJOR.MINOR.PATCH の 3 つの部分からなり、それぞれが約束を表します。', run: function (a) {
        a.show('tw-rn-semver'); RN_C.forEach(function (c) { a.rm('tw-rn-' + c.id, 'tw-good'); });
      }, wait: 3800 },
      { line: RN.at('v2'), say: '<b>破壊的変更</b>があるので MAJOR が上がり、ほかは 0 に戻ります： ' + ver(RN_FROM) + ' → <b>' + ver(RN_TO) + '</b>.', run: function (a) {
        a.set('tw-rn-ver', ver(RN_FROM) + ' → <em>' + ver(RN_TO) + '</em>'); tone(a, 'tw-rn-semver', 'green');
        a.text('tw-rn-head', '## [' + ver(RN_TO) + '] · Kumo Reports'); a.add('tw-rn-c3', 'tw-bad');
      }, wait: 4000 },
      { say: '<b>ユーザーにとって何が変わったか</b>を書き、正直に番号を付けましょう。', run: function (a) {
        a.show('tw-rn-moral');
      }, wait: 3200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'procedures': {
      facts: [
        ['手順書（プロシージャ）', '読み手を 1 つの目標に導く番号付きの手順'],
        ['前提条件', '手順 1 の前に読み手が必要とするもの：権限、ツール、ファイル'],
        ['命令形', '手順は動詞で始める：「開く」「選ぶ」「実行する」'],
        ['ステップの結果', '読み手に今何が見えているはずかを示す短い行']
      ],
      pitfalls: [
        '1 つのステップに 2〜3 個の操作を詰め込む。',
        '条件を操作の後に置く（「よろしければ削除をクリックしてください」）。',
        'ボタンを画面の表示と違う名前で呼ぶ。'
      ],
      uses: [
        'セットアップやオンボーディングのガイド。',
        '深夜 3 時に対応する当番エンジニア向けのランブック。',
        '顧客向けヘルプページやアプリ内ヘルプ。'
      ],
      interview: [
        { q: '手順書はどのくらいの長さにすべきですか？', a: 'どこまで進んだか見失わずにたどれる程度：多くは 10 ステップ程度まで。それより長ければ、見出し付きの小さなタスクに分けます。' },
        { q: '手順をどうテストしますか？', a: 'その作業をしたことがない人が手順どおりに進めるのを、手伝わずに見ます。止まったり質問したりした箇所がすべて改善点です。' }
      ]
    },
    'scannable-pages': {
      facts: [
        ['拾い読み（スキャン）', 'じっくり読む前に、何かを探してページにさっと目を走らせること'],
        ['F パターン', '視線追跡調査の知見：文字の多いページでは、人は上の数行を読み、その後左端を下へ拾い読みすることが多い'],
        ['フロントローディング', '最も重要な言葉を、見出しや行の最初に置くこと'],
        ['内容がわかる見出し', '話題の単語だけでなく、そのセクションの中身を示す見出し']
      ],
      pitfalls: [
        '「概要」「詳細」「その他」のようなあいまいな見出し。',
        'ページの半分が太字で、何も目立たない。',
        '手順に表を使う、または比較が必要なデータにリストを使う。'
      ],
      uses: [
        'ヘルプセンターの記事や FAQ。',
        '1 つの事実を探す社内 wiki。',
        '料金やプランの比較ページ。'
      ],
      interview: [
        { q: 'リストではなく表を使うのはどんなときですか？', a: '読み手が同じ項目で複数のものを比べるときです。たとえば価格や上限でプランを比べる場合。リストは順序や単独の事実に向いています。' },
        { q: 'ページが拾い読みしやすいかどうか、どう測りますか？', a: '何人かに実際の質問を出し、答えを見つけるまでの時間を変更前と変更後で計ります。' }
      ]
    },
    'code-examples': {
      facts: [
        ['動くサンプル', '貼り付けると動き、何も欠けていないコード'],
        ['プレースホルダー', 'YOUR_API_KEY のような、読み手が置き換えるべき明らかな仮の値'],
        ['期待される出力', 'サンプルが動いたときに読み手に見えるはずのもの'],
        ['ドキュメントテスト', 'ドキュメント内のコード例を実行するテスト']
      ],
      pitfalls: [
        '「誰でも知っている」として import やセットアップを省く。',
        '本物のデータのように見えるプレースホルダー。読み手が置き換えない。',
        '古いバージョン向けに書かれ、二度と実行されないサンプル。'
      ],
      uses: [
        'API のクイックスタートや SDK のガイド。',
        'README の使い方セクション。',
        'サポートチケットやフォーラムでの回答。'
      ],
      interview: [
        { q: '良いコードサンプルの条件は？', a: '貼り付けたままで動くほど完全で、1 つの考えを示すほど最小限で、安全なプレースホルダーを使い、期待される出力を示していることです。' },
        { q: 'サンプルが壊れないようにするには？', a: 'ビルドで実行できるファイルとして保存し、固定したバージョンで CI テストし、コード変更と一緒に更新します。' }
      ]
    },
    'release-notes': {
      facts: [
        ['変更履歴（Changelog）', 'バージョンごとの主な変更を、新しい順に並べたファイル'],
        ['Keep a Changelog', 'Added、Changed、Deprecated、Removed、Fixed、Security の見出しを使う慣例'],
        ['セマンティックバージョニング', 'MAJOR.MINOR.PATCH：破壊的変更、後方互換の機能追加、後方互換の修正'],
        ['非推奨（Deprecation）', '機能はまだ動くが、将来削除されるとユーザーに伝えること']
      ],
      pitfalls: [
        'git log をそのままリリースノートとして貼る。',
        '破壊的変更を長いリストの途中に埋もれさせる。',
        '未修正のセキュリティホールの詳細を攻撃者に教えてしまう。'
      ],
      uses: [
        'ライブラリや API のリリース。',
        'アプリストアの「新機能」の説明文。',
        '他チーム向けの社内プラットフォームの更新。'
      ],
      interview: [
        { q: 'コミットメッセージとリリースノートの違いは？', a: 'コミットメッセージはコードの変更を開発者に説明します。リリースノートは変更の効果と、すべきことをユーザーに説明します。' },
        { q: 'SemVer で 1.8.3 に、何も壊さない機能を追加したら次のバージョンは？', a: '1.9.0：minor が上がり、patch は 0 に戻ります。' }
      ]
    }
  });
})();
