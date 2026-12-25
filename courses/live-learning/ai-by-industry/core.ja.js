/* AI Use Cases by Industry track — Foundations (level 'core'): the five kinds of AI use case, sorting a
 * business problem into a type, and where each type pays off across industries.
 * Stage is 800 x 450 px. The right panel is a NOTES panel (lang: 'notes'); each step highlights note lines
 * found by their exact full text (at('...')), so the Japanese copy still lines up.
 * Every step calls render(a, n), which paints the complete picture for step n, so a deep link or a jump
 * lands on the same picture as playback. Every class and id starts with taibyindust- (CSS: core.css).
 * All people, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'taibyindust-c-';
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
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
  var scene = function (key) {
    var all = [];
    var id = function (k) { return P + key + '-' + k; };
    var ids = function (ks) { return ks.split(' ').filter(Boolean).map(id).join(' '); };
    var item = function (k, x, y, html, o) { o = o || {}; all.push(id(k)); o.cls = (o.cls || '') + ' hidden'; return I(id(k), x, y, html, o); };
    var paint = function (a, ks) {
      var on = ks.split(' ').filter(Boolean).map(id);
      var off = all.filter(function (i) { return on.indexOf(i) < 0; });
      if (off.length) a.hide(off.join(' '));
      if (on.length) a.show(on.join(' '));
    };
    return { id: id, ids: ids, item: item, paint: paint };
  };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  /* the five types: tone + short label, shared by all three lessons */
  var TYPES = ['予測', '検知', '推薦', '生成', '自動化'];
  var TT = ['blue', 'red', 'purple', 'green', 'amber'];

  var S = [];

  /* ======================= 1. Five Kinds of AI Use Case ======================= */
  (function () {
    var s = scene('ft');
    var code = [
      '# AI ユースケースの五つの種類',
      '「AI を使う」では曖昧すぎて計画できない',
      'AI がどんな仕事をするかを問う',
      '',
      '# 予測',
      '- 将来の数値や結果を見積もる',
      '- 例: 来週の需要',
      '# 検知',
      '- 異常や不良を見つける',
      '- 例: 不審なカード決済',
      '# 推薦',
      '- 一人のために選択肢を順位付け',
      '- 例: 買い物客が好みそうな商品',
      '# 生成',
      '- 新しい文章、画像、コードを作る',
      '- 例: 返信の下書き',
      '# 自動化',
      '- タスクを最初から最後まで実行',
      '- 例: 請求書を読んで支払う',
      '',
      '# 出力に基づいて動くのは誰?',
      '- 最初の四つ: 人が判断',
      '- 自動化: システムが動くので、ガードレールを追加'
    ];
    var at = finder(code, 'five-types');
    /* Predict: umbrella sales (units) for three weeks, then the forecast */
    var HIST = [42, 48, 45], FC = 50, BMAX = 60;
    /* Detect: eight card payments in ¥1,000; the odd one is more than 5x the median */
    var PAY = [3, 2, 4, 3, 96, 3, 2, 4];
    var sorted = PAY.slice().sort(function (x, y) { return x - y; });
    var MED = (sorted[3] + sorted[4]) / 2;
    var ODD = PAY.map(function (v, k) { return v > 5 * MED ? k : -1; }).filter(function (k) { return k >= 0; });
    /* Recommend: three products and the model's scores, shown in rank order */
    var REC = [['傘', 0.82], ['長靴', 0.64], ['レインコート', 0.41]];
    if (MED !== 3 || ODD.length !== 1 || ODD[0] !== 4 || FC <= Math.max.apply(null, HIST) || FC > BMAX) throw new Error('five-types: data');
    REC.forEach(function (r, k) { if (k && r[1] > REC[k - 1][1]) throw new Error('five-types: ranking'); });

    var QS = ['何が起こる?', '何がおかしい?', 'この人に合うのは?', '下書きできる?', 'そのまま実行できる?'];
    var OUT = ['数値', 'フラグ', '順位付きリスト', '下書き', 'アクション'];
    var X0 = 14, W = 148, GAP = 7;
    var vis = [
      '<div class="taibyindust-c-chart">' + HIST.map(function (v, k) {
        return '<i class="taibyindust-c-bar" id="' + s.id('b' + k) + '"></i>';
      }).join('') + '<i class="taibyindust-c-bar taibyindust-c-fc" id="' + s.id('b3') + '"></i></div>' +
        '<div class="taibyindust-c-cap" id="' + s.id('fcv') + '">来週: <b>' + FC + '</b></div>',
      '<div class="taibyindust-c-dots">' + PAY.map(function (v, k) { return '<i id="' + s.id('d' + k) + '"></i>'; }).join('') + '</div>' +
        '<div class="taibyindust-c-cap" id="' + s.id('oddv') + '">¥' + PAY[ODD[0]] + 'k / 通常 ¥' + MED + 'k</div>',
      '<ol class="taibyindust-c-rank">' + REC.map(function (r, k) {
        return '<li id="' + s.id('r' + k) + '"><span>' + r[0] + '</span><b>' + r[1].toFixed(2) + '</b></li>';
      }).join('') + '</ol>',
      '<div class="taibyindust-c-doc">' + range(4).map(function (k) { return '<i id="' + s.id('l' + k) + '"></i>'; }).join('') + '</div>' +
        '<div class="taibyindust-c-cap">下書き</div>',
      '<div class="taibyindust-c-flow">' + ['読む', '照合', '支払う'].map(function (t, k) {
        return '<span class="chip" id="' + s.id('f' + k) + '">' + t + '</span>';
      }).join('') + '</div>'
    ];
    var html = s.item('q', 220, 10, '<b>「AI をどこで使える？」</b>', { w: 360, cls: 'taibyindust-c-ask' });
    TYPES.forEach(function (t, k) {
      html += s.item('k' + k, X0 + k * (W + GAP), 64,
        '<div class="hd">' + t + '</div><div class="taibyindust-c-vis">' + vis[k] + '</div>' +
        '<div class="taibyindust-c-q" id="' + s.id('qq' + k) + '">' + QS[k] + '</div>' +
        '<div class="taibyindust-c-out" id="' + s.id('o' + k) + '">→ ' + OUT[k] + '</div>',
        { w: W, cls: 'card taibyindust-card ' + TT[k] });
    });
    html += s.item('sc', 14, 318,
      '<div class="taibyindust-c-scale"><span>人が判断</span><i></i><span>システムが実行</span></div>', { w: 772 }) +
      s.item('gd', 610, 346, '<span class="chip amber">+ ガードレール</span>', { w: 176, cls: 'taibyindust-c-right' }) +
      s.item('m', 0, 398, '<span>AI の仕事を特定し、それを軸に計画する</span>', { w: 800, cls: 'moral' });

    var render = function (a, n) {
      var on = 'q';
      for (var k = 0; k < 5; k++) if (n >= k + 1) on += ' k' + k;
      if (n >= 7) on += ' sc gd';
      if (n >= 8) on += ' m';
      s.paint(a, on);
      HIST.concat([FC]).forEach(function (v, k) { a.css(s.id('b' + k), 'height', (n >= 1 ? Math.round(v / BMAX * 100) : 0) + '%'); });
      a[n >= 1 ? 'add' : 'rm'](s.id('fcv'), 'taibyindust-on');
      PAY.forEach(function (v, k) { a[n >= 2 && ODD.indexOf(k) >= 0 ? 'add' : 'rm'](s.id('d' + k), 'taibyindust-c-odd'); });
      a[n >= 2 ? 'add' : 'rm'](s.id('oddv'), 'taibyindust-on');
      REC.forEach(function (r, k) { a[n >= 3 ? 'add' : 'rm'](s.id('r' + k), 'taibyindust-on'); });
      range(4).forEach(function (k) { a[n >= 4 ? 'add' : 'rm'](s.id('l' + k), 'taibyindust-on'); });
      range(3).forEach(function (k) { a[n >= 5 ? 'add' : 'rm'](s.id('f' + k), 'taibyindust-on'); });
      range(5).forEach(function (k) {
        a[n >= 6 ? 'add' : 'rm'](s.id('qq' + k), 'taibyindust-on');
        a[n >= 7 ? 'add' : 'rm'](s.id('o' + k), 'taibyindust-on');
      });
      a[n === 7 ? 'add' : 'rm'](s.id('k4'), 'glow');
    };
    var go = function (n, fl) { return function (a) { render(a, n); if (fl) a.flash(s.ids(fl)); }; };
    S.push({
      level: 'core', id: 'five-types', title: 'AI ユースケースの五つの種類', pillar: '全体像', file: 'five-types.md',
      tag: 'ほとんどの AI ユースケースは<b>五つの仕事</b>のどれかです: 予測、検知、推薦、生成、自動化。',
      code: code.join('\n'),
      html: html,
      steps: [
        { line: at('# AI ユースケースの五つの種類', '「AI を使う」では曖昧すぎて計画できない', 'AI がどんな仕事をするかを問う'),
          say: '取締役会が「AI をどこで使えるか？」と尋ねます。これでは曖昧すぎて計画できません。より良い問いは「AI が<b>どんな仕事</b>をするか？」です。', run: go(0, 'q'), wait: 3400 },
        { line: at('# 予測', '- 将来の数値や結果を見積もる', '- 例: 来週の需要'),
          say: '<b>予測</b>は過去から学んで未来を見積もります。三週間分の傘の売上から、来週の予測は <b>' + FC + '</b> 本です。', run: go(1, 'k0'), wait: 3600 },
        { line: at('# 検知', '- 異常や不良を見つける', '- 例: 不審なカード決済'),
          say: '<b>検知</b>はパターンに合わないものを見つけます。<b>¥' + PAY[ODD[0]] + 'k</b> の支払いが、通常の ¥' + MED + 'k から際立っています。不正の可能性があります。', run: go(2, 'k1'), wait: 3600 },
        { line: at('# 推薦', '- 一人のために選択肢を順位付け', '- 例: 買い物客が好みそうな商品'),
          say: '<b>推薦</b>は一人のために選択肢を順位付けします。この買い物客は長靴を買ったので、傘のスコアが最も高くなります。', run: go(3, 'k2'), wait: 3400 },
        { line: at('# 生成', '- 新しい文章、画像、コードを作る', '- 例: 返信の下書き'),
          say: '<b>生成</b>は新しいコンテンツを作ります: 返信、商品説明、画像、コード。出てくるのは<b>最初の下書き</b>であり、最終回答ではありません。', run: go(4, 'k3'), wait: 3600 },
        { line: at('# 自動化', '- タスクを最初から最後まで実行', '- 例: 請求書を読んで支払う'),
          say: '<b>自動化</b>はタスク全体を実行します: 請求書を読み、注文と照合し、支払う。多くの場合、他の四つを組み合わせます。', run: go(5, 'k4'), wait: 3600 },
        { line: at('「AI を使う」では曖昧すぎて計画できない', 'AI がどんな仕事をするかを問う'),
          say: 'それぞれの種類は<b>異なる問い</b>に答えます。業務課題の中に問いを見つければ、種類も見つかります。', run: go(6), wait: 3600 },
        { line: at('# 出力に基づいて動くのは誰?', '- 最初の四つ: 人が判断', '- 自動化: システムが動くので、ガードレールを追加'),
          say: '出力も異なります: 数値、フラグ、リスト、下書き、そして<b>アクション</b>。システムが自ら動くときは<b>ガードレール</b>が必要です。', run: go(7, 'gd'), wait: 3800 },
        { line: at('AI がどんな仕事をするかを問う'),
          say: 'だからまず仕事を特定します。種類がわかれば、必要なデータ、測り方、人がどこまで確認すべきかがわかります。', run: go(8, 'm'), wait: 3400 }
      ]
    });
  })();

  /* ======================= 2. From Problem to Use-Case Type ======================= */
  (function () {
    var s = scene('pt');
    var code = [
      '# 課題からユースケースの種類へ',
      'ツールではなく業務課題から始める',
      '問い: どんな出力なら解決できるか?',
      '',
      '# 出力 → 種類',
      '- 将来についての数値 → 予測',
      '- 一件へのフラグ → 検知',
      '- 一人向けの順位付きリスト → 推薦',
      '- 新しい文章や画像 → 生成',
      '- 完了したタスク → 自動化',
      '',
      '# すべての課題に AI が必要なわけではない',
      '- ルールを書けるなら、ルールを書く',
      '- AI はルールにできない曖昧なパターン向け',
      '',
      '# 実際の事例は種類を連鎖させる',
      '- 不正を検知し、ブロックを自動化'
    ];
    var at = finder(code, 'problem-to-type');
    /* six requests at Midori Retail (fictional); type 5 = a plain rule, no AI */
    var PROB = [
      ['各店舗は来週、傘を何本発注すべきですか？', 0, '傘の発注数'],
      ['どのカード決済が不正らしいか？', 1, '不審な決済'],
      ['この買い物客にどの商品を見せるか？', 2, 'おすすめ商品'],
      ['新商品の説明文を 400 件書く', 3, '400 件の文章'],
      ['各請求書を適切な承認者に回して支払う', 4, '請求書処理'],
      ['¥5,000 超の注文を 10% 引きにする', 5, '単純なルール']
    ];
    var BIN = TYPES.concat(['AI 不要: ルール']);
    var BT = TT.concat(['gray']);
    var AI_N = PROB.filter(function (p) { return p[1] < 5; }).length;
    if (PROB.length !== 6 || AI_N !== 5) throw new Error('problem-to-type: data');
    var BX = [356, 503, 650], BY = [40, 190], BW = 138;
    var html = s.item('h', 16, 8, '<div class="taibyindust-c-kick">Midori Retail · 六つの依頼</div>', { w: 320 });
    PROB.forEach(function (p, k) {
      html += s.item('p' + k, 16, 40 + k * 56,
        '<span class="taibyindust-c-tag" id="' + s.id('t' + k) + '"></span>' + p[0], { w: 316, cls: 'card gray taibyindust-c-prob' });
    });
    BIN.forEach(function (b, k) {
      html += s.item('b' + k, BX[k % 3], BY[Math.floor(k / 3)],
        '<div class="hd">' + b + '</div><div class="taibyindust-c-slot" id="' + s.id('s' + k) + '">' + PROB.filter(function (p) { return p[1] === k; })[0][2] + '</div>',
        { w: BW, h: 104, cls: 'card taibyindust-card taibyindust-c-bin ' + BT[k] });
    });
    html += svg(wire(s.id('w'), 'M 572 146 L 572 186', { cls: 'taibyindust-c-wire' })) +
      s.item('wl', 584, 151, '<span class="chip red">その後ブロック</span>', { w: 150 }) +
      s.item('tal', 356, 316, '<b>' + AI_N + '</b> / ' + PROB.length + ' 件は AI が必要 · <b>' + (PROB.length - AI_N) + '</b> 件はルールで十分', { w: 432, cls: 'taibyindust-c-tally' }) +
      s.item('m', 0, 398, '<span>まず出力を決めれば、種類が決まる（AI 不要の場合も）</span>', { w: 800, cls: 'moral' });
    /* end state after sorting the first n problems */
    var render = function (a, n, extra) {
      var on = 'h b0 b1 b2 b3 b4 b5';
      PROB.forEach(function (p, k) { on += ' p' + k; });
      if (extra >= 1) on += ' wl tal';
      if (extra >= 2) on += ' m';
      s.paint(a, on);
      PROB.forEach(function (p, k) {
        var done = k < n;
        tone(a, s.id('p' + k), done ? BT[p[1]] : 'gray');
        a.text(s.id('t' + k), done ? BIN[p[1]] : '');
        a[done ? 'add' : 'rm'](s.id('t' + k), 'taibyindust-on');
        a[done ? 'add' : 'rm'](s.id('s' + p[1]), 'taibyindust-on');
        a[k === n - 1 && !extra ? 'add' : 'rm'](s.id('p' + k), 'glow');
      });
      a[extra >= 1 ? 'add' : 'rm'](s.id('w'), 'drawn');
    };
    var go = function (n, extra) {
      return function (a) {
        render(a, n, extra || 0);
        if (n >= 1 && !extra) { var p = PROB[n - 1]; a.send(s.id('p' + (n - 1)), s.id('b' + p[1]), BIN[p[1]]); }
      };
    };
    S.push({
      level: 'core', id: 'problem-to-type', title: '課題からユースケースの種類へ', pillar: '課題設定', file: 'problem-to-type.md',
      tag: '業務の依頼を、それを解決する<b>出力</b>で仕分ければ、ユースケースの種類がわかります。',
      code: code.join('\n'),
      html: html,
      steps: [
        { line: at('# 課題からユースケースの種類へ', 'ツールではなく業務課題から始める', '問い: どんな出力なら解決できるか?'),
          say: 'Midori Retail のマネージャーが<b>六つの依頼</b>を持ってきます。ツールから始めてはいけません。それぞれを解決する<b>出力</b>は何かを問います。', run: go(0), wait: 3600 },
        { line: at('- 将来についての数値 → 予測'),
          say: '「来週、傘はいくつ売れる？」答えは<b>未来についての数値</b>なので、予測のユースケースです。', run: go(1), wait: 3400 },
        { line: at('- 一件へのフラグ → 検知'),
          say: '「どの決済が不正らしい？」答えは各決済への<b>フラグ</b>です。つまり検知です。', run: go(2), wait: 3200 },
        { line: at('- 一人向けの順位付きリスト → 推薦'),
          say: '「この買い物客にどの商品を？」一人のための<b>順位付きリスト</b>です。つまり推薦です。', run: go(3), wait: 3200 },
        { line: at('- 新しい文章や画像 → 生成'),
          say: '「商品説明を 400 件書いて」出力は<b>新しい文章</b>です。生成で、下書きは人が確認します。', run: go(4), wait: 3400 },
        { line: at('- 完了したタスク → 自動化'),
          say: '「各請求書を回して支払って」出力は助言ではなく<b>完了したタスク</b>です。つまり自動化です。', run: go(5), wait: 3400 },
        { line: at('# すべての課題に AI が必要なわけではない', '- ルールを書けるなら、ルールを書く', '- AI はルールにできない曖昧なパターン向け'),
          say: '「¥5,000 超の注文を 10% 引き」は一行で書ける<b>ルール</b>です。AI を加えてもコストと不確かさが増えるだけです。', run: go(6), wait: 3600 },
        { line: at('# 実際の事例は種類を連鎖させる', '- 不正を検知し、ブロックを自動化'),
          say: '実際のシステムは種類を<b>連鎖</b>させます。不正を検知し、自動で支払いを保留する、といった形です。 ' + AI_N + ' / ' + PROB.length + ' 件の依頼で AI が必要です。', run: go(6, 1), wait: 3800 },
        { line: at('問い: どんな出力なら解決できるか?'),
          say: 'まず出力を決めれば、種類は決まります。正直な答えが<b>AI は不要</b>ということもあります。', run: go(6, 2), wait: 3400 }
      ]
    });
  })();

  /* ======================= 3. Where Each Type Pays Off ======================= */
  (function () {
    var s = scene('wf');
    var code = [
      '# 各種類が効果を出す場所',
      'どの業界も五つの種類をすべて使う',
      'ただし業務により向き不向きがある',
      '',
      '# 典型的な適合度（1 = 一部、3 = 中核）',
      '- 予測: 需要、リスク、故障、負荷',
      '- 検知: 不正、不良、画像の所見',
      '- 推薦: 多くの選択肢から選ぶ場面',
      '- 生成: 文書、メッセージ、顧客対応',
      '- 自動化: 大量のバックオフィス業務',
      '',
      '# 三つの価値レバー',
      '- 売上を伸ばす',
      '- コストを下げる',
      '- リスクを下げる',
      '',
      '# 各種類に必要なデータ',
      '- 予測: 結果がわかっている履歴',
      '- 検知: 正常例と既知の不正・不良例',
      '- 推薦: 行動ログと商品カタログ',
      '- 生成: 自社の文書とレビュー担当者',
      '- 自動化: 明確なプロセスと例外'
    ];
    var at = finder(code, 'where-it-fits');
    var IND = ['小売', '金融', '医療', '製造', '物流'];
    /* illustrative fit ratings, rows = industries, columns = the five types */
    var FIT = [
      [3, 2, 3, 2, 2],
      [3, 3, 2, 2, 3],
      [2, 3, 1, 2, 2],
      [3, 3, 1, 1, 2],
      [3, 2, 1, 1, 3]
    ];
    var COL = range(5).map(function (c) { return FIT.reduce(function (t, r) { return t + r[c]; }, 0); });
    if (COL.join() !== '14,13,8,8,12') throw new Error('where-it-fits: data');
    var TOP = COL.indexOf(Math.max.apply(null, COL));
    var LX = 20, CX = 132, CW = 64, RY = 82, RH = 42;
    var html = s.item('gh', LX, 50,
      '<div class="taibyindust-c-ghead">' + TYPES.map(function (t, c) {
        return '<span class="taibyindust-c-th ' + TT[c] + '" style="left:' + (CX - LX + c * CW) + 'px;width:' + (CW - 4) + 'px">' + t + '</span>';
      }).join('') + '</div>', { w: 450 });
    IND.forEach(function (name, r) {
      html += s.item('r' + r, LX, RY + r * RH,
        '<span class="taibyindust-c-rl">' + name + '</span>' + range(5).map(function (c) {
          return '<i class="taibyindust-c-cell ' + TT[c] + '" id="' + s.id('c' + r + c) + '" style="left:' + (CX - LX + c * CW) + 'px;width:' + (CW - 4) + 'px"><b>' + FIT[r][c] + '</b></i>';
        }).join(''), { w: 450, h: RH - 4 });
    });
    html += s.item('tot', LX, RY + 5 * RH + 2,
      '<span class="taibyindust-c-rl">合計</span>' + COL.map(function (v, c) {
        return '<b class="taibyindust-c-tv" id="' + s.id('t' + c) + '" style="left:' + (CX - LX + c * CW) + 'px;width:' + (CW - 4) + 'px">' + v + '</b>';
      }).join(''), { w: 450, h: 30 });
    var LEV = [['売上を伸ばす', '推薦、生成', 'green'], ['コストを下げる', '自動化、予測', 'blue'], ['リスクを下げる', '検知、予測', 'red']];
    html += s.item('lv', 500, 34, '<div class="hd">三つの価値レバー</div>' + LEV.map(function (l) {
      return '<div class="field ' + l[2] + '"><i>' + l[0] + '</i><b>' + l[1] + '</b></div>';
    }).join(''), { w: 286, cls: 'card taibyindust-card purple' });
    var DATA = ['履歴 + 結果', '正常例 + 既知の不正例', 'ログ + カタログ', '自社の文書', 'プロセス + 例外'];
    html += s.item('dt', 500, 214, '<div class="hd">各種類に必要なデータ</div>' + DATA.map(function (d, c) {
      return '<div class="taibyindust-c-dr"><span class="chip ' + TT[c] + '">' + TYPES[c] + '</span><span>' + d + '</span></div>';
    }).join(''), { w: 286, cls: 'card taibyindust-card gray' });
    html += s.item('m', 0, 398, '<span>業界のお金とデータが既にある所から始める</span>', { w: 800, cls: 'moral' });
    var render = function (a, n) {
      var on = 'gh r0 r1 r2 r3 r4';
      if (n >= 6) on += ' tot';
      if (n >= 7) on += ' lv';
      if (n >= 8) on += ' dt';
      if (n >= 9) on += ' m';
      s.paint(a, on);
      for (var r = 0; r < 5; r++) for (var c = 0; c < 5; c++) {
        var id = s.id('c' + r + c);
        a.rm(id, 'taibyindust-l1 taibyindust-l2 taibyindust-l3');
        if (n >= c + 1) a.add(id, 'taibyindust-l' + FIT[r][c]);
      }
      range(5).forEach(function (c) { a[n >= 6 && c === TOP ? 'add' : 'rm'](s.id('t' + c), 'taibyindust-c-top'); });
    };
    var go = function (n, fl) { return function (a) { render(a, n); if (fl) a.flash(s.ids(fl)); }; };
    var colSay = function (c) { return COL[c] + ' / 15'; };
    S.push({
      level: 'core', id: 'where-it-fits', title: '各種類が効果を出す場所', pillar: '価値', file: 'where-it-fits.md',
      tag: 'どの業界も五つの種類をすべて使いますが、業務によって<b>はるかに向いている</b>種類があります。',
      code: code.join('\n'),
      html: html,
      steps: [
        { line: at('# 各種類が効果を出す場所', 'どの業界も五つの種類をすべて使う', 'ただし業務により向き不向きがある'),
          say: '五つの業界と五つの種類。各種類が各業界でどれだけ中心的かを評価します: <b>1</b> = 一部で利用、<b>3</b> = 事業の中核。', run: go(0), wait: 3600 },
        { line: at('# 典型的な適合度（1 = 一部、3 = 中核）', '- 予測: 需要、リスク、故障、負荷'),
          say: '<b>予測</b>はどこにでもあります: 小売の需要、金融の信用リスク、機械の故障、電力負荷、配達時間。スコア: ' + colSay(0) + '.', run: go(1), wait: 3800 },
        { line: at('- 検知: 不正、不良、画像の所見'),
          say: '<b>検知</b>は、悪いケース一つの損失が大きい所で中核になります: 金融の不正、工場の不良、医用画像の所見。', run: go(2), wait: 3600 },
        { line: at('- 推薦: 多くの選択肢から選ぶ場面'),
          say: '<b>推薦</b>は、人が多くの選択肢から選ぶ所で効果を出します: 店舗や金融商品です。工場の現場ではあまり重要ではありません。', run: go(3), wait: 3600 },
        { line: at('- 生成: 文書、メッセージ、顧客対応'),
          say: '<b>生成</b>は 2022 年以降、大規模言語モデルとともに急成長しました。文書、メッセージ、顧客対応が中心の業務ならどこでも役立ちます。', run: go(4), wait: 3800 },
        { line: at('- 自動化: 大量のバックオフィス業務'),
          say: '<b>自動化</b>は大量で反復的な業務に向いています: 保険金請求、請求書、配車計画。', run: go(5), wait: 3400 },
        { line: at('# 典型的な適合度（1 = 一部、3 = 中核）'),
          say: '列を合計すると、<b>' + TYPES[TOP] + '</b> が首位で ' + colSay(TOP) + '。多くの企業が既に履歴を持っているため、最初のユースケースとして最も安全なことが多いです。', run: go(6, 't' + TOP), wait: 3800 },
        { line: at('# 三つの価値レバー', '- 売上を伸ばす', '- コストを下げる', '- リスクを下げる'),
          say: 'どのユースケースも<b>三つのレバー</b>のどれかを動かす必要があります: 売上増、コスト減、リスク減。どれも動かさないなら、それはユースケースではなくデモです。', run: go(7, 'lv'), wait: 3800 },
        { line: at('# 各種類に必要なデータ', '- 予測: 結果がわかっている履歴', '- 検知: 正常例と既知の不正・不良例', '- 推薦: 行動ログと商品カタログ', '- 生成: 自社の文書とレビュー担当者', '- 自動化: 明確なプロセスと例外'),
          say: '各種類には<b>それぞれ必要なデータ</b>もあります。結果付きの履歴がなければ予測はできず、不正の事例がなければ検知は弱くなります。', run: go(8, 'dt'), wait: 3800 },
        { line: at('ただし業務により向き不向きがある'),
          say: 'だから、業界の<b>お金</b>と<b>データ</b>が既にある所から始めます。次のレベルでは五つの業界を一つずつ見ていきます。', run: go(9, 'm'), wait: 3400 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'five-types': {
      facts: [
        ['予測', '履歴から将来の数値や結果を見積もる: 需要、解約、故障、信用リスク'],
        ['検知', '通常のパターンに合わないケースや既知の悪いケースに合うものにフラグを立てる: 不正、不良、侵入'],
        ['推薦', '一人の人や一つの状況に対して選択肢を順位付けする: 商品、記事、次に取るべき行動'],
        ['生成', '新しいコンテンツ（文章、画像、コード、音声）を作る。通常は大規模な言語モデルや画像モデルを使う'],
        ['自動化', 'タスク全体を実行する。多くの場合、他の種類をルールやシステム操作と連鎖させる'],
        ['ヒューマン・イン・ザ・ループ', 'AI の出力が効力を持つ前に、人が確認または承認する']
      ],
      pitfalls: [
        '業務で必要な仕事からではなく、「AI が必要だ」やツールから始めてしまう。',
        '生成された下書きを、誰も確認せずに最終回答として扱う。',
        '上限、ログ、停止手段のないまま自動化を独自に動かす。',
        '一つのプロジェクトに二つの仕事（例: 予測と自動発注）を混ぜ、両方とも失敗する。'
      ],
      uses: [
        '企画ワークショップで AI アイデアのロングリストを仕分け、それぞれに適したデータと指標を割り当てる。',
        'モデル名を使わず、平易な言葉で経営層に AI を説明する。',
        '各ユースケースが本番稼働前にどの程度の人による確認を必要とするか決める。'
      ],
      interview: [
        { q: 'クライアントが「顧客対応で AI を使いたい」と言います。どう具体化しますか？',
          a: 'どの仕事かを尋ねます: 人員配置のための入電数の予測、怒っている顧客の検知、オペレーターへの回答の推薦、返信下書きの生成、単純な依頼の端から端までの自動化。それぞれデータ、価値、リスクが異なります。' },
        { q: 'なぜ自動化のユースケースは予測のものより注意が必要なのですか？',
          a: '予測なら、最終判断は人がします。自動化は自ら動くため、誤りが直接顧客に届きます。上限、ログ、監視、そして元に戻す手段が必要です。' }
      ]
    },
    'problem-to-type': {
      facts: [
        ['まず業務課題', '技術からではなく、オーナーと数値のある痛みや目標から始める'],
        ['出力テスト', '課題を解決する出力は何かを問う: 数値、フラグ、リスト、下書き、完了したタスク'],
        ['ルールベースのシステム', '固定の if-then ロジック。ルールがわかっていれば、安く、明確で、テストしやすい'],
        ['連鎖型ユースケース', 'ある種類が別の種類に入力する。例: 不正を検知 → 自動で支払いを保留'],
        ['あいまいなパターン', '手で書くには複雑すぎる、または変化するパターン。機械学習が役立つのはここ']
      ],
      pitfalls: [
        '一行で書けるルールに AI を使い、コストを増やし、結果の説明を難しくする。',
        '本当の必要が予測か自動化かを知る前に、依頼を「チャットボット」と呼んでしまう。',
        '二つ目のステップを忘れる: 誰も対応しない不正フラグでは、お金は節約できない。'
      ],
      uses: [
        'イノベーション案件のトリアージ: 各アイデアに種類または「AI 不要」のタグを付ける。',
        'パイロット憲章のための一行の課題記述を書く。',
        '単純なルールやレポートで十分なクイックウィンを見つける。'
      ],
      interview: [
        { q: 'どんなときにクライアントに AI を使わないよう助言しますか？',
          a: 'ロジックがわかっていて安定しており、ルールで済むとき。データがないとき。誤りのコストが大きすぎ、確認もできないとき。' },
        { q: '種類を連鎖させるユースケースの例を挙げてください。',
          a: '保険金請求: 不正の可能性を検知し、担当者向けに要約を生成し、単純で低リスクの請求は自動で支払う。' }
      ]
    },
    'where-it-fits': {
      facts: [
        ['価値レバー', 'ユースケースは売上を伸ばすか、コストを下げるか、リスクを下げるべきであり、その程度も示す'],
        ['ラベル付きデータ', '正解（不正か否か、不良か否か）が付いた過去の事例。学習とテストに使う'],
        ['行動ログ', '推薦システムが学習に使うクリック、閲覧、購入'],
        ['大規模言語モデル（LLM）', '大量のテキストで学習し、言語を読み書きできるモデル。多くの生成ユースケースのエンジン'],
        ['適合度の評価', 'このレッスンの 1–3 のスコアは教育用の例示であり、調査結果ではない']
      ],
      pitfalls: [
        '他業界のユースケースを、そのデータや経済性ごと持ち込まずに真似する。',
        'レバーのないユースケースを選ぶ: どの判断も変えない「あれば便利」な洞察。',
        '最新の種類だからといって、生成がすべての答えだと思い込む。'
      ],
      uses: [
        '新しい業界のクライアント向けに、最初のユースケースマップを作る。',
        'ある種類が機能する前に、企業がどのデータソースを整備すべきか確認する。'
      ],
      interview: [
        { q: 'なぜ予測は最初の AI ユースケースとして良いことが多いのですか？',
          a: '多くの企業は必要な履歴を既に持っており、結果を実績と比べて測りやすく、判断は人が行うのでリスクが低いからです。' },
        { q: '不正検知はどの価値レバーを動かしますか？',
          a: '主にリスク（損失の減少）で、手作業の確認を減らせばコストも動かします。優れた検知は誠実な顧客をブロックしないことで売上も守ります。' }
      ]
    }
  });
})();
