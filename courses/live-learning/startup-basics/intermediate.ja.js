/* Startup Basics track: Intermediate lessons (level 'mid'): customer interviews, validation experiments,
 * unit economics, pricing. Stage is 800 x 450 px; the right panel is a NOTES panel.
 * Notes are [key, line] pairs and steps point at keys, so the Japanese copy stays aligned. Every step paints
 * its full end state (`when` + draw(a, k)), so a jump lands on the same picture as playback.
 * Every class and id starts with stb- (CSS: intermediate.css; shared styles in core.css).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var cls = function (a, ids, c, yes) { if (yes) a.add(ids, c); else a.rm(ids, c); };
  var moral = function (id, text) { return I(id, 0, 402, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var fld = function (id, label, value) { return '<div class="field stb-fld" id="' + id + '"><i>' + label + '</i><b>' + value + '</b></div>'; };
  var S = [];
  var lesson = function (o) {
    var keys = o.notes.map(function (r) { return r[0]; });
    var at = function (list) {
      return list.map(function (key) { var i = keys.indexOf(key); if (i < 0) throw new Error(o.id + ': no note ' + key); return i; });
    };
    var ids = Object.keys(o.when), n = o.steps.length;
    S.push({
      level: 'mid', id: o.id, title: o.title, pillar: o.pillar, file: o.id + '.md', tag: o.tag,
      code: o.notes.map(function (r) { return r[1]; }).join('\n'),
      html: o.html,
      steps: o.steps.map(function (s, k) {
        return {
          line: s.l ? at(s.l) : undefined, say: s.say, wait: s.w || 3400,
          run: function (a) {
            var on = [], off = [];
            ids.forEach(function (id) {
              var w = o.when[id], f = Array.isArray(w) ? w[0] : w, t = Array.isArray(w) ? w[1] : n;
              (k >= f && k < t ? on : off).push(o.p + id);
            });
            if (off.length) a.hide(off);
            if (on.length) a.show(on);
            if (o.draw) o.draw(a, k);
          }
        };
      })
    });
  };

  /* ======================= 1. Customer Interviews ======================= */
  (function () {
    var P = 'stb-ci-';
    var DECK = [152, 18];
    /* question -> [step it is sorted, bin (w = weak, s = strong), slot] */
    var Q = [[1, 'w', 0], [2, 'w', 1], [3, 's', 0], [4, 's', 1], [5, 'w', 2]];
    var slot = function (q) { return [Q[q][1] === 'w' ? 30 : 295, 132 + Q[q][2] * 80]; };
    var weak = Q.filter(function (q) { return q[1] === 'w'; }).length;
    if (weak !== 3 || Q.length - weak !== 2) throw new Error('sb-customer-interviews: data drifted');
    var qc = function (k, text) { return I(P + 'q' + k, DECK[0], DECK[1], text, { w: 235, cls: 'card gray stb-qc hidden' }); };
    var rung = function (k, head, text) { return '<div class="stb-rung" id="' + P + 'g' + k + '"><b>' + head + '</b><span>' + text + '</span></div>'; };
    lesson({
      p: P, id: 'sb-customer-interviews', title: '顧客インタビュー', pillar: '顧客発見',
      tag: '人は礼儀正しいので、考えではなく<b>実際にしたこと</b>を聞き、<b>コミットメント</b>を探します。',
      notes: [
        ['h1', '# 顧客インタビュー'],
        ['p1', '人は礼儀正しい：ほめ言葉はタダ'],
        ['', ''],
        ['h2', '# 弱い質問'],
        ['w1', '- 「…を使いますか？」（仮定の話）'],
        ['w2', '- 「良いアイデアだと思いますか？」（お世辞）'],
        ['w3', '- 「いくらなら払いますか？」（推測）'],
        ['', ''],
        ['h3', '# 強い質問'],
        ['g1', '- 「最後に…したときのことを教えてください」'],
        ['g2', '- 「何を試しましたか？ いくらかかりましたか？」'],
        ['', ''],
        ['h4', '# コミットメントのはしご'],
        ['c1', '- ほめ言葉 → 時間 → 評判 → お金'],
        ['c2', '- 本気の関心は相手に何かを払わせる'],
        ['', ''],
        ['h5', '# 話している間'],
        ['t1', '- 話すより聞く'],
        ['t2', '- 相手の言葉をそのまま書き留める']
      ],
      html:
        I(P + 'weak', 20, 100, '<div class="stb-binh">弱いシグナル</div>', { w: 255, h: 292, cls: 'stb-bin red hidden' }) +
        I(P + 'strong', 285, 100, '<div class="stb-binh">強いシグナル</div>', { w: 255, h: 292, cls: 'stb-bin green hidden' }) +
        qc(0, '「問診票を入力してくれるアプリがあったら使いますか？」') +
        qc(1, '「これは良いアイデアだと思いますか？」') +
        qc(2, '「最後に問診票を入力したときのことを教えてください」') +
        qc(3, '「解決のために何を試しましたか？ いくらかかりましたか？」') +
        qc(4, '「これにいくらなら払いますか？」') +
        I(P + 'lad', 555, 100, '<div class="stb-h">コミットメントのはしご</div>' + rung(3, 'お金', '予約注文や有料の試行') +
          rung(2, '評判', '上司に紹介してくれる') + rung(1, '時間', '2回目の打ち合わせに応じる') +
          rung(0, 'ほめ言葉', '「いいですね！」（価値はゼロ）'), { w: 225, cls: 'card purple hidden' }) +
        I(P + 'tips', 555, 18, '<div class="stb-h">話している間</div><div class="stb-txt">話すより聞く。相手の<b>言葉をそのまま</b>書き留める。</div>',
          { w: 225, cls: 'card blue hidden' }) +
        moral(P + 'moral', '過去の事実は、未来についての意見に勝つ'),
      when: { weak: 0, strong: 0, q0: 1, q1: 2, q2: 3, q3: 4, q4: 5, lad: 6, tips: 7, moral: 8 },
      steps: [
        { l: ['h1', 'p1'], say: 'アヤはクリニックのスタッフに会います。みんな親切なので、<b>意見</b>は前向きに聞こえます。彼女は質問を弱いものと強いものに分けます。' },
        { l: ['h2', 'w1'], say: '「…を使いますか？」は<b>仮定の話</b>です。人は感じよくするために「はい」と言い、結局使いません。弱い質問です。' },
        { l: ['w2'], say: '「良いアイデアですか？」は<b>ほめ言葉</b>を引き出すだけです。ほめ言葉はタダで、何も証明しません。弱い質問です。' },
        { l: ['h3', 'g1'], say: '「<b>最後に</b>…したときのことを教えてください」は実際の出来事を聞きます。どれくらいかかったか、誰がしたか、何が困ったか。強い質問です。', w: 3800 },
        { l: ['g2'], say: '「何を<b>試しましたか</b>、いくらかかりましたか？」は、痛みの大きさと予算の有無を示します。強い質問です。', w: 3800 },
        { l: ['w3'], say: '「いくらなら払いますか？」は未来の推測です。代わりに回避策に<b>今いくら払っているか</b>を聞きます。', w: 3800 },
        { l: ['h4', 'c1', 'c2'], say: '話のあとは<b>コミットメント</b>を探します。相手の時間、評判、お金。はしごを上るほど強いシグナルです。', w: 3800 },
        { l: ['h5', 't1', 't2'], say: '話すよりずっと多く聞き、相手の<b>言葉をそのまま</b>書き留めます。必要なのは自分の要約ではなく事実です。' },
        { say: '<b>過去</b>の事実は、未来についての意見に勝ちます。' }
      ],
      draw: function (a, k) {
        Q.forEach(function (q, j) {
          var id = P + 'q' + j, sl = slot(j), t = q[1] === 'w' ? 'red' : 'green';
          if (k > q[0]) { a.move(id, sl[0], sl[1]); tone(a, id, t); }
          else if (k === q[0]) {
            a.move(id, DECK[0], DECK[1]); tone(a, id, 'gray');
            a.later(1100, function () { a.move(id, sl[0], sl[1]); tone(a, id, t); });
          } else { a.move(id, DECK[0], DECK[1]); tone(a, id, 'gray'); }
        });
        [0, 1, 2, 3].forEach(function (g) { cls(a, P + 'g' + g, 'stb-on', k >= 6); });
        if (k === 6 && !a.instant) [0, 1, 2, 3].forEach(function (g) { a.later(350 * g, function () { a.flash(P + 'g' + g); }); });
        if (k === 7) a.flash(P + 'tips');
      }
    });
  })();

  /* ======================= 2. Validation Experiments ======================= */
  (function () {
    var P = 'stb-ve-';
    var VISITORS = 2400, SIGNUPS = 192, DEMOS = 30, PRE = 6;
    var LINE_RATE = 0.05, LINE_DEMOS = 20, LINE_PRE = 5;
    var LINE_SIGN = VISITORS * LINE_RATE;
    var rate = (SIGNUPS / VISITORS * 100).toFixed(1);
    if (LINE_SIGN !== 120 || rate !== '8.0' || !(SIGNUPS >= LINE_SIGN && DEMOS >= LINE_DEMOS && PRE >= LINE_PRE) || PRE / DEMOS !== 0.2) throw new Error('sb-validation: data drifted');
    /* each bar: the pass line sits at the middle; fill = value / (2 x line) */
    var FILL = { r0: 100, r1: Math.round(SIGNUPS / (2 * LINE_SIGN) * 100), r2: Math.round(DEMOS / (2 * LINE_DEMOS) * 100), r3: Math.round(PRE / (2 * LINE_PRE) * 100) };
    var row = function (id, label, val, line) {
      return '<div class="stb-vrow" id="' + P + id + '"><span>' + label + '</span><div class="stb-track"><i class="stb-fill" id="' + P + id + 'f"></i>' +
        (line ? '<em class="stb-pass"></em>' : '') + '</div><b>' + val + '</b></div>';
    };
    lesson({
      p: P, id: 'sb-validation', title: '検証実験', pillar: '検証',
      tag: '仮定を<b>合格ライン</b>つきの仮説にして、安いテストを行い、数字に決めさせます。',
      notes: [
        ['h1', '# 検証実験'],
        ['p1', '[誰]は[何をする]と考える'],
        ['p2', '[期日]までに[指標] ≥ [ライン]なら正しい'],
        ['', ''],
        ['h2', '# テストの前に'],
        ['d1', '- 行動を示す指標を1つ選ぶ'],
        ['d2', '- 合格ラインと期限を書く'],
        ['', ''],
        ['h3', '# スモークテストのファネル'],
        ['f1', '- 広告やリストからの訪問者'],
        ['f2', '- 登録：率を合格ラインと比べる'],
        ['f3', '- デモの予約：時間はコミットメント'],
        ['f4', '- 予約注文：お金がいちばん強い'],
        ['', ''],
        ['h4', '# 虚栄の指標を避ける'],
        ['v1', '- ページビュー、いいね、「良さそう！」'],
        ['v2', '- 増やしやすく、何も決まらない'],
        ['', ''],
        ['h5', '# テストのあと'],
        ['l1', '- 結果を記録 → 決める → 次のテスト']
      ],
      html:
        I(P + 'hyp', 20, 18, '<div class="stb-h">仮説</div><div class="stb-txt"><b>クリニックのスタッフ</b>は、問診票入力サービスの<b>デモを申し込む</b>と考えます。 ' +
          '14日以内に訪問者の<b>5%以上</b>が登録し、<b>20人以上</b>がデモを予約すれば正しいとします。</div>', { w: 470, cls: 'card blue hidden' }) +
        I(P + 'fun', 20, 136, '<div class="stb-h">スモークテスト · 14日 · 各バーの線 ＝ 合格ライン</div>' + row('r0', '訪問者', '2,400', false) +
          row('r1', '登録（合格：120）', '192', true) + row('r2', 'デモ予約（合格：20）', '30', true) + row('r3', '予約注文（合格：5）', '6', true),
          { w: 470, cls: 'card gray hidden' }) +
        I(P + 'rate', 20, 330, '登録率：192 ÷ 2,400 ＝ <b>8.0%</b>、5%のラインを超えた ✓', { w: 470, cls: 'stb-note hidden' }) +
        I(P + 'set', 510, 18, '<div class="stb-h">テストの前に決める</div>' + '<div class="field stb-fld"><i>指標</i><b>登録率</b></div>' +
          '<div class="field stb-fld"><i>合格ライン</i><b>≥ 5%</b></div><div class="field stb-fld"><i>期限</i><b>14日</b></div>', { w: 270, cls: 'card purple hidden' }) +
        I(P + 'van', 510, 166, '<div class="stb-h">虚栄の指標 ✗</div><div class="stb-flow"><span class="stb-chip stb-strike">ページビュー 9,800</span>' +
          '<span class="stb-chip stb-strike">いいね 340</span><span class="stb-chip stb-strike">「良さそう！」</span></div>', { w: 270, cls: 'card red hidden' }) +
        I(P + 'log', 510, 282, '<div class="stb-h">判断の記録</div><div class="stb-txt">3つのラインすべてに合格。<br>次：<b>写真アップロード</b>を作る（2週間）、それから価格を検証。</div>',
          { w: 270, cls: 'card green hidden' }) +
        moral(P + 'moral', 'データを見る前に合格ラインを決めよう'),
      when: { hyp: 0, set: 1, fun: 2, r0: 2, r1: 3, r2: 4, r3: 5, rate: 3, van: 6, log: 7, moral: 8 },
      steps: [
        { l: ['h1', 'p1', 'p2'], say: 'アヤはいちばんリスクの高い仮定を<b>仮説</b>にします。誰が何をするか、どこまでなら「はい」と数えるか。' },
        { l: ['h2', 'd1', 'd2'], say: 'テストを始める前に<b>指標、合格ライン、期限</b>を決めます。そうすれば結果を言い訳でごまかせません。' },
        { l: ['h3', 'f1'], say: 'クリニックのスタッフ向けの広告で、14日間に<b>2,400人</b>がランディングページを訪れます。' },
        { l: ['f2'], say: '<b>192人が登録</b>：192 ÷ 2,400 ＝ 8.0%。合格ラインは5%、つまり120人なので合格です。', w: 3800 },
        { l: ['f3'], say: '<b>30人がデモを予約</b>し、20人のラインを超えました。関心が相手の時間という本物のコミットメントに変わりました。' },
        { l: ['f4'], say: 'デモのたびに、最初の1か月分1万円の<b>予約注文</b>をお願いします。30人中6人が払い、5人のラインを超えました。', w: 3800 },
        { l: ['h4', 'v1', 'v2'], say: 'ページビューやいいねのような<b>虚栄の指標</b>は簡単に増えますが、何も決まりません。顧客に何かを払わせる行動を数えます。', w: 3800 },
        { l: ['h5', 'l1'], say: '彼女は結果と次の一手を記録します。<b>写真アップロードを作る</b>。どのテストも判断で終わります。' },
        { say: 'データを見る前に<b>合格ライン</b>を決めましょう。' }
      ],
      draw: function (a, k) {
        ['r0', 'r1', 'r2', 'r3'].forEach(function (r, j) {
          var shown = k >= 2 + j;
          a.css(P + r + 'f', 'width', shown ? FILL[r] + '%' : '0%');
          tone(a, P + r + 'f', j === 0 ? 'gray' : 'green');
        });
        if (k === 1) a.flash(P + 'set'); if (k === 3) a.flash(P + 'rate'); if (k === 6) a.flash(P + 'van'); if (k === 7) a.flash(P + 'log');
      }
    });
  })();

  /* ======================= 3. Unit Economics ======================= */
  (function () {
    var P = 'stb-ue-';
    var ARPU = 10000, COST = 2000, CHURN = 0.04, SPEND = 3600000, NEW = 60;
    var GP = ARPU - COST, GM = GP / ARPU, LIFE = Math.round(1 / CHURN), LTV = GP * LIFE, CAC = SPEND / NEW;
    var PAYBACK = CAC / GP, RATIO = Math.round(LTV / CAC * 10) / 10;
    var LIFE2 = Math.round(1 / (CHURN / 2)), LTV2 = GP * LIFE2, RATIO2 = Math.round(LTV2 / CAC * 10) / 10;
    if (GM !== 0.8 || LIFE !== 25 || LTV !== 200000 || CAC !== 60000 || PAYBACK !== 7.5 || RATIO !== 3.3 || LIFE2 !== 50 || LTV2 !== 400000 || RATIO2 !== 6.7) {
      throw new Error('sb-unit-economics: data drifted');
    }
    var PB_PCT = Math.round(PAYBACK / LIFE * 100); /* 30% of the bar */
    lesson({
      p: P, id: 'sb-unit-economics', title: 'ユニットエコノミクス：LTVとCAC', pillar: '経済性',
      tag: '<b>1人の顧客</b>は、獲得にかかった以上を稼ぎ戻せるか？ LTV、CAC、回収期間が答えます。',
      notes: [
        ['h1', '# ユニットエコノミクス'],
        ['p1', '会社全体ではなく、1人の顧客を見る'],
        ['', ''],
        ['h2', '# 1人の顧客の価値'],
        ['a1', '- ARPU：顧客1人あたりの月の売上'],
        ['a2', '- 粗利率：提供コストを引いて残る割合'],
        ['a3', '- 解約率：毎月解約する割合'],
        ['l1', '- LTV ＝ ARPU × 粗利率 ÷ 解約率'],
        ['', ''],
        ['h3', '# 1人の顧客のコスト'],
        ['c1', '- CAC ＝ 営業・マーケティング費 ÷ 新規顧客数'],
        ['c2', '- 回収期間 ＝ CAC ÷ 月の粗利'],
        ['', ''],
        ['h4', '# 健全性のチェック'],
        ['r1', '- LTV : CAC が3以上（目安）'],
        ['r2', '- 解約率を下げるのがいちばん効く']
      ],
      html:
        I(P + 'one', 20, 18, '<div class="stb-h">1つのクリニック</div>' + fld(P + 'f1', 'ARPU', '1万円／月') + fld(P + 'f2', '粗利率', '80%') +
          fld(P + 'f3', '粗利', '8,000円／月') + fld(P + 'f4', '解約率', '4%／月') + fld(P + 'f5', '平均継続期間', '25か月') +
          fld(P + 'f6', 'LTV', '20万円'), { w: 240, cls: 'card blue hidden' }) +
        I(P + 'cac', 20, 268, '<div class="stb-h">CAC</div><div class="stb-eq">360万円 ÷ 新規60院 ＝ <b>6万円</b></div>', { w: 240, cls: 'card red hidden' }) +
        I(P + 'life', 280, 18, '<div class="stb-h">1つのクリニックの25か月の生涯</div><div class="stb-life"><i class="stb-lg" id="' + P + 'lg"></i>' +
          '<i class="stb-lr" id="' + P + 'lr"></i></div><div class="stb-lt3"><span>0か月</span><span id="' + P + 'pb">7.5：回収完了</span><span>25</span></div>' +
          '<div class="stb-txt" id="' + P + 'lx">粗利の合計（LTV）：<b>20万円</b></div>', { w: 500, cls: 'card green hidden' }) +
        I(P + 'ratio', 280, 178, '<div class="stb-h">LTV : CAC</div><div class="stb-big">200,000 : 60,000 ＝ 3.3</div><div class="stb-track stb-gauge">' +
          '<i class="stb-fill green" id="' + P + 'rf"></i><em class="stb-pass" style="left:60%"></em></div><div class="stb-sm">3の線 ＝ よく使われる目安</div>',
          { w: 245, cls: 'card purple hidden' }) +
        I(P + 'lever', 535, 178, '<div class="stb-h">打ち手：解約率 4% → 2%</div>' + fld(P + 'v1', '平均継続期間', '50か月') +
          fld(P + 'v2', 'LTV', '40万円') + fld(P + 'v3', 'LTV : CAC', '6.7'), { w: 245, cls: 'card amber hidden' }) +
        moral(P + 'moral', 'どの顧客も、獲得コスト以上を稼ぎ戻す必要がある'),
      when: { one: 0, f1: 1, f2: 2, f3: 2, f4: 3, f5: 3, f6: 4, life: 4, pb: 6, cac: 5, ratio: 7, lever: 8, moral: 9 },
      steps: [
        { l: ['h1', 'p1'], say: 'ユニットエコノミクスが問うのは1つ。<b>1人の顧客</b>は、獲得にかかった以上を稼ぐか？ アヤは1つのクリニックを見ます。' },
        { l: ['h2', 'a1'], say: 'クリニックは<b>月1万円</b>払います。これがARPU、ユーザー（ここではクリニック）あたりの平均売上です。' },
        { l: ['a2'], say: '提供には2,000円（サーバー、サポート）かかるので、粗利率は<b>80%</b>、毎月8,000円が残ります。' },
        { l: ['a3'], say: '毎月<b>4%</b>のクリニックが解約します。平均すると1院は 1 ÷ 0.04 ＝ <b>25か月</b>続きます。' },
        { l: ['l1'], say: '顧客生涯価値：<b>LTV ＝ 8,000円 × 25 ＝ 20万円</b>。1院から得られる粗利です。' },
        { l: ['h3', 'c1'], say: '獲得コスト：営業とマーケティングに360万円かけて60院を獲得したので、<b>CAC ＝ 6万円</b>。' },
        { l: ['c2'], say: '回収期間：6万円 ÷ 8,000円 ＝ <b>7.5か月</b>でCACを回収します。その後は利益です。', w: 3800 },
        { l: ['h4', 'r1'], say: '<b>LTV : CAC ＝ 3.3</b>。よく使われる目安は3以上です。大きく下回ると、成長するほどお金を失います。' },
        { l: ['r2'], say: 'いちばん効く打ち手：解約率を半分の2%にすれば、1院は50か月続きます。<b>LTVは2倍</b>の40万円、比率は6.7です。', w: 3800 },
        { say: 'どの顧客も、獲得コスト以上を<b>稼ぎ戻す</b>必要があります。' }
      ],
      draw: function (a, k) {
        a.css(P + 'lg', 'width', k >= 4 ? '100%' : '0%');
        a.css(P + 'lr', 'width', k >= 6 ? PB_PCT + '%' : '0%');
        a.css(P + 'rf', 'width', k >= 7 ? Math.round(RATIO / 5 * 100) + '%' : '0%');
        cls(a, P + 'f6', 'stb-key', k >= 4);
        if (k >= 1 && k <= 4) a.flash(P + ['', 'f1', 'f3', 'f5', 'f6'][k]);
        if (k === 5) a.flash(P + 'cac'); if (k === 7) a.flash(P + 'ratio'); if (k === 8) a.flash(P + 'lever');
      }
    });
  })();

  /* ======================= 4. Pricing and Business Models ======================= */
  (function () {
    var P = 'stb-pr-';
    var COST = 2000, PLUS = COST * 3, HOURS = 40, WAGE = 1500, VALUE = HOURS * WAGE, LOW = VALUE * 0.1, HIGH = VALUE * 0.3, PRICE = 10000;
    var SHARE = Math.round(PRICE / VALUE * 100), KEEP = VALUE - PRICE;
    if (PLUS !== 6000 || VALUE !== 60000 || LOW !== 6000 || HIGH !== 18000 || SHARE !== 17 || KEEP !== 50000 || !(PRICE >= LOW && PRICE <= HIGH)) {
      throw new Error('sb-pricing: data drifted');
    }
    var y = function (p) { return Math.round(370 - p / VALUE * 340); };
    /* [key, price, label y, tone, label] */
    var M = [
      ['top', VALUE, 18, 'blue', '価値の上限：<b>6万円</b>'],
      ['val', PRICE, 236, 'green', '選んだ価格：<b>1万円</b>'],
      ['plus', PLUS, 296, 'amber', 'コストプラス：<b>6,000円</b>'],
      ['cost', COST, 352, 'red', '提供コスト：<b>2,000円</b>']
    ];
    var wires = '', marks = '';
    M.forEach(function (m) {
      wires += wire(P + 'w' + m[0], 'M 62 ' + y(m[1]) + ' L 126 ' + (m[2] + 15), { marker: 'none', cls: 'stb-lead' });
      marks += I(P + 'k' + m[0], 30, y(m[1]) - 2, '', { w: 30, h: 4, cls: 'stb-tick ' + m[3] + ' hidden' }) +
        I(P + 'l' + m[0], 130, m[2], m[4], { w: 230, cls: 'stb-lab ' + m[3] + ' hidden' });
    });
    wires += wire(P + 'wband', 'M 62 ' + y((LOW + HIGH) / 2) + ' L 126 ' + 190, { marker: 'none', cls: 'stb-lead' });
    lesson({
      p: P, id: 'sb-pricing', title: '価格設定とビジネスモデル', pillar: '売上',
      tag: 'コストが<b>下限</b>、顧客の価値が<b>上限</b>。良い価格はその内側にあり、価値の大半は顧客の手に残ります。',
      notes: [
        ['h1', '# 価格設定とビジネスモデル'],
        ['p1', '価格は推測ではなく決断'],
        ['', ''],
        ['h2', '# 下限：コスト'],
        ['f1', '- 顧客1人への提供コスト'],
        ['f2', '- コストプラスは価値を無視する'],
        ['', ''],
        ['h3', '# 上限：価値'],
        ['v1', '- 顧客が節約できる、または稼げる額'],
        ['v2', '- その一部を取る：よく10〜30%'],
        ['v3', '- 大半は顧客に残す'],
        ['', ''],
        ['h4', '# パッケージ'],
        ['t1', '- 規模や利用量でプランを分ける'],
        ['t2', '- 分かりやすい真ん中の選択肢'],
        ['', ''],
        ['h5', '# ビジネスモデル'],
        ['m1', '- サブスクリプション、買い切り、従量課金'],
        ['m2', '- マーケットプレイス：取引ごとの手数料']
      ],
      html:
        svg(wires) +
        I(P + 'axis', 42, 28, '', { w: 6, h: 344, cls: 'stb-vaxis hidden' }) +
        I(P + 'zero', 4, 362, '0円', { w: 34, cls: 'stb-sm hidden' }) +
        I(P + 'band', 28, y(HIGH), '', { w: 34, h: y(LOW) - y(HIGH), cls: 'stb-band hidden' }) +
        I(P + 'lband', 130, 176, '価値ベースの範囲：<b>6,000円〜1.8万円</b>', { w: 230, cls: 'stb-lab green hidden' }) +
        marks +
        I(P + 'value', 400, 18, '<div class="stb-h">1つのクリニックにとっての価値</div><div class="stb-eq">40時間の削減 × 時給1,500円 ＝ 月<b>6万円</b></div>' +
          '<div class="stb-txt stb-keep" id="' + P + 'keep">1万円（価値の17%）なら、クリニックには月<b>5万円</b>が残ります。</div>', { w: 380, cls: 'card blue hidden' }) +
        I(P + 'tiers', 400, 150, '<div class="stb-h">プラン</div><div class="stb-tiers"><div><b>ライト</b><em>5,000円</em><span>医師1人</span></div>' +
          '<div class="stb-mid"><b>スタンダード</b><em>1万円</em><span>医師3人まで</span></div><div><b>プラス</b><em>2万円</em><span>医師10人まで</span></div></div>',
          { w: 380, cls: 'card purple hidden' }) +
        I(P + 'models', 400, 280, '<div class="stb-h">ビジネスモデル</div><div class="stb-models"><span><b>サブスクリプション</b> 月額料金</span>' +
          '<span><b>買い切りライセンス</b> 1回払い</span><span><b>従量課金</b> 問診票ごとに支払い</span><span><b>マーケットプレイス</b> 取引ごとの手数料</span></div>',
          { w: 380, cls: 'card gray hidden' }) +
        moral(P + 'moral', '価格は顧客の価値から決めよう。コストは下限にすぎない'),
      when: { axis: 0, zero: 0, kcost: 1, lcost: 1, wcost: 1, kplus: 2, lplus: 2, wplus: 2, ktop: 3, ltop: 3, wtop: 3, value: 3, band: 4, lband: 4, wband: 4,
        kval: 5, lval: 5, wval: 5, keep: 5, tiers: 6, models: 7, moral: 8 },
      steps: [
        { l: ['h1', 'p1'], say: 'アヤはいくら請求すべきでしょう？ 創業者は安く見積もりがちです。まず価格が取りうる<b>範囲</b>を描きます。' },
        { l: ['h2', 'f1'], say: '下限は<b>提供コスト</b>、1院あたり月2,000円です。それより下では、売るたびに損をします。' },
        { l: ['f2'], say: '<b>コストプラス</b>（コスト × 3 ＝ 6,000円）は安心に感じますが、クリニックが得るものを無視しています。取れるはずのお金を逃します。', w: 3800 },
        { l: ['h3', 'v1'], say: '上限は<b>価値</b>です。クリニックは月40時間 × 時給1,500円 ＝ 6万円を節約します。それ以上は誰も払いません。', w: 3800 },
        { l: ['v2'], say: 'よく使われる出発点は、<b>価値の10〜30%</b>を取ることです。月6,000円〜1.8万円。' },
        { l: ['v3'], say: '彼女は価値の約17%、<b>1万円</b>を選びます。クリニックには月5万円が残るので、すぐに「はい」と言えます。' },
        { l: ['h4', 't1', 't2'], say: '<b>プラン</b>で規模の違うクリニックに合わせます。ライト、スタンダード、プラス。多くのクリニックに選んでほしいのはスタンダードです。', w: 3800 },
        { l: ['h5', 'm1', 'm2'], say: '<b>ビジネスモデル</b>とはお金の流れ方です。サブスクリプション、買い切りライセンス、従量課金、マーケットプレイスの手数料。', w: 3800 },
        { say: '価格は顧客の<b>価値</b>から決めましょう。コストは下限にすぎません。' }
      ],
      draw: function (a, k) {
        var w = [['cost', 1], ['plus', 2], ['top', 3], ['band', 4], ['val', 5]];
        w.forEach(function (x) { cls(a, P + 'w' + x[0], 'drawn', k >= x[1]); });
        cls(a, P + 'lplus', 'stb-strike', k >= 5);
        if (k === 3) a.flash(P + 'value'); if (k === 5) a.flash(P + 'lval ' + P + 'keep'); if (k === 6) a.flash(P + 'tiers'); if (k === 7) a.flash(P + 'models');
      }
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'sb-customer-interviews': {
      facts: [
        ['過去の行動', '前回実際にしたことは、これからすると言うことよりずっと信頼できる'],
        ['コミットメント', '顧客が差し出すもの：時間、評判（紹介）、またはお金'],
        ['誘導質問', '欲しい答えをほのめかす質問（「…だったら最高だと思いませんか？」）'],
        ['『The Mom Test』', '母親でさえうそをつけない質問のしかたを説いた、ロブ・フィッツパトリックの本']
      ],
      pitfalls: [
        '最初の5分でアイデアを売り込み、残りの会話が社交辞令になること。',
        'ほめ言葉や「それなら買います」を検証として数えること。',
        '友人や、ターゲットのセグメントにいない人とだけ話すこと。'
      ],
      uses: [
        '機能を作る前の顧客発見の会話。スタートアップでも大企業のプロダクトチームでも行われます。',
        '営業の会話：同じ過去についての質問で、本当の予算と緊急度が分かります。'
      ],
      interview: [
        { q: '顧客インタビューで偽の「はい」を避けるには？', a: '意見や未来の意向ではなく、具体的な過去の出来事と今の支出を聞き、最後に次の打ち合わせや予約注文などのコミットメントをお願いします。' }
      ]
    },
    'sb-validation': {
      facts: [
        ['仮説', '[誰]は[何をする]と考える。[期日]までに[指標]が[ライン]に届けば正しい'],
        ['スモークテスト', 'プロダクトができる前に関心を測るランディングページや広告'],
        ['合格ライン', '前もって決めておく、「はい」と数える結果'],
        ['虚栄の指標', '簡単に増えるが、どの判断も変えない数字（ページビュー、いいね）'],
        ['行動につながる指標', '行動と判断に結びついた数字（登録率、有料の予約注文）']
      ],
      pitfalls: [
        'データを見てから合格ラインを決めること。',
        '一度に多くを変えすぎて、何が結果を生んだのか分からなくなること。',
        '明確な返金の約束なしに予約注文を取ること。製品がまだできていないことは正直に伝えます。'
      ],
      uses: [
        '「近日公開」ボタンで新機能の需要を確かめる。',
        '同じ広告予算で、2つの価値メッセージを比べる。'
      ],
      interview: [
        { q: '実験の前に成功の基準を決めるのはなぜですか？', a: '希望ではなく結果に決めさせるためです。前もって線を引かなければ、ほとんどどんな数字でも成功だと説明できてしまいます。' }
      ]
    },
    'sb-unit-economics': {
      facts: [
        ['ARPU', 'ユーザー（またはアカウント）1件あたりの月の平均売上'],
        ['粗利率', '（売上 − 提供コスト）÷ 売上'],
        ['解約率', '一定期間に解約する顧客の割合。平均継続期間 ≈ 1 ÷ 解約率'],
        ['LTV', '1人の顧客から生涯に得られる粗利：ARPU × 粗利率 ÷ 解約率（簡単なモデル）'],
        ['CAC', '営業・マーケティング費 ÷ 同じ期間の新規顧客数'],
        ['回収期間', 'CACを稼ぎ戻すのに必要な粗利の月数']
      ],
      pitfalls: [
        '粗利ではなく売上でLTVを計算し、ずっと良く見せてしまうこと。',
        '営業スタッフの給与をCACから外すこと。',
        '数か月分のデータだけでLTVを信じること。初期の解約率は大きく動きます。'
      ],
      uses: [
        '新規顧客1人あたりに広告費をいくら使うか決める。',
        'サブスクリプション事業（SaaS）に対する投資家のデューデリジェンス。'
      ],
      interview: [
        { q: 'LTVが20万円、CACが6万円です。健全ですか？', a: '比率は約3.3で、よく使われる目安の3を上回っています。お金の戻りが遅いので、回収期間（ここでは7.5か月）も確認します。' }
      ]
    },
    'sb-pricing': {
      facts: [
        ['コストプラス価格', 'コスト × 上乗せ。簡単だが、顧客が得るものを無視する'],
        ['価値ベース価格', '顧客が得る価値から決め、その大半を顧客に残す価格'],
        ['プラン（ティア）', '規模や利用量で分けた複数のパッケージ。どの顧客も合うものを選べる'],
        ['テイクレート', 'マーケットプレイスで、取引ごとにプラットフォームが受け取る割合']
      ],
      pitfalls: [
        '「まず顧客を取る」ために安くすること。後から値上げするのは難しい。',
        '顧客が納得する数字ではなく、自分の見方で価値を計算すること。',
        'プランやオプションが多すぎて、買い手が選べないこと。'
      ],
      uses: [
        '節約時間のインタビューデータから、SaaSの最初の価格を決める。',
        '買い切りライセンスの製品をサブスクリプションに移す。'
      ],
      interview: [
        { q: '月40時間を節約するB2Bツールに、どう価格をつけますか？', a: '価値（時間 × 時給）を見積もり、提供コストを下限にして、価値の10〜30%あたりから始め、実際の買い手とプランで試します。' }
      ]
    }
  });
})();
