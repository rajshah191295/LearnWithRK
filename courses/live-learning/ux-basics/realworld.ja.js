/* UX Design Basics track: Real-world lessons (level 'pro'): a sign-up form case for a Japanese client,
 * prioritising findings with stakeholders, designing for users in Japan. Same conventions as core.js
 * (notes keys, cumulative steps, checked data, uxb prefix; level styles in realworld.css).
 * Japan facts are general education; check the official source. People, companies and figures are fictional examples. */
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

  /* ======================= 10. Case: A Sign-up Form That Leaks ======================= */
  var cN = notes('ux-form-case', [
    ['t', '# ケース：つばめフィットネスの会員登録'],
    ['i', 'クライアント：オンライン会員登録で人が離脱している'],
    ['b0', ''],
    ['h1', '# 1. 漏れを見つける'],
    ['l1', '- ファネル：訪問 → 開始 → 住所ステップ → 支払い'],
    ['l2', '- 最大の落ち込み = 最初に見る場所'],
    ['b1', ''],
    ['h2', '# 2. そのステップで5人を観察'],
    ['w1', '- ハイフン付きの郵便番号が拒否される'],
    ['w2', '- 全角数字が拒否される'],
    ['w3', '- フリガナはカタカナしか受け付けない'],
    ['w4', '- 住所をすべて手入力'],
    ['b2', ''],
    ['h3', '# 3. 直す'],
    ['f1', '- 全角・半角とハイフンを受け付け、黙って変換'],
    ['f2', '- 郵便番号から都道府県と市区町村を入力'],
    ['f3', '- 入力中に各欄をチェック'],
    ['b3', ''],
    ['h4', '# 4. もう一度測る'],
    ['m1', '- 同じファネル、同じ期間の長さで'],
    ['b4', ''],
    ['h5', '# まとめ'],
    ['k1', '- フォームを、人がデータを書く方法に合わせる']
  ]);
  var C_STAGES = ['登録ページ訪問', 'フォーム開始', '住所まで完了', '支払い'];
  var C_BEFORE = [8000, 5200, 2340, 2106], C_AFTER = [8000, 5200, 3380, 3042];
  var C_STUCK = [['郵便番号のハイフンを拒否', 4], ['全角数字を拒否', 3], ['フリガナはカタカナのみ', 2]];
  var C_TESTERS = 5;
  var rate1 = function (n, d) { return (n / d * 100).toFixed(1); };
  var C_DROP = C_BEFORE.slice(1).map(function (v, k) { return pct(v, C_BEFORE[k]); });
  if (C_DROP.join(',') !== '65,45,90' || pct(C_AFTER[2], C_AFTER[1]) !== 65 || rate1(C_BEFORE[3], C_BEFORE[0]) !== '26.3' || rate1(C_AFTER[3], C_AFTER[0]) !== '38.0') throw new Error('ux-form-case: data drifted');
  var cBar = function (k, v) { return pct(v, C_BEFORE[0]) + '%'; };
  S.push({
    level: 'pro', id: 'ux-form-case', title: 'ケース：人が漏れていく登録フォーム', pillar: 'クライアント事例', file: 'form-case.md',
    tag: '<b>ファネル</b>で漏れを見つけ、そのステップで<b>5人を観察</b>し、日本特有の入力ルールを直して、もう一度測ります。',
    code: cN.code,
    html:
      I('uxb4-c-fun', 20, 16, '<div class="hd">登録ファネル · 直近30日</div>' + C_STAGES.map(function (s, k) {
        return '<div class="uxb-brow" id="uxb4-c-r' + k + '"><span>' + s + '</span><div class="uxb-track"><i class="uxb-fill" id="uxb4-c-b' + k + '"></i></div><b id="uxb4-c-v' + k + '">' + C_BEFORE[k].toLocaleString('en-US') + '</b></div>';
      }).join('') + '<div class="uxb-cap" id="uxb4-c-cap">' + f('支払い ÷ 訪問 = {0}%', rate1(C_BEFORE[3], C_BEFORE[0])) + '</div>', { w: 370, cls: 'card gray hidden' }) +
      I('uxb4-c-drop', 20, 176, f('開始した人のうち住所を終えるのは {0}% だけ', C_DROP[1]), { w: 370, cls: 'uxb-tag red hidden' }) +
      I('uxb4-c-test', 20, 222, '<div class="hd">' + f('{0}人でテスト', C_TESTERS) + '</div>' + C_STUCK.map(function (s, k) {
        return '<div class="uxb-row uxb-off" id="uxb4-c-s' + k + '"><span>' + s[0] + '</span><b>' + s[1] + '/' + C_TESTERS + '</b></div>';
      }).join('') + '<div class="uxb-row uxb-off" id="uxb4-c-s3"><span>住所を手入力</span><b>5/5</b></div>', { w: 370, cls: 'card amber hidden' }) +
      I('uxb4-c-ph', 556, 16, '<div class="uxb-ph-t">会員登録 2/3</div>' +
        '<div class="uxb-ph-l">フリガナ（セイ・メイ）</div><div class="uxb-ph-in" id="uxb4-c-i0">つばめ はなこ</div><div class="uxb-ph-msg uxb-off" id="uxb4-c-m0">全角カタカナで入力してください</div>' +
        '<div class="uxb-ph-l">郵便番号</div><div class="uxb-ph-in" id="uxb4-c-i1">150-0001</div><div class="uxb-ph-msg uxb-off" id="uxb4-c-m1">ハイフンなしで入力してください</div>' +
        '<div class="uxb-ph-l">住所</div><div class="uxb-ph-in" id="uxb4-c-i2">（手入力）</div>' +
        '<div class="uxb-ph-l">電話番号</div><div class="uxb-ph-in" id="uxb4-c-i3">０９０１２３４５６７８</div><div class="uxb-ph-msg uxb-off" id="uxb4-c-m3">半角数字で入力してください</div>' +
        '<div class="uxb-ph-btn">次へ</div>', { w: 224, cls: 'uxb-phone hidden' }) +
      I('uxb4-c-t0', 400, 66, 'ひらがなを拒否', { w: 146, cls: 'uxb-tag red hidden' }) +
      I('uxb4-c-t1', 400, 128, 'ハイフンを拒否', { w: 146, cls: 'uxb-tag red hidden' }) +
      I('uxb4-c-t2', 400, 180, '住所検索なし', { w: 146, cls: 'uxb-tag red hidden' }) +
      I('uxb4-c-t3', 400, 236, '全角を拒否', { w: 146, cls: 'uxb-tag red hidden' }) +
      moral('uxb4-c-moral', 'フォームを、人がデータを書く方法に合わせる'),
    steps: [
      { line: cN.at('t', 'i', 'h1', 'l1'), say: f('スポーツジムチェーンのつばめフィットネスから、オンライン登録が少ない理由を聞かれました。<b>ファネル</b>：訪問 {0}、支払い {1}。', C_BEFORE[0].toLocaleString('en-US'), C_BEFORE[3].toLocaleString('en-US')), run: function (a) {
        a.show('uxb4-c-fun');
        C_BEFORE.forEach(function (v, k) { a.later(150 * k, function () { a.css('uxb4-c-b' + k, 'width', cBar(k, v)); }); });
      }, wait: 3800 },
      { line: cN.at('l2'), say: f('最大の落ち込みは<b>住所のステップ</b>です。開始した人のうち、通過するのは {0}% だけ。ホーム画面ではなく、ここから始めます。', C_DROP[1]), run: function (a) {
        a.show('uxb4-c-drop'); a.css('uxb4-c-b2', '--c', 'var(--red)'); a.flash('uxb4-c-drop');
      }, wait: 3800 },
      { line: cN.at('h2'), say: f('チームは<b>{0}人の利用者</b>が自分のスマホでそのステップを入力する様子を観察します。これが彼らの見る画面です。', C_TESTERS), run: function (a) {
        a.show('uxb4-c-ph uxb4-c-test'); a.flash('uxb4-c-ph');
      }, wait: 3600 },
      { line: cN.at('w1'), say: f('{1}人中{0}人が、ふだん書くとおり<b>ハイフン付き</b>（150-0001）で郵便番号を入力します。フォームはそれを拒否します。', C_STUCK[0][1], C_TESTERS), run: function (a) {
        a.show('uxb4-c-t1'); a.add('uxb4-c-i1', 'uxb-err'); a.rm('uxb4-c-m1 uxb4-c-s0', 'uxb-off'); a.flash('uxb4-c-t1');
      }, wait: 3800 },
      { line: cN.at('w2', 'w3'), say: f('<b>全角</b>数字で入力した電話番号は失敗し（{1}人中{0}人）、ひらがなのフリガナも失敗します（{1}人中{2}人）。ルールが人ではなくデータベースに仕えています。', C_STUCK[1][1], C_TESTERS, C_STUCK[2][1]), run: function (a) {
        a.show('uxb4-c-t0 uxb4-c-t3'); a.add('uxb4-c-i0 uxb4-c-i3', 'uxb-err'); a.rm('uxb4-c-m0 uxb4-c-m3 uxb4-c-s1 uxb4-c-s2', 'uxb-off');
      }, wait: 4000 },
      { line: cN.at('w4'), say: '<b>郵便番号</b>で都道府県と市区町村は分かるのに、全員が住所をすべて手で入力しています。', run: function (a) {
        a.show('uxb4-c-t2'); a.rm('uxb4-c-s3', 'uxb-off'); a.flash('uxb4-c-t2');
      }, wait: 3600 },
      { line: cN.at('h3', 'f1', 'f2', 'f3'), say: '修正：全角・半角、ハイフン、ひらがなを受け付けて<b>黙って変換</b>し、郵便番号から住所を入力し、入力中に各欄をチェックします。', run: function (a) {
        a.rm('uxb4-c-i0 uxb4-c-i1 uxb4-c-i3', 'uxb-err'); a.add('uxb4-c-i0 uxb4-c-i1 uxb4-c-i2 uxb4-c-i3', 'uxb-ok');
        a.add('uxb4-c-m0 uxb4-c-m1 uxb4-c-m3', 'uxb-off');
        a.text('uxb4-c-i0', 'ツバメ ハナコ'); a.text('uxb4-c-i2', '東京都渋谷区…（自動入力）'); a.text('uxb4-c-i3', '09012345678');
        a.text('uxb4-c-t0', 'カタカナに変換'); a.text('uxb4-c-t1', 'ハイフンを受付'); a.text('uxb4-c-t2', '郵便番号から入力'); a.text('uxb4-c-t3', '半角に変換');
        tone(a, 'uxb4-c-t0 uxb4-c-t1 uxb4-c-t2 uxb4-c-t3', 'green');
      }, wait: 4200 },
      { line: cN.at('h4', 'm1'), say: f('1か月後、住所のステップの通過率は {1}% から <b>{0}%</b> に。支払い ÷ 訪問は {2}% から <b>{3}%</b> に上がりました。', pct(C_AFTER[2], C_AFTER[1]), C_DROP[1], rate1(C_BEFORE[3], C_BEFORE[0]), rate1(C_AFTER[3], C_AFTER[0])), run: function (a) {
        a.hide('uxb4-c-drop'); a.css('uxb4-c-b2', '--c', 'var(--green)');
        C_AFTER.forEach(function (v, k) { a.css('uxb4-c-b' + k, 'width', cBar(k, v)); a.text('uxb4-c-v' + k, v.toLocaleString('en-US')); });
        a.set('uxb4-c-cap', f('支払い ÷ 訪問 = {0}% → {1}%', rate1(C_BEFORE[3], C_BEFORE[0]), rate1(C_AFTER[3], C_AFTER[0])));
        tone(a, 'uxb4-c-fun', 'green');
      }, wait: 4200 },
      { line: cN.at('h5', 'k1'), say: 'フォームは、データベースの保存形式ではなく、人が<b>データを書く方法</b>に合わせましょう。', run: function (a) {
        a.show('uxb4-c-moral');
      }, wait: 3200 }
    ]
  });

  /* ======================= 11. Case: Prioritising Findings ======================= */
  var pN = notes('ux-prioritise', [
    ['t', '# ケース：星野トラベルのテスト結果'],
    ['i', '発見事項6件、スプリント1回：何から？'],
    ['b0', ''],
    ['h1', '# 各発見事項にスコアを付ける'],
    ['s1', '- スコア = 影響を受けた人数（5人中）× 重大度（1〜4）'],
    ['s2', '- 工数を加える：S、M、L'],
    ['b1', ''],
    ['h2', '# インパクト / 工数マトリクス'],
    ['q1', '- クイックウィン：高スコア、小さな工数 → 今すぐ'],
    ['q2', '- 大きな賭け：高スコア、大きめの工数 → 計画する'],
    ['q3', '- 後回し：低スコア'],
    ['b2', ''],
    ['h3', '# 関係者と進める'],
    ['w1', '- 意見には根拠と、テストの提案で応える'],
    ['w2', '- 根回し：会議の前に主要な人へ説明'],
    ['w3', '- レポート：上位3つの問題、短い動画、発言'],
    ['b3', ''],
    ['h4', '# まとめ'],
    ['k1', '- 最も多くの利用者を困らせる問題から直し、理由を示す']
  ]);
  /* [finding, users affected of 5, severity 1-4, effort] */
  var P_F = [
    ['総額が最後にしか出ない', 5, 3, 'M'],
    ['日付ピッカーがスマホで使いにくい', 4, 3, 'S'],
    ['メッセージではなくエラーコード', 3, 3, 'S'],
    ['エラーでカード入力が消える', 2, 4, 'S'],
    ['検索の絞り込みが見つけにくい', 3, 2, 'L'],
    ['ホームのバナーが見られていない', 2, 1, 'M']
  ];
  var P_HIGH = 8;
  var P_SC = P_F.map(function (p) { return p[1] * p[2]; });
  var P_Q = P_F.map(function (p, k) { return P_SC[k] >= P_HIGH ? (p[3] === 'S' ? 'win' : 'bet') : 'later'; });
  if (P_SC.join(',') !== '15,12,9,8,6,2' || P_Q.join(',') !== 'bet,win,win,win,later,later') throw new Error('ux-prioritise: data drifted');
  /* chip positions inside the matrix (quadrant + slot) */
  var P_POS = { win: [[412, 64], [412, 104], [412, 144]], bet: [[600, 64]], later: [[600, 236], [600, 276]] };
  var pSlot = function (k) { var q = P_Q[k], n = 0; for (var j = 0; j < k; j++) if (P_Q[j] === q) n++; return P_POS[q][n]; };
  S.push({
    level: 'pro', id: 'ux-prioritise', title: 'ケース：発見事項の優先順位付け', pillar: '関係者', file: 'prioritise.md',
    tag: '発見事項を<b>影響人数 × 重大度</b>で採点し、<b>インパクト/工数</b>マトリクスに配置して、根拠で支持を得ます。',
    code: pN.code,
    html:
      I('uxb4-p-list', 20, 16, '<div class="hd">発見事項 · 5人でテスト</div>' + P_F.map(function (p, k) {
        return '<div class="uxb4-f" id="uxb4-p-r' + k + '"><span>' + p[0] + '</span><em>' + p[1] + '×' + p[2] + '</em><b class="uxb-off" id="uxb4-p-s' + k + '">' + P_SC[k] + '</b><i>' + p[3] + '</i></div>';
      }).join(''), { w: 364, cls: 'card gray hidden' }) +
      I('uxb4-p-mx', 400, 16, '<div class="uxb4-q uxb4-qw"><span>クイックウィン</span></div><div class="uxb4-q uxb4-qb"><span>大きな賭け</span></div>' +
        '<div class="uxb4-q uxb4-qf"><span>穴埋め</span></div><div class="uxb4-q uxb4-ql"><span>後回し</span></div>' +
        '<div class="uxb4-ax uxb4-axx">工数 →</div><div class="uxb4-ax uxb4-axy">スコア ↑</div>', { w: 380, h: 340, cls: 'uxb4-mx hidden' }) +
      P_F.map(function (p, k) {
        var s = pSlot(k);
        return I('uxb4-p-c' + k, s[0], s[1], p[0], { w: 168, cls: 'uxb4-chip hidden' });
      }).join('') +
      I('uxb4-p-dir', 20, 262, '<div class="hd">部長：「ホームのバナーを先に！」</div><div class="uxb-cap" id="uxb4-p-dirt">データ：気づいたのは5人中2人、誰も止まらなかった。</div>', { w: 364, cls: 'card amber hidden' }) +
      I('uxb4-p-nema', 20, 340, '<span class="chip purple">根回し：会議前に1対1で説明</span>', { w: 364, cls: 'hidden' }) +
      moral('uxb4-p-moral', '最も多くの利用者を困らせる問題から直し、理由を示す'),
    steps: [
      { line: pN.at('t', 'i'), say: '星野トラベルが予約サイトを5人でテストしました。<b>発見事項は6件</b>、スプリントは2週間が1回です。', run: function (a) {
        a.show('uxb4-p-list'); a.flash('uxb4-p-list');
      }, wait: 3400 },
      { line: pN.at('h1', 's1'), say: f('それぞれを<b>影響人数 × 重大度</b>で採点します。「総額が最後にしか出ない」は5人全員に影響し、5 × 3 = <b>{0}</b>。', P_SC[0]), run: function (a) {
        P_F.forEach(function (p, k) { a.later(120 * k, function () { a.rm('uxb4-p-s' + k, 'uxb-off'); }); });
      }, wait: 3800 },
      { line: pN.at('s2', 'h2'), say: '開発者から<b>工数</b>を聞き、各発見事項を<b>インパクト / 工数</b>マトリクスに配置します。', run: function (a) {
        a.show('uxb4-p-mx');
        P_F.forEach(function (p, k) { a.later(120 * k, function () { a.show('uxb4-p-c' + k); }); });
      }, wait: 3800 },
      { line: pN.at('q1'), say: f('<b>クイックウィン</b>：3件がスコア {0} 以上で工数も小さいので、今回のスプリントに入れます。', P_HIGH), run: function (a) {
        a.add('uxb4-p-c1 uxb4-p-c2 uxb4-p-c3', 'uxb4-go'); a.add('uxb4-p-r1 uxb4-p-r2 uxb4-p-r3', 'uxb4-on');
      }, wait: 3600 },
      { line: pN.at('q2'), say: '<b>大きな賭け</b>：総額を早く表示するには、料金ルールとバックエンドの作業が関わります。独立したプロジェクトとして計画します。', run: function (a) {
        a.add('uxb4-p-c0', 'uxb4-plan'); a.flash('uxb4-p-c0');
      }, wait: 3600 },
      { line: pN.at('q3', 'w1'), say: '部長は<b>ホームのバナー</b>を先にしたいと言います。それは「後回し」にあります。根拠で応え、次のラウンドで新しいバナーをテストすることを提案します。', run: function (a) {
        a.show('uxb4-p-dir'); a.add('uxb4-p-c5', 'uxb4-hot'); a.flash('uxb4-p-c5');
      }, wait: 4000 },
      { line: pN.at('w2'), say: '多くの日本企業では、決定は会議の前に準備されます。<b>根回し</b>：まず部長や主要な人に1人ずつ説明します。', run: function (a) {
        a.show('uxb4-p-nema'); a.text('uxb4-p-dirt', '動画を見せて1対1で説明：バナーは後でテストすることに同意。'); tone(a, 'uxb4-p-dir', 'green');
      }, wait: 4000 },
      { line: pN.at('w3'), say: 'レポートは短く：<b>上位3つの問題</b>、それぞれ利用者が苦労する30秒の動画、そして本人の言葉です。', run: function (a) {
        a.add('uxb4-p-r0 uxb4-p-r1 uxb4-p-r2', 'uxb4-top'); a.flash('uxb4-p-r0 uxb4-p-r1 uxb4-p-r2');
      }, wait: 3600 },
      { line: pN.at('h4', 'k1'), say: '<b>最も多くの利用者</b>を困らせる問題から直し、理由を示しましょう。', run: function (a) {
        a.show('uxb4-p-moral');
      }, wait: 3200 }
    ]
  });

  /* ======================= 12. Designing for Users in Japan ======================= */
  var jN = notes('ux-japan', [
    ['t', '# 日本の利用者のためのデザイン'],
    ['i', 'グローバルなテンプレートには現地向けの変更が必要'],
    ['b0', ''],
    ['h1', '# フォーム'],
    ['f1', '- 姓を先に、読み方のフリガナも'],
    ['f2', '- 郵便番号を最初に。都道府県と市区町村を自動入力'],
    ['b1', ''],
    ['h2', '# 支払いと口調'],
    ['p1', '- カード以外も：コンビニ、銀行、QRコード、キャリア決済'],
    ['p2', '- 丁寧なです・ます調の文言。エラーはおわびして案内する'],
    ['b2', ''],
    ['h3', '# 高齢化社会'],
    ['a1', '- 約29%が65歳以上（2023年）'],
    ['a2', '- 読みやすい文字サイズ、強いコントラスト、簡単なステップ'],
    ['b3', ''],
    ['h4', '# ルール（公式情報を確認）'],
    ['r1', '- 2024年4月から民間事業者にも合理的配慮の提供が義務'],
    ['r2', '- JIS X 8341-3 が Web アクセシビリティの規格'],
    ['b4', ''],
    ['h5', '# 現地でテスト'],
    ['l1', '- 日本の利用者を集め、日本語でテスト'],
    ['b5', ''],
    ['h6', '# まとめ'],
    ['k1', '- 言葉だけでなく、流れをローカライズする']
  ]);
  var J_ROWS = ['名前の順序とフリガナ', '郵便番号が先', '現地の支払い方法', '丁寧な口調', '高齢者にも読みやすい', '現地の利用者でテスト済み'];
  var J_OLD = 29;
  if (J_ROWS.length !== 6 || J_OLD < 25 || J_OLD > 33) throw new Error('ux-japan: data drifted');
  S.push({
    level: 'pro', id: 'ux-japan', title: '日本の利用者のためのデザイン', pillar: '日本市場', file: 'japan.md',
    tag: 'グローバルな登録フローを日本で使えるようにします：<b>名前、住所、支払い、口調</b>、そして<b>高齢の利用者</b>。',
    code: jN.code,
    html:
      I('uxb4-j-ph', 24, 12, '<div class="uxb-ph-t" id="uxb4-j-tt">Create account</div>' +
        '<div id="uxb4-j-name"><div class="uxb-ph-l">First name · Last name</div><div class="uxb-ph-in">Hanako · Tsubame</div></div>' +
        '<div id="uxb4-j-addr"><div class="uxb-ph-l">Street, City, ZIP</div><div class="uxb-ph-in">…</div></div>' +
        '<div id="uxb4-j-pay"><div class="uxb-ph-l">Payment</div><div class="uxb4-pays"><span class="chip">Card</span></div></div>' +
        '<div class="uxb-ph-btn" id="uxb4-j-btn">Submit</div><div class="uxb-ph-msg uxb-off" id="uxb4-j-msg">恐れ入りますが、郵便番号をご確認ください。</div>', { w: 252, cls: 'uxb-phone uxb4-jph hidden' }) +
      I('uxb4-j-list', 300, 12, '<div class="hd">日本向けの準備は？</div>' + J_ROWS.map(function (r, k) {
        return '<div class="uxb-row uxb-dim" id="uxb4-j-r' + k + '"><span>' + r + '</span><b>✓</b></div>';
      }).join(''), { w: 236, cls: 'card green hidden' }) +
      I('uxb4-j-age', 552, 12, '<div class="hd">65歳以上</div><div class="uxb4-big">' + J_OLD + '%</div><div class="uxb-cap">日本の人口に占める割合（2023年）</div>', { w: 228, cls: 'card blue hidden' }) +
      I('uxb4-j-law', 552, 132, '<div class="hd">知っておきたいルール</div><div class="uxb-cap">2024年4月から：民間事業者にも合理的配慮の提供が義務。JIS X 8341-3：Web アクセシビリティの規格。学習用の情報です。公式情報を確認してください。</div>', { w: 228, cls: 'card amber hidden' }) +
      I('uxb4-j-loc', 300, 290, '<div class="hd">現地でテスト</div><div class="uxb-cap">日本の利用者5人を集め、うち1〜2人は65歳以上に。日本語で、本人のスマホでテスト。</div>', { w: 480, cls: 'card purple hidden' }) +
      moral('uxb4-j-moral', '言葉だけでなく、流れをローカライズする'),
    steps: [
      { line: jN.at('t', 'i'), say: 'あるグローバルアプリが登録フォームをそのまま日本に持ち込みます。<b>翻訳</b>はできても、日本の人がフォームを書く方法にはまだ合っていません。', run: function (a) {
        a.show('uxb4-j-ph uxb4-j-list'); a.flash('uxb4-j-ph');
      }, wait: 3600 },
      { line: jN.at('h1', 'f1'), say: '名前：<b>姓が先</b>（姓、次に名）。そして漢字の読み方がスタッフに分かるよう<b>フリガナ</b>を。', run: function (a) {
        a.text('uxb4-j-name', '<div class="uxb-ph-l">姓 · 名</div><div class="uxb-ph-in">燕 · 花子</div><div class="uxb-ph-l">セイ · メイ</div><div class="uxb-ph-in">ツバメ · ハナコ</div>');
        a.text('uxb4-j-tt', '会員登録'); a.rm('uxb4-j-r0', 'uxb-dim'); a.add('uxb4-j-r0', 'uxb-on');
      }, wait: 3800 },
      { line: jN.at('f2'), say: '住所は大きい単位から小さい単位へ。<b>7桁の郵便番号</b>を最初に置き、都道府県と市区町村を自動で入力します。', run: function (a) {
        a.text('uxb4-j-addr', '<div class="uxb-ph-l">〒 郵便番号</div><div class="uxb-ph-in">150-0001</div><div class="uxb-ph-l">都道府県 · 市区町村</div><div class="uxb-ph-in uxb-ok">東京都 · 渋谷区</div>');
        a.rm('uxb4-j-r1', 'uxb-dim'); a.add('uxb4-j-r1', 'uxb-on');
      }, wait: 3800 },
      { line: jN.at('h2', 'p1'), say: '支払い：<b>コンビニ</b>、銀行振込、<b>QRコード</b>、携帯電話料金とまとめて払う人も多くいます。よく使われるものを用意しましょう。', run: function (a) {
        a.text('uxb4-j-pay', '<div class="uxb-ph-l">お支払い方法</div><div class="uxb4-pays"><span class="chip">カード</span><span class="chip">コンビニ</span><span class="chip">銀行振込</span><span class="chip">QR</span><span class="chip">キャリア決済</span></div>');
        a.rm('uxb4-j-r2', 'uxb-dim'); a.add('uxb4-j-r2', 'uxb-on');
      }, wait: 3800 },
      { line: jN.at('p2'), say: '口調：ボタンやメッセージは<b>丁寧なです・ます</b>調で。エラーはまずおわびし、何を確認すればよいかを具体的に伝えます。', run: function (a) {
        a.text('uxb4-j-btn', '確認画面へ進む'); a.rm('uxb4-j-msg', 'uxb-off');
        a.rm('uxb4-j-r3', 'uxb-dim'); a.add('uxb4-j-r3', 'uxb-on');
      }, wait: 3800 },
      { line: jN.at('h3', 'a1', 'a2'), say: f('日本の人口の約 <b>{0}%</b> が65歳以上です。大きめの文字、強いコントラスト、少ないステップはこの人たちを助け、ほかの人にも役立ちます。', J_OLD), run: function (a) {
        a.show('uxb4-j-age'); a.add('uxb4-j-ph', 'uxb4-large');
        a.rm('uxb4-j-r4', 'uxb-dim'); a.add('uxb4-j-r4', 'uxb-on');
      }, wait: 4000 },
      { line: jN.at('h4', 'r1', 'r2'), say: 'ルール：<b>2024年4月</b>から、民間事業者にも障害のある人への合理的配慮の提供が義務になりました。詳しくは公式情報を確認してください。', run: function (a) {
        a.show('uxb4-j-law'); a.flash('uxb4-j-law');
      }, wait: 4000 },
      { line: jN.at('h5', 'l1'), say: '<b>思い込み</b>でデザインしないこと。日本の利用者を集め、高齢の人も含め、日本語で本人のスマホでテストします。', run: function (a) {
        a.show('uxb4-j-loc'); a.rm('uxb4-j-r5', 'uxb-dim'); a.add('uxb4-j-r5', 'uxb-on');
      }, wait: 3800 },
      { line: jN.at('h6', 'k1'), say: '言葉だけでなく、<b>流れ</b>をローカライズしましょう。', run: function (a) {
        a.show('uxb4-j-moral');
      }, wait: 3200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ux-form-case': {
      facts: [
        ['ファネル', '体験の各ステップにいる人数。最大の落ち込みが、どこを見るべきかを示す'],
        ['全角 / 半角', '日本語入力では英数字が全角にも半角にもなる。良いフォームはどちらも受け付ける'],
        ['フリガナ', '名前の読み方をかなで書いたもの。カタカナで求めることが多い。ひらがなの入力は拒否するより変換する方が親切'],
        ['郵便番号検索', '日本の7桁の郵便番号は都道府県、市区町村、町域に対応するので、フォームで自動入力できる'],
        ['前 / 後', '同じファネルを同じ長さの期間で比べ、キャンペーンなどほかの変化にも注意する']
      ],
      pitfalls: [
        '人が実際に離脱する場所ではなく、いちばん目立つからとホーム画面から始めること。',
        '期待する形式を示さず「無効です」とだけ言うエラーメッセージ。',
        '実際はセールや広告キャンペーンによる上昇を、リデザインの成果にしてしまうこと。'
      ],
      uses: [
        '日本の会員登録、保険の見積もり、銀行口座開設、EC の購入フォーム。',
        '名前、住所、電話番号を入力するあらゆるフォーム。'
      ],
      interview: [
        { q: '公開後に登録数が落ちました。原因をどう調べますか？', a: 'ファネルで最大の落ち込みのステップを見つけ、何人かの利用者がそのステップを完了する様子を観察し、何人に影響したかで問題を並べ、最悪のものを直し、同じ長さの期間で同じファネルを比べます。' }
      ]
    },
    'ux-prioritise': {
      facts: [
        ['優先度スコア', '影響人数 × 重大度のような簡単なスコアでトレードオフが見える。目安であって、絶対の法則ではない'],
        ['インパクト / 工数マトリクス', '2 × 2 の表：クイックウィン、大きな賭け、穴埋め、後回し'],
        ['根回し', '正式な会議の前に行う、非公式な1対1の相談。日本の組織でよく見られる'],
        ['ハイライト動画', '利用者が苦労する短い動画。どんなグラフより説得力があることが多い']
      ],
      pitfalls: [
        '最も多くの利用者を困らせる問題ではなく、いちばん声の大きい関係者が気にする問題を直すこと。',
        '誰も読まない60ページのレポート。根拠付きで上位の問題に絞る。',
        '大きな会議で、上の立場の人を悪い知らせで驚かせること。'
      ],
      uses: [
        'ユーザビリティテストをスプリント計画に落とし込むとき。',
        'デザインチームが管理職に選択の理由を説明する必要があるクライアント案件。'
      ],
      interview: [
        { q: '上の立場の関係者が、あなたの発見事項に反対しています。どうしますか？', a: '全体会議の前に会い、動画と数字を見せ、懸念に耳を傾け、相手のアイデアを小さくテストすることを提案します。どんな根拠があればお互いの考えが変わるかを合意します。' }
      ]
    },
    'ux-japan': {
      facts: [
        ['名前の順序', '日本の名前は姓を先に書く。フォームではふつう姓と名を分け、フリガナも求める'],
        ['住所', '大きい単位から小さい単位へ書く：郵便番号、都道府県、市区町村、町域、番地、建物'],
        ['支払い', 'カード以外に、コンビニ払い、銀行振込、QRコード決済、キャリア決済がよく使われる'],
        ['高齢化', '2023年、日本の人口の約29%が65歳以上だった（総務省統計局の推計）'],
        ['アクセシビリティ', '改正障害者差別解消法により、2024年4月から民間事業者にも合理的配慮の提供が義務になった。JIS X 8341-3 が Web の規格（学習用の情報。公式情報を確認すること）']
      ],
      pitfalls: [
        '言葉は翻訳しても、「First name / Last name」や ZIP 欄をそのまま残すこと。',
        '日本の利用者全員に1つのスタイルが合うと思い込むこと。実際の現地の利用者でテストする。',
        '日本語では失礼に感じる、くだけた、またはぶっきらぼうなエラーメッセージ。'
      ],
      uses: [
        'グローバルなアプリや SaaS 製品を日本で始めるとき。',
        '日本企業が高齢の顧客向けにサービスをリデザインするとき。'
      ],
      interview: [
        { q: '登録フォームを日本向けにするとき、最初に何を変えますか？', a: '名前の順序とフリガナ、郵便番号が先で検索できる住所、全角・半角入力の受け付け、現地の支払い方法、丁寧な文言です。そのうえで、高齢の人を含む現地の利用者でテストします。' }
      ]
    }
  });
})();
